"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type AdminTab = { href: string; label: string };

// Admin quick links. The current section is underlined. Scrolls sideways on phones.
export default function AdminTabs({ tabs }: { tabs: AdminTab[] }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="mb-6 flex gap-5 overflow-x-auto whitespace-nowrap shadow-[0_8px_12px_-12px_rgba(30,36,48,0.2)] pb-3 text-sm">
      {tabs.map((tab) => {
        const active = isActive(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "border-b-2 border-gold pb-2.5 font-semibold text-gold"
                : "pb-2.5 text-gold hover:text-gold"
            }
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
