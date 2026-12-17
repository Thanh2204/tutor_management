import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { serializeSessionNote } from "@/app/api/session-notes/route";
import { buildDemoTrigSeqLimPack } from "@/lib/memory-pack-builder";
import { SessionNotesWorkspace } from "@/components/session-notes/SessionNotesWorkspace";

export const dynamic = "force-dynamic";

export default async function GhiChuBuoiHocPage() {
  // Tự động tạo 1 Phiếu Ghi Nhớ mẫu hoàn chỉnh (Lượng giác + CSC/CSN + Tính Lim) nếu chưa có dữ liệu
  const existingCount = await prisma.sessionNote.count();
  if (existingCount === 0) {
    const [firstStudent, tutor] = await Promise.all([
      prisma.student.findFirst({ orderBy: { createdAt: "asc" }, select: { id: true, fullName: true } }),
      prisma.user.findFirst({ select: { displayName: true } }),
    ]);

    const demoPack = buildDemoTrigSeqLimPack({
      studentName: firstStudent?.fullName,
      tutorName: tutor?.displayName || "Cô Mai",
    });

    await prisma.sessionNote.create({
      data: {
        studentId: firstStudent?.id ?? null,
        title: demoPack.title,
        sessionDate: new Date(),
        selectedLessonIds: JSON.stringify([]),
        customTopics: JSON.stringify([
          "Lượng giác & Công thức lượng giác",
          "Cấp số cộng (CSC)",
          "Cấp số nhân (CSN)",
          "Giới hạn dãy số & hàm số (Lim)",
        ]),
        rawNotes:
          "Ôn tập tổng hợp 3 mảng lớn: Công thức lượng giác (cơ bản, cộng, nhân đôi, hạ bậc, tổng thành tích), Cấp số cộng – Cấp số nhân, và 5 dạng bài tính giới hạn Lim.",
        weakPoints:
          "Hay nhầm dấu trừ ở cos(a+b) và cos a − cos b; hay quên dấu (−) khi rút √x² lúc x → −∞.",
        homeworkNotes: demoPack.homework,
        memoryPackJson: JSON.stringify(demoPack),
        templateStyle: "VISUAL_CARD",
        status: "READY",
      },
    });
  }

  const [notes, students, lessons] = await Promise.all([
    prisma.sessionNote.findMany({
      include: {
        student: { select: { id: true, fullName: true, className: true } },
      },
      orderBy: [{ sessionDate: "desc" }, { updatedAt: "desc" }],
    }),
    prisma.student.findMany({
      select: { id: true, fullName: true, className: true },
      orderBy: { fullName: "asc" },
    }),
    prisma.lesson.findMany({
      where: { lessonKind: "OFFICIAL" },
      include: {
        chapter: {
          select: {
            romanNumber: true,
            title: true,
            orderIndex: true,
            semester: { select: { orderIndex: true } },
          },
        },
      },
      orderBy: [
        { chapter: { semester: { orderIndex: "asc" } } },
        { chapter: { orderIndex: "asc" } },
        { orderIndex: "asc" },
      ],
    }),
  ]);

  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Đang tải không gian Note buổi học...</div>}>
      <SessionNotesWorkspace
        initialNotes={notes.map(serializeSessionNote)}
        students={students}
        lessons={lessons.map((l) => ({
          id: l.id,
          lessonNumber: l.lessonNumber,
          title: l.title,
          chapterRoman: l.chapter.romanNumber,
          chapterTitle: l.chapter.title,
        }))}
        geminiConfigured={Boolean(process.env.GEMINI_API_KEY?.trim())}
      />
    </Suspense>
  );
}
