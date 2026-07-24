import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "課堂公告欄 | 作業與影片平台",
  description: "老師發布課程影片與作業,學生用課程代碼加入並繳交作業。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-Hant">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Zhi+Mang+Xing&family=Noto+Sans+TC:wght@400;500;700;900&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body min-h-screen">{children}</body>
    </html>
  );
}
