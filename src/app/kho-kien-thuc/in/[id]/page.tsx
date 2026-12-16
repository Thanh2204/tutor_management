import React from "react";
import { notFound } from "next/navigation";
import {
  loadLessonExportBundle,
  type ExportScope,
  type ExportTemplate,
} from "@/lib/export-helpers";
import { PrintPdfView } from "@/components/knowledge/PrintPdfView";

export const dynamic = "force-dynamic";

export default async function PrintLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ scope?: string; template?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const scope = (sp.scope || "FULL_LESSON") as ExportScope;
  const template = (sp.template || "NAVY_SGK") as ExportTemplate;

  const bundle = await loadLessonExportBundle(id, scope);
  if (!bundle) {
    notFound();
  }

  return (
    <PrintPdfView
      tutorName={bundle.tutorName}
      schoolYear={bundle.schoolYear}
      semesterName={bundle.semesterName}
      volumeName={bundle.volumeName}
      chapterRoman={bundle.chapterRoman}
      chapterTitle={bundle.chapterTitle}
      scope={scope}
      template={template}
      lessons={bundle.lessons}
    />
  );
}
