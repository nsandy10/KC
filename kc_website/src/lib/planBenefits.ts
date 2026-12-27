import { monthlyPaise, formatINR } from "@/lib/money";

// Plans that include complimentary shots (shown as a pill and as a highlighted benefit).
export const SHOTS_SLUGS = ["elite", "royal"];

// Extra bonuses per plan, from the KC chit ad images. Keyed by plan slug.
// tEn / tTa are the highlighted bonus lines shown on every plan page.
export const PLAN_BONUS: Record<string, { en: string; ta: string }> = {
  starter: { en: "¼ kg paper bomb FREE + parcel FREE", ta: "¼ கிலோ பேப்பர் பாம் இலவசம் + பார்சல் இலவசம்" },
  classic: { en: "1000 wala FREE + parcel FREE", ta: "1000 வாலா இலவசம் + பார்சல் இலவசம்" },
  premium: { en: "2000 wala FREE + parcel FREE", ta: "2000 வாலா இலவசம் + பார்சல் இலவசம்" },
  elite: { en: "25 shots FREE + parcel FREE", ta: "25 shot இலவசம் + பார்சல் இலவசம்" },
  royal: { en: "30 shots FREE + parcel FREE", ta: "30 shot இலவசம் + பார்சல் இலவசம்" },
};

export type Benefit = { text: string; highlight?: boolean };

// The benefit list shown on the plans page and on the terms page. One source, so both match.
export function planBenefits(
  p: { slug: string; totalAmount: number; shotsFree: number },
  ta: boolean,
): Benefit[] {
  const monthly = monthlyPaise(p.totalAmount);
  const hasShots = SHOTS_SLUGS.includes(p.slug) && p.shotsFree > 0;
  const bonus = PLAN_BONUS[p.slug];

  return [
    // Highlighted bonus for this plan goes first so it stands out.
    ...(bonus ? [{ text: ta ? bonus.ta : bonus.en, highlight: true }] : []),
    ...(hasShots && !bonus
      ? [{ text: ta ? `${p.shotsFree} shot இலவசம்` : `${p.shotsFree} complimentary shot FREE`, highlight: true }]
      : []),
    { text: ta ? "12 மாத சீட்டு திட்டம்" : "12-month chit plan" },
    { text: ta ? `11 மாதங்கள் மட்டும் ${formatINR(monthly)} வீதம்` : `Pay ${formatINR(monthly)} × 11 months only` },
    { text: ta ? "12-ஆம் மாதம் KC செலுத்தும்" : "12th month contribution paid by KC" },
    { text: ta ? "பார்சல் கட்டணம் இல்லை" : "No parcel charges" },
    { text: ta ? "ஒவ்வொரு திட்டத்திலும் சிறப்பு பரிசு இலவசம்" : "Free special bonus gift with every plan" },
  ];
}
