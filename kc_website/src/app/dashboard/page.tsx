import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { getLocale, getT } from "@/lib/i18n";
import { config } from "@/lib/config";
import { formatINR, monthlyPaise } from "@/lib/money";
import Icon from "@/components/Icon";
import PaymentTracker, { type TrackerItem } from "@/components/PaymentTracker";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { submitted?: string; error?: string; plan?: string; joined?: string };
}) {
  const { userId } = await requireUser();
  const t = getT();
  const ta = getLocale() === "ta";

  const [user, memberships] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { name: true } }),
    db.membership.findMany({
      where: { userId, status: "ACTIVE" },
      include: { plan: true, schedule: { orderBy: { monthNo: "asc" } } },
      orderBy: { startDate: "asc" },
    }),
  ]);

  if (memberships.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-20 text-center">
        <p className="text-shuttle">{t("no_plan")}</p>
        <Link href="/plans" className="kc-btn-gold mt-6">{t("choose_plan")}</Link>
      </main>
    );
  }

  // A member can hold several plans. The dashboard shows one at a time; ?plan=<id> picks which.
  const membership = memberships.find((m) => m.id === searchParams.plan) ?? memberships[0];
  const { plan, schedule } = membership;
  const paid = schedule.filter((s) => s.status === "PAID").length;
  const pending = schedule.filter((s) => s.status === "PENDING_VERIFICATION").length;
  const remaining = schedule.filter((s) => s.status === "DUE").length;
  const months = schedule.length;
  const pct = Math.round((paid / months) * 100);
  const monthly = monthlyPaise(plan.totalAmount, months);
  const memberCode = `KC-${membership.startDate.getFullYear()}-${membership.id.slice(-4).toUpperCase()}`;
  const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  const notices: Record<string, string> = {
    payments_closed: t("pay_closed"),
    invalid_utr: "Enter a valid UTR / reference number.",
    invalid_mobile: "Enter a valid 10-digit mobile number.",
    invalid_reference: "Enter the mobile number used for payment, or the UTR / reference number.",
    invalid_screenshot: "Upload a JPG, PNG or WEBP screenshot up to 5 MB.",
    upload_failed: "The screenshot could not be uploaded. Please try again.",
    utr_used: "This UTR was already used.",
    not_payable: "This month cannot be paid right now.",
    already_joined: "You have already joined this plan.",
    invalid_plan: "This plan is not available.",
  };

  // Each month's label and date text, worked out here so the tracker only displays them.
  const items: TrackerItem[] = schedule.map((s) => {
    const isKc = s.status === "KC_PAYS";
    const isPaid = s.status === "PAID";
    const label =
      s.status === "PAID" ? (ta ? "செலுத்தியது" : "Paid")
      : s.status === "PENDING_VERIFICATION" ? (ta ? "ஆய்வில்" : "Under review")
      : s.status === "KC_PAYS" ? (ta ? "KC செலுத்தும்" : "Paid by KC")
      : (ta ? "நிலுவை" : "Pending");
    const dateText = isKc
      ? (ta ? `${s.monthNo}-ஆம் மாதம் இலவசம்` : `${s.monthNo}th Month Free`)
      : isPaid && s.paidAt
      ? fmtDate(s.paidAt)
      : ""; // No due date shown: members can pay any day in the month.
    return { monthNo: s.monthNo, status: s.status as TrackerItem["status"], amountPaise: s.amountPaise, label, dateText };
  });

  return (
    <main className="mx-auto max-w-[1232px] space-y-8 px-6 py-12">
      {searchParams.submitted && (
        <p className="rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section p-4 text-sm text-gold">{t("pending_msg")}</p>
      )}
      {searchParams.joined && (
        <p className="rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section p-4 text-sm text-gold">
          {ta ? "புதிய சீட்டு திட்டத்தில் சேர்ந்தீர்கள்." : "You have joined the new chit plan."}
        </p>
      )}
      {searchParams.error && (
        <p className="rounded-[12px] ring-1 ring-red-500/30 shadow-sm bg-red-50 p-4 text-sm">
          {notices[searchParams.error] ?? "Something went wrong."}
        </p>
      )}

      {/* Welcome: a colour band so the page is not all white */}
      <div className="flex flex-col gap-4 rounded-[24px] bg-ad-band p-7 text-white shadow-card md:flex-row md:items-start md:justify-between md:p-9">
        <div>
          <h1 className="font-serif text-4xl font-bold text-white">
            {ta ? `வரவேற்கிறோம், ${user?.name ?? ""}` : `Welcome, ${user?.name ?? ""}`}
          </h1>
          <p className="mt-2 text-sm text-white/80">
            Member ID: {memberCode} • {ta ? plan.nameTa : plan.nameEn} {ta ? "உறுப்பினர்" : "Member"}
          </p>
        </div>
        <Link href="/plans" className="kc-btn-ghost self-start">
          <Icon name="workspace_premium" className="text-gold text-[16px]" />
          {ta ? "அனைத்து சீட்டு திட்டங்கள்" : "Browse All Chit Plans"}
        </Link>
      </div>

      {/* Plan switcher: one button per plan the member has joined */}
      {memberships.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {memberships.map((m) => {
            const active = m.id === membership.id;
            return (
              <Link
                key={m.id}
                href={`/dashboard?plan=${m.id}`}
                aria-current={active ? "page" : undefined}
                className={active ? "kc-btn-gold" : "kc-btn-ghost"}
              >
                {ta ? m.plan.nameTa : m.plan.nameEn}
              </Link>
            );
          })}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric
          label={ta ? "தேர்ந்த சீட்டு திட்டம்" : "Selected Chit Plan"}
          value={ta ? plan.nameTa : plan.nameEn}
          sub={plan.badge ?? ""}
          highlight
          serif
        />
        <Metric
          label={ta ? "மொத்த திட்டத் தொகை" : "Total Plan Amount"}
          value={`₹${plan.totalAmount.toLocaleString("en-IN")}`}
          sub={ta ? `மொத்த காலம்: ${months} மாதங்கள்` : `Total Duration: ${months} Months`}
          serif
        />
        <Metric
          label={ta ? "மாதத் தவணை" : "Monthly Contribution"}
          value={formatINR(monthly)}
          sub={ta ? `${months}-ஆம் மாதம் KC செலுத்தும்` : `${months}th month paid by KC`}
          serif
        />
        <Metric
          label={ta ? "முடிந்த மாதங்கள்" : "Months Completed"}
          value={`${paid} / ${months}`}
          sub={`${months - paid} ${ta ? "மாதங்கள் நிலுவை" : "Months Pending"}`}
          serif
        />
      </div>

      {/* 12-month tracker for the selected plan */}
      <section className="kc-card p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold">{ta ? `${months} மாத பணம் செலுத்தல் கண்காணிப்பு` : `${months}-Month Payment Tracker`}</h2>
            <p className="mt-1 text-sm text-shuttle">
              {paid} {ta ? `இல் ${months} மாதங்கள் முடிந்தது` : `of ${months} Months Completed`} • {pending + remaining}{" "}
              {ta ? "மாதங்கள் நிலுவை" : "Months Pending"} {ta ? "" : "(Verified by KC Administration)"}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full ring-1 ring-black/5 shadow-sm bg-section px-4 py-2 text-xs font-semibold text-gold">
            <Icon name="verified_user" className="text-[16px]" />
            {ta ? "நிர்வாகம் சரிபார்த்தது" : "Admin-Verified Ledger"}
          </span>
        </div>

        <div className="mt-6">
          <div className="h-3 w-full overflow-hidden rounded-full bg-section ring-1 ring-black/5 shadow-sm">
            <div className="h-full rounded-full bg-gold-gradient" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-xs text-shuttle">
            <span>{pct}% {ta ? "முடிந்தது" : "Completed"}</span>
            <span>
              {paid} {ta ? "செலுத்தியது" : "Paid"} • {pending} {ta ? "சரிபார்ப்பில்" : "Under verification"} • {remaining} {ta ? "நிலுவை" : "Pending"}
            </span>
          </div>
        </div>

        <div className="mt-8">
          <PaymentTracker
            items={items}
            ta={ta}
            paymentsEnabled={config.paymentsEnabled}
            membershipId={membership.id}
          />
        </div>

        {!config.paymentsEnabled && (
          <p className="mt-6 text-center text-xs text-shuttle">{t("pay_closed")}</p>
        )}
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
  sub,
  highlight,
  serif,
}: {
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
  serif?: boolean;
}) {
  return (
    <div className={`kc-card p-5 ${highlight ? "ring-2 ring-gold/50" : ""}`}>
      <p className="text-xs text-gold">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${serif ? "font-serif" : ""}`}>{value}</p>
      <p className="mt-2 text-xs text-shuttle">{sub}</p>
    </div>
  );
}
