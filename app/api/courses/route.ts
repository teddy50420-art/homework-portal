import { NextResponse } from "next/server";
import { generateCourseCode, generateTeacherKey, getCourse, saveCourse } from "@/lib/store";
import type { CourseData } from "@/lib/types";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const courseName = (body.courseName || "").toString().trim();

  if (!courseName) {
    return NextResponse.json({ error: "請輸入課程名稱" }, { status: 400 });
  }

  // 確保代碼不重複
  let code = generateCourseCode();
  let tries = 0;
  while ((await getCourse(code)) && tries < 5) {
    code = generateCourseCode();
    tries++;
  }

  const teacherKey = generateTeacherKey();

  const course: CourseData = {
    code,
    teacherKey,
    courseName,
    createdAt: new Date().toISOString(),
    videos: [],
    assignments: [],
    submissions: [],
  };

  await saveCourse(course);

  return NextResponse.json({ code, teacherKey });
}
