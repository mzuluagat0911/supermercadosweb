import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function GET() {
  const stores = await (await getPrisma()).store.findMany({
    where: { active: true },
    orderBy: [{ brand: "asc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json(stores);
}
