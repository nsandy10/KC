import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { card } from "@/lib/ui";

export default async function AdminOverview() {
  const [members, activeMembers, pending, received, kc, plans, grouped] = await Promise.all([
    db.user.count({ where: { role: "MEMBER" } }),
    db.membership.count({ where: { status: "ACTIVE" } }),
    db.paymentSubmission.count({ where: { status: "PENDING" } }),
    db.paymentSubmission.aggregate({ where: { status: "VERIFIED" }, _sum: { amountPaise: true } }),
    db.paymentSchedule.aggregate({ where: { status: "KC_PAYS" }, _sum: { amountPaise: true }, _count: true }),
    db.chitPlan.findMany({ orderBy: { totalAmount: "asc" } }),
    db.membership.groupBy({ by: ["planId"], where: { status: "ACTIVE" }, _count: { _all: true } }),
  ]);

  const countFor = (planId: string) => grouped.find((g) => g.planId === planId)?._count._all ?? 0;

  const stats: [string, string | number][] = [
    ["Registered users", members],
    ["Active memberships", activeMembers],
    ["Pending verifications", pending],
    ["Total received (verified)", formatINR(received._sum.amountPaise ?? 0)],
    [`KC 12th-month commitment (${kc._count} months)`, formatINR(kc._sum.amountPaise ?? 0)],
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className={card}>
            <p className="text-xs text-shuttle">{label}</p>
            <p className="mt-2 text-xl font-bold text-gold">{value}</p>
          </div>
        ))}
      </div>

      <div className={card}>
        <h2 className="mb-3 font-semibold">Members by plan</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-shuttle">
            <tr><th className="py-2">Plan</th><th>Total value</th><th>Active members</th></tr>
          </thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p.id} className="transition hover:bg-section/60">
                <td className="py-2">{p.nameEn}</td>
                <td>₹{p.totalAmount.toLocaleString("en-IN")}</td>
                <td>{countFor(p.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
