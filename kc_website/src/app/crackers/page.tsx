import { db } from "@/lib/db";
import { getLocale } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import Icon from "@/components/Icon";

type Product = {
  id: string;
  code: string;
  nameEn: string;
  nameTa: string | null;
  category: string | null;
  pricePaise: number | null;
  stock: number | null;
  imageUrl: string | null;
  imageCredit: string | null;
};

// Shown until real products are uploaded from the admin catalogue page.
const placeholders = [
  { name: "30cm Gold Electric Sparklers", desc: "Low-smoke golden sparklers crafted for family celebrations.", icon: "auto_awesome", tag: "Sparklers" },
  { name: "KC Royal 25-Shot Repeater", desc: "Vibrant golden aerial bursts with crisp night-sky illumination.", icon: "celebration", tag: "Aerials" },
  { name: "KC Heritage 35-Item Box", desc: "Curated festive assortment of sparklers, pots, and aerials.", icon: "redeem", tag: "Gift Boxes" },
];

export default async function CataloguePage({ searchParams }: { searchParams: { q?: string; cat?: string } }) {
  const ta = getLocale() === "ta";

  // A database error should show the empty state, not crash the page.
  let products: Product[] = [];
  try {
    products = await db.product.findMany({ where: { active: true }, orderBy: { nameEn: "asc" } });
  } catch (e) {
    console.error("Catalogue load failed", e);
  }

  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean))) as string[];
  const q = (searchParams.q ?? "").trim().toLowerCase();
  const cat = searchParams.cat ?? "";
  const filtered = products.filter(
    (p) =>
      (!cat || p.category === cat) &&
      (!q || p.nameEn.toLowerCase().includes(q) || (p.nameTa ?? "").includes(q) || p.code.toLowerCase().includes(q)),
  );

  return (
    <main className="mx-auto max-w-[1232px] space-y-8 px-6 py-12">
      {/* Coming-soon hero */}
      <section className="kc-card grid items-center gap-8 p-8 md:grid-cols-2 md:p-10">
        <div>
          <span className="kc-pill">
            <Icon name="auto_awesome" className="text-gold text-[14px]" />
            KC – Kanagu Crackers
          </span>
          <h1 className="mt-6 font-serif text-4xl font-bold leading-tight md:text-5xl">
            {ta ? "விரைவில் ஏதோ ஒன்று வருகிறது!" : "Something Exciting is Coming Soon!"}
          </h1>
          <p className="mt-4 text-shuttle">
            {ta
              ? "உங்கள் கொண்டாட்டங்களுக்காக ஒரு அற்புதமான பட்டாசு தொகுப்பைத் தயார் செய்கிறோம். காத்திருங்கள்!"
              : "We are preparing an exciting crackers collection for your celebrations. Stay tuned!"}
          </p>
        </div>
        <div className="overflow-hidden rounded-[18px] bg-section shadow-sm">
          {/* Export from Figma frame 1:561 as public/images/coming-soon.svg (see README) */}
          <img src="/images/coming-soon.svg" alt="" className="block h-[260px] w-full object-contain" />
        </div>
      </section>

      {/* Catalogue */}
      <section className="kc-card p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold">
              {ta ? "வரவிருக்கும் பட்டாசு பட்டியல்" : "Upcoming Crackers Catalogue"}
            </h2>
            <p className="mt-1 text-sm text-shuttle">
              {ta ? "வெளியிடப்பட்ட பொருட்களைத் தேட, வகைப்படுத்த, விலை மற்றும் கிடைப்பதைப் பார்க்க." : "Prepared for published products with search, category filters, pricing, and availability."}
            </p>
          </div>

          {products.length > 0 && (
            <form className="flex flex-wrap gap-3">
              <input name="q" defaultValue={searchParams.q ?? ""} placeholder={ta ? "பட்டாசுகளைத் தேடு..." : "Search crackers..."} className="rounded-[10px] ring-1 ring-black/10 shadow-sm bg-page px-4 py-2.5 text-sm text-ink placeholder:text-shuttle focus:ring-2 focus:ring-gold/40 focus:outline-none" />
              <select name="cat" defaultValue={cat} className="rounded-[10px] ring-1 ring-black/10 shadow-sm bg-page px-4 py-2.5 text-sm text-ink focus:ring-2 focus:ring-gold/40 focus:outline-none">
                <option value="">{ta ? "அனைத்து வகைகள்" : "All Categories"}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button className="kc-btn-ghost">{ta ? "தேடு" : "Search"}</button>
            </form>
          )}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.length === 0
            ? placeholders.map((p) => (
                <div key={p.name} className="rounded-[18px] ring-1 ring-black/5 shadow-sm bg-page/60 p-5">
                  <div className="flex h-[150px] items-center justify-center rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section blur-[1.5px]">
                    <Icon name={p.icon} className="text-gold text-[44px]" />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-full bg-section px-2.5 py-1 text-[10px] text-shuttle">{p.tag}</span>
                    <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-semibold text-gold">{ta ? "விரைவில்" : "Upcoming"}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-semibold blur-[1px]">{p.name}</h3>
                  <p className="mt-1 text-xs text-shuttle blur-[1px]">{p.desc}</p>
                </div>
              ))
            : filtered.map((p) => (
                <div key={p.id} className="rounded-[18px] ring-1 ring-black/5 shadow-sm bg-page/60 p-5">
                  <div className="flex h-[150px] items-center justify-center overflow-hidden rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt="" className="h-full w-full object-contain" />
                    ) : (
                      <Icon name="celebration" className="text-gold text-[44px]" />
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-full bg-section px-2.5 py-1 text-[10px] text-shuttle">{p.category ?? p.code}</span>
                    {p.stock !== null && (
                      <span className="text-[11px] text-shuttle">{p.stock > 0 ? `${p.stock} ${ta ? "கையிருப்பில்" : "in stock"}` : ta ? "கையிருப்பு இல்லை" : "Out of stock"}</span>
                    )}
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-semibold">{ta && p.nameTa ? p.nameTa : p.nameEn}</h3>
                  {p.pricePaise !== null && <p className="mt-2 font-semibold text-gold">{formatINR(p.pricePaise)}</p>}
                </div>
              ))}
        </div>

        {products.length > 0 && filtered.length === 0 && (
          <p className="mt-8 text-center text-shuttle">{ta ? "பொருட்கள் எதுவும் கிடைக்கவில்லை." : "No products match your search."}</p>
        )}
      </section>
    </main>
  );
}
