"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { setLocale } from "@/app/actions/locale";

// Switches EN/தமிழ் and stays on the same page (same path and query string).
export default function LocaleToggle({ locale }: { locale: "en" | "ta" }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const next = query ? `${pathname}?${query}` : pathname;

  return (
    <form action={setLocale} data-same-page>
      <input type="hidden" name="locale" value={locale === "en" ? "ta" : "en"} />
      <input type="hidden" name="next" value={next} />
      <button className="rounded-full ring-1 ring-black/5 shadow-sm px-3 py-1.5 text-xs text-gold transition hover:-translate-y-0.5 hover:shadow-card-hover">
        {locale === "en" ? "தமிழ்" : "English"}
      </button>
    </form>
  );
}
