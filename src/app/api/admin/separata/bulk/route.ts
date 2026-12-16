import { NextRequest, NextResponse } from "next/server";
import { batchWrites, getPrisma } from "@/lib/prisma";
import { saveUploadedImage } from "@/lib/uploads";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const replace = formData.get("replace") === "true";
    const files = formData
      .getAll("images")
      .filter((file): file is File => file instanceof File && file.size > 0);

    if (files.length === 0) {
      return NextResponse.json({ error: "Selecciona al menos una imagen." }, { status: 400 });
    }

    const prisma = await getPrisma();
    const currentMax = replace
      ? 0
      : (
          await prisma.separataItem.aggregate({ _max: { sortOrder: true } })
        )._max.sortOrder ?? 0;

    const uploaded: { imageUrl: string; title: string }[] = [];
    for (const file of files) {
      const imageUrl = await saveUploadedImage(file, "separata");
      const base = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
      uploaded.push({ imageUrl, title: base || "Página de ofertas" });
    }

    await batchWrites(async () => {
      if (replace) {
        await prisma.separataItem.deleteMany();
      }

      await prisma.separataItem.createMany({
        data: uploaded.map((item, index) => ({
          title: item.title,
          imageUrl: item.imageUrl,
          link: "/donde-estamos",
          sortOrder: currentMax + index + 1,
          active: true,
        })),
      });
    });

    const items = await prisma.separataItem.findMany({ orderBy: { sortOrder: "asc" } });
    return NextResponse.json(items);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo publicar la separata.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
