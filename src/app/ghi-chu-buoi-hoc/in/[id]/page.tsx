import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { MemoryPackPrintView } from "@/components/session-notes/MemoryPackPrintView";
import type { StudyMemoryPack } from "@/lib/memory-pack-types";

export const dynamic = "force-dynamic";

export default async function PrintMemoryPackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await prisma.sessionNote.findUnique({ where: { id } });
  if (!row) notFound();

  const pack = safeJsonParse<StudyMemoryPack | null>(row.memoryPackJson, null);
  if (!pack) notFound();

  return <MemoryPackPrintView pack={pack} />;
}
