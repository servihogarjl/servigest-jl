import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export const runtime = "nodejs";

const uploadsRelativeDir = path.join("uploads", "expedientes");
const uploadsAbsoluteDir = path.join(process.cwd(), "public", uploadsRelativeDir);

const sanitizeFilename = (filename: string) =>
  filename
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const expedienteId = url.searchParams.get("expedienteId");

    if (!expedienteId) {
      return NextResponse.json({ success: false, error: "expedienteId es obligatorio" }, { status: 400 });
    }

    const fotografias = await prisma.fotografia.findMany({
      where: { expedienteId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        expedienteId: true,
        categoria: true,
        filename: true,
        url: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, fotografias });
  } catch (error) {
    console.error("ERROR COMPLETO:", error);

    if (error instanceof Error) {
      console.error(error.message);
      console.error(error.stack);
    }

    return NextResponse.json({ success: false, error: "No se pudieron obtener las fotografías." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const expedienteId = String(formData.get("expedienteId") ?? "").trim();
    const categoria = String(formData.get("categoria") ?? "").trim();
    const file = formData.get("file");

    if (!expedienteId || !categoria) {
      return NextResponse.json({ success: false, error: "expedienteId y categoria son obligatorios" }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: "Archivo inválido" }, { status: 400 });
    }

    let expediente = await prisma.expediente.findFirst({
      where: {
        OR: [
          { id: expedienteId },
          { numeroExpediente: expedienteId },
        ],
      },
      select: { id: true },
    });

    if (!expediente) {
      expediente = await prisma.expediente.create({
        data: {
          numeroExpediente: expedienteId,
          company: "",
          insured: "",
          address: "",
          city: "",
          phone: "",
          oficio: "",
          operario: "",
          state: "Nuevo",
          visitDate: "",
          priority: "Media",
        },
        select: { id: true },
      });
    }

    await mkdir(uploadsAbsoluteDir, { recursive: true });

    const originalName = sanitizeFilename(file.name || "foto");
    const extension = path.extname(originalName) || ".jpg";
    const baseName = path.basename(originalName, extension) || "foto";
    const filename = `${Date.now()}-${randomUUID()}-${baseName}${extension}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const absoluteTarget = path.join(uploadsAbsoluteDir, filename);
    await writeFile(absoluteTarget, buffer);

    const fileUrl = `/${uploadsRelativeDir.replace(/\\/g, "/")}/${filename}`;

    const fotografia = await prisma.fotografia.create({
      data: {
        expedienteId: expediente.id,
        categoria,
        filename,
        nombre: file.name || filename,
    
        url: fileUrl,
      },
      select: {
        id: true,
        expedienteId: true,
        categoria: true,
        filename: true,
        nombre: true,
        url: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, fotografia });
  } catch (error) {
    console.error("ERROR COMPLETO:", error);

    if (error instanceof Error) {
      console.error(error.message);
      console.error(error.stack);
    }

    return NextResponse.json({ success: false, error: "No se pudo subir la fotografía." }, { status: 500 });
  }
}
