import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: {
      expedientes: {
        select: {
          id: true,
          state: true,
          visitDate: true,
          insured: true,
          oficio: true,
        },
      },
    },
  });

  if (!cliente) {
    return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
  }

  return NextResponse.json(cliente);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const cliente = await prisma.cliente.update({
      where: { id },
      data: {
        name: body.name ?? "",
        company: body.company ?? "",
        address: body.address ?? "",
        postalCode: body.postalCode ?? "",
        city: body.city ?? "",
        province: body.province ?? "",
        phone1: body.phone1 ?? "",
        phone2: body.phone2 ?? "",
        email: body.email ?? "",
        notes: body.notes ?? "",
      },
    });

    return NextResponse.json({ success: true, cliente });
  } catch (error) {
    console.error("Error updating cliente", error);
    return NextResponse.json({ success: false, error: "No se pudo actualizar el cliente" }, { status: 500 });
  }
}
