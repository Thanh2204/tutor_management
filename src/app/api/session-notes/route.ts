import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { generateStudyMemoryPack } from "@/lib/memory-pack-builder";
import type { SessionNoteDTO, StudyMemoryPack } from "@/lib/memory-pack-types";

const createSessionNoteSchema = z.object({
  studentId: z.string().nullable().optional(),
  studyRecordId: z.string().nullable().optional(),
  title: z.string().min(2),
  sessionDate: z.string().optional(),
  selectedLessonIds: z.array(z.string()).optional().default([]),
  customTopics: z.array(z.string()).optional().default([]),
  rawNotes: z.string().optional().default(""),
  weakPoints: z.string().optional().default(""),
  homeworkNotes: z.string().optional().default(""),
  templateStyle: z.enum(["VISUAL_CARD", "COMPACT_A4"]).optional().default("VISUAL_CARD"),
  autoGenerate: z.boolean().optional().default(true),
  useAiIfAvailable: z.boolean().optional().default(true),
  memoryPack: z.any().optional(),
});

export function serializeSessionNote(row: {
  id: string;
  studentId: string | null;
  student: { id: string; fullName: string; className: string } | null;
  studyRecordId: string | null;
  title: string;
  sessionDate: Date;
  selectedLessonIds: string;
  customTopics: string;
  rawNotes: string;
  weakPoints: string;
  homeworkNotes: string;
  memoryPackJson: string;
  templateStyle: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): SessionNoteDTO {
  return {
    id: row.id,
    studentId: row.studentId,
    student: row.student,
    studyRecordId: row.studyRecordId,
    title: row.title,
    sessionDate: row.sessionDate.toISOString().slice(0, 10),
    selectedLessonIds: safeJsonParse<string[]>(row.selectedLessonIds, []),
    customTopics: safeJsonParse<string[]>(row.customTopics, []),
    rawNotes: row.rawNotes,
    weakPoints: row.weakPoints,
    homeworkNotes: row.homeworkNotes,
    memoryPack: safeJsonParse<StudyMemoryPack>(row.memoryPackJson, {
      version: 1,
      title: row.title,
      subtitle: "",
      sessionDate: row.sessionDate.toISOString().slice(0, 10),
      tutorName: "Gia sư Toán 11",
      summaryBullets: [],
      formulaGroups: [],
      comparisonTables: [],
      decisionFlows: [],
      mistakeAlerts: [],
      flashcards: [],
      checklist: [],
      homework: row.homeworkNotes,
      zaloMessage: "",
    }),
    templateStyle: row.templateStyle,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    const studentId = req.nextUrl.searchParams.get("studentId") || undefined;
    const rows = await prisma.sessionNote.findMany({
      where: studentId ? { studentId } : undefined,
      include: {
        student: { select: { id: true, fullName: true, className: true } },
      },
      orderBy: [{ sessionDate: "desc" }, { updatedAt: "desc" }],
    });

    return NextResponse.json(rows.map(serializeSessionNote));
  } catch (err) {
    console.error("GET /api/session-notes error:", err);
    return NextResponse.json({ error: "Không thể tải danh sách ghi chú buổi học." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSessionNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu ghi chú buổi học không hợp lệ.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sessionDateStr = d.sessionDate || new Date().toISOString().slice(0, 10);

    let studentName: string | undefined;
    if (d.studentId) {
      const st = await prisma.student.findUnique({
        where: { id: d.studentId },
        select: { fullName: true },
      });
      studentName = st?.fullName;
    }

    let memoryPack: StudyMemoryPack;
    if (d.memoryPack && typeof d.memoryPack === "object") {
      memoryPack = d.memoryPack as StudyMemoryPack;
    } else if (d.autoGenerate) {
      memoryPack = await generateStudyMemoryPack({
        title: d.title,
        sessionDate: sessionDateStr,
        studentName,
        selectedLessonIds: d.selectedLessonIds,
        customTopics: d.customTopics,
        rawNotes: d.rawNotes,
        weakPoints: d.weakPoints,
        homeworkNotes: d.homeworkNotes,
        useAiIfAvailable: d.useAiIfAvailable,
      });
    } else {
      memoryPack = {
        version: 1,
        title: d.title,
        subtitle: "Phiếu ghi nhớ sau buổi học",
        studentName,
        sessionDate: sessionDateStr,
        tutorName: "Gia sư Toán 11",
        summaryBullets: [],
        formulaGroups: [],
        comparisonTables: [],
        decisionFlows: [],
        mistakeAlerts: [],
        flashcards: [],
        checklist: [],
        homework: d.homeworkNotes,
        zaloMessage: "",
      };
    }

    const created = await prisma.sessionNote.create({
      data: {
        studentId: d.studentId || null,
        studyRecordId: d.studyRecordId || null,
        title: d.title.trim(),
        sessionDate: new Date(sessionDateStr),
        selectedLessonIds: JSON.stringify(d.selectedLessonIds),
        customTopics: JSON.stringify(d.customTopics),
        rawNotes: d.rawNotes,
        weakPoints: d.weakPoints,
        homeworkNotes: d.homeworkNotes,
        memoryPackJson: JSON.stringify(memoryPack),
        templateStyle: d.templateStyle,
        status: "READY",
      },
      include: {
        student: { select: { id: true, fullName: true, className: true } },
      },
    });

    return NextResponse.json(serializeSessionNote(created), { status: 201 });
  } catch (err) {
    console.error("POST /api/session-notes error:", err);
    return NextResponse.json({ error: "Không thể tạo ghi chú buổi học." }, { status: 500 });
  }
}
