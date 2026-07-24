"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { upload } from "@vercel/blob/client";
import type { PublicCourseData } from "@/lib/types";

export default function CoursePage() {
  const params = useParams<{ code: string }>();
  const code = params.code.toUpperCase();

  const [course, setCourse] = useState<PublicCourseData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState("");

  useEffect(() => {
    const savedName = localStorage.getItem("studentName");
    if (savedName) setStudentName(savedName);
  }, []);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/courses/${code}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "找不到課程");
    } else {
      setCourse(data.course);
    }
    setLoading(false);
  }, [code]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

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

  return (
    <main className="min-h-screen px-6 py-12 max-w-3xl mx-auto">
      <header className="mb-10">
        <p className="font-mono text-xs text-clip mb-1">STUDENT VIEW · {code}</p>
        <h1 className="font-display text-5xl text-board mb-4">{course.courseName}</h1>
        <div>
          <label className="block font-mono text-xs text-board/70 mb-1">你的姓名</label>
          <input
            value={studentName}
            onChange={(e) => {
              setStudentName(e.target.value);
              localStorage.setItem("studentName", e.target.value);
            }}
            placeholder="填寫姓名,繳交作業時會用到"
            className="rounded-lg border-2 border-board/30 bg-paper px-4 py-2 outline-none focus:border-marker w-full max-w-xs"
          />
        </div>
      </header>

      {/* 教學影片 */}
      <section className="mb-10">
        <h2 className="font-display text-2xl text-board mb-4">教學影片</h2>
        {course.videos.length === 0 && (
          <p className="text-ink/50 text-sm">老師還沒有上傳影片。</p>
        )}
        <div className="space-y-6">
          {course.videos.map((v) => (
            <div key={v.id} className="bg-white/60 border-2 border-board/30 rounded-2xl p-4">
              <p className="font-medium text-board mb-2">{v.title}</p>
              <video src={v.url} controls className="w-full rounded-lg bg-black" />
            </div>
          ))}
        </div>
      </section>

      {/* 作業列表 */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl text-board">作業</h2>
        {course.assignments.length === 0 && (
          <p className="text-ink/50 text-sm">目前沒有作業。</p>
        )}
        {course.assignments.map((a) => (
          <AssignmentCard
            key={a.id}
            code={code}
            assignmentId={a.id}
            title={a.title}
            description={a.description}
            dueDate={a.dueDate}
            studentName={studentName}
          />
        ))}
      </section>
    </main>
  );
}

function AssignmentCard({
  code,
  assignmentId,
  title,
  description,
  dueDate,
  studentName,
}: {
  code: string;
  assignmentId: string;
  title: string;
  description: string;
  dueDate: string | null;
  studentName: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    if (!studentName.trim()) {
      setError("請先在上方填寫姓名");
      return;
    }
    setError("");
    setProgress(0);
    try {
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        onUploadProgress: (p) => setProgress(p.percentage),
      });

      const res = await fetch(`/api/courses/${code}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId,
          studentName,
          fileUrl: blob.url,
          fileName: file.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setDone(true);
      setProgress(null);
    } catch (err) {
      setError((err as Error).message);
      setProgress(null);
    }
  }

  return (
    <div className="bg-white/60 border-2 border-board/30 rounded-2xl p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="font-medium text-lg text-board">{title}</h3>
        {dueDate && <span className="font-mono text-xs text-clip">截止 {dueDate}</span>}
      </div>
      {description && <p className="text-sm text-ink/60 mt-1">{description}</p>}

      {done ? (
        <p className="text-sm text-board/70 mt-4 font-medium">✓ 已繳交,老師會在後台看到你的作業</p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-2">
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm"
          />
          {progress !== null && (
            <div className="w-full bg-board/10 rounded-full h-2">
              <div
                className="bg-marker h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          {error && <p className="text-clip text-sm">{error}</p>}
          <button
            type="submit"
            disabled={!file || progress !== null}
            className="bg-board text-chalk rounded-lg px-5 py-2 text-sm font-medium hover:bg-boardline transition-colors disabled:opacity-50"
          >
            {progress !== null ? `上傳中 ${progress}%` : "繳交作業"}
          </button>
        </form>
      )}
    </div>
  );
}
