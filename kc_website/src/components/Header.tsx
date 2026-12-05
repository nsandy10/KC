import Link from "next/link";
import { Suspense } from "react";
import { getSession } from "@/lib/session";
import { getLocale, getT } from "@/lib/i18n";
import { logoutAction } from "@/app/actions/auth";
import Icon from "@/components/Icon";
import LocaleToggle from "@/components/LocaleToggle";
import SiteNav, { type NavItem } from "@/components/SiteNav";

export default async function Header() {
  const s = await getSession();
  const t = getT();
  const locale = getLocale();

  const items: NavItem[] = [
    { href: "/", label: locale === "ta" ? "முகப்பு" : "Home", exact: true },
    { href: "/plans", label: t("plans") },
    { href: "/crackers", label: locale === "ta" ? "பட்டாசு பட்டியல்" : "Crackers Catalogue" },
    ...(s?.role === "MEMBER" ? [{ href: "/dashboard", label: t("my_plan") }] : []),
    ...(s?.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  const actions = (
    <>
      {!s ? (
        <Link href="/login" className="kc-btn-ghost">
          <Icon name="person" className="text-gold text-[16px]" />
          {locale === "ta" ? "உள்நுழை / என் கணக்கு" : "Login / My Account"}
        </Link>
      ) : (
        <form action={logoutAction}>
          <button className="kc-btn-ghost">
            <Icon name="logout" className="text-gold text-[16px]" />
            {t("logout")}
          </button>
        </form>
      )}
      <Suspense fallback={null}>
        <LocaleToggle locale={locale} />
      </Suspense>
    </>
  );

  return (
    <header className="sticky top-0 z-50 shadow-[0_6px_24px_-12px_rgba(30,36,48,0.18)] bg-page/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-0 px-5 py-3.5 md:px-6">
        <Link href="/" className="kc-logo flex flex-col items-start">
          <span className="font-serif text-[22px] font-bold leading-none text-gold">
            KC<sup className="text-[9px] text-gold">✦</sup>
          </span>
          <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
            Kanagu Crackers
          </span>
        </Link>

        <SiteNav items={items} actions={actions} />
      </nav>
    </header>
  );
}
