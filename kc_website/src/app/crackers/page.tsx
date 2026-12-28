import { db } from "@/lib/db";
import { getLocale } from "@/lib/i18n";
import Icon from "@/components/Icon";
import CrackerSelector, { type CatalogueGroup } from "@/components/CrackerSelector";
import { getSession } from "@/lib/session";
import { getCms } from "@/lib/cms";

// Shown until real products are imported from the admin catalogue page.
const placeholders = [
  { name: "30cm Gold Electric Sparklers", desc: "Low-smoke golden sparklers crafted for family celebrations.", icon: "auto_awesome", tag: "Sparklers" },
  { name: "KC Royal 25-Shot Repeater", desc: "Vibrant golden aerial bursts with crisp night-sky illumination.", icon: "celebration", tag: "Aerials" },
  { name: "KC Heritage 35-Item Box", desc: "Curated festive assortment of sparklers, pots, and aerials.", icon: "redeem", tag: "Gift Boxes" },
];

function slugOf(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default async function CataloguePage({ searchParams }: { searchParams: { q?: string } }) {
  const ta = getLocale() === "ta";

  // Orders go to the same WhatsApp number as the site's enquiry button (CMS key contact_whatsapp).
  const cms = await getCms(["contact_whatsapp"]);
  const orderWhatsApp = (cms.contact_whatsapp ?? "").replace(/\D/g, "");

  // A logged-in member's name and mobile were given at registration, so the order only asks for the address.
  // The lookup is wrapped in try/catch so a database error falls back to the full details form.
  const session = await getSession();
  let member: { name: string; mobile: string } | null = null;
  if (session) {
    try {
      const u = await db.user.findUnique({ where: { id: session.userId }, select: { name: true, mobile: true } });
      if (u) member = { name: u.name ?? "", mobile: u.mobile ?? "" };
    } catch (e) {
      console.error("Member lookup failed", e);
    }
  }

  // A database error should show the empty state, not crash the page.
  let rows: Array<{
    id: string; code: string; nameEn: string; nameTa: string | null; category: string | null;
    pricePaise: number | null; listPricePaise: number | null; stock: number | null;
  }> = [];
  try {
    rows = await db.product.findMany({ where: { active: true }, orderBy: { code: "asc" } });
  } catch (e) {
    console.error("Catalogue load failed", e);
  }

  const q = (searchParams.q ?? "").trim().toLowerCase();
  const filtered = rows.filter(
    (p) =>
      !q ||
      p.nameEn.toLowerCase().includes(q) ||
      (p.nameTa ?? "").toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      (p.category ?? "").toLowerCase().includes(q),
  );

  // Group by category, in the order the products were imported (the price list's order).
  const byCategory = new Map<string, CatalogueGroup>();
  for (const p of filtered) {
    const name = p.category ?? "Other";
    if (!byCategory.has(name)) byCategory.set(name, { name, slug: slugOf(name), items: [] });
    byCategory.get(name)!.items.push({
      id: p.id,
      code: p.code,
      name: p.nameEn,
      nameTa: p.nameTa,
      listPaise: p.listPricePaise,
      offerPaise: p.pricePaise,
      stock: p.stock,
    });
  }
  const groups = Array.from(byCategory.values());

  return (
    <main className="mx-auto max-w-[1232px] space-y-8 px-6 py-12">
      {rows.length === 0 && (
        <section className="grid items-center gap-8 rounded-[24px] bg-ad-band p-8 text-white shadow-card md:grid-cols-2 md:p-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-ad-gold ring-1 ring-white/20">
              <Icon name="auto_awesome" className="text-ad-gold text-[14px]" />
              KC – Kanagu Crackers
            </span>
            <h1 className="mt-6 font-serif text-4xl font-bold leading-tight text-white md:text-5xl">
              {ta ? "விரைவில் ஏதோ ஒன்று வருகிறது!" : "Something Exciting is Coming Soon!"}
            </h1>
            <p className="mt-4 text-white/80">
              {ta
                ? "உங்கள் கொண்டாட்டங்களுக்காக ஒரு அற்புதமான பட்டாசு தொகுப்பைத் தயார் செய்கிறோம். காத்திருங்கள்!"
                : "We are preparing an exciting crackers collection for your celebrations. Stay tuned!"}
            </p>
          </div>
          <div className="overflow-hidden rounded-[18px] bg-section shadow-sm">
            <img src="/images/coming-soon.svg" alt="" className="block h-[260px] w-full object-contain" />
          </div>
        </section>
      )}

      <section className="kc-card p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold">
              {ta ? "பட்டாசு பட்டியல்" : "Crackers Catalogue"}
            </h2>
            <p className="mt-1 text-sm text-shuttle">
              {ta
                ? "வகை வாரியாகப் பொருட்களைத் தேர்ந்தெடுங்கள். மொத்தத் தொகை கீழே தானாகக் கணக்கிடப்படும்."
                : "Pick the items by category. The totals below update automatically."}
            </p>
          </div>
          {rows.length > 0 && (
            <form className="flex flex-wrap gap-3">
              <input
                name="q"
                defaultValue={searchParams.q ?? ""}
                placeholder={ta ? "பட்டாசுகளைத் தேடு..." : "Search crackers..."}
                className="rounded-[10px] ring-1 ring-black/10 shadow-sm bg-page px-4 py-2.5 text-sm text-ink placeholder:text-shuttle focus:ring-2 focus:ring-gold/40 focus:outline-none"
              />
              <button className="kc-btn-ghost">{ta ? "தேடு" : "Search"}</button>
            </form>
          )}
        </div>

        <div className="mt-8">
          {rows.length === 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {placeholders.map((p) => (
                <div key={p.name} className="rounded-[18px] bg-page/60 p-5 ring-1 ring-black/5 shadow-sm">
                  <div className="flex h-[150px] items-center justify-center rounded-[12px] bg-section ring-1 ring-black/5 shadow-sm blur-[1.5px]">
                    <Icon name={p.icon} className="text-gold text-[44px]" />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-full bg-section px-2.5 py-1 text-[10px] text-shuttle">{p.tag}</span>
                    <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-semibold text-gold">{ta ? "விரைவில்" : "Upcoming"}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-semibold blur-[1px]">{p.name}</h3>
                  <p className="mt-1 text-xs text-shuttle blur-[1px]">{p.desc}</p>
                </div>
              ))}
            </div>
          ) : groups.length === 0 ? (
            <p className="text-center text-shuttle">{ta ? "பொருட்கள் எதுவும் கிடைக்கவில்லை." : "No products match your search."}</p>
          ) : (
            <CrackerSelector groups={groups} ta={ta} orderWhatsApp={orderWhatsApp} member={member} />
          )}
        </div>
      </section>
    </main>
  );
}
