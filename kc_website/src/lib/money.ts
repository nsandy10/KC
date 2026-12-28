// Member pays months 1-9 at total/10 each. Month 10 is paid by KC.
// Stored in paise (1 rupee = 100 paise) so that values like 5000/12 stay exact.
export const CHIT_MONTHS = 10;

export function monthlyPaise(totalRupees: number, months: number = CHIT_MONTHS): number {
  return Math.round((totalRupees * 100) / months);
}

export function formatINR(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

export function upiAmount(paise: number): string {
  return (paise / 100).toFixed(2);
}
