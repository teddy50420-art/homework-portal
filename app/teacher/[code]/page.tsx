"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { upload } from "@vercel/blob/client";
import type { CourseData } from "@/lib/types";

export default function TeacherDashboard() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const code = params.code.toUpperCase();
  const keyFromUrl = searchParams.get("key") || "";
  const [teacherKey, setTeacherKey] = useState(keyFromUrl);

  const [course, setCourse] = useState<CourseData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // 標題/表單狀態
  const [videoTitle, setVideoTitle] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);

  const [assignTitle, setAssignTitle] = useState("");
  const [assignDesc, setAssignDesc] = useState("");
  const [assignDue, setAssignDue] = useState("");

  useEffect(() => {
    if (!teacherKey && typeof window !== "undefined") {
      const stored = localStorage.getItem(`teacherKey:${code}`);
      if (stored) setTeacherKey(stored);
    }
  }, [code, teacherKey]);

  const loadCourse = useCallback(async () => {
    if (!teacherKey) return;
    setLoading(true);
    const res = await fetch(`/api/courses/${code}?key=${teacherKey}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "載入失敗");
    } else if (!data.isTeacher) {
      setError("管理密鑰不正確,無法管理這個課程");
    } else {
      setCourse(data.course);
      localStorage.setItem(`teacherKey:${code}`, teacherKey);
    }
    setLoading(false);
  }, [code, teacherKey]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  async function handleAddVideo(e: React.FormEvent) {
    e.preventDefault();
    if (!videoFile) return;
    setVideoProgress(0);
    try {
      const blob = await upload(videoFile.name, videoFile, {
        access: "public",
        handleUploadUrl: "/api/upload",
        onUploadProgress: (p) => setVideoProgress(p.percentage),
      });

      const res = await fetch(`/api/courses/${code}/videos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherKey,
          title: videoTitle || videoFile.name,
          url: blob.url,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setVideoTitle("");
      setVideoFile(null);
      setVideoProgress(null);
      loadCourse();
    } catch (err) {
      setError((err as Error).message);
      setVideoProgress(null);
    }
  }

  async function handleAddAssignment(e: React.FormEvent) {
    e.preventDefault();
    if (!assignTitle.trim()) return;
    const res = await fetch(`/api/courses/${code}/assignments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teacherKey,
        title: assignTitle,
        description: assignDesc,
        dueDate: assignDue || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setAssignTitle("");
    setAssignDesc("");
    setAssignDue("");
    loadCourse();
  }

  if (!teacherKey) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <p className="text-ink/60">
          缺少管理密鑰,請用建立課程時拿到的完整連結進入。
        </p>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-ink/50 font-mono text-sm">載入中...</p>
      </main>
    );
  }

  if (error || !course) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 text-center">
        <p className="text-clip">{error || "找不到課程"}</p>
      </main>
    );
  }

  const studentLink =
    typeof window !== "undefined" ? `${window.location.origin}/course/${code}` : `/course/${code}`;

  return (
    <main className="min-h-screen px-6 py-12 max-w-4xl mx-auto">
      <header className="mb-10">
        <p className="font-mono text-xs text-clip mb-1">TEACHER DASHBOARD</p>
        <h1 className="font-display text-5xl text-board mb-3">{course.courseName}</h1>
        <div className="inline-flex items-center gap-3 bg-board text-chalk rounded-full px-5 py-2 font-mono text-sm">
          課程代碼 <span className="text-marker text-lg tracking-widest">{course.code}</span>
        </div>
        <p className="text-xs text-ink/50 mt-3">
          分享這個連結給學生:
          <span className="font-mono ml-1 break-all">{studentLink}</span>
        </p>
      </header>

      {/* 上傳教學影片 */}
      <section className="bg-white/60 border-2 border-board rounded-2xl p-6 shadow-card mb-8">
        <h2 className="font-display text-2xl text-board mb-4">上傳教學影片</h2>
        <form onSubmit={handleAddVideo} className="space-y-3">
          <input
            value={videoTitle}
            onChange={(e) => setVideoTitle(e.target.value)}
            placeholder="影片標題(選填)"
            className="w-full rounded-lg border-2 border-board/30 bg-paper px-4 py-2 outline-none focus:border-marker"
          />
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
            className="w-full text-sm"
          />
          {videoProgress !== null && (
            <div className="w-full bg-board/10 rounded-full h-2">
              <div
                className="bg-marker h-2 rounded-full transition-all"
                style={{ width: `${videoProgress}%` }}
              />
            </div>
          )}
          <button
            type="submit"
            disabled={!videoFile || videoProgress !== null}
            className="bg-board text-chalk rounded-lg px-5 py-2 font-medium hover:bg-boardline transition-colors disabled:opacity-50"
          >
            {videoProgress !== null ? `上傳中 ${videoProgress}%` : "上傳影片"}
          </button>
        </form>

        {course.videos.length > 0 && (
          <ul className="mt-5 space-y-2">
            {course.videos.map((v) => (
              <li key={v.id} className="flex items-center justify-between text-sm border-t border-board/10 pt-2">
                <span>{v.title}</span>
                <a href={v.url} target="_blank" className="text-clip font-mono text-xs">
                  觀看 ↗
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 發布作業 */}
      <section className="bg-white/60 border-2 border-board rounded-2xl p-6 shadow-card mb-8">
        <h2 className="font-display text-2xl text-board mb-4">發布作業</h2>
        <form onSubmit={handleAddAssignment} className="space-y-3">
          <input
            value={assignTitle}
            onChange={(e) => setAssignTitle(e.target.value)}
            placeholder="作業標題"
            className="w-full rounded-lg border-2 border-board/30 bg-paper px-4 py-2 outline-none focus:border-marker"
          />
          <textarea
            value={assignDesc}
            onChange={(e) => setAssignDesc(e.target.value)}
            placeholder="作業說明(選填)"
            rows={3}
            className="w-full rounded-lg border-2 border-board/30 bg-paper px-4 py-2 outline-none focus:border-marker"
          />
          <input
            type="date"
            value={assignDue}
            onChange={(e) => setAssignDue(e.target.value)}
            className="rounded-lg border-2 border-board/30 bg-paper px-4 py-2 outline-none focus:border-marker"
          />
          <button
            type="submit"
            className="bg-board text-chalk rounded-lg px-5 py-2 font-medium hover:bg-boardline transition-colors"
          >
            發布作業
          </button>
        </form>
      </section>

      {/* 作業與繳交狀況 */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl text-board">作業與繳交狀況</h2>
        {course.assignments.length === 0 && (
          <p className="text-ink/50 text-sm">還沒有發布任何作業。</p>
        )}
        {course.assignments.map((a) => {
          const subs = course.submissions.filter((s) => s.assignmentId === a.id);
          return (
            <div key={a.id} className="bg-white/60 border-2 border-board/30 rounded-2xl p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="font-medium text-lg text-board">{a.title}</h3>
                {a.dueDate && (
                  <span className="font-mono text-xs text-clip">截止 {a.dueDate}</span>
                )}
              </div>
              {a.description && <p className="text-sm text-ink/60 mt-1">{a.description}</p>}
              <p className="font-mono text-xs text-ink/40 mt-3">
                已繳交 {subs.length} 份
              </p>
              {subs.length > 0 && (
                <ul className="mt-2 space-y-2">
                  {subs.map((s) => (
                    <li key={s.id} className="flex items-center justify-between text-sm border-t border-board/10 pt-2">
                      <span>{s.studentName}</span>
                      <a href={s.fileUrl} target="_blank" className="text-clip font-mono text-xs">
                        查看繳交 ↗
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>
    </main>
  );
}
