import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { saveUploadedImage } from "@/lib/uploads";

function slugify(value: string) {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return slug || "sede";
}

export async function GET() {
  const stores = await (await getPrisma()).store.findMany({
    orderBy: [{ brand: "asc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json(stores);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const brand = String(formData.get("brand") ?? "EL_AHORRO");
    const name = String(formData.get("name") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const whatsapp = String(formData.get("whatsapp") ?? "").replace(/\D/g, "");
    const mapsUrl = String(formData.get("mapsUrl") ?? "").trim() || null;
    const latitude = Number(formData.get("latitude") || 5.06889);
    const longitude = Number(formData.get("longitude") || -75.51738);
    const sortOrder = Number(formData.get("sortOrder") ?? 0);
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

    let imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;
    if (imageFile instanceof File && imageFile.size > 0) {
      imageUrl = await saveUploadedImage(imageFile, "stores");
    }

    const prisma = await getPrisma();
    const baseSlug = slugify(name);
    let slug = baseSlug;
    let suffix = 2;
    while (await prisma.store.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const store = await prisma.store.create({
      data: {
        brand,
        name,
        slug,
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
    const message = error instanceof Error ? error.message : "No se pudo crear la sede.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
