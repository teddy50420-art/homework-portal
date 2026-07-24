import { NextResponse } from "next/server";
import { getCourse, saveCourse } from "@/lib/store";

export async function POST(
  request: Request,
  { params }: { params: { code: string } }
) {
  const body = await request.json().catch(() => ({}));
  const { assignmentId, studentName, fileUrl, fileName } = body;

  const course = await getCourse(params.code);
  if (!course) {
    return NextResponse.json({ error: "找不到這個課程代碼" }, { status: 404 });
  }
  if (!assignmentId || !studentName || !fileUrl) {
    return NextResponse.json({ error: "缺少必要欄位" }, { status: 400 });
  }

  const submission = {
    id: crypto.randomUUID(),
    assignmentId,
    studentName: studentName.toString().trim(),
    fileUrl,
    fileName: (fileName || "作業影片").toString(),
    submittedAt: new Date().toISOString(),
  };

  course.submissions.push(submission);
  await saveCourse(course);

  return NextResponse.json({ ok: true, submission });
}
