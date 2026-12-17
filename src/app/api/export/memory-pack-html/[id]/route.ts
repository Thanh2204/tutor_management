import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { slugifyFilename } from "@/lib/export-helpers";
import { renderInteractiveMemoryPackHtml } from "@/lib/memory-pack-html";
import type { StudyMemoryPack } from "@/lib/memory-pack-types";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const row = await prisma.sessionNote.findUnique({
      where: { id },
      include: { student: { select: { fullName: true } } },
    });

    if (!row) {
      return NextResponse.json({ error: "Không tìm thấy phiếu ghi nhớ." }, { status: 404 });
    }

    const pack = safeJsonParse<StudyMemoryPack | null>(row.memoryPackJson, null);
    if (!pack) {
      return NextResponse.json({ error: "Dữ liệu phiếu ghi nhớ trống." }, { status: 400 });
    }

    const html = renderInteractiveMemoryPackHtml(pack, row.id);
    const preview = req.nextUrl.searchParams.get("preview") === "1";
    const filename = `phieu-ghi-nho-${slugifyFilename(row.title).slice(0, 60)}.html`;

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        ...(preview
          ? {}
          : { "Content-Disposition": `attachment; filename="${filename}"` }),
      },
    });
  } catch (err) {
    console.error("GET /api/export/memory-pack-html/[id] error:", err);
    return NextResponse.json({ error: "Không thể xuất bản HTML tương tác." }, { status: 500 });
  }
}
