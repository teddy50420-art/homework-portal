import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-3xl text-center">
        <p className="font-mono text-xs tracking-[0.3em] text-clip mb-3">
          NO LOGIN · JUST A CODE
        </p>
        <h1 className="chalk-title font-display text-6xl md:text-7xl text-board mb-4">
          課堂公告欄
        </h1>
        <p className="text-ink/70 text-lg mb-14">
          發布影片、收作業,一組課程代碼就能開始上課。
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          <Link
            href="/teacher"
            className="group relative bg-board text-chalk rounded-2xl p-8 text-left shadow-card hover:-translate-y-1 transition-transform tilt-1"
          >
            <div className="pin-dot relative">
              <span className="font-mono text-xs text-marker">FOR TEACHERS</span>
              <h2 className="font-display text-4xl mt-2 mb-3">我是老師</h2>
              <p className="text-chalk/70 text-sm leading-relaxed">
                建立課程、上傳教學影片、發布作業,並查看學生繳交進度。
              </p>
              <span className="inline-block mt-6 font-mono text-sm text-marker group-hover:translate-x-1 transition-transform">
                建立課程 →
              </span>
            </div>
          </Link>

          <Link
            href="/join"
            className="group relative bg-paper border-2 border-board rounded-2xl p-8 text-left shadow-card hover:-translate-y-1 transition-transform tilt-2"
          >
            <span className="font-mono text-xs text-clip">FOR STUDENTS</span>
            <h2 className="font-display text-4xl mt-2 mb-3 text-board">我是學生</h2>
            <p className="text-ink/70 text-sm leading-relaxed">
              輸入老師給的課程代碼,觀看影片並繳交作業。
            </p>
            <span className="inline-block mt-6 font-mono text-sm text-clip group-hover:translate-x-1 transition-transform">
              輸入課程代碼 →
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
