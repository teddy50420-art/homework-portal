export interface VideoLesson {
  id: string;
  title: string;
  url: string;
  createdAt: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentName: string;
  fileUrl: string;
  fileName: string;
  submittedAt: string;
}

export interface CourseData {
  code: string;
  teacherKey: string;
  courseName: string;
  createdAt: string;
  videos: VideoLesson[];
  assignments: Assignment[];
  submissions: Submission[];
}

// 給學生端使用,拿掉 teacherKey
export type PublicCourseData = Omit<CourseData, "teacherKey">;

export function toPublicCourse(course: CourseData): PublicCourseData {
  const { teacherKey, ...rest } = course;
  return rest;
}
