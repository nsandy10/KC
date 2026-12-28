import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { signedUrl } from "@/lib/storage";
import { verifySubmission, rejectSubmission, markKcPaid } from "@/app/actions/admin";
import { card, input, btn } from "@/lib/ui";

// Times are shown in India time, whatever timezone the server runs in (Vercel runs in UTC).
function fmtIst(d: Date) {
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }) + " IST";
}

export default async function CollectionsPage() {
  const [pendingRows, kcDue] = await Promise.all([
    db.paymentSubmission.findMany({
      where: { status: "PENDING" },
      orderBy: { submittedAt: "asc" },
      include: { schedule: { include: { membership: { include: { user: true, plan: true } } } } },
    }),
    db.paymentSchedule.findMany({
      where: { status: "KC_PAYS" },
      orderBy: { dueDate: "asc" },
      take: 100,
      include: { membership: { include: { user: true, plan: true } } },
    }),
  ]);

  // Payment screenshots are private, so each gets a short-lived link for this view only.
  const pending = await Promise.all(
    pendingRows.map(async (s) => ({
      ...s,
      shotUrl: s.screenshotPath ? await signedUrl(s.screenshotPath, 900) : null,
    })),
  );

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 text-lg font-semibold">Pending verification ({pending.length})</h2>
        <div className="space-y-4">
          {pending.map((s) => {
            const m = s.schedule.membership;
            const memberMobile = m.user.mobile;
            const mobileMatches = s.payerMobile === memberMobile;
            return (
              <div key={s.id} className={`${card} grid gap-5 md:grid-cols-[1fr_220px]`}>
                <div className="min-w-0 space-y-2">
                  <p className="text-sm">
                    <b>{m.user.name}</b> · {m.plan.nameEn} · Month {s.schedule.monthNo} · {formatINR(s.amountPaise)}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] bg-gold-soft px-3 py-2 text-xs ring-1 ring-gold/30">
                    <span className="font-semibold text-gold">Paid clicked: {fmtIst(s.submittedAt)}</span>
                    <span className="text-shuttle">Ref: <span className="font-mono font-semibold text-ink">{s.id.slice(-8).toUpperCase()}</span></span>
                  </div>
                  <p className="break-all text-xs text-shuttle">
                    UTR: <span className="font-semibold text-ink">{s.utr ?? "not given"}</span>
                  </p>
                  <p className="text-xs text-shuttle">
                    Member mobile: {memberMobile} · Paid from:{" "}
                    <span className="font-semibold text-ink">{s.payerMobile ?? "not given"}</span>
                    {s.payerMobile && (
                      <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${mobileMatches ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                        {mobileMatches ? "Matches" : "Different number"}
                      </span>
                    )}
                  </p>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <form action={verifySubmission}>
                      <input type="hidden" name="id" value={s.id} />
                      <button className="rounded bg-green-600 px-4 py-2 text-sm">Verify</button>
                    </form>
                    <form action={rejectSubmission} className="flex w-full flex-wrap gap-2 sm:w-auto">
                      <input type="hidden" name="id" value={s.id} />
                      <input name="reason" placeholder="Reason" className={`${input} w-full sm:w-56`} />
                      <button className="rounded bg-red-700 px-4 py-2 text-sm">Reject</button>
                    </form>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-gold">Payment screenshot</p>
                  {s.shotUrl ? (
                    <a href={s.shotUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section">
                      <img src={s.shotUrl} alt="Payment screenshot" className="h-48 w-full object-contain" />
                    </a>
                  ) : (
                    <p className="rounded-[12px] ring-1 ring-black/5 shadow-sm p-4 text-center text-xs text-shuttle">No screenshot</p>
                  )}
                  {s.shotUrl && <p className="mt-1 text-[11px] text-shuttle">Tap the picture to open it full size.</p>}
                </div>
              </div>
            );
          })}
          {pending.length === 0 && <p className="text-shuttle">Nothing to verify.</p>}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">KC 12th-month payouts</h2>
        <div className="space-y-2">
          {kcDue.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-section p-3 shadow-sm ring-1 ring-black/5 text-sm">
              <span className="min-w-0">
                {s.membership.user.name} · {s.membership.plan.nameEn} · due {s.dueDate.toLocaleDateString("en-IN")} · {formatINR(s.amountPaise)}
              </span>
              <form action={markKcPaid}>
                <input type="hidden" name="scheduleId" value={s.id} />
                <button className={`${btn} !w-auto !px-4 !py-2 text-sm`}>Mark paid</button>
              </form>
            </div>
          ))}
          {kcDue.length === 0 && <p className="text-shuttle">No upcoming KC payouts.</p>}
        </div>
      </section>
    </div>
  );
}
