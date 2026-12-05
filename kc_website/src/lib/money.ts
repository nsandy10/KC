// Member pays months 1-11 at total/12 each. Month 12 is paid by KC.
// Stored in paise (1 rupee = 100 paise) so that values like 5000/12 stay exact.
export function monthlyPaise(totalRupees: number): number {
  return Math.round((totalRupees * 100) / 12);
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
