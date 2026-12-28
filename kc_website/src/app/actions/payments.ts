"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { config } from "@/lib/config";
import { uploadToStorage } from "@/lib/storage";

const SCREENSHOT_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;
const MAX_MONTHS_PER_PAYMENT = 6;

// Send the member back to the payment page they came from, with the error code, so it can show a popup there.
// Only a path under /dashboard/pay/ is accepted, so the form cannot redirect anywhere else.
function backToPayment(formData: FormData, code: string): never {
  const returnTo = String(formData.get("returnTo") ?? "");
  const safe = returnTo.startsWith("/dashboard/pay/") && !returnTo.includes("://") && !returnTo.includes("\\") ? returnTo : null;
  if (!safe) redirect(`/dashboard?error=${code}`);
  redirect(`${safe}${safe.includes("?") ? "&" : "?"}error=${code}`);
}

export async function submitPaymentAction(formData: FormData) {
  const { userId } = await requireUser();
  if (!config.paymentsEnabled) redirect("/dashboard?error=payments_closed");

  // One or more consecutive months, paid together in one UPI payment.
  const scheduleIds = Array.from(new Set(formData.getAll("scheduleId").map((v) => String(v)).filter(Boolean)));
  if (scheduleIds.length === 0 || scheduleIds.length > MAX_MONTHS_PER_PAYMENT) backToPayment(formData, "not_payable");

  // Mobile number used for the payment, and/or the UTR (reference) number. At least one is required.
  const payerMobile = String(formData.get("payerMobile") ?? "").trim();
  const utrInput = String(formData.get("utr") ?? "").trim().toUpperCase();
  if (!payerMobile && !utrInput) backToPayment(formData, "invalid_reference");
  if (payerMobile && !/^[6-9]\d{9}$/.test(payerMobile)) backToPayment(formData, "invalid_mobile");
  if (utrInput && !/^[A-Z0-9]{6,30}$/.test(utrInput)) backToPayment(formData, "invalid_utr");
  const utr = utrInput || null;

  // Payment screenshot is optional. If one is sent, it must be JPG, PNG or WEBP, up to 5 MB.
  const shot = formData.get("screenshot");
  const file = shot instanceof File && shot.size > 0 ? shot : null;
  if (file && (file.size > MAX_SCREENSHOT_BYTES || !SCREENSHOT_TYPES[file.type])) {
    backToPayment(formData, "invalid_screenshot");
  }

  // The amounts come from the server's schedule, never from the form.
  const schedules = await db.paymentSchedule.findMany({
    where: { id: { in: scheduleIds }, membership: { userId } },
    orderBy: { monthNo: "asc" },
  });
  if (schedules.length !== scheduleIds.length || schedules.some((s) => s.status !== "DUE" || s.monthNo === 12)) {
    backToPayment(formData, "not_payable");
  }

  // Store the screenshot (if sent) in the private uploads area. Only the path is saved in the database.
  let screenshotPath: string | null = null;
  if (file) {
    screenshotPath = `payments/${userId}/${schedules[0].id}-${Date.now()}.${SCREENSHOT_TYPES[file.type]}`;
    try {
      const bytes = Buffer.from(await file.arrayBuffer());
      await uploadToStorage(screenshotPath, bytes, file.type);
    } catch {
      backToPayment(formData, "upload_failed");
    }
  }

  // One submission per month, so each month is verified on its own. The UTR goes on the first one only (it is unique).
  const ops: Prisma.PrismaPromise<unknown>[] = [];
  schedules.forEach((s, i) => {
    ops.push(
      db.paymentSubmission.create({
        data: {
          scheduleId: s.id,
          amountPaise: s.amountPaise,
          utr: i === 0 ? utr : null,
          payerMobile: payerMobile || null,
          screenshotPath,
        },
      }),
    );
    ops.push(db.paymentSchedule.update({ where: { id: s.id }, data: { status: "PENDING_VERIFICATION" } }));
  });

  try {
    await db.$transaction(ops);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      backToPayment(formData, "utr_used");
    }
    throw e;
  }

  redirect("/dashboard?submitted=1");
}
