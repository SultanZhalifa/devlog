import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  PUBLIC_USER,
  parseLimit,
  readJson,
  validateEntryFields,
  validateTags,
} from "@/lib/api";
import type { CreateEntryInput } from "@/types";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const limit = parseLimit(searchParams.get("limit"));
  const cursor = searchParams.get("cursor");

  const entries = await db.entry.findMany({
    where: { userId: session.user.id },
    include: { tags: { include: { tag: true } }, user: { select: PUBLIC_USER } },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = entries.length > limit;
  const items = hasMore ? entries.slice(0, -1) : entries;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return NextResponse.json({ items, nextCursor });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await readJson(request);
  if (!raw) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  const fieldError = validateEntryFields(raw, { requireContent: true });
  if (fieldError) return fieldError;
  const {
    content,
    mood,
    isPublic,
    tags: tagNames,
    date,
  } = raw as unknown as CreateEntryInput;

  const tagError = validateTags(tagNames);
  if (tagError) return tagError;

  const tagConnections = tagNames?.length
    ? await Promise.all(
        tagNames.map((name) =>
          db.tag.upsert({
            where: { name: name.toLowerCase().trim() },
            create: { name: name.toLowerCase().trim() },
            update: {},
          }),
        ),
      )
    : [];

  const entry = await db.entry.create({
    data: {
      userId: session.user.id,
      content: content.trim(),
      mood: mood ?? null,
      isPublic: isPublic ?? false,
      date: date ? new Date(date) : new Date(),
      tags: {
        create: tagConnections.map((tag: { id: string }) => ({ tagId: tag.id })),
      },
    },
    include: { tags: { include: { tag: true } }, user: { select: PUBLIC_USER } },
  });

  return NextResponse.json(entry, { status: 201 });
}
