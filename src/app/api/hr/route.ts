import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { saveUploadedCv } from "@/lib/uploads";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const fullName = String(formData.get("fullName") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const area = String(formData.get("area") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim() || null;
    const cvFile = formData.get("cv");

    if (!fullName || !phone || !email || !area) {
      return NextResponse.json(
        { error: "Completa todos los campos obligatorios." },
        { status: 400 },
      );
    }

    let cvFileName: string | null = null;
    let cvUrl: string | null = null;

    if (cvFile instanceof File && cvFile.size > 0) {
      cvFileName = cvFile.name;
      cvUrl = await saveUploadedCv(cvFile);
    }

    const application = await (await getPrisma()).hrApplication.create({
      data: {
        fullName,
        phone,
        email,
        area,
        message,
        cvFileName,
        cvUrl,
      },
    });

    return NextResponse.json({ success: true, id: application.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo procesar la solicitud.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
