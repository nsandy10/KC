import Link from "next/link";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/i18n";
import { getCms } from "@/lib/cms";
import { planBenefits } from "@/lib/planBenefits";
import Icon from "@/components/Icon";

// Used only until an admin saves terms in Admin → CMS.
const DEFAULT_TERMS_EN = ["Amount can be paid any date in month."];
const DEFAULT_TERMS_TA = ["ஒவ்வொரு மாதத்தின் எந்த தேதியிலும் தொகையைச் செலுத்தலாம்."];

function splitPoints(text: string | undefined): string[] {
  return (text ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default async function TermsPage({ searchParams }: { searchParams: { plan?: string } }) {
  const ta = getLocale() === "ta";
  const plan = searchParams.plan ? await db.chitPlan.findUnique({ where: { id: searchParams.plan } }) : null;
  const joinHref = plan ? `/join/${plan.id}` : "/login";

  // Terms come from the admin CMS (keys terms_en / terms_ta, one point per line).
  const cms = await getCms(["terms_en", "terms_ta"]);
  const saved = splitPoints(ta ? cms.terms_ta : cms.terms_en);
  const points = saved.length > 0 ? saved : ta ? DEFAULT_TERMS_TA : DEFAULT_TERMS_EN;

  return (
    <main className="mx-auto max-w-[760px] px-6 pb-20 pt-16">
      {/* Plan heading */}
      <h1 className="font-serif text-4xl font-bold text-gold md:text-5xl">
        {plan
          ? `${ta ? plan.nameTa : plan.nameEn} – ₹${plan.totalAmount.toLocaleString("en-IN")}`
          : ta
          ? "சீட்டு திட்டங்கள்"
          : "Chit Plans"}
      </h1>

      {/* Benefits: the highlight of this page */}
      {plan && (
        <section className="kc-card mt-8 p-8">
          <p className="kc-eyebrow">{ta ? "திட்ட நன்மைகள்" : "Plan benefits"}</p>
          <ul className="mt-5 space-y-4 text-base">
            {planBenefits(plan, ta).map((b) => (
              <li
                key={b.text}
                className={`flex items-center gap-3 ${b.highlight ? "rounded-xl bg-gold-soft px-3 py-2 font-semibold text-gold ring-1 ring-gold/30" : "text-shuttle"}`}
              >
                <Icon name="check_circle" className="text-gold text-[20px]" />
                {b.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Terms: smaller and quieter, below the benefits */}
      <section className="mt-12 rounded-2xl bg-section p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-shuttle">
          {ta ? "விதிமுறைகள் & நிபந்தனைகள்" : "Terms & Conditions"}
        </p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-shuttle marker:text-shuttle">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ol>
      </section>

      <div className="mt-10 flex justify-end">
        <Link href={joinHref} className="kc-btn-gold">
          Join/Pay
        </Link>
      </div>
    </main>
  );
}
