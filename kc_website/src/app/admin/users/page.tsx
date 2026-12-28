import { db } from "@/lib/db";
import { removeMembershipAction } from "@/app/actions/admin";
import RemovePlanButton from "@/components/RemovePlanButton";
import { card, input } from "@/lib/ui";

export default async function MembersPage({ searchParams }: { searchParams: { q?: string; ok?: string; error?: string } }) {
  const q = (searchParams.q ?? "").trim();
  const rows = await db.membership.findMany({
    where: q
      ? { user: { OR: [{ mobile: { contains: q } }, { name: { contains: q, mode: "insensitive" } }] } }
      : {},
    include: { user: true, plan: true, schedule: true },
    orderBy: { startDate: "desc" },
    take: 300,
  });

  return (
    <div className="space-y-6">
      <form className="flex flex-wrap items-center gap-3">
        <input name="q" defaultValue={q} placeholder="Search by name or mobile" className={`${input} max-w-md`} />
        <button className="rounded bg-section px-4 py-3 text-sm ring-1 ring-black/10">Search</button>
      </form>

      {searchParams.ok === "removed" && <p className="text-sm text-green-700">The plan was removed from the member&apos;s dashboard.</p>}
      {searchParams.error === "not_active" && <p className="text-sm text-red-700">This plan is already removed.</p>}

      <div className="space-y-3">
        {rows.map((m) => {
          const paid = m.schedule.filter((s) => s.status === "PAID").length;
          const active = m.status === "ACTIVE";
          return (
            <div key={m.id} className={`${card} flex flex-wrap items-center justify-between gap-4 !p-5`}>
              <div className="min-w-0 space-y-1">
                <p className="text-sm">
                  <b>{m.user.name}</b> · {m.user.mobile} · {m.plan.nameEn}
                </p>
                <p className="text-xs text-shuttle">
                  Joined {m.startDate.toLocaleDateString("en-IN")} · {paid}/{m.schedule.length} paid
                </p>
                <p className="text-xs">
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${active ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                    {active ? "Active" : "Removed"}
                  </span>
                </p>
              </div>
              {active && (
                <form action={removeMembershipAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <RemovePlanButton />
                </form>
              )}
            </div>
          );
        })}
        {rows.length === 0 && <p className="text-shuttle">No members found.</p>}
      </div>
    </div>
  );
}
