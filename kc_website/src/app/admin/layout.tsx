import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/session";
import AdminTabs from "@/components/AdminTabs";
import AdminNotifications from "@/components/AdminNotifications";

const tabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/users", label: "Members" },
  { href: "/admin/plans", label: "Chit plans" },
  { href: "/admin/catalogue", label: "Catalogue" },
  { href: "/admin/cms", label: "About & contact" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 md:p-6">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <AdminTabs tabs={tabs} />
        </div>
        <AdminNotifications />
      </div>
      {children}
    </div>
  );
}
