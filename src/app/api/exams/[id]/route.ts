import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.exam.update({
      where: { id },
      data: {
        ...(body.title && { title: String(body.title) }),
        ...(body.status && { status: String(body.status) }),
      },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("PATCH /api/exams/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật đề thi." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.exam.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/exams/[id] error:", err);
    return NextResponse.json({ error: "Không thể xóa đề thi." }, { status: 500 });
  }
}
