import { NextResponse } from "next/server";
import { getCourse, saveCourse, assertTeacher } from "@/lib/store";

export async function POST(
  request: Request,
  { params }: { params: { code: string } }
) {
  const body = await request.json().catch(() => ({}));
  const { teacherKey, title, description, dueDate } = body;

  const course = await getCourse(params.code);
  if (!course) {
    return NextResponse.json({ error: "找不到這個課程代碼" }, { status: 404 });
  }
  if (!assertTeacher(course, teacherKey)) {
    return NextResponse.json({ error: "管理密鑰不正確" }, { status: 403 });
  }
  if (!title || !title.toString().trim()) {
    return NextResponse.json({ error: "請輸入作業標題" }, { status: 400 });
  }

  course.assignments.push({
    id: crypto.randomUUID(),
    title: title.toString().trim(),
    description: (description || "").toString().trim(),
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
  });

  await saveCourse(course);
  return NextResponse.json({ ok: true, assignments: course.assignments });
}
