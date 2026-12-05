import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { registerAction } from "@/app/actions/auth";
import { getT, getLocale } from "@/lib/i18n";
import { input, btn } from "@/lib/ui";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: { plan?: string; error?: string };
}) {
  // Already logged in: go straight to the right home page.
  const session = await getSession();
  if (session) redirect(session.role === "ADMIN" ? "/admin" : "/dashboard");

  const t = getT();
  const locale = getLocale();
  const ta = locale === "ta";
  const plans = await db.chitPlan.findMany({ where: { active: true }, orderBy: { totalAmount: "asc" } });

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="mb-6 font-serif text-3xl font-bold">{t("register")}</h1>
      {searchParams.error && <p className="mb-4 rounded-[12px] bg-red-50 p-3 text-sm text-red-700">{searchParams.error}</p>}
      <form action={registerAction} className="space-y-4">
        <input name="name" required placeholder={ta ? "முழு பெயர்" : "Full name"} className={input} />
        <input
          name="mobile"
          required
          pattern="[6-9][0-9]{9}"
          placeholder={ta ? "கைபேசி எண் (10 இலக்கங்கள்)" : "Mobile (10 digits)"}
          className={input}
        />
        <input name="email" type="email" placeholder={ta ? "மின்னஞ்சல் (விருப்பத்தேர்வு)" : "Email (optional)"} className={input} />
        <select name="planId" required defaultValue={searchParams.plan} className={input}>
          <option value="" style={{ backgroundColor: "#ffffff", color: "#1E2430" }}>{t("choose_plan")}</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id} style={{ backgroundColor: "#ffffff", color: "#1E2430" }}>
              {locale === "ta" ? p.nameTa : p.nameEn} – ₹{p.totalAmount}
            </option>
          ))}
        </select>
        <input
          name="password"
          type="password"
          minLength={8}
          required
          placeholder={ta ? "கடவுச்சொல் (குறைந்தது 8 எழுத்துகள்)" : "Password (min 8)"}
          className={input}
        />
        <button className={btn}>{t("register")}</button>
      </form>
      <p className="mt-6 text-center text-sm text-shuttle">
        {ta ? "ஏற்கனவே பதிவு செய்துள்ளீர்களா? " : "Already registered? "}
        <Link href={`/login${searchParams.plan ? `?plan=${searchParams.plan}` : ""}`} className="font-semibold text-gold">
          {ta ? "உள்நுழையுங்கள்" : "Log in"}
        </Link>
      </p>
    </main>
  );
}
