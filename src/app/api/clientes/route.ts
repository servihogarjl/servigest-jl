import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  const clientes = await prisma.cliente.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      expedientes: {
        select: {
          id: true,
          state: true,
          visitDate: true,
        },
      },
    },
  });

  return NextResponse.json(clientes);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const cliente = await prisma.cliente.create({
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
    console.error("Error creating cliente", error);
    return NextResponse.json({ success: false, error: "No se pudo crear el cliente" }, { status: 500 });
  }
}
