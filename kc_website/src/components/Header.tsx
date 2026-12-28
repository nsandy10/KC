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
      <div className="h-[3px] w-full bg-kc-stripe" aria-hidden />
      <nav className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-0 px-5 py-3.5 md:px-6">
        <Link href="/" className="kc-logo flex flex-col items-center" aria-label="KC – Kanagu Crackers home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/kc-logo.png" alt="KC – Kanagu Crackers" className="h-12 w-auto md:h-14" />
          <span className="mt-0.5 text-[10px] font-bold uppercase leading-none tracking-[0.14em] text-gold md:text-[11px]">
            Kanagu Crackers
          </span>
        </Link>

        <SiteNav items={items} actions={actions} />
      </nav>
    </header>
  );
}
