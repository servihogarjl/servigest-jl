import { unlink } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export const runtime = "nodejs";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const fotografia = await prisma.fotografia.findUnique({
      where: { id },
      select: {
        id: true,
        url: true,
      },
    });

    if (!fotografia) {
      return NextResponse.json({ success: false, error: "Fotografía no encontrada" }, { status: 404 });
    }

    if (fotografia.url) {
      const normalizedUrl = fotografia.url.replace(/^\/+/, "");
      const absolutePath = path.join(process.cwd(), "public", normalizedUrl);
      await unlink(absolutePath).catch(() => undefined);
    }

    await prisma.fotografia.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("ERROR COMPLETO:", error);

    if (error instanceof Error) {
      console.error(error.message);
      console.error(error.stack);
    }

    return NextResponse.json({ success: false, error: "No se pudo eliminar la fotografía." }, { status: 500 });
  }
}
