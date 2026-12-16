import React from "react";
import { prisma } from "@/lib/prisma";
import { PersonalDocsClient, type DocItem } from "@/components/documents/PersonalDocsClient";

export const dynamic = "force-dynamic";

export default async function TaiLieuPage() {
  const docs = await prisma.personalDocument.findMany({
    orderBy: { createdAt: "desc" },
  });

  const serialized: DocItem[] = docs.map((d) => ({
    ...d,
    createdAt: d.createdAt.toISOString(),
  }));

  return <PersonalDocsClient initialDocs={serialized} />;
}
