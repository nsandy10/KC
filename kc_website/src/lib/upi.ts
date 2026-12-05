import { config } from "./config";
import { upiAmount } from "./money";

export function upiDeepLink(amountPaise: number, note: string): string {
  const params: [string, string][] = [
    ["pa", config.upiId],
    ["pn", config.upiPayeeName],
    ["am", upiAmount(amountPaise)],
    ["cu", "INR"],
    ["tn", note],
  ];
  const query = params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  return `upi://pay?${query}`;
}
