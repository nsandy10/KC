import Link from "next/link";
import { requestResetOtpAction, resetPasswordAction } from "@/app/actions/auth";
import { getLocale } from "@/lib/i18n";
import { input, btn } from "@/lib/ui";

export default function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: { mobile?: string; verified?: string; t?: string; error?: string };
}) {
  const ta = getLocale() === "ta";
  const mobile = (searchParams.mobile ?? "").replace(/\D/g, "");
  // Shown only after the mobile number and registered name matched, with the one-time token from the link.
  const verified = searchParams.verified === "1" && /^[a-f0-9]{48}$/.test(searchParams.t ?? "");

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="mb-2 font-serif text-3xl font-bold">
        {ta ? "கடவுச்சொல்லை மீட்டமை" : "Reset password"}
      </h1>

      {searchParams.error && (
        <p className="mb-4 rounded-[12px] bg-red-50 p-3 text-sm text-red-700">{searchParams.error}</p>
      )}

      {!verified ? (
        <>
          <p className="mb-6 text-sm text-shuttle">
            {ta
              ? "பதிவு செய்த கைபேசி எண்ணையும் பெயரையும் உள்ளிடுங்கள்."
              : "Enter the mobile number and the name you registered with."}
          </p>
          <form action={requestResetOtpAction} className="space-y-4">
            <input
              name="mobile"
              required
              pattern="[6-9][0-9]{9}"
              defaultValue={mobile}
              placeholder={ta ? "கைபேசி எண் (10 இலக்கங்கள்)" : "Mobile (10 digits)"}
              className={input}
            />
            <input
              name="name"
              required
              placeholder={ta ? "பதிவு செய்த பெயர்" : "Name as registered"}
              className={input}
            />
            <button className={btn}>{ta ? "சரிபார்" : "Verify"}</button>
          </form>
        </>
      ) : (
        <>
          <p className="mb-6 text-sm text-shuttle">
            {ta ? "உங்கள் விவரங்கள் சரிபார்க்கப்பட்டன. புதிய கடவுச்சொல்லை அமையுங்கள்." : "Your details are verified. Set a new password."}
          </p>
          <form action={resetPasswordAction} className="space-y-4">
            <input type="hidden" name="mobile" value={mobile} />
            <input type="hidden" name="otp" value={searchParams.t} />
            <input
              name="password"
              type="password"
              minLength={8}
              required
              placeholder={ta ? "புதிய கடவுச்சொல் (குறைந்தது 8 எழுத்துகள்)" : "New password (min 8)"}
              className={input}
            />
            <button className={btn}>{ta ? "புதிய கடவுச்சொல்லை அமை" : "Set new password"}</button>
          </form>
        </>
      )}

      <Link href="/forgot-password" className="mt-4 inline-block text-sm text-gold">
        {ta ? "மீண்டும் தொடங்கு" : "Start again"}
      </Link>
    </main>
  );
}
