import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const sortOrder = Number(body.sortOrder ?? 0);
    const active = body.active !== false;

    if (!name) {
      return NextResponse.json({ error: "El nombre del área es obligatorio." }, { status: 400 });
    }

    const area = await (await getPrisma()).hrArea.update({
      where: { id },
      data: { name, sortOrder, active },
    });

    return NextResponse.json(area);
  } catch {
    return NextResponse.json({ error: "No se pudo actualizar el área." }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    await (await getPrisma()).hrArea.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "No se pudo eliminar el área." }, { status: 404 });
  }
}
