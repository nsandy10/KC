import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { getLocale } from "@/lib/i18n";
import { formatINR, monthlyPaise } from "@/lib/money";
import { joinPlanAction } from "@/app/actions/membership";
import Icon from "@/components/Icon";

// Confirmation before a member joins a plan. Visitors who are not signed in go to login first.
export default async function JoinPage({ params }: { params: { planId: string } }) {
  const session = await getSession();
  if (!session) redirect(`/login?plan=${params.planId}`);
  if (session.role === "ADMIN") redirect("/admin");
  const ta = getLocale() === "ta";

  const plan = await db.chitPlan.findUnique({ where: { id: params.planId } });
  if (!plan || !plan.active) redirect("/plans");

  const existing = await db.membership.findFirst({
    where: { userId: session.userId, planId: plan.id, status: "ACTIVE" },
  });
  const monthly = formatINR(monthlyPaise(plan.totalAmount));

  return (
    <main className="mx-auto max-w-[720px] space-y-8 px-6 py-12">
      <section className="kc-card p-7 md:p-9">
        <p className="kc-eyebrow">{ta ? "புதிய சீட்டு திட்டம்" : "New chit plan"}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold">{ta ? plan.nameTa : plan.nameEn}</h1>
        <p className="mt-4 font-serif text-3xl font-bold text-gold">₹{plan.totalAmount.toLocaleString("en-IN")}</p>
        <p className="mt-2 text-sm text-shuttle">
          {ta
            ? `மாதத் தவணை ${monthly} × 11 மாதங்கள்; 12-ஆம் மாதம் KC செலுத்தும்.`
            : `${monthly} × 11 months. The 12th month is paid by KC.`}
        </p>

        {existing ? (
          <p className="mt-8 rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section p-4 text-sm text-gold">
            {ta ? "இந்தத் திட்டத்தில் நீங்கள் ஏற்கனவே சேர்ந்துள்ளீர்கள்." : "You have already joined this plan."}
          </p>
        ) : (
          <form action={joinPlanAction} className="mt-8">
            <input type="hidden" name="planId" value={plan.id} />
            <button type="submit" className="kc-btn-gold w-full">
              <Icon name="workspace_premium" className="text-[18px]" />
              {ta ? "இந்தத் திட்டத்தில் சேருங்கள்" : "Join this plan"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
