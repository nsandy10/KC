import Link from "next/link";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import Icon from "@/components/Icon";

function istTime(d: Date) {
  return `${d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })} IST`;
}

// Bell icon on the admin pages. Lists the payments waiting for verification. The admin checks them manually.
export default async function AdminNotifications() {
  const [count, latest] = await Promise.all([
    db.paymentSubmission.count({ where: { status: "PENDING" } }),
    db.paymentSubmission.findMany({
      where: { status: "PENDING" },
      orderBy: { submittedAt: "desc" },
      take: 5,
      include: { schedule: { include: { membership: { include: { user: true, plan: true } } } } },
    }),
  ]);

  return (
    <details className="relative shrink-0">
      <summary
        aria-label="Notifications"
        className="relative flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-[10px] bg-section shadow-sm ring-1 ring-black/10 [&::-webkit-details-marker]:hidden"
      >
        <Icon name="notifications" className="text-gold text-[22px]" />
        {count > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-700 px-1 text-[11px] font-bold text-white">
            {count}
          </span>
        )}
      </summary>
      <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-[14px] bg-white p-4 text-ink shadow-card ring-1 ring-black/10">
        <p className="text-xs font-semibold uppercase tracking-wide text-shuttle">Payments to verify ({count})</p>
        {latest.length === 0 ? (
          <p className="mt-3 text-sm text-shuttle">No pending payments.</p>
        ) : (
          <ul className="mt-3 divide-y divide-black/5">
            {latest.map((s) => (
              <li key={s.id} className="py-2 text-sm">
                <p className="font-semibold">{s.schedule.membership.user.name}</p>
                <p className="text-xs text-shuttle">
                  {s.schedule.membership.plan.nameEn} · Month {s.schedule.monthNo} · {formatINR(s.amountPaise)} · {istTime(s.submittedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link href="/admin/collections" className="mt-3 block text-center text-sm font-semibold text-gold">
          Open collections →
        </Link>
      </div>
    </details>
  );
}
