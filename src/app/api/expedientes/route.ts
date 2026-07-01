import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const expediente = await prisma.expediente.create({
      data: {
        company: body.company ?? "",
        insured: body.insured ?? "",
        address: body.address ?? "",
        postalCode: body.postalCode ?? "",
        city: body.city ?? "",
        province: body.province ?? "",
        phone: body.phone ?? "",
        phone2: body.phone2 ?? "",
        email: body.email ?? "",
        oficio: body.oficio ?? "",
        operario: body.operario ?? "",
        operarioId: body.operarioId ?? null,
        state: body.state ?? "Nuevo",
        visitDate: body.visitDate ?? "",
        visitTime: body.visitTime ?? "",
        priority: body.priority ?? "Media",
        notes: body.notes ?? "",
        numeroExpediente: body.expedienteNumber ?? null,
        client: body.clientId
          ? {
              connect: { id: body.clientId },
            }
          : undefined,
      },
    });

    return NextResponse.json({ success: true, expediente });
  } catch (error) {
    console.error("Error creating expediente", error);
    return NextResponse.json({ success: false, error: "No se pudo guardar el expediente" }, { status: 500 });
  }
}
