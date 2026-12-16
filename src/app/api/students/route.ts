import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createStudentSchema = z.object({
  fullName: z.string().min(2).max(120),
  className: z.string().min(1).max(30),
  contactInfo: z.string().optional().default(""),
  parentContact: z.string().optional().default(""),
  learningGoal: z.string().optional().default(""),
  currentLevel: z.enum(["Yếu", "Trung bình", "Khá", "Giỏi"]).default("Khá"),
  needsAttention: z.boolean().optional().default(false),
  attentionTag: z.string().optional().default(""),
  attentionNote: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export async function GET() {
  const students = await prisma.student.findMany({
    include: {
      studyRecords: {
        orderBy: { studyDate: "desc" },
        include: {
          lesson: { select: { id: true, lessonNumber: true, title: true } },
        },
      },
      assessments: {
        orderBy: { assessmentDate: "desc" },
        include: {
          chapter: { select: { id: true, romanNumber: true, title: true } },
        },
      },
      exerciseSets: {
        orderBy: { createdAt: "desc" },
        select: { id: true, code: true, title: true, mode: true, createdAt: true },
      },
      _count: {
        select: { schedules: true, studyRecords: true, assessments: true },
      },
    },
    orderBy: { fullName: "asc" },
  });

  return NextResponse.json({ students });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createStudentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Thông tin học sinh không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const created = await prisma.student.create({
      data: parsed.data,
      include: {
        studyRecords: {
          include: { lesson: { select: { id: true, lessonNumber: true, title: true } } },
        },
        assessments: {
          include: { chapter: { select: { id: true, romanNumber: true, title: true } } },
        },
        exerciseSets: {
          select: { id: true, code: true, title: true, mode: true, createdAt: true },
        },
        _count: { select: { schedules: true, studyRecords: true, assessments: true } },
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/students error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi thêm học sinh." }, { status: 500 });
  }
}
