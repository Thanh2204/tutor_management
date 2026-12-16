import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const documents = await prisma.personalDocument.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Vui lòng nhập tên tài liệu." }, { status: 400 });
    }

    const created = await prisma.personalDocument.create({
      data: {
        title,
        category: String(body.category || "Tài liệu giảng dạy"),
        fileType: String(body.fileType || "DOCX"),
        fileSize: String(body.fileSize || "Nội bộ"),
        filePath: String(body.filePath || ""),
        description: String(body.description || ""),
        tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/documents error:", err);
    return NextResponse.json({ error: "Không thể lưu tài liệu." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Thiếu id tài liệu." }, { status: 400 });
    await prisma.personalDocument.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/documents error:", err);
    return NextResponse.json({ error: "Không thể xóa tài liệu." }, { status: 500 });
  }
}
