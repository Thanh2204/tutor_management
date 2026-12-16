import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createScheduleSchema = z.object({
  studentId: z.string().min(1),
  lessonId: z.string().nullable().optional(),
  title: z.string().min(2).max(200),
  scheduledDate: z.string().min(1),
  startTime: z.string().min(4).max(10),
  durationMinutes: z.number().int().min(15).max(240).default(90),
  accentColor: z.enum(["sky", "purple", "amber", "slate"]).default("sky"),
  notes: z.string().optional().default(""),
});

export async function GET() {
  const schedules = await prisma.studySchedule.findMany({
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
    orderBy: [{ scheduledDate: "asc" }, { startTime: "asc" }],
  });

  return NextResponse.json({ schedules });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createScheduleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Thông tin lịch dạy không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.studySchedule.create({
      data: {
        studentId: d.studentId,
        lessonId: d.lessonId || null,
        title: d.title,
        scheduledDate: new Date(d.scheduledDate),
        startTime: d.startTime,
        durationMinutes: d.durationMinutes,
        status: "UPCOMING",
        accentColor: d.accentColor,
        notes: d.notes,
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

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/schedules error:", err);
    return NextResponse.json({ error: "Không thể tạo lịch dạy." }, { status: 500 });
  }
}
