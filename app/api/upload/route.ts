import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        // 這是一個不需要登入帳號的公開作業/影片繳交平台,
        // 因此不做使用者身分驗證,但限制只能上傳影片檔,並限制大小。
        return {
          allowedContentTypes: [
            "video/mp4",
            "video/webm",
            "video/quicktime",
            "video/x-matroska",
          ],
          maximumSizeInBytes: 500 * 1024 * 1024, // 500MB
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {
        // 上傳完成後不需要額外動作,前端會另外呼叫
        // /api/courses/[code]/videos 或 /submissions 來登記這筆檔案
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 }
    );
  }
}
