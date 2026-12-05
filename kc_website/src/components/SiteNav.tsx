"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import Icon from "@/components/Icon";

export type NavItem = { href: string; label: string; exact?: boolean };

// Header navigation. The current page's link is highlighted. On phones the links
// and actions open from a menu button.
export default function SiteNav({ items, actions }: { items: NavItem[]; actions: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (i: NavItem) =>
    i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(`${i.href}/`);

  return (
    <>
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="ml-auto flex h-10 w-10 items-center justify-center rounded-[10px] ring-1 ring-black/5 shadow-sm text-gold md:hidden"
      >
        <Icon name={open ? "close" : "menu"} className="text-[22px]" />
      </button>

      <div
        className={`${open ? "flex" : "hidden"} w-full flex-col gap-5 pt-4 shadow-[0_-10px_20px_-18px_rgba(30,36,48,0.25)] md:flex md:w-auto md:flex-row md:items-center md:gap-6 md:pt-0`}
      >
        <div className="flex flex-col gap-4 text-sm font-semibold md:flex-row md:items-center md:gap-6">
          {items.map((i) => {
            const active = isActive(i);
            return (
              <Link
                key={i.href}
                href={i.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={
                  active
                    ? "border-b-2 border-gold pb-1.5 text-gold"
                    : "pb-1.5 text-shuttle transition hover:text-gold"
                }
              >
                {i.label}
              </Link>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3 md:gap-6">{actions}</div>
      </div>
    </>
  );
}
