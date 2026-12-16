import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function GET() {
  const settings = await (await getPrisma()).siteSettings.findUnique({ where: { id: "default" } });
  return NextResponse.json(settings);
}
