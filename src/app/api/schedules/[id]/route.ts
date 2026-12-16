import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.studySchedule.update({
      where: { id },
      data: {
        ...(body.status !== undefined && { status: String(body.status) }),
        ...(body.title !== undefined && { title: String(body.title) }),
        ...(body.startTime !== undefined && { startTime: String(body.startTime) }),
        ...(body.durationMinutes !== undefined && {
          durationMinutes: Number(body.durationMinutes),
        }),
        ...(body.notes !== undefined && { notes: String(body.notes) }),
      },
      include: {
        student: { select: { id: true, fullName: true, className: true } },
        lesson: {
          select: {
            id: true,
            lessonNumber: true,
            title: true,
            chapter: { select: { romanNumber: true } },
          },
        },
      },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("PATCH /api/schedules/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật lịch dạy." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.studySchedule.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/schedules/[id] error:", err);
    return NextResponse.json({ error: "Không thể xóa lịch dạy." }, { status: 500 });
  }
}
