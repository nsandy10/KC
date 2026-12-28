import Link from "next/link";
import { getT, getLocale } from "@/lib/i18n";
import Icon from "@/components/Icon";
import HeroFireworks from "@/components/HeroFireworks";
import BackgroundBursts from "@/components/BackgroundBursts";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

export default async function Home() {
  const t = getT();
  const ta = getLocale() === "ta";
  // The Coming Soon badge shows only while the catalogue has no active products.
  const hasCatalogue = await db.product.count({ where: { active: true } }).then((n) => n > 0).catch(() => false);

  // Signed-in members see their own plans here. Visitors see nothing extra.
  const session = await getSession();
  const myPlans = session?.role === "MEMBER"
    ? await db.membership.findMany({
        where: { userId: session.userId, status: "ACTIVE" },
        include: { plan: true, schedule: true },
        orderBy: { startDate: "asc" },
      })
    : [];

  return (
    <main className="relative overflow-hidden">
      <BackgroundBursts />
      {/* Soft gold glow behind the hero for depth */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[560px] bg-[radial-gradient(ellipse_at_top,rgba(217,182,110,0.22),rgba(255,255,255,0)_60%)]" />
      {/* Hero: deep navy-violet band taken from the logo, so the fireworks stand out */}
      <div className="bg-ad-band">
      <section className="mx-auto grid max-w-[1280px] items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-ad-gold ring-1 ring-white/20">
            <Icon name="auto_awesome" className="text-ad-gold text-[14px]" />
            {ta ? "KC – கனகு பட்டாசு • நிறுவப்பட்ட கொண்டாட்ட பிராண்ட்" : "KC – Kanagu Crackers • Established Celebration Brand"}
          </div>
          <h1 className="mt-6 max-w-xl font-serif text-5xl font-bold leading-[1.15] tracking-tight text-white md:text-6xl">
            {t("hero_title")}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80">{t("hero_sub")}</p>
        </div>
        <HeroFireworks />
      </section>
      </div>

      {myPlans.length > 0 && (
        <section className="mx-auto max-w-[1232px] px-6">
          <div className="kc-card p-6 md:p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-semibold">{ta ? "என் திட்டங்கள்" : "My Plans"}</h2>
              <Link href="/dashboard" className="kc-link text-sm font-semibold text-gold">
                {ta ? "டாஷ்போர்டு" : "Dashboard"}
                <span className="kc-arrow">→</span>
              </Link>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {myPlans.map((m) => {
                const paid = m.schedule.filter((s) => s.status === "PAID").length;
                const months = m.schedule.length;
                const pct = Math.round((paid / months) * 100);
                return (
                  <Link
                    key={m.id}
                    href={`/dashboard?plan=${m.id}`}
                    className="kc-card-action block rounded-[16px] bg-section p-5 shadow-sm ring-1 ring-black/5"
                  >
                    <p className="font-serif text-xl font-semibold">{ta ? m.plan.nameTa : m.plan.nameEn}</p>
                    <p className="mt-1 text-xs text-shuttle">
                      {paid} / {months} {ta ? "மாதங்கள் முடிந்தது" : "months completed"}
                    </p>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-page ring-1 ring-black/5">
                      <div className="h-full rounded-full bg-gold-gradient" style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Two offer cards, placed below the hero with normal spacing */}
      <section className="mx-auto mb-24 mt-12 grid max-w-[1232px] gap-8 px-6 md:mt-16 md:grid-cols-2">
        <OfferCard
          accent="bg-gold-gradient"
          href="/plans"
          image="/images/pattasu-chit.svg"
          title={ta ? "பட்டாசு சீட்டு" : "Pattasu Chit"}
          body={
            ta
              ? "உங்களுக்கு ஏற்ற சீட்டு திட்டத்தைத் தேர்ந்தெடுத்து பிரத்யேக உறுப்பினர் நன்மைகளைப் பெறுங்கள்."
              : "Choose your preferred chit plan and enjoy exclusive membership benefits."
          }
          cta={ta ? "திட்டங்களைப் பார்க்க" : "Explore Plans"}
        />
        <OfferCard
          accent="bg-kc-stripe"
          href="/crackers"
          image="/images/crackers-collection.svg"
          title={ta ? "பட்டாசு பட்டியல்" : "Crackers Catalogue"}
          body={
            ta
              ? "ஒவ்வொரு கொண்டாட்டத்திற்கும் எங்கள் பட்டாசு பட்டியலைக் கண்டறியுங்கள்."
              : "Discover our crackers collection for every celebration."
          }
          cta={ta ? "பட்டியலைப் பார்க்க" : "Explore Catalogue"}
          badge={hasCatalogue ? undefined : ta ? "விரைவில்" : "Coming Soon"}
        />
      </section>
    </main>
  );
}

function OfferCard({
  href,
  image,
  title,
  body,
  cta,
  badge,
  accent,
}: {
  accent: string;
  href: string;
  image: string;
  title: string;
  body: string;
  cta: string;
  badge?: string;
}) {
  return (
    <Link href={href} className="kc-card-action group relative flex flex-col gap-6 overflow-hidden p-8">
      <span aria-hidden className={`absolute inset-x-0 top-0 h-1.5 ${accent}`} />
      <div className="kc-zoom overflow-hidden rounded-[18px] bg-section shadow-sm">
        <img src={image} alt="" className="block h-[240px] w-full object-contain" />
      </div>
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-serif text-[28px] font-semibold">{title}</h2>
        {badge && (
          <span className="rounded-full ring-1 ring-black/5 shadow-sm bg-gold-soft px-3 py-1 text-[11px] font-semibold text-gold">
            {badge}
          </span>
        )}
      </div>
      <p className="text-base leading-relaxed text-shuttle">{body}</p>
      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="text-sm font-semibold text-gold">{cta}</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-gradient transition group-hover:scale-105">
          <Icon name="arrow_forward" className="text-navy text-[18px]" />
        </span>
      </div>
    </Link>
  );
}
