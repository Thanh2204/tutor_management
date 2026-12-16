import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const exampleSchema = z.object({
  problem: z.string().default(""),
  solution: z.string().default(""),
});

const createMathTypeSchema = z.object({
  lessonId: z.string().min(1),
  name: z.string().min(2).max(200),
  recognitionSigns: z.string().optional().default(""),
  method: z.string().optional().default(""),
  formulas: z.array(z.string()).optional().default([]),
  solvingSteps: z.array(z.string()).optional().default([]),
  basicExample: exampleSchema.optional().default({ problem: "", solution: "" }),
  appliedExample: exampleSchema.optional().default({ problem: "", solution: "" }),
  advancedExample: exampleSchema.optional().default({ problem: "", solution: "" }),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createMathTypeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu dạng toán không hợp lệ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const count = await prisma.mathType.count({ where: { lessonId: d.lessonId } });
    const code = `DT-${String(Date.now()).slice(-6)}`;

    const created = await prisma.mathType.create({
      data: {
        lessonId: d.lessonId,
        code,
        name: d.name,
        recognitionSigns: d.recognitionSigns,
        method: d.method,
        formulas: JSON.stringify(d.formulas),
        solvingSteps: JSON.stringify(d.solvingSteps),
        basicExample: JSON.stringify(d.basicExample),
        appliedExample: JSON.stringify(d.appliedExample),
        advancedExample: JSON.stringify(d.advancedExample),
        orderIndex: count + 1,
      },
      include: {
        questions: {
          include: { answers: { orderBy: { orderIndex: "asc" } } },
        },
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/math-types error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi tạo dạng toán." }, { status: 500 });
  }
}
