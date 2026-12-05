"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { formatINR } from "@/lib/money";

export type TrackerItem = {
  monthNo: number;
  status: "DUE" | "PENDING_VERIFICATION" | "PAID" | "KC_PAYS";
  amountPaise: number;
  label: string;
  dateText: string;
};

type Quote = { id: number; startMonth: number; endMonth: number; count: number; total: number };

// Month-by-month tracker: one month at a time with arrows, or all 12 at once.
// Pay buttons calculate the total for the chosen months, then continue to the payment page.
export default function PaymentTracker({
  items,
  ta,
  paymentsEnabled,
  membershipId,
}: {
  items: TrackerItem[];
  ta: boolean;
  paymentsEnabled: boolean;
  membershipId: string;
}) {
  // The first month the member can pay now, and how many unpaid months follow it in a row.
  const firstDue = items.findIndex((s) => s.status === "DUE" && s.monthNo !== 12);
  let openRun = 0;
  if (firstDue >= 0) {
    for (let i = firstDue; i < items.length && items[i].status === "DUE" && items[i].monthNo !== 12; i++) openRun++;
  }

  const [index, setIndex] = useState(firstDue >= 0 ? firstDue : 0);
  const [view, setView] = useState<"one" | "all">("one");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [step, setStep] = useState(0);

  const current = items[index];
  const singlePayable = current.status === "DUE" && current.monthNo !== 12;

  function go(i: number) {
    setIndex(Math.min(Math.max(i, 0), items.length - 1));
    setStep((n) => n + 1);
  }

  function quoteFrom(start: number, count: number) {
    const slice = items.slice(start, start + count);
    setQuote({
      id: Date.now(),
      startMonth: slice[0].monthNo,
      endMonth: slice[slice.length - 1].monthNo,
      count,
      total: slice.reduce((sum, s) => sum + s.amountPaise, 0),
    });
  }

  const btn = "kc-btn-ghost disabled:pointer-events-none disabled:opacity-40";

  return (
    <div>
      {/* Action bar */}
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btn} disabled={openRun < 3} onClick={() => quoteFrom(firstDue, 3)}>
          <Icon name="date_range" className="text-gold text-[16px]" />
          {ta ? "3 மாதங்கள் செலுத்து" : "Pay 3 months"}
        </button>
        <button type="button" className={btn} disabled={openRun < 6} onClick={() => quoteFrom(firstDue, 6)}>
          <Icon name="date_range" className="text-gold text-[16px]" />
          {ta ? "6 மாதங்கள் செலுத்து" : "Pay 6 months"}
        </button>
        <button type="button" className={btn} disabled={!singlePayable} onClick={() => quoteFrom(index, 1)}>
          <Icon name="payment" className="text-gold text-[16px]" />
          {ta ? "ஒரு மாதம் செலுத்து" : "Pay single month"}
        </button>
        <button type="button" className={btn} onClick={() => setView(view === "one" ? "all" : "one")}>
          <Icon name={view === "one" ? "grid_view" : "view_carousel"} className="text-gold text-[16px]" />
          {view === "one"
            ? ta ? "அனைத்து 12 மாதங்களையும் காட்டு" : "Show all 12 months"
            : ta ? "ஒரு மாதமாகக் காட்டு" : "Show one month at a time"}
        </button>
      </div>

      {/* Calculated amount for the chosen months */}
      {quote && (
        <div
          key={quote.id}
          className="kc-quote mt-6 flex flex-col gap-4 rounded-[16px] bg-section p-5 shadow-sm ring-1 ring-gold/30 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-gold">
              {quote.count === 1
                ? ta ? `மாதம் ${quote.startMonth}` : `Month ${quote.startMonth}`
                : ta ? `மாதம் ${quote.startMonth} – ${quote.endMonth}` : `Months ${quote.startMonth} to ${quote.endMonth}`}
              {" · "}
              {quote.count} {ta ? "மாதங்கள்" : quote.count === 1 ? "month" : "months"}
            </p>
            <p className="mt-1 font-serif text-3xl font-bold">{formatINR(quote.total)}</p>
            <p className="mt-1 text-xs text-shuttle">
              {ta ? "மொத்தத் தொகையை ஒரே UPI பணம் செலுத்தலில் செலுத்தவும்." : "Pay this total in one UPI payment."}
            </p>
          </div>
          {paymentsEnabled ? (
            <Link href={`/dashboard/pay/${quote.startMonth}?months=${quote.count}&membership=${membershipId}`} className="kc-btn-gold">
              {ta ? "பணம் செலுத்தத் தொடரவும்" : "Continue to payment"}
            </Link>
          ) : (
            <p className="text-xs text-shuttle">{ta ? "ஆன்லைன் பணம் செலுத்தல் விரைவில் தொடங்கும்." : "Online payments open soon."}</p>
          )}
        </div>
      )}

      {view === "one" ? (
        <div className="mt-6">
          <div className="flex items-center gap-3 md:gap-5">
            <button
              type="button"
              aria-label={ta ? "முந்தைய மாதம்" : "Previous month"}
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="kc-btn-ghost h-11 w-11 shrink-0 justify-center rounded-full px-0 py-0 disabled:pointer-events-none disabled:opacity-40"
            >
              <Icon name="chevron_left" className="text-[20px]" />
            </button>
            <div key={step} className={`min-w-0 flex-1 ${step > 0 ? "kc-slide" : ""}`}>
              <MonthCard item={current} ta={ta} paymentsEnabled={paymentsEnabled} membershipId={membershipId} large />
            </div>
            <button
              type="button"
              aria-label={ta ? "அடுத்த மாதம்" : "Next month"}
              onClick={() => go(index + 1)}
              disabled={index === items.length - 1}
              className="kc-btn-ghost h-11 w-11 shrink-0 justify-center rounded-full px-0 py-0 disabled:pointer-events-none disabled:opacity-40"
            >
              <Icon name="chevron_right" className="text-[20px]" />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {items.map((s, i) => (
              <button
                key={s.monthNo}
                type="button"
                aria-label={`${ta ? "மாதம்" : "Month"} ${s.monthNo}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className={`kc-dot h-2.5 rounded-full ${
                  i === index ? "w-7 bg-gold-gradient shadow-gold" : "w-2.5 bg-shuttle/30 hover:bg-gold/60"
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((s) => (
            <MonthCard key={s.monthNo} item={s} ta={ta} paymentsEnabled={paymentsEnabled} membershipId={membershipId} />
          ))}
        </div>
      )}
    </div>
  );
}

function MonthCard({
  item,
  ta,
  paymentsEnabled,
  membershipId,
  large = false,
}: {
  item: TrackerItem;
  ta: boolean;
  paymentsEnabled: boolean;
  membershipId: string;
  large?: boolean;
}) {
  const isKc = item.status === "KC_PAYS";
  const isPaid = item.status === "PAID";
  const isPending = item.status === "PENDING_VERIFICATION";
  const highlighted = isKc || isPaid || isPending;
  const icon = isPaid ? "check_circle" : isPending ? "schedule" : isKc ? "redeem" : "radio_button_unchecked";
  const canPay = paymentsEnabled && item.status === "DUE" && item.monthNo !== 12;

  return (
    <div
      className={`rounded-[16px] shadow-sm ring-1 ${large ? "p-6 md:p-8" : "p-4"} ${
        highlighted ? "bg-section ring-gold/40" : "bg-page/60 ring-black/5"
      }`}
    >
      <div className="flex items-center justify-between">
        <p className={`text-xs font-semibold ${highlighted ? "text-gold" : "text-shuttle"}`}>
          {ta ? "மாதம்" : "Month"} {item.monthNo}
        </p>
        <Icon name={icon} filled={isPaid} className={`${highlighted ? "text-gold" : "text-shuttle"} text-[18px]`} />
      </div>
      <p className={`mt-3 font-semibold ${large ? "font-serif text-3xl" : ""} ${isPending ? "text-gold" : ""}`}>
        {item.label}
      </p>
      <p className="mt-1 text-xs text-shuttle">{item.dateText}</p>
      {canPay && (
        <Link href={`/dashboard/pay/${item.monthNo}?membership=${membershipId}`} className="kc-link mt-3 inline-flex items-center text-xs font-semibold text-gold">
          {ta ? "இப்போது செலுத்து" : "Pay now"}
          <span className="kc-arrow">→</span>
        </Link>
      )}
    </div>
  );
}
