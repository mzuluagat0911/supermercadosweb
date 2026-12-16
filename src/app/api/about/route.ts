import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function GET() {
  const about = await (await getPrisma()).aboutContent.findUnique({ where: { id: "default" } });
  return NextResponse.json(about);
}
