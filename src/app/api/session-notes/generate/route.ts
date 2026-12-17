import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateStudyMemoryPack } from "@/lib/memory-pack-builder";

const generateSchema = z.object({
  studentId: z.string().nullable().optional(),
  title: z.string().min(2),
  sessionDate: z.string().optional(),
  selectedLessonIds: z.array(z.string()).optional().default([]),
  customTopics: z.array(z.string()).optional().default([]),
  rawNotes: z.string().optional().default(""),
  weakPoints: z.string().optional().default(""),
  homeworkNotes: z.string().optional().default(""),
  useAiIfAvailable: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = generateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Vui lòng nhập tiêu đề buổi học hợp lệ." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let studentName: string | undefined;
    if (d.studentId) {
      const st = await prisma.student.findUnique({
        where: { id: d.studentId },
        select: { fullName: true },
      });
      studentName = st?.fullName;
    }

    const pack = await generateStudyMemoryPack({
      title: d.title,
      sessionDate: d.sessionDate || new Date().toISOString().slice(0, 10),
      studentName,
      selectedLessonIds: d.selectedLessonIds,
      customTopics: d.customTopics,
      rawNotes: d.rawNotes,
      weakPoints: d.weakPoints,
      homeworkNotes: d.homeworkNotes,
      useAiIfAvailable: d.useAiIfAvailable,
    });

    return NextResponse.json({ memoryPack: pack });
  } catch (err) {
    console.error("POST /api/session-notes/generate error:", err);
    return NextResponse.json({ error: "Không thể tự động tổng hợp Phiếu Ghi Nhớ." }, { status: 500 });
  }
}
