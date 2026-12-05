import { createHash, randomInt } from "crypto";

// A 6-digit one-time code.
export function newOtp(): string {
  return String(randomInt(100000, 1000000));
}

// Only a hash of the code is stored, never the code itself.
export function hashOtp(otp: string): string {
  return createHash("sha256").update(`${otp}:${process.env.SESSION_SECRET ?? ""}`).digest("hex");
}
