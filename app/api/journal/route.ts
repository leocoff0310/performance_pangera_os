import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOrg } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const org = await getOrg();
  const metricId = req.nextUrl.searchParams.get("metricId");
  const entries = await db.journalEntry.findMany({
    where: { orgId: org.id, ...(metricId ? { metricId } : {}) },
    orderBy: { date: "desc" },
    include: { metric: true },
  });
  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const org = await getOrg();
  const { metricId, title, body, sentiment, tags } = await req.json();
  const entry = await db.journalEntry.create({
    data: { orgId: org.id, metricId: metricId || null, title, body, sentiment, tags },
  });
  return NextResponse.json(entry);
}
