import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const expediente = await prisma.expediente.create({
      data: {
        numeroExpediente: body.numeroExpediente ?? "",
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
        operarioId: body.operarioId || undefined,
        state: body.state ?? "",
        visitDate: body.visitDate ?? "",
        visitTime: body.visitTime ?? "",
        priority: body.priority ?? "",
        notes: body.notes ?? "",
        clientId: body.clientId ?? null,
      },
    });

    return NextResponse.json({
      success: true,
      expediente,
    });

  } catch (error: any) {
    console.error("ERROR COMPLETO:", error);

    return NextResponse.json(
      {
        success: false,
        error: String(error),
        message: error?.message,
        stack: error?.stack,
      },
      { status: 500 }
    );
  }
}