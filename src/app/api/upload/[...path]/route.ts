import { getCookie } from "@/services/auth/tokenHandlers";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_BASE_API_URL || "http://localhost:5000/api/v1";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path } = await params;
    const uploadPath = path.join("/");
    const cookieStore = await cookies();
    const accessToken = await getCookie("accessToken");

    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const formData = await request.formData();

    const backendRes = await fetch(
      `${BACKEND_API_URL}/uploads/${uploadPath}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Cookie: cookieStore.toString(),
        },
        body: formData,
      },
    );

    const result = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(
        { success: false, message: result.message || "Upload failed" },
        { status: backendRes.status },
      );
    }

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Upload proxy error" },
      { status: 500 },
    );
  }
}
