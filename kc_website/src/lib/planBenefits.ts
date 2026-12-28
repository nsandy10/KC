import { monthlyPaise, formatINR } from "@/lib/money";

// Bonus ribbon by plan amount (rupees). Every plan gets a free parcel.
const BONUS_BY_AMOUNT: Record<number, { en: string; ta: string }> = {
  15000: { en: "1000 wala FREE + parcel FREE", ta: "1000 வாலா இலவசம் + பார்சல் இலவசம்" },
  20000: { en: "2000 wala FREE + parcel FREE", ta: "2000 வாலா இலவசம் + பார்சல் இலவசம்" },
};
const PARCEL_ONLY = { en: "Parcel FREE", ta: "பார்சல் இலவசம்" };

export function planBonus(totalAmount: number, ta: boolean): string {
  const b = BONUS_BY_AMOUNT[totalAmount] ?? PARCEL_ONLY;
  return ta ? b.ta : b.en;
}

export type Benefit = { text: string };

// The checklist shown on the plans page and the terms page. The bonus is shown separately with planBonus().
export function planBenefits(
  p: { slug: string; totalAmount: number; shotsFree: number },
  ta: boolean,
): Benefit[] {
  const monthly = monthlyPaise(p.totalAmount);
  return [
    { text: ta ? "10 மாத சீட்டு திட்டம்" : "10-month chit plan" },
    { text: ta ? `9 மாதங்கள் மட்டும் ${formatINR(monthly)} வீதம்` : `Pay ${formatINR(monthly)} × 9 months only` },
    { text: ta ? "10-ஆம் மாதம் KC செலுத்தும்" : "10th month contribution paid by KC" },
    { text: ta ? "பார்சல் கட்டணம் இல்லை" : "No parcel charges" },
    ...(BONUS_BY_AMOUNT[p.totalAmount] ? [{ text: ta ? "ஒவ்வொரு திட்டத்திலும் சிறப்பு பரிசு இலவசம்" : "Free special bonus gift with every plan" }] : []),
  ];
}
