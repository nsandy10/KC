"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { joinPlanAction } from "@/app/actions/membership";

// Shown when the member already has this plan. Offers the plan overview, or joining again after a confirmation.
export default function JoinAgainPanel({
  ta,
  planId,
  membershipId,
}: {
  ta: boolean;
  planId: string;
  membershipId: string;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mt-8 space-y-5">
      <p className="rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section p-4 text-sm text-gold">
        {ta ? "இந்தத் திட்டத்தில் நீங்கள் ஏற்கனவே சேர்ந்துள்ளீர்கள்." : "You have already joined this plan."}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href={`/dashboard?plan=${membershipId}`} className="kc-btn-ghost w-full justify-center">
          <Icon name="dashboard" className="text-gold text-[18px]" />
          {ta ? "திட்டம்" : "View plan"}
        </Link>
        <button type="button" onClick={() => setConfirming(true)} className="kc-btn-gold w-full">
          <Icon name="add_circle" className="text-[18px]" />
          {ta ? "மீண்டும் சேர்" : "Join again"}
        </button>
      </div>

      {/* The form is submitted by the confirm button in the popup below */}
      <form id="join-again-form" action={joinPlanAction} className="hidden">
        <input type="hidden" name="planId" value={planId} />
        <input type="hidden" name="allowRepeat" value="1" />
      </form>

      {confirming && (
        <div role="dialog" aria-modal="true" aria-labelledby="join-again-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/40 px-6">
          <div className="kc-card w-full max-w-sm p-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold">
              <Icon name="help" className="text-[24px]" />
            </span>
            <h2 id="join-again-title" className="mt-4 font-serif text-xl font-semibold">
              {ta ? "மீண்டும் சேர விரும்புகிறீர்களா?" : "Join this plan again?"}
            </h2>
            <p className="mt-2 text-sm text-shuttle">
              {ta
                ? "இந்தத் திட்டத்திற்கு புதிய 12 மாத அட்டவணை உங்கள் டாஷ்போர்டில் சேர்க்கப்படும். தற்போதுள்ள திட்டம் மாறாது."
                : "A new 12-month schedule for this plan will be added to your dashboard. Your existing plan stays as it is."}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setConfirming(false)} className="kc-btn-ghost w-full justify-center">
                {ta ? "ரத்து செய்" : "Cancel"}
              </button>
              <button type="submit" form="join-again-form" className="kc-btn-gold w-full">
                {ta ? "ஆம், சேர்" : "Yes, join"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
