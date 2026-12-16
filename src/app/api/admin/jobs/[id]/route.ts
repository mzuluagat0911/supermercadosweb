import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { saveUploadedImage } from "@/lib/uploads";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const prisma = await getPrisma();
    const existing = await prisma.jobOpening.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: "Vacante no encontrada." }, { status: 404 });
    }

    const formData = await request.formData();
    const title = String(formData.get("title") ?? "").trim();
    const brand = String(formData.get("brand") ?? "").trim();
    const salary = String(formData.get("salary") ?? "").trim();
    const details = String(formData.get("details") ?? "").trim();
    const whatsapp = String(formData.get("whatsapp") ?? "").replace(/\D/g, "");
    const email = String(formData.get("email") ?? "").trim();
    const sortOrder = Number(formData.get("sortOrder") ?? existing.sortOrder);
    const active = formData.get("active") === "true";
    const imageFile = formData.get("image");

    if (!title || !brand || !salary || !whatsapp || !email) {
      return NextResponse.json(
        { error: "Título, marca, salario, WhatsApp y correo son obligatorios." },
        { status: 400 },
      );
    }

    let imageUrl = existing.imageUrl;
    if (imageFile instanceof File && imageFile.size > 0) {
      imageUrl = await saveUploadedImage(imageFile, "empleos");
    }

    const job = await prisma.jobOpening.update({
      where: { id },
      data: { title, brand, salary, details, whatsapp, email, sortOrder, active, imageUrl },
    });

    return NextResponse.json(job);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar la vacante.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    await (await getPrisma()).jobOpening.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "No se pudo eliminar la vacante." }, { status: 404 });
  }
}
