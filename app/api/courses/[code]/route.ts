import { NextResponse } from "next/server";
import { getCourse, assertTeacher } from "@/lib/store";
import { toPublicCourse } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: { code: string } }
) {
  const course = await getCourse(params.code);
  if (!course) {
    return NextResponse.json({ error: "找不到這個課程代碼" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key") || "";

  if (assertTeacher(course, key)) {
    // 老師視角:完整資料(含繳交紀錄)
    return NextResponse.json({ course, isTeacher: true });
  }

  // 學生視角:不含 teacherKey、不含其他人繳交紀錄
  const publicCourse = toPublicCourse(course);
  return NextResponse.json({
    course: { ...publicCourse, submissions: [] },
    isTeacher: false,
  });
}
