import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const exampleSchema = z.object({
  problem: z.string().default(""),
  solution: z.string().default(""),
});

const updateMathTypeSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  recognitionSigns: z.string().optional(),
  method: z.string().optional(),
  formulas: z.array(z.string()).optional(),
  solvingSteps: z.array(z.string()).optional(),
  basicExample: exampleSchema.optional(),
  appliedExample: exampleSchema.optional(),
  advancedExample: exampleSchema.optional(),
  orderIndex: z.number().int().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateMathTypeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu cập nhật dạng toán không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.mathType.update({
      where: { id },
      data: {
        ...(d.name !== undefined && { name: d.name }),
        ...(d.recognitionSigns !== undefined && { recognitionSigns: d.recognitionSigns }),
        ...(d.method !== undefined && { method: d.method }),
        ...(d.formulas !== undefined && { formulas: JSON.stringify(d.formulas) }),
        ...(d.solvingSteps !== undefined && { solvingSteps: JSON.stringify(d.solvingSteps) }),
        ...(d.basicExample !== undefined && { basicExample: JSON.stringify(d.basicExample) }),
        ...(d.appliedExample !== undefined && { appliedExample: JSON.stringify(d.appliedExample) }),
        ...(d.advancedExample !== undefined && {
          advancedExample: JSON.stringify(d.advancedExample),
        }),
        ...(d.orderIndex !== undefined && { orderIndex: d.orderIndex }),
      },
      include: {
        questions: {
          include: { answers: { orderBy: { orderIndex: "asc" } } },
        },
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("PATCH /api/math-types/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật dạng toán." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.mathType.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/math-types/[id] error:", err);
    return NextResponse.json({ error: "Không thể xóa dạng toán." }, { status: 500 });
  }
}
