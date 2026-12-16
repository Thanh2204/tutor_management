import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const updateKnowledgeSchema = z.object({
  sectionType: z
    .enum(["THEORY", "FORMULA_TABLE", "MINDMAP", "EXAMPLE", "TIPS", "DISTINCTION", "VISUAL"])
    .optional(),
  title: z.string().min(2).max(200).optional(),
  content: z.string().min(1).optional(),
  metadata: z.string().optional(),
  tutorNote: z.string().optional(),
  orderIndex: z.number().int().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateKnowledgeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu cập nhật không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await prisma.knowledgeContent.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("PATCH /api/knowledge/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật mục kiến thức." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.knowledgeContent.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/knowledge/[id] error:", err);
    return NextResponse.json({ error: "Không thể xóa mục kiến thức." }, { status: 500 });
  }
}
