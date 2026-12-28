import Link from "next/link";
import { getCms } from "@/lib/cms";
import { getLocale } from "@/lib/i18n";
import Icon from "@/components/Icon";

export default async function Footer() {
  const locale = getLocale();
  const c = await getCms(["contact_address", "contact_phone", "contact_email", "contact_whatsapp"]);
  const wa = c.contact_whatsapp?.replace(/\D/g, "");

  return (
    <footer className="mt-20 bg-section shadow-[0_-10px_30px_-18px_rgba(30,36,48,0.2)]">
      <div className="h-[3px] w-full bg-kc-stripe" aria-hidden />
      <div className="mx-auto grid max-w-[1280px] gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/kc-logo.png" alt="KC – Kanagu Crackers" className="h-24 w-auto" />
          <p className="mt-1 text-xs font-bold uppercase leading-none tracking-[0.14em] text-gold">Kanagu Crackers</p>
          <p className="mt-3 text-xs text-shuttle">
            {locale === "ta"
              ? "KC – கனகு பட்டாசு • தீபாவளி கொண்டாட்ட சீட்டுகள் & பட்டாசுகள்"
              : "KC – Kanagu Crackers • Diwali Celebration Chits & Crackers"}
          </p>
        </div>

        <div>
          <p className="kc-eyebrow mb-3">{locale === "ta" ? "விரைவு இணைப்புகள்" : "Quick links"}</p>
          <ul className="space-y-2 text-xs text-shuttle">
            <li><Link href="/plans" className="hover:text-gold">{locale === "ta" ? "பட்டாசு சீட்டு திட்டங்கள்" : "Pattasu Chit Plans"}</Link></li>
            <li><Link href="/crackers" className="hover:text-gold">{locale === "ta" ? "பட்டாசு பட்டியல்" : "Crackers Catalogue"}</Link></li>
            <li><Link href="/dashboard" className="hover:text-gold">{locale === "ta" ? "என் திட்டங்கள்" : "My Plans"}</Link></li>
            <li><Link href="/admin" className="text-gold hover:text-gold">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <p className="kc-eyebrow mb-3">{locale === "ta" ? "தொடர்பு" : "Contact & enquiry"}</p>
          <p className="text-xs text-shuttle">{c.contact_address}</p>
          <p className="mt-2 text-xs text-shuttle">Phone: {c.contact_phone} • {c.contact_email}</p>
          {wa && (
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="kc-btn-ghost mt-4">
              <Icon name="chat" className="text-gold text-[16px]" />
              WhatsApp Enquiry
            </a>
          )}
        </div>
      </div>
      <div className="shadow-[0_-10px_20px_-18px_rgba(30,36,48,0.25)] py-4 text-center text-xs text-shuttle">
        © 2026 KC – Kanagu Crackers. All rights reserved.
      </div>
    </footer>
  );
}
