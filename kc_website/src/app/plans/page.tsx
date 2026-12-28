import Link from "next/link";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/i18n";
import { planBenefits, planBonus } from "@/lib/planBenefits";
import Icon from "@/components/Icon";
import BonusRibbon from "@/components/BonusRibbon";

// Subtitles from the Figma design, keyed by plan slug.
// accent: the top bar colour for each plan, drawn from the logo palette.
const copy: Record<string, { subEn: string; subTa: string; shots?: boolean; accent: string }> = {
  starter: { subEn: "Essential Family Chit", subTa: "அத்தியாவசிய குடும்ப சீட்டு", accent: "bg-ad-copper" },
  classic: { subEn: "Balanced Household Chit", subTa: "சமநிலை குடும்ப சீட்டு", accent: "bg-gold-gradient" },
  premium: { subEn: "Signature Family Chit", subTa: "சிறப்பு குடும்ப சீட்டு", accent: "bg-ad-maroon" },
  elite: { subEn: "Complimentary Shots Tier", subTa: "இலவச வெடிகள் அடுக்கு", shots: true, accent: "bg-ad-plum" },
  royal: { subEn: "Grand Celebration Tier", subTa: "பெரும் கொண்டாட்ட அடுக்கு", shots: true, accent: "bg-kc-stripe" },
};

// Both badge styles share one font stack and size. Only colors differ.
const badgeBase =
  "inline-flex shrink-0 items-center rounded-full px-3 py-1.5 font-sans text-[11px] font-bold uppercase leading-none tracking-[0.08em]";

export default async function PlansPage() {
  const ta = getLocale() === "ta";
  const plans = await db.chitPlan.findMany({ where: { active: true }, orderBy: { totalAmount: "asc" } });

  return (
    <div>
    <main className="mx-auto max-w-[1280px] px-6 pb-20 pt-16">
      <section className="rounded-[28px] bg-ad-band px-6 py-14 text-center text-white md:px-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ad-gold">{ta ? "பிரத்யேக உறுப்பினர் நன்மைகள்" : "Exclusive member benefits"}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold text-white md:text-5xl">
          {ta ? "உங்கள் கொண்டாட்ட திட்டத்தைத் தேர்ந்தெடுங்கள்" : "Choose Your Celebration Plan"}
        </h1>
        <p className="mt-3 text-white/80">
          {ta ? "KC – கனகு பட்டாசுடன் பிரத்யேக உறுப்பினர் நன்மைகளை அனுபவியுங்கள்." : "Enjoy exclusive membership benefits with KC – Kanagu Crackers."}
        </p>
      </section>

      {/* Offer banner */}
      <div className="kc-card mt-12 flex flex-col items-center gap-8 p-8 md:flex-row md:p-10">
        <div className="shrink-0 overflow-hidden rounded-[18px] bg-section shadow-sm md:w-[260px]">
          <img src="/images/pattasu-chit.svg" alt="" className="block h-[220px] w-full object-contain" />
        </div>
        <div>
          <span className="kc-pill">
            <Icon name="redeem" className="text-gold text-[14px]" />
            {ta ? "KC சிறப்பு சீட்டு சலுகை" : "KC Signature Chit Privilege"}
          </span>
          <h2 className="mt-5 font-sans text-3xl font-extrabold uppercase leading-tight tracking-tight text-gold md:text-4xl">
            {ta ? "11 மாதங்கள் செலுத்துங்கள். 12-ஆம் மாதம் எங்களால் செலுத்தப்படும்!" : <>Pay for 11 months. Get the 12<sup className="ml-0.5 text-[0.55em] font-bold">th</sup> month paid by us!</>}
          </h2>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => {
          const c = copy[p.slug] ?? { subEn: "", subTa: "", accent: "bg-gold-gradient" };
          const bonus = planBonus(p.slug, ta);
          const badgeLower = (p.badge ?? "").toLowerCase();
          // "12 months" is already shown in the plan details, so it is not shown as a corner badge.
          const showBadge = !!p.badge && !/12\s*months?/i.test(p.badge);
          // Any "exclusive" or "popular" badge uses the same filled gold style.
          const isFilled = badgeLower.includes("exclusive") || badgeLower.includes("popular");

          return (
            <div key={p.id} className="kc-card relative flex flex-col overflow-hidden p-7">
              <span aria-hidden className={`absolute inset-x-0 top-0 h-1.5 ${c.accent}`} />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-2xl font-semibold">{ta ? p.nameTa : p.nameEn}</h3>
                  <p className="mt-1 font-sans text-xs text-shuttle">{ta ? c.subTa : c.subEn}</p>
                </div>
                {showBadge && (
                  <span
                    className={`${badgeBase} ${
                      isFilled ? "bg-gold text-navy" : "ring-1 ring-black/5 shadow-sm bg-gold-soft text-gold"
                    }`}
                  >
                    {p.badge}
                  </span>
                )}
              </div>

              <div className="mt-6 rounded-2xl bg-section py-5 px-4">
                <p className="font-serif text-5xl font-bold text-gold">₹{p.totalAmount.toLocaleString("en-IN")}</p>
                <p className="mt-1 font-sans text-xs text-shuttle">{ta ? "மொத்த கொண்டாட்ட மதிப்பு" : "Total Celebration Value"}</p>
                {c.shots && p.shotsFree > 0 && (
                  <span className={`${badgeBase} mt-3 gap-1.5 ring-1 ring-black/5 shadow-sm bg-gold-soft text-gold`}>
                    <Icon name="celebration" className="text-[14px]" />
                    {p.shotsFree} {ta ? "shot இலவசம்" : "Shot Free"}
                  </span>
                )}
              </div>

              {bonus && (
                <div className="mt-6">
                  <BonusRibbon text={bonus} ta={ta} />
                </div>
              )}

              <ul className="mt-5 flex-1 space-y-3 text-sm">
                {planBenefits(p, ta).map((b) => (
                  <Feature key={b.text} text={b.text} />
                ))}
              </ul>

              <Link href={`/terms?plan=${p.id}`} className="kc-btn-gold mt-7 w-full">
                {ta ? "இப்போதே சேருங்கள்" : "Join Now"}
                <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
            </div>
          );
        })}
      </div>
    </main>
    </div>
  );
}

function Feature({ text, highlight }: { text: string; highlight?: boolean }) {
  return (
    <li className={`flex items-center gap-3 ${highlight ? "rounded-xl bg-gold-soft px-3 py-2 font-semibold text-gold ring-1 ring-gold/30" : "text-shuttle"}`}>
      <Icon name="check_circle" className="text-gold text-[18px]" />
      {text}
    </li>
  );
}
