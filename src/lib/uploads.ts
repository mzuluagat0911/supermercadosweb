import { mkdir, writeFile } from "fs/promises";
import path from "path";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
const MAX_IMAGE_SIZE = 4 * 1024 * 1024;

export type ImageFolder = "banners" | "stores" | "separata" | "empleos" | "about";

export async function saveUploadedImage(file: File, folder: ImageFolder) {
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("La imagen no puede superar 4 MB. Expórtala en JPG y vuelve a subirla.");
  }

  if (!IMAGE_TYPES.includes(file.type)) {
    throw new Error("Formato no permitido. Usa JPG, PNG, WebP o SVG.");
  }

  const extension = path.extname(file.name) || ".jpg";
  const safeBase = path.basename(file.name, extension).replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileName = `${Date.now()}-${safeBase}${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const stored = await put(`images/${folder}/${fileName}`, buffer, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.type || "application/octet-stream",
    });
    return stored.url;
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, fileName), buffer);

  return `/uploads/${folder}/${fileName}`;
}

export async function saveUploadedCv(file: File) {
  const allowed = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("El archivo CV no puede superar 4 MB.");
  }

  if (!allowed.includes(file.type)) {
    throw new Error("Formato de CV no permitido. Usa PDF o Word.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileName = `${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const stored = await put(`cv/${fileName}`, buffer, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.type || "application/octet-stream",
    });
    return stored.url;
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads", "cv");
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, fileName), buffer);
  return `/uploads/cv/${fileName}`;
}
