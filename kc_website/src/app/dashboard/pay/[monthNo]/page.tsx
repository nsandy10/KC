import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { getLocale, getT } from "@/lib/i18n";
import { config } from "@/lib/config";
import { formatINR } from "@/lib/money";
import { upiDeepLink } from "@/lib/upi";
import PaymentForm from "@/components/PaymentForm";
import Icon from "@/components/Icon";

// Pays one month (?months=1, the default) or a run of consecutive months starting at :monthNo (up to 6).
export default async function PayPage({
  params,
  searchParams,
}: {
  params: { monthNo: string };
  searchParams: { months?: string; membership?: string; error?: string };
}) {
  const { userId } = await requireUser();
  const t = getT();
  const ta = getLocale() === "ta";
  const startMonth = Number(params.monthNo);
  const count = Math.min(Math.max(Math.floor(Number(searchParams.months ?? 1)) || 1, 1), 6);
  const endMonth = startMonth + count - 1;
  // Where the form returns to if the server rejects it (so the popup shows on this page).
  const returnTo = `/dashboard/pay/${startMonth}?months=${count}&membership=${encodeURIComponent(searchParams.membership ?? "")}`;

  const membership = await db.membership.findFirst({
    where: { id: searchParams.membership ?? "", userId, status: "ACTIVE" },
    include: { schedule: { orderBy: { monthNo: "asc" } } },
  });
  // The months paid together must all exist, be unpaid, and and the month paid by KC is not DUE, so it can never be included.
  const covered = (membership?.schedule ?? []).filter((r) => r.monthNo >= startMonth && r.monthNo <= endMonth);
  const payable =
    startMonth >= 1 && covered.length === count && covered.every((r) => r.status === "DUE");
  if (!payable) redirect("/dashboard?error=not_payable");

  const total = covered.reduce((sum, r) => sum + r.amountPaise, 0);
  const rangeLabel =
    count === 1
      ? `${ta ? "மாதம்" : "Month"} ${startMonth}`
      : `${ta ? "மாதங்கள்" : "Months"} ${startMonth} – ${endMonth}`;
  const link = upiDeepLink(
    total,
    count === 1 ? `KC Chit Month ${startMonth}` : `KC Chit Months ${startMonth}-${endMonth}`,
  );

  // Payments stay closed until PAYMENTS_ENABLED is true. PAYMENTS_PREVIEW=true only shows the QR for design review.
  const showQr = config.paymentsEnabled || process.env.PAYMENTS_PREVIEW === "true";
  const qr =
    showQr && config.upiId
      ? await QRCode.toDataURL(link, { margin: 1, width: 280, color: { dark: "#0b1930", light: "#ffffff" } })
      : null;

  return (
    <main className="mx-auto max-w-[960px] space-y-8 px-6 py-12">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Amount and UPI */}
        <section className="kc-card p-7">
          <p className="kc-eyebrow">{rangeLabel}</p>
          <p className="mt-3 font-serif text-5xl font-bold text-gold">{formatINR(total)}</p>
          {count > 1 && (
            <ul className="mt-5 space-y-2 text-sm text-shuttle">
              {covered.map((r) => (
                <li key={r.id} className="flex justify-between gap-4">
                  <span>{ta ? "மாதம்" : "Month"} {r.monthNo}</span>
                  <span>{formatINR(r.amountPaise)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-sm text-shuttle">{t("upi_hint")}</p>

          {!config.paymentsEnabled && (
            <div className="mt-6 rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section p-4 text-center text-sm text-gold">
              {t("pay_closed")}
            </div>
          )}
        </section>

        {/* QR */}
        <section className="kc-card flex flex-col items-center p-7">
          <p className="text-sm font-semibold text-gold">{ta ? "UPI QR மூலம் செலுத்து" : "Pay by UPI QR"}</p>
          <div className="mt-5 flex aspect-square w-full max-w-[280px] items-center justify-center rounded-[16px] bg-white p-3">
            {qr ? (
              <img src={qr} alt="UPI QR code" className="h-full w-full" />
            ) : (
              <p className="px-4 text-center text-sm text-navy">
                {!config.upiId
                  ? "UPI_ID is not set in .env"
                  : ta ? "பணம் செலுத்தல் விரைவில் தொடங்கும்" : "QR opens when payments start"}
              </p>
            )}
          </div>
          <p className="mt-4 text-center text-xs text-shuttle">
            {ta ? "காட்டிய சரியான தொகையைச் செலுத்தவும்." : "Pay the exact amount shown."}
          </p>
        </section>
      </div>

      {/* UTR submission */}
      {config.paymentsEnabled && (
        <PaymentForm ta={ta} className="kc-card space-y-6 p-5 md:p-7" returnError={searchParams.error ?? null} key={searchParams.error ?? ""}>
          {covered.map((r) => (
            <input key={r.id} type="hidden" name="scheduleId" value={r.id} />
          ))}
          <input type="hidden" name="returnTo" value={returnTo} />

          <p className="rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section p-3 text-xs text-gold">
            {ta
              ? "கீழே உள்ள இரண்டில் ஒன்றை உள்ளிடவும்: பணம் செலுத்திய மொபைல் எண் அல்லது UTR / பரிவர்த்தனை எண்."
              : "Fill in either the mobile number used for payment or the UTR / reference number. You only need one of them."}
          </p>

          <div>
            <label className="block text-sm font-semibold text-gold">
              {ta ? "பணம் செலுத்த பயன்படுத்திய மொபைல் எண்" : "Mobile number used for this payment"}
            </label>
            <p className="mt-1 text-xs text-shuttle">
              {ta
                ? "UPI பணம் செலுத்த பயன்படுத்திய 10 இலக்க மொபைல் எண்."
                : "The 10-digit mobile number linked to the UPI account you paid from."}
            </p>
            <input
              name="payerMobile"
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              placeholder={ta ? "கைபேசி எண் (10 இலக்கங்கள்)" : "Mobile (10 digits)"}
              className="mt-2 w-full rounded-[12px] ring-1 ring-black/10 shadow-sm bg-section px-4 py-3 text-ink placeholder:text-shuttle focus:ring-2 focus:ring-gold/40 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gold">
              {ta ? "UTR / பரிவர்த்தனை எண்" : "UTR / transaction reference number"}
            </label>
            <p className="mt-1 text-xs text-shuttle">
              {ta
                ? "பணம் செலுத்திய பிறகு உங்கள் செயலியில் காட்டப்படும் UTR / பரிவர்த்தனை எண்."
                : "The UTR / transaction reference number shown in your payment app after paying."}
            </p>
            <input
              name="utr"
              minLength={6}
              maxLength={30}
              pattern="[A-Za-z0-9]{6,30}"
              className="mt-2 w-full rounded-[12px] ring-1 ring-black/10 shadow-sm bg-section px-4 py-3 text-ink focus:ring-2 focus:ring-gold/40 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gold">
              {ta ? "பணம் செலுத்திய ஸ்கிரீன்ஷாட் (விருப்பத்தேர்வு)" : "Payment screenshot (optional)"}
            </label>
            <p className="mt-1 text-xs text-shuttle">
              {ta
                ? "பணம் செலுத்திய வெற்றி திரையின் ஸ்கிரீன்ஷாட்டைப் பகிரவும் (JPG, PNG அல்லது WEBP, 5 MB வரை)."
                : "Share a screenshot of the payment success screen (JPG, PNG or WEBP, up to 5 MB)."}
            </p>
            <input
              type="file"
              name="screenshot"
              accept="image/jpeg,image/png,image/webp"
              className="mt-2 block w-full text-sm text-shuttle file:mr-4 file:rounded-[10px] file:border-0 file:bg-gold-gradient file:px-4 file:py-2 file:font-semibold file:text-navy"
            />
          </div>
        </PaymentForm>
      )}

      {/* Paid: submits the payment form above (linked by form id) */}
      {config.paymentsEnabled && (
        <button type="submit" form="payment-form" className="kc-btn-gold w-full">
          <Icon name="check_circle" className="text-[18px]" />
          {ta ? "பணம் செலுத்தினேன்" : "Paid"}
        </button>
      )}
    </main>
  );
}
