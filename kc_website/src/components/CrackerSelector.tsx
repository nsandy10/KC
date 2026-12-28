"use client";

import { useMemo, useState } from "react";
import { formatINR } from "@/lib/money";

export type CatalogueItem = {
  id: string;
  code: string;
  name: string;
  nameTa: string | null;
  listPaise: number | null;
  offerPaise: number | null;
  stock: number | null;
};
export type CatalogueGroup = { name: string; slug: string; items: CatalogueItem[] };
type Customer = { name: string; mobile: string; address: string };

const ROUND_STEPS = [5000, 10000]; // ₹50 and ₹100, in paise

// Each category is a whole pastel block: a band for the heading, a section, and product cards in the same family.
// Light, rich category colours. Each category has its own section, heading band, cards and dark text in the same hue.
const PASTEL = [
  { section: "bg-[#F6C9D3]", band: "bg-[#EFA3B5]", card: "bg-[#F9DBE2]", border: "border-[#D9758C]", text: "text-[#5C1424]", title: "text-[#5C1424]", chip: "bg-[#EFA3B5] text-[#5C1424]" },
  { section: "bg-[#BFE8D6]", band: "bg-[#8ED3B5]", card: "bg-[#D4F2E5]", border: "border-[#4FAE87]", text: "text-[#123A30]", title: "text-[#123A30]", chip: "bg-[#8ED3B5] text-[#123A30]" },
  { section: "bg-[#BCDDF5]", band: "bg-[#8CC4EC]", card: "bg-[#D3EAFA]", border: "border-[#4E9BD6]", text: "text-[#17395E]", title: "text-[#17395E]", chip: "bg-[#8CC4EC] text-[#17395E]" },
  { section: "bg-[#F8E0A6]", band: "bg-[#F0C866]", card: "bg-[#FCEDC4]", border: "border-[#D9A22E]", text: "text-[#5A4010]", title: "text-[#5A4010]", chip: "bg-[#F0C866] text-[#5A4010]" },
  { section: "bg-[#D9CCF3]", band: "bg-[#BBA6E6]", card: "bg-[#E8E0FA]", border: "border-[#957BCF]", text: "text-[#3A2466]", title: "text-[#3A2466]", chip: "bg-[#BBA6E6] text-[#3A2466]" },
  { section: "bg-[#B6E3E6]", band: "bg-[#7FCBD1]", card: "bg-[#D0F0F2]", border: "border-[#3FA3AD]", text: "text-[#0F4448]", title: "text-[#0F4448]", chip: "bg-[#7FCBD1] text-[#0F4448]" },
  { section: "bg-[#F0BDE8]", band: "bg-[#E290D6]", card: "bg-[#F8D9F3]", border: "border-[#C25DB8]", text: "text-[#5A1A4D]", title: "text-[#5A1A4D]", chip: "bg-[#E290D6] text-[#5A1A4D]" },
  { section: "bg-[#FBCBA5]", band: "bg-[#F4A96B]", card: "bg-[#FDE0C8]", border: "border-[#DF7E3C]", text: "text-[#5A2A10]", title: "text-[#5A2A10]", chip: "bg-[#F4A96B] text-[#5A2A10]" },
];

// The order as a table for WhatsApp, with the customer's name, mobile and address above it.
// The table sits in a ``` block so WhatsApp shows it monospaced.
function buildOrderMessage(
  lines: CatalogueItem[],
  qty: Record<string, number>,
  totals: { before: number; after: number; saved: number },
  cust: Customer,
): string {
  const rs = (paise: number) => `Rs. ${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  const num = (paise: number) => String((paise / 100).toFixed(2)).replace(/\.00$/, "");
  const pad = (v: string, n: number) => v.padEnd(n);
  const padL = (v: string, n: number) => v.padStart(n);
  const head = `${pad("No", 3)} ${pad("Item", 26)} ${padL("Qty", 4)} ${padL("Rate", 7)} ${padL("Amount", 9)}`;
  const rule = "-".repeat(head.length);
  const body = lines.map((it, i) => {
    const n = qty[it.id] ?? 0;
    const offer = it.offerPaise ?? 0;
    return `${pad(String(i + 1), 3)} ${pad(it.name.slice(0, 26), 26)} ${padL(String(n), 4)} ${padL(num(offer), 7)} ${padL(num(offer * n), 9)}`;
  });
  return [
    "*KC - Kanagu Crackers: new order*",
    `Name: ${cust.name}`,
    `Mobile: ${cust.mobile}`,
    `Address: ${cust.address.replace(/\s*\n\s*/g, ", ")}`,
    `Time: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
    "",
    "```",
    head,
    rule,
    ...body,
    rule,
    "```",
    "",
    `Total before offer: ${rs(totals.before)}`,
    `Total after offer: ${rs(totals.after)}`,
    `You save: ${rs(totals.saved)}`,
  ].join("\n");
}

