import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.student.update({
      where: { id },
      data: {
        ...(body.fullName !== undefined && { fullName: String(body.fullName) }),
        ...(body.className !== undefined && { className: String(body.className) }),
        ...(body.contactInfo !== undefined && { contactInfo: String(body.contactInfo) }),
        ...(body.parentContact !== undefined && { parentContact: String(body.parentContact) }),
        ...(body.learningGoal !== undefined && { learningGoal: String(body.learningGoal) }),
        ...(body.currentLevel !== undefined && { currentLevel: String(body.currentLevel) }),
        ...(body.needsAttention !== undefined && { needsAttention: Boolean(body.needsAttention) }),
        ...(body.attentionTag !== undefined && { attentionTag: String(body.attentionTag) }),
        ...(body.attentionNote !== undefined && { attentionNote: String(body.attentionNote) }),
        ...(body.notes !== undefined && { notes: String(body.notes) }),
      },
      include: {
        studyRecords: {
          orderBy: { studyDate: "desc" },
          include: { lesson: { select: { id: true, lessonNumber: true, title: true } } },
        },
        assessments: {
          orderBy: { assessmentDate: "desc" },
          include: { chapter: { select: { id: true, romanNumber: true, title: true } } },
        },
        exerciseSets: {
          orderBy: { createdAt: "desc" },
          select: { id: true, code: true, title: true, mode: true, createdAt: true },
        },
        _count: { select: { schedules: true, studyRecords: true, assessments: true } },
      },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("PATCH /api/students/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật hồ sơ học sinh." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.student.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/students/[id] error:", err);
    return NextResponse.json({ error: "Không thể xóa học sinh." }, { status: 500 });
  }
}
