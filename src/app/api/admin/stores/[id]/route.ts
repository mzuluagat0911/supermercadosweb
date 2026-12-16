import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { saveUploadedImage } from "@/lib/uploads";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const prisma = await getPrisma();
    const existing = await prisma.store.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: "Sede no encontrada." }, { status: 404 });
    }

    const formData = await request.formData();
    const brand = String(formData.get("brand") ?? existing.brand);
    const name = String(formData.get("name") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const whatsapp = String(formData.get("whatsapp") ?? "").replace(/\D/g, "");
    const mapsUrl = String(formData.get("mapsUrl") ?? "").trim() || null;
    const latitude = Number(formData.get("latitude") || existing.latitude);
    const longitude = Number(formData.get("longitude") || existing.longitude);
    const sortOrder = Number(formData.get("sortOrder") ?? existing.sortOrder);
    const active = formData.get("active") === "true";
    const imageFile = formData.get("image");

    if (!name || !address || !phone || !whatsapp) {
      return NextResponse.json(
        { error: "Nombre, dirección, teléfono y WhatsApp son obligatorios." },
        { status: 400 },
      );
    }

    if (brand !== "EL_AHORRO" && brand !== "DEL_CENTRO") {
      return NextResponse.json({ error: "Marca no válida." }, { status: 400 });
    }

    let imageUrl = existing.imageUrl;
    if (imageFile instanceof File && imageFile.size > 0) {
      imageUrl = await saveUploadedImage(imageFile, "stores");
    }

    const store = await prisma.store.update({
      where: { id },
      data: {
        brand,
        name,
        address,
        phone,
        whatsapp,
        mapsUrl,
        imageUrl,
        latitude,
        longitude,
        sortOrder,
        active,
      },
    });

    return NextResponse.json(store);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar la sede.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    await (await getPrisma()).store.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "No se pudo eliminar la sede." }, { status: 404 });
  }
}
