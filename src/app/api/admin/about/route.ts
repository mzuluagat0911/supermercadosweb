import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { saveUploadedImage } from "@/lib/uploads";

export async function GET() {
  const about = await (await getPrisma()).aboutContent.findUnique({ where: { id: "default" } });
  return NextResponse.json(about);
}

export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData();
    const vision = String(formData.get("vision") ?? "").trim();
    const mission = String(formData.get("mission") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const imageFile = formData.get("image");

    if (!vision || !mission || !description) {
      return NextResponse.json(
        { error: "Descripción, visión y misión son obligatorias." },
        { status: 400 },
      );
    }

    const prisma = await getPrisma();
    const existing = await prisma.aboutContent.findUnique({ where: { id: "default" } });
    let imageUrl = existing?.imageUrl ?? null;

    if (imageFile instanceof File && imageFile.size > 0) {
      imageUrl = await saveUploadedImage(imageFile, "about");
    }

    const about = await prisma.aboutContent.upsert({
      where: { id: "default" },
      update: { vision, mission, description, imageUrl },
      create: { id: "default", vision, mission, description, imageUrl },
    });

    return NextResponse.json(about);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
