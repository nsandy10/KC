import { monthlyPaise, formatINR } from "@/lib/money";

// Plans that include complimentary shots (shown as a pill and as a highlighted benefit).
export const SHOTS_SLUGS = ["elite", "royal"];

export type Benefit = { text: string; highlight?: boolean };

// The benefit list shown on the plans page and on the terms page. One source, so both match.
export function planBenefits(
  p: { slug: string; totalAmount: number; shotsFree: number },
  ta: boolean,
): Benefit[] {
  const monthly = monthlyPaise(p.totalAmount);
  const hasShots = SHOTS_SLUGS.includes(p.slug) && p.shotsFree > 0;

  return [
    { text: ta ? "12 மாத சீட்டு திட்டம்" : "12-month chit plan" },
    { text: ta ? `11 மாதங்கள் மட்டும் ${formatINR(monthly)} வீதம்` : `Pay ${formatINR(monthly)} × 11 months only` },
    { text: ta ? "12-ஆம் மாதம் KC செலுத்தும்" : "12th month contribution paid by KC" },
    ...(hasShots
      ? [{ text: ta ? `${p.shotsFree} shot இலவசம்` : `${p.shotsFree} complimentary shot FREE`, highlight: true }]
      : []),
    { text: ta ? "பார்சல் கட்டணம் இல்லை" : "No parcel charges" },
  ];
}
