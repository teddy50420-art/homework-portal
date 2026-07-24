"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TeacherCreatePage() {
  const router = useRouter();
  const [courseName, setCourseName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!courseName.trim()) {
      setError("請輸入課程名稱");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "建立失敗");

      // 把管理密鑰記在瀏覽器,之後回來這個課程可以直接帶入
      localStorage.setItem(`teacherKey:${data.code}`, data.teacherKey);
      router.push(`/teacher/${data.code}?key=${data.teacherKey}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <h1 className="font-display text-5xl text-board mb-2">建立課程</h1>
        <p className="text-ink/60 text-sm mb-8">
          建立後會產生「課程代碼」給學生,以及一組「管理密鑰」給你自己保管。
        </p>

        <form onSubmit={handleCreate} className="bg-white/60 border-2 border-board rounded-2xl p-6 shadow-card">
          <label className="block font-mono text-xs text-board/70 mb-2">
            課程名稱
          </label>
          <input
            value={courseName}
            onChange={(e) => setCourseName(e.target.value)}
            placeholder="例如:高一自然科 - 光合作用單元"
            className="w-full rounded-lg border-2 border-board/30 bg-paper px-4 py-3 mb-4 outline-none focus:border-marker"
          />
          {error && <p className="text-clip text-sm mb-4">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-board text-chalk rounded-lg py-3 font-medium hover:bg-boardline transition-colors disabled:opacity-50"
          >
            {loading ? "建立中..." : "建立課程"}
          </button>
        </form>

        <p className="text-xs text-ink/40 mt-6">
          已經有課程了嗎?管理密鑰會存在你上次建立課程的這台瀏覽器裡,
          你也可以從網址列裡找回 <code className="font-mono">/teacher/課程代碼?key=你的密鑰</code>。
        </p>
      </div>
    </main>
  );
}
