import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { getSession } from "@/lib/session";
import { getT, getLocale } from "@/lib/i18n";
import { input, btn } from "@/lib/ui";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string; reset?: string; plan?: string };
}) {
  // Already logged in: go straight to the right home page.
  const session = await getSession();
  if (session) redirect(session.role === "ADMIN" ? "/admin" : "/dashboard");

  const t = getT();
  const ta = getLocale() === "ta";
  const registerHref = `/register${searchParams.plan ? `?plan=${searchParams.plan}` : ""}`;

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="mb-6 font-serif text-3xl font-bold">{t("login")}</h1>
      {searchParams.reset && (
        <p className="mb-4 rounded-[12px] ring-1 ring-black/5 shadow-sm bg-section p-3 text-sm text-gold">
          {ta ? "கடவுச்சொல் புதுப்பிக்கப்பட்டது. தயவுசெய்து உள்நுழையுங்கள்." : "Password updated. Please log in."}
        </p>
      )}
      {searchParams.error && <p className="mb-4 rounded-[12px] bg-red-50 p-3 text-sm text-red-700">{searchParams.error}</p>}

      <p className="mb-2 text-sm font-semibold text-gold">
        {ta ? "ஏற்கனவே பதிவு செய்துள்ளீர்களா? உள்நுழையுங்கள்" : "Already registered? Log in"}
      </p>
      <form action={loginAction} className="space-y-4">
        <input
          name="identifier"
          required
          placeholder={ta ? "மின்னஞ்சல் அல்லது கைபேசி எண்" : "Email or mobile"}
          className={input}
        />
        <input
          name="password"
          type="password"
          required
          placeholder={ta ? "கடவுச்சொல்" : "Password"}
          className={input}
        />
        <button className={btn}>{t("login")}</button>
      </form>
      <div className="mt-5 flex justify-between text-sm">
        <Link href="/forgot-password" className="text-gold">
          {ta ? "கடவுச்சொல்லை மறந்துவிட்டீர்களா?" : "Forgot password?"}
        </Link>
      </div>

      <div className="mt-10 rounded-2xl bg-section p-6">
        <p className="mb-4 text-sm text-shuttle">
          {ta
            ? "KC-க்கு புதியவரா? சீட்டு திட்டத்தில் சேர கணக்கை உருவாக்குங்கள்."
            : "New to KC? Create an account to join a chit plan."}
        </p>
        <Link href={registerHref} className="kc-btn-ghost w-full">
          {t("register")}
        </Link>
      </div>
    </main>
  );
}
