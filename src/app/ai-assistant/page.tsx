import React from "react";
import { prisma } from "@/lib/prisma";
import {
  AIAssistantWorkspace,
  type ConversationItem,
} from "@/components/ai/AIAssistantWorkspace";

export const dynamic = "force-dynamic";

export default async function AIAssistantPage() {
  const [conversations, lessons] = await Promise.all([
    prisma.aIConversation.findMany({
      orderBy: { updatedAt: "desc" },
      take: 20,
    }),
    prisma.lesson.findMany({
      where: { lessonKind: "OFFICIAL" },
      include: {
        chapter: {
          select: {
            romanNumber: true,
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

  const serialized: ConversationItem[] = conversations.map((c) => ({
    ...c,
    updatedAt: c.updatedAt.toISOString(),
  }));

  return (
    <AIAssistantWorkspace
      initialConversations={serialized}
      lessons={lessons.map((l) => ({
        id: l.id,
        code: l.code,
        lessonNumber: l.lessonNumber,
        title: l.title,
        chapterRoman: l.chapter.romanNumber,
      }))}
      geminiConfigured={Boolean(process.env.GEMINI_API_KEY?.trim())}
    />
  );
}
