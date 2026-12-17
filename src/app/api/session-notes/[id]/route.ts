import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { serializeSessionNote } from "@/app/api/session-notes/route";

const updateSchema = z.object({
  studentId: z.string().nullable().optional(),
  title: z.string().min(2).optional(),
  sessionDate: z.string().optional(),
  selectedLessonIds: z.array(z.string()).optional(),
  customTopics: z.array(z.string()).optional(),
  rawNotes: z.string().optional(),
  weakPoints: z.string().optional(),
  homeworkNotes: z.string().optional(),
  memoryPack: z.any().optional(),
  templateStyle: z.enum(["VISUAL_CARD", "COMPACT_A4"]).optional(),
  status: z.enum(["DRAFT", "READY", "SENT"]).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const row = await prisma.sessionNote.findUnique({
      where: { id },
      include: {
        student: { select: { id: true, fullName: true, className: true } },
      },
    });

    if (!row) {
      return NextResponse.json({ error: "Không tìm thấy phiếu ghi nhớ." }, { status: 404 });
    }
    return NextResponse.json(serializeSessionNote(row));
  } catch (err) {
    console.error("GET /api/session-notes/[id] error:", err);
    return NextResponse.json({ error: "Không thể tải phiếu ghi nhớ." }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu cập nhật không hợp lệ.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updateData: Record<string, unknown> = {};
    if (d.studentId !== undefined) updateData.studentId = d.studentId || null;
    if (d.title !== undefined) updateData.title = d.title.trim();
    if (d.sessionDate !== undefined) updateData.sessionDate = new Date(d.sessionDate);
    if (d.selectedLessonIds !== undefined)
      updateData.selectedLessonIds = JSON.stringify(d.selectedLessonIds);
    if (d.customTopics !== undefined) updateData.customTopics = JSON.stringify(d.customTopics);
    if (d.rawNotes !== undefined) updateData.rawNotes = d.rawNotes;
    if (d.weakPoints !== undefined) updateData.weakPoints = d.weakPoints;
    if (d.homeworkNotes !== undefined) updateData.homeworkNotes = d.homeworkNotes;
    if (d.memoryPack !== undefined) updateData.memoryPackJson = JSON.stringify(d.memoryPack);
    if (d.templateStyle !== undefined) updateData.templateStyle = d.templateStyle;
    if (d.status !== undefined) updateData.status = d.status;

    const updated = await prisma.sessionNote.update({
      where: { id },
      data: updateData,
      include: {
        student: { select: { id: true, fullName: true, className: true } },
      },
    });

    return NextResponse.json(serializeSessionNote(updated));
  } catch (err) {
    console.error("PATCH /api/session-notes/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật phiếu ghi nhớ." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.sessionNote.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/session-notes/[id] error:", err);
    return NextResponse.json({ error: "Không thể xóa phiếu ghi nhớ." }, { status: 500 });
  }
}
