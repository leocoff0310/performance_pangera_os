import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { metricId, periodId, value, note } = await req.json();
  const actual = await db.actual.upsert({
    where: { metricId_periodId: { metricId, periodId } },
    update: { value, note: note || null },
    create: { metricId, periodId, value, note: note || null },
  });
  return NextResponse.json(actual);
}

export async function DELETE(req: NextRequest) {
  const { metricId, periodId } = await req.json();
  await db.actual.delete({ where: { metricId_periodId: { metricId, periodId } } });
  return NextResponse.json({ ok: true });
}
