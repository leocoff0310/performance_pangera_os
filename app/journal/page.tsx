import { Shell } from "@/components/shell";
import { db } from "@/lib/db";
import { getOrg } from "@/lib/queries";
import { JournalView } from "@/components/journal-view";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const org = await getOrg();
  const entries = await db.journalEntry.findMany({
    where: { orgId: org.id }, orderBy: { date: "desc" }, take: 50,
    include: { metric: { include: { group: true } } },
  });
  const metrics = await db.metric.findMany({
    where: { orgId: org.id }, orderBy: { name: "asc" }, include: { group: true },
  });
  return (
    <Shell activeRoute="journal">
      <div className="mb-5 md:mb-6">
        <h1 className="serif italic text-[26px] md:text-[34px]">Journal</h1>
        <p className="text-muted text-[12px] md:text-[13px] mt-1">Capture context that data alone can't. Tag entries to metrics so the AI uses them when explaining trends.</p>
      </div>
      <JournalView initialEntries={entries} metrics={metrics} />
    </Shell>
  );
}