// Lists products by category, takes the quantities, shows the totals, and reviews the order.
export default function CrackerSelector({
  groups,
  ta,
  orderWhatsApp,
  member,
}: {
  groups: CatalogueGroup[];
  ta: boolean;
  orderWhatsApp: string;
  // Set when the member is logged in: their name and mobile were given at registration.
  member: { name: string; mobile: string } | null;
}) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [review, setReview] = useState(false);
  // Round-off step, shown only after Confirm order is pressed.
  const [rounding, setRounding] = useState(false);
  // The round amount the member chose from the round-off step.
  const [goal, setGoal] = useState<number | null>(null);
  // Name, mobile and address step, shown last.
  const [details, setDetails] = useState(false);
  const [cust, setCust] = useState<Customer>({ name: member?.name ?? "", mobile: member?.mobile ?? "", address: "" });
  const [custError, setCustError] = useState<string | null>(null);
  // Round-off hint in the review popup: hovering the final price shows a small box, and hovering that box shows the items.
  const [hovPrice, setHovPrice] = useState(false);
  const [hovBox, setHovBox] = useState(false);

  const all = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  const totals = useMemo(() => {
    let count = 0;
    let before = 0;
    let after = 0;
    for (const it of all) {
      const n = qty[it.id] ?? 0;
      if (!n || it.offerPaise === null) continue;
      const offer = it.offerPaise;
      const list = it.listPaise ?? offer;
      count += n;
      before += n * list;
      after += n * offer;
    }
    return { count, before, after, saved: before - after };
  }, [qty, all]);

  const lines = useMemo(() => all.filter((it) => (qty[it.id] ?? 0) > 0 && it.offerPaise !== null), [qty, all]);

  // Round up in steps of 50. If no item combination lands exactly on the nearest 50, try the next 50, and so on.
  const hintSearch = useMemo(() => {
    const amount = totals.after;
    if (totals.count === 0) {
      return { target: amount, remaining: 0, pairs: [] as Array<[CatalogueItem, CatalogueItem]>, singles: [] as CatalogueItem[] };
    }
    const avail = all.filter((it) => it.offerPaise !== null && it.offerPaise > 0 && (qty[it.id] ?? 0) < (it.stock ?? 999));
    // The next 50 strictly above the amount: 616 -> 650, 658 -> 700, 180 -> 200.
    const base = (Math.floor(amount / 5000) + 1) * 5000; // paise
    for (let step = 0; step < 20; step++) {
      const target = base + step * 5000;
      const rem = target - amount;
      const singles = avail.filter((it) => it.offerPaise === rem).slice(0, 30);
      const pairs: Array<[CatalogueItem, CatalogueItem]> = [];
      for (let i = 0; i < avail.length && pairs.length < 30; i++) {
        for (let j = i + 1; j < avail.length && pairs.length < 30; j++) {
          if ((avail[i].offerPaise ?? 0) + (avail[j].offerPaise ?? 0) === rem) pairs.push([avail[i], avail[j]]);
        }
      }
      if (singles.length > 0 || pairs.length > 0) return { target, remaining: rem, pairs, singles };
    }
    return { target: base, remaining: base - amount, pairs: [] as Array<[CatalogueItem, CatalogueItem]>, singles: [] as CatalogueItem[] };
  }, [totals.after, totals.count, all, qty]);
  const hintTarget = hintSearch.target;
  const hintRemaining = hintSearch.remaining;
  const hintOptions = { pairs: hintSearch.pairs, singles: hintSearch.singles };

  function setQ(id: string, stock: number | null, next: number) {
    const max = stock ?? 999;
    const v = Math.max(0, Math.min(max, next));
    setQty((prev) => {
      const copy = { ...prev };
      if (v === 0) delete copy[id];
      else copy[id] = v;
      return copy;
    });
  }

  // Confirm: round up first if the total is not a round amount, otherwise go straight to the details step.
  function confirmOrder() {
    if (totals.after % 5000 !== 0) {
      setGoal(null);
      setRounding(true);
    } else {
      setReview(false);
      setDetails(true);
    }
  }

  function finishRounding() {
    setRounding(false);
    setGoal(null);
    setReview(false);
    setDetails(true);
  }

  const after = totals.after;
  const roundTargets = Array.from(new Set(ROUND_STEPS.map((step) => Math.ceil(after / step) * step)));
  const remaining = goal === null ? 0 : goal - after;

  // Items that fill the remaining amount: exact pairs, and single items that fit under it.
  const fillOptions = useMemo(() => {
    if (goal === null || remaining <= 0) return { pairs: [] as Array<[CatalogueItem, CatalogueItem]>, singles: [] as CatalogueItem[] };
    const avail = all.filter((it) => it.offerPaise !== null && it.offerPaise > 0 && (qty[it.id] ?? 0) < (it.stock ?? 999));
    const singles = avail
      .filter((it) => (it.offerPaise ?? 0) <= remaining)
      .sort((a, b) => (b.offerPaise ?? 0) - (a.offerPaise ?? 0))
      .slice(0, 10);
    const pairs: Array<[CatalogueItem, CatalogueItem]> = [];
    for (let i = 0; i < avail.length && pairs.length < 8; i++) {
      for (let j = i + 1; j < avail.length && pairs.length < 8; j++) {
        if ((avail[i].offerPaise ?? 0) + (avail[j].offerPaise ?? 0) === remaining) pairs.push([avail[i], avail[j]]);
      }
    }
    return { pairs, singles };
  }, [goal, remaining, all, qty]);

  function addOne(it: CatalogueItem) {
    setQ(it.id, it.stock, (qty[it.id] ?? 0) + 1);
  }

  // Validates the details, then opens WhatsApp in this tab with the order and the customer's details.
  function sendOrder() {
    // Logged-in members use the name and mobile from their registration; only the address is asked.
    const name = member ? member.name.trim() : cust.name.trim();
    const mobile = member ? member.mobile.trim() : cust.mobile.trim();
    if (!name) return setCustError(ta ? "பெயரை உள்ளிடவும்." : "Enter your name.");
    if (!/^[6-9]\d{9}$/.test(mobile)) return setCustError(ta ? "சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்." : "Enter a valid 10-digit mobile number.");
    if (!cust.address.trim()) return setCustError(ta ? "முகவரியை உள்ளிடவும்." : "Enter your address.");
    if (!orderWhatsApp) return setCustError(ta ? "ஆர்டர் எண் அமைக்கப்படவில்லை." : "The order WhatsApp number is not set yet.");
    setCustError(null);
    const text = buildOrderMessage(lines, qty, totals, { name, mobile, address: cust.address.trim() });
    window.location.href = `https://wa.me/${orderWhatsApp}?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="space-y-10">
      <nav className="flex flex-wrap gap-2">
        {groups.map((g, gi) => (
          <a key={g.slug} href={`#${g.slug}`} className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${PASTEL[gi % PASTEL.length].chip}`}>
            {g.name} ({g.items.length})
          </a>
        ))}
      </nav>
      <div className={`grid gap-8 ${totals.count > 0 ? "lg:grid-cols-[1fr_300px]" : ""}`}>
      <div className="min-w-0 space-y-10">

      {groups.map((g, gi) => {
        const pal = PASTEL[gi % PASTEL.length];
        return (
          <section key={g.slug} id={g.slug} className={`scroll-mt-28 space-y-4 rounded-[24px] p-4 md:p-6 ${pal.section}`}>
            <div className={`flex items-center justify-between gap-3 rounded-[16px] px-5 py-3 ${pal.band}`}>
              <h3 className={`font-sans text-xl font-extrabold uppercase tracking-wide ${pal.title}`}>{g.name}</h3>
              <span className={`rounded-full bg-white/60 px-3 py-1 text-xs font-bold ${pal.title}`}>
                {g.items.length} {ta ? "பொருட்கள்" : "items"}
              </span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {g.items.map((it) => {
                const n = qty[it.id] ?? 0;
                const priced = it.offerPaise !== null;
                const hasList = it.listPaise !== null && priced && it.listPaise > (it.offerPaise ?? 0);
                const max = it.stock ?? 999;
                return (
                  <div key={it.id} className={`flex items-center justify-between gap-4 rounded-[16px] border-2 p-4 ${pal.card} ${pal.border} ${n ? "ring-2 ring-[#A8781F]" : ""}`}>
                    <div className="min-w-0">
                      <p className={`text-[10px] opacity-70 ${pal.text}`}>{it.code}</p>
                      <p className={`font-semibold leading-snug ${pal.text}`}>{ta && it.nameTa ? it.nameTa : it.name}</p>
                      <p className="mt-1 text-sm">
                        {priced ? (
                          <>
                            {hasList && <span className={`mr-2 line-through opacity-60 ${pal.text}`}>{formatINR(it.listPaise ?? 0)}</span>}
                            <span className="text-[10px] font-semibold uppercase tracking-wide opacity-70">{ta ? "நெட் ரேட்" : "Net rate"}</span> <span className="font-bold text-[#8A5A00]">{formatINR(it.offerPaise ?? 0)}</span>
                          </>
                        ) : (
                          <span className={`opacity-70 ${pal.text}`}>{ta ? "விலை விரைவில்" : "Price on request"}</span>
                        )}
                      </p>
                    </div>
                    {priced && (
                      <div className="flex shrink-0 items-center gap-2">
                        <button type="button" aria-label={ta ? "குறை" : "Decrease"} onClick={() => setQ(it.id, it.stock, n - 1)} disabled={n === 0} className="h-9 w-9 rounded-full bg-white font-bold text-ink ring-1 ring-black/10 disabled:opacity-40">
                          −
                        </button>
                        <span className="w-8 text-center font-bold text-ink">{n}</span>
                        <button type="button" aria-label={ta ? "கூட்டு" : "Increase"} onClick={() => setQ(it.id, it.stock, n + 1)} disabled={n >= max} className="h-9 w-9 rounded-full bg-white font-bold text-ink ring-1 ring-black/10 disabled:opacity-40">
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      </div>

      {/* Totals and place order: shown only after at least one item is selected. Sticks to the right while scrolling on large screens. */}
      {totals.count > 0 && (
        <aside className="max-lg:sticky max-lg:bottom-3 max-lg:z-30 lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-5 rounded-[20px] bg-white p-6 text-ink shadow-card ring-1 ring-black/10 max-lg:space-y-2 max-lg:p-3">
            <div className="max-lg:hidden">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-shuttle">{ta ? "சலுகைக்கு முன் மொத்தம்" : "Total price"}</p>
              <p className="mt-1 font-serif text-2xl text-ink line-through opacity-60">{formatINR(totals.before)}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-shuttle">{ta ? "சலுகைக்குப் பின் மொத்தம்" : "Net rate total"}</p>
              <p className="mt-1 font-serif text-3xl font-bold text-ink">{formatINR(totals.after)}</p>
            </div>
            <div className="max-lg:hidden">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-shuttle">{ta ? "நீங்கள் சேமிப்பது" : "You save"}</p>
              <p className="mt-1 font-serif text-lg font-bold text-gold">{formatINR(totals.saved)}</p>
            </div>
            <p className="border-t border-black/10 pt-4 text-xs text-shuttle max-lg:hidden">
              {totals.count} {ta ? "பொருட்கள் தேர்ந்தெடுக்கப்பட்டன" : totals.count === 1 ? "item selected" : "items selected"}
            </p>
            <div className="flex flex-col gap-2 max-lg:flex-row">
              <button type="button" onClick={() => setReview(true)} className="kc-btn-gold w-full">
                {ta ? "ஆர்டர் செய்" : "Place order"}
              </button>
              <button type="button" onClick={() => setQty({})} className="kc-btn-ghost w-full justify-center">
                {ta ? "அழி" : "Clear"}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Order review: change counts here, then confirm or cancel */}
      {review && !rounding && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[95] flex items-center justify-center bg-navy/40 px-4 backdrop-blur-sm">
          <div className="kc-card flex max-h-[85vh] w-full max-w-lg flex-col p-6">
            <h3 className="font-serif text-2xl font-semibold">{ta ? "உங்கள் ஆர்டரைச் சரிபார்க்கவும்" : "Review your order"}</h3>
            <ul className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
              {lines.map((it) => {
                const n = qty[it.id] ?? 0;
                return (
                  <li key={it.id} className="flex items-center justify-between gap-3 rounded-[12px] bg-section p-3 ring-1 ring-black/5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{ta && it.nameTa ? it.nameTa : it.name}</p>
                      <p className="text-xs text-shuttle">
                        {formatINR(it.offerPaise ?? 0)} × {n} = <span className="font-semibold text-gold">{formatINR((it.offerPaise ?? 0) * n)}</span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button type="button" aria-label="Decrease" onClick={() => setQ(it.id, it.stock, n - 1)} className="h-8 w-8 rounded-full bg-page ring-1 ring-black/10">−</button>
                      <span className="w-6 text-center text-sm font-semibold">{n}</span>
                      <button type="button" aria-label="Increase" onClick={() => setQ(it.id, it.stock, n + 1)} disabled={n >= (it.stock ?? 999)} className="h-8 w-8 rounded-full bg-page ring-1 ring-black/10 disabled:opacity-40">+</button>
                    </div>
                  </li>
                );
              })}
              {lines.length === 0 && <p className="text-sm text-shuttle">{ta ? "எதுவும் தேர்ந்தெடுக்கப்படவில்லை." : "No items selected."}</p>}
            </ul>
            <div className="mt-4 space-y-2 border-t border-black/10 pt-4 text-sm">
              <div className="flex justify-between text-shuttle"><span>{ta ? "சலுகைக்கு முன்" : "Total price"}</span><span className="line-through opacity-60">{formatINR(totals.before)}</span></div>
              <div className="relative" onMouseEnter={() => setHovPrice(true)} onMouseLeave={() => { setHovPrice(false); setHovBox(false); }}>
                <div className="flex justify-between text-base font-bold text-gold"><span>{ta ? "சலுகைக்குப் பின்" : "Net rate total"}</span><span>{formatINR(totals.after)}</span></div>
                {totals.count > 0 && hintRemaining > 0 && hovPrice && (
                  <div className="absolute right-0 top-full z-20 pt-2" onMouseEnter={() => setHovBox(true)} onMouseLeave={() => setHovBox(false)}>
                    {!hovBox ? (
                      <div className="rounded-full bg-white/60 px-3 py-1 text-xs font-semibold text-ink shadow-sm ring-1 ring-black/10 backdrop-blur-md">
                        {ta ? `${formatINR(hintTarget)} வரை முழுமையாக்கவா?` : `Round off to ${formatINR(hintTarget)}?`}
                      </div>
                    ) : (
                      <div className="w-[min(18rem,85vw)] max-h-[40vh] space-y-2 overflow-y-auto rounded-[14px] bg-white p-4 text-ink shadow-card ring-1 ring-black/10">
                        <p className="text-xs font-semibold uppercase tracking-wide text-shuttle">
                          {ta ? `${formatINR(hintTarget)} வரை` : `Round up to ${formatINR(hintTarget)}`}
                        </p>
                        <p className="text-xs text-shuttle">{ta ? `இன்னும் ${formatINR(hintRemaining)} சேர்க்கவும்.` : `Add ${formatINR(hintRemaining)} more to reach it.`}</p>
                        {hintOptions.pairs.map(([x, y]) => (
                          <button key={x.id + y.id} type="button" onClick={() => { addOne(x); addOne(y); }} className="flex w-full items-center justify-between gap-2 rounded-[10px] bg-section p-2 text-left text-xs ring-1 ring-black/5">
                            <span className="min-w-0 truncate">{x.name} + {y.name}</span>
                            <span className="shrink-0 font-semibold text-[#8A5A00]">{formatINR((x.offerPaise ?? 0) + (y.offerPaise ?? 0))}</span>
                          </button>
                        ))}
                        {hintOptions.singles.map((it) => (
                          <button key={it.id} type="button" onClick={() => addOne(it)} className="flex w-full items-center justify-between gap-2 rounded-[10px] bg-section p-2 text-left text-xs ring-1 ring-black/5">
                            <span className="min-w-0 truncate">{it.name}</span>
                            <span className="shrink-0 font-semibold text-[#8A5A00]">{formatINR(it.offerPaise ?? 0)}</span>
                          </button>
                        ))}
                        {hintOptions.pairs.length === 0 && hintOptions.singles.length === 0 && (
                          <p className="text-xs text-shuttle">No exact match. Use Confirm order to see more options.</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex justify-between text-shuttle"><span>{ta ? "நீங்கள் சேமிப்பது" : "You save"}</span><span>{formatINR(totals.saved)}</span></div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setReview(false)} className="kc-btn-ghost w-full justify-center">{ta ? "ரத்து செய்" : "Cancel"}</button>
              <button type="button" onClick={confirmOrder} disabled={lines.length === 0} className="kc-btn-gold w-full disabled:opacity-40">{ta ? "உறுதி செய்" : "Confirm order"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Round-off, shown only after Confirm order. Rounds up only. */}
      {rounding && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/30 px-6 backdrop-blur-md">
          <div className="kc-card w-full max-w-md p-7">
            {goal === null ? (
              <>
                <h3 className="font-serif text-xl font-semibold">{ta ? "தொகையை முழுமையாக்கவா?" : "Round off your order?"}</h3>
                <p className="mt-2 text-sm text-shuttle">
                  {ta
                    ? `சலுகைக்குப் பின் மொத்தம் ${formatINR(after)}. அடுத்த சுற்றுத் தொகைக்கு உயர்த்தலாமா?`
                    : `Your total after offer is ${formatINR(after)}. Round it up to a round amount?`}
                </p>
                <div className="mt-5 grid gap-3">
                  {roundTargets.map((t) => (
                    <button key={t} type="button" onClick={() => setGoal(t)} className="kc-btn-gold w-full">
                      {ta ? `${formatINR(t)} வரை (+${formatINR(t - after)})` : `Round to ${formatINR(t)} (add ${formatINR(t - after)})`}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={finishRounding} className="kc-btn-ghost mt-3 w-full justify-center">{ta ? "வேண்டாம்" : "Not now"}</button>
              </>
            ) : remaining > 0 ? (
              <>
                <h3 className="font-serif text-xl font-semibold">{ta ? `இன்னும் ${formatINR(remaining)} சேர்க்கவும்` : `Add ${formatINR(remaining)} more`}</h3>
                <p className="mt-1 text-sm text-shuttle">{ta ? `${formatINR(goal)} வரை சேர்க்க பொருட்களைத் தேர்ந்தெடுக்கவும்.` : `Choose items to reach ${formatINR(goal)}.`}</p>
                <div className="mt-5 max-h-[50vh] space-y-4 overflow-y-auto pr-1">
                  {fillOptions.pairs.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gold">{ta ? "சரியாகப் பொருந்தும் இரண்டு" : "Exact fit: two items"}</p>
                      {fillOptions.pairs.map(([a, b]) => (
                        <button key={a.id + b.id} type="button" onClick={() => { addOne(a); addOne(b); }} className="flex w-full items-center justify-between gap-3 rounded-[12px] bg-section p-3 text-left text-sm ring-1 ring-black/5">
                          <span className="min-w-0 truncate">{a.name} + {b.name}</span>
                          <span className="shrink-0 font-semibold text-gold">{formatINR((a.offerPaise ?? 0) + (b.offerPaise ?? 0))}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {fillOptions.singles.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gold">{ta ? "ஒரு பொருளைச் சேர்" : "Add one item"}</p>
                      {fillOptions.singles.map((it) => (
                        <button key={it.id} type="button" onClick={() => addOne(it)} className="flex w-full items-center justify-between gap-3 rounded-[12px] bg-section p-3 text-left text-sm ring-1 ring-black/5">
                          <span className="min-w-0 truncate">{it.name}</span>
                          <span className="shrink-0 font-semibold text-gold">{formatINR(it.offerPaise ?? 0)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {fillOptions.pairs.length === 0 && fillOptions.singles.length === 0 && (
                    <p className="text-sm text-shuttle">{ta ? "பொருத்தமான பொருட்கள் இல்லை." : "No items fit this amount."}</p>
                  )}
                </div>
                <button type="button" onClick={finishRounding} className="kc-btn-ghost mt-4 w-full justify-center">{ta ? "தவிர்" : "Skip"}</button>
              </>
            ) : (
              <>
                <h3 className="font-serif text-xl font-semibold">{ta ? `உங்கள் ஆர்டர் ${formatINR(goal)} ஆக முழுமையாக்கப்பட்டது` : `Your order is rounded to ${formatINR(goal)}`}</h3>
                <button type="button" onClick={finishRounding} className="kc-btn-gold mt-6 w-full">{ta ? "தொடர்" : "Continue"}</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Name, mobile and address, then send to WhatsApp */}
      {details && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[105] flex items-center justify-center bg-navy/40 px-4 backdrop-blur-sm">
          <div className="kc-card w-full max-w-md p-7">
            <h3 className="font-serif text-xl font-semibold">{ta ? "உங்கள் விவரங்கள்" : "Your details"}</h3>
            <p className="mt-1 text-sm text-shuttle">{ta ? `${formatINR(totals.after)} · ${totals.count} பொருட்கள்` : `${formatINR(totals.after)} · ${totals.count} items`}</p>
            <div className="mt-5 space-y-4">
              {member ? (
                <div className="rounded-[12px] bg-section p-4 text-sm ring-1 ring-black/5">
                  <p className="font-semibold text-ink">{member.name}</p>
                  <p className="text-shuttle">{member.mobile}</p>
                </div>
              ) : (
                <>
                  <label className="block">
                    <span className="text-sm font-semibold text-gold">{ta ? "பெயர்" : "Name"}</span>
                    <input value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} className="mt-1 w-full rounded-[12px] bg-page px-4 py-3 ring-1 ring-black/10 focus:ring-2 focus:ring-gold/40 focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-gold">{ta ? "மொபைல் எண்" : "Mobile number"}</span>
                    <input value={cust.mobile} inputMode="numeric" maxLength={10} onChange={(e) => setCust({ ...cust, mobile: e.target.value.replace(/\D/g, "") })} placeholder="10 digits" className="mt-1 w-full rounded-[12px] bg-page px-4 py-3 ring-1 ring-black/10 focus:ring-2 focus:ring-gold/40 focus:outline-none" />
                  </label>
                </>
              )}
              <label className="block">
                <span className="text-sm font-semibold text-gold">{ta ? "முகவரி" : "Address"}</span>
                <textarea value={cust.address} onChange={(e) => setCust({ ...cust, address: e.target.value })} rows={3} className="mt-1 w-full rounded-[12px] bg-page px-4 py-3 ring-1 ring-black/10 focus:ring-2 focus:ring-gold/40 focus:outline-none" />
              </label>
            </div>
            {custError && <p className="mt-3 text-sm text-red-700">{custError}</p>}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => { setCustError(null); setDetails(false); setReview(true); }} className="kc-btn-ghost w-full justify-center">{ta ? "பின்" : "Back"}</button>
              <button type="button" onClick={sendOrder} className="kc-btn-gold w-full">{ta ? "WhatsApp-இல் அனுப்பு" : "Send on WhatsApp"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
