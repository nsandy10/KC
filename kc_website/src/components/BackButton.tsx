"use client";

import { usePathname, useRouter } from "next/navigation";
import Icon from "@/components/Icon";

// A back button shown at the top left of every page except the home page.
// Goes to the previous page; if there is no history (e.g. the page was opened directly), goes home.
export default function BackButton({ locale }: { locale: "en" | "ta" }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/") return null;

  function goBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-5 md:px-6">
      <button type="button" onClick={goBack} className="kc-btn-ghost" aria-label={locale === "ta" ? "பின்செல்" : "Go back"}>
        <Icon name="arrow_back" className="text-gold text-[16px]" />
        {locale === "ta" ? "பின்செல்" : "Back"}
      </button>
    </div>
  );
}
