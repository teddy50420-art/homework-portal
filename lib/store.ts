import { put, list } from "@vercel/blob";
import type { CourseData } from "./types";

function coursePath(code: string) {
  return `courses/${code.toUpperCase()}.json`;
}

// 產生 6 碼好記課程代碼(避開容易混淆的字元 0/O/1/I)
export function generateCourseCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function generateTeacherKey(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 20);
}

export async function getCourse(code: string): Promise<CourseData | null> {
  const { blobs } = await list({ prefix: coursePath(code), limit: 1 });
  if (blobs.length === 0) return null;
  const res = await fetch(blobs[0].url, { cache: "no-store" });
  if (!res.ok) return null;
  return (await res.json()) as CourseData;
}

export async function saveCourse(course: CourseData): Promise<void> {
  await put(coursePath(course.code), JSON.stringify(course), {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

export function assertTeacher(course: CourseData, teacherKey: string): boolean {
  return Boolean(teacherKey) && course.teacherKey === teacherKey;
}
