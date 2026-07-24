import { NextResponse } from "next/server";
import { getCourse, saveCourse, assertTeacher } from "@/lib/store";

export async function POST(
  request: Request,
  { params }: { params: { code: string } }
) {
  const body = await request.json().catch(() => ({}));
  const { teacherKey, title, url } = body;

  const course = await getCourse(params.code);
  if (!course) {
    return NextResponse.json({ error: "找不到這個課程代碼" }, { status: 404 });
  }
  if (!assertTeacher(course, teacherKey)) {
    return NextResponse.json({ error: "管理密鑰不正確" }, { status: 403 });
  }
  if (!url) {
    return NextResponse.json({ error: "缺少影片網址" }, { status: 400 });
  }

  course.videos.push({
    id: crypto.randomUUID(),
    title: (title || "未命名影片").toString().trim(),
    url,
    createdAt: new Date().toISOString(),
  });

  await saveCourse(course);
  return NextResponse.json({ ok: true, videos: course.videos });
}
