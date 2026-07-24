"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function JoinPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError("請輸入課程代碼");
      return;
    }
    setLoading(true);
    setError("");
    const res = await fetch(`/api/courses/${trimmed}`);
    setLoading(false);
    if (!res.ok) {
      setError("找不到這個課程代碼,請確認是否輸入正確");
      return;
    }
    router.push(`/course/${trimmed}`);
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <h1 className="font-display text-5xl text-board mb-2">加入課程</h1>
        <p className="text-ink/60 text-sm mb-8">輸入老師給你的 6 碼課程代碼</p>

        <form onSubmit={handleJoin} className="bg-white/60 border-2 border-board rounded-2xl p-6 shadow-card">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="例如 K7M2QX"
            maxLength={6}
            className="w-full text-center tracking-[0.4em] font-mono text-xl rounded-lg border-2 border-board/30 bg-paper px-4 py-3 mb-4 outline-none focus:border-marker uppercase"
          />
          {error && <p className="text-clip text-sm mb-4">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-board text-chalk rounded-lg py-3 font-medium hover:bg-boardline transition-colors disabled:opacity-50"
          >
            {loading ? "確認中..." : "進入課程"}
          </button>
        </form>
      </div>
    </main>
  );
}
