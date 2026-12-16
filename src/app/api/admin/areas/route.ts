import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function GET() {
  const areas = await (await getPrisma()).hrArea.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(areas);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const sortOrder = Number(body.sortOrder ?? 0);
    const active = body.active !== false;

    if (!name) {
      return NextResponse.json({ error: "El nombre del área es obligatorio." }, { status: 400 });
    }

    const area = await (await getPrisma()).hrArea.create({
      data: { name, sortOrder, active },
    });

    return NextResponse.json(area);
  } catch {
    return NextResponse.json({ error: "No se pudo crear el área." }, { status: 500 });
  }
}
