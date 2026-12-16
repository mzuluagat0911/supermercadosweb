import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function GET() {
  const settings = await (await getPrisma()).siteSettings.findUnique({ where: { id: "default" } });
  return NextResponse.json(settings);
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const contactEmail = String(body.contactEmail ?? "").trim();
    const instagramUrl = String(body.instagramUrl ?? "").trim() || null;
    const facebookUrl = String(body.facebookUrl ?? "").trim() || null;
    const separataTitle = String(body.separataTitle ?? "").trim();
    const separataDescription = String(body.separataDescription ?? "").trim();
    const hrWhatsapp = String(body.hrWhatsapp ?? "").replace(/\D/g, "");
    const hrEmail = String(body.hrEmail ?? "").trim();

    if (!contactEmail || !separataTitle || !separataDescription || !hrWhatsapp || !hrEmail) {
      return NextResponse.json(
        { error: "Completa el correo, el título de la separata y el contacto de RRHH." },
        { status: 400 },
      );
    }

    const settings = await (await getPrisma()).siteSettings.upsert({
      where: { id: "default" },
      update: {
        contactEmail,
        instagramUrl,
        facebookUrl,
        separataTitle,
        separataDescription,
        hrWhatsapp,
        hrEmail,
      },
      create: {
        id: "default",
        contactEmail,
        instagramUrl,
        facebookUrl,
        separataTitle,
        separataDescription,
        hrWhatsapp,
        hrEmail,
      },
    });

    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: "No se pudo guardar la configuración." }, { status: 500 });
  }
}
