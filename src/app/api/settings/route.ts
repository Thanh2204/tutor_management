import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const tutor = await prisma.user.findFirst();
  return NextResponse.json({
    tutor,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    supabaseConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const tutor = await prisma.user.findFirst();
    if (!tutor) {
      return NextResponse.json({ error: "Không tìm thấy hồ sơ gia sư." }, { status: 404 });
    }
    const updated = await prisma.user.update({
      where: { id: tutor.id },
      data: {
        ...(body.fullName !== undefined && { fullName: String(body.fullName) }),
        ...(body.displayName !== undefined && { displayName: String(body.displayName) }),
        ...(body.schoolYear !== undefined && { schoolYear: String(body.schoolYear) }),
      },
    });
    return NextResponse.json({ tutor: updated });
  } catch (err) {
    console.error("PATCH /api/settings error:", err);
    return NextResponse.json({ error: "Không thể lưu cài đặt." }, { status: 500 });
  }
}
