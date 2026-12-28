"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { submitPaymentAction } from "@/app/actions/payments";

const EN: Record<string, string> = {
  missing: "Enter either the mobile number used for payment or the UTR / reference number. You only need one of them.",
  invalid_reference: "Enter either the mobile number used for payment or the UTR / reference number. You only need one of them.",
  invalid_mobile: "Enter a valid 10-digit mobile number.",
  invalid_utr: "Enter a valid UTR / reference number (6 to 30 letters or numbers).",
  utr_used: "This UTR was already used.",
  invalid_screenshot: "Upload a JPG, PNG or WEBP screenshot up to 5 MB.",
  upload_failed: "The screenshot could not be uploaded. Please try again.",
  not_payable: "This month cannot be paid right now.",
  generic: "Something went wrong. Please try again.",
};
const TA: Record<string, string> = {
  missing: "பணம் செலுத்திய மொபைல் எண் அல்லது UTR / பரிவர்த்தனை எண்ணை உள்ளிடவும்.",
  invalid_reference: "பணம் செலுத்திய மொபைல் எண் அல்லது UTR / பரிவர்த்தனை எண்ணை உள்ளிடவும்.",
  invalid_mobile: "சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.",
  invalid_utr: "சரியான UTR / பரிவர்த்தனை எண்ணை உள்ளிடவும் (6 முதல் 30 எழுத்துகள் அல்லது எண்கள்).",
  utr_used: "இந்த UTR ஏற்கனவே பயன்படுத்தப்பட்டுள்ளது.",
  invalid_screenshot: "JPG, PNG அல்லது WEBP ஸ்கிரீன்ஷாட்டை 5 MB வரை பதிவேற்றவும்.",
  upload_failed: "ஸ்கிரீன்ஷாட்டைப் பதிவேற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
  not_payable: "இந்த மாதத்தை இப்போது செலுத்த முடியாது.",
  generic: "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.",
};

// Checks the payment fields in the browser first, so the popup appears on the same page at once.
// If the server still rejects the submission, the page passes the error code back in as returnError.
export default function PaymentForm({
  ta,
  className,
  returnError,
  children,
}: {
  ta: boolean;
  className: string;
  returnError: string | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const copy = ta ? TA : EN;
  const [code, setCode] = useState<string | null>(returnError);

  function validate(form: HTMLFormElement): string | null {
    const fd = new FormData(form);
    const mobile = String(fd.get("payerMobile") ?? "").trim();
    const utr = String(fd.get("utr") ?? "").trim();
    if (!mobile && !utr) return "missing";
    if (mobile && !/^[6-9]\d{9}$/.test(mobile)) return "invalid_mobile";
    if (utr && !/^[A-Za-z0-9]{6,30}$/.test(utr)) return "invalid_utr";
    return null;
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const problem = validate(e.currentTarget);
    if (problem) {
      e.preventDefault();
      setCode(problem);
    }
  }

  // OK closes the popup and removes the error from the address, so a refresh does not show it again.
  function close() {
    setCode(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("error")) {
      url.searchParams.delete("error");
      router.replace(url.pathname + url.search);
    }
  }

  return (
    <>
      <form id="payment-form" action={submitPaymentAction} onSubmit={onSubmit} className={className}>
        {children}
      </form>

      {code && (
        <div role="dialog" aria-modal="true" aria-labelledby="payment-popup-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/40 px-6">
          <div className="kc-card w-full max-w-sm p-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold">
              <Icon name="error" className="text-[24px]" />
            </span>
            <h2 id="payment-popup-title" className="mt-4 font-serif text-xl font-semibold">
              {ta ? "சரிபார்க்கவும்" : "Please check"}
            </h2>
            <p className="mt-2 text-sm text-shuttle">{copy[code] ?? copy.generic}</p>
            <button type="button" onClick={close} className="kc-btn-gold mt-6 w-full">
              {ta ? "சரி" : "OK"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
