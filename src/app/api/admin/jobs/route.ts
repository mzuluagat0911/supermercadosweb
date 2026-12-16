import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { saveUploadedImage } from "@/lib/uploads";

export async function GET() {
  const jobs = await (await getPrisma()).jobOpening.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(jobs);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const title = String(formData.get("title") ?? "").trim();
    const brand = String(formData.get("brand") ?? "").trim();
    const salary = String(formData.get("salary") ?? "").trim();
    const details = String(formData.get("details") ?? "").trim();
    const whatsapp = String(formData.get("whatsapp") ?? "").replace(/\D/g, "");
    const email = String(formData.get("email") ?? "").trim();
    const sortOrder = Number(formData.get("sortOrder") ?? 0);
    const active = formData.get("active") === "true";
    const imageFile = formData.get("image");

    if (!title || !brand || !salary || !whatsapp || !email) {
      return NextResponse.json(
        { error: "Título, marca, salario, WhatsApp y correo son obligatorios." },
        { status: 400 },
      );
    }

    if (!(imageFile instanceof File) || imageFile.size === 0) {
      return NextResponse.json({ error: "Sube el afiche de la vacante." }, { status: 400 });
    }

    const imageUrl = await saveUploadedImage(imageFile, "empleos");
    const job = await (await getPrisma()).jobOpening.create({
      data: { title, brand, salary, details, whatsapp, email, sortOrder, active, imageUrl },
    });

    return NextResponse.json(job);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear la vacante.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
