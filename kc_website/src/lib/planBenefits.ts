import { monthlyPaise, formatINR } from "@/lib/money";

// Plans that include complimentary shots (shown as a pill on the plan card).
export const SHOTS_SLUGS = ["elite", "royal"];

// Extra bonus per plan, from the KC chit ad images. Shown as a separate ribbon, not in the list.
const PLAN_BONUS: Record<string, { en: string; ta: string }> = {
  starter: { en: "¼ kg paper bomb FREE + parcel FREE", ta: "¼ கிலோ பேப்பர் பாம் இலவசம் + பார்சல் இலவசம்" },
  classic: { en: "1000 wala FREE + parcel FREE", ta: "1000 வாலா இலவசம் + பார்சல் இலவசம்" },
  premium: { en: "2000 wala FREE + parcel FREE", ta: "2000 வாலா இலவசம் + பார்சல் இலவசம்" },
  elite: { en: "25 shots FREE + parcel FREE", ta: "25 shot இலவசம் + பார்சல் இலவசம்" },
  royal: { en: "30 shots FREE + parcel FREE", ta: "30 shot இலவசம் + பார்சல் இலவசம்" },
};

export function planBonus(slug: string, ta: boolean): string | null {
  const b = PLAN_BONUS[slug];
  return b ? (ta ? b.ta : b.en) : null;
}

export type Benefit = { text: string };

// The checklist shown on the plans page and the terms page. The bonus is shown separately with planBonus().
export function planBenefits(
  p: { slug: string; totalAmount: number; shotsFree: number },
  ta: boolean,
): Benefit[] {
  const monthly = monthlyPaise(p.totalAmount);
  return [
    { text: ta ? "12 மாத சீட்டு திட்டம்" : "12-month chit plan" },
    { text: ta ? `11 மாதங்கள் மட்டும் ${formatINR(monthly)} வீதம்` : `Pay ${formatINR(monthly)} × 11 months only` },
    { text: ta ? "12-ஆம் மாதம் KC செலுத்தும்" : "12th month contribution paid by KC" },
    { text: ta ? "பார்சல் கட்டணம் இல்லை" : "No parcel charges" },
    { text: ta ? "ஒவ்வொரு திட்டத்திலும் சிறப்பு பரிசு இலவசம்" : "Free special bonus gift with every plan" },
  ];
}
