import { NextResponse } from "next/server";
import { PUBLIC_ENTRY } from "@/lib/api";
import { db } from "@/lib/db";

export async function GET() {
  const tags = await db.tag.findMany({
    // Tags used only in private entries stay private.
    where: { entries: { some: { entry: PUBLIC_ENTRY } } },
    include: { _count: { select: { entries: { where: { entry: PUBLIC_ENTRY } } } } },
    orderBy: { entries: { _count: "desc" } },
    take: 30,
  });

  return NextResponse.json(
    tags.map((t: (typeof tags)[number]) => ({
      id: t.id,
      name: t.name,
      count: t._count.entries,
    })),
  );
}
