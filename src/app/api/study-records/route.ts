import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createRecordSchema = z.object({
  studentId: z.string().min(1),
  lessonId: z.string().nullable().optional(),
  studyDate: z.string().min(1),
  durationMinutes: z.number().int().min(15).max(300).default(90),
  taughtContent: z.string().min(2),
  completedWork: z.string().optional().default(""),
  weakPoints: z.string().optional().default(""),
  tutorFeedback: z.string().optional().default(""),
  homeworkToDo: z.string().optional().default(""),
  nextSessionPlan: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createRecordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu nhật ký buổi học không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.studyRecord.create({
      data: {
        studentId: d.studentId,
        lessonId: d.lessonId || null,
        studyDate: new Date(d.studyDate),
        durationMinutes: d.durationMinutes,
        taughtContent: d.taughtContent,
        completedWork: d.completedWork,
        weakPoints: d.weakPoints,
        tutorFeedback: d.tutorFeedback,
        homeworkToDo: d.homeworkToDo,
        nextSessionPlan: d.nextSessionPlan,
      },
      include: {
        lesson: { select: { id: true, lessonNumber: true, title: true } },
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/study-records error:", err);
    return NextResponse.json({ error: "Không thể lưu nhật ký buổi học." }, { status: 500 });
  }
}
