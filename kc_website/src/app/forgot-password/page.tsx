import Link from "next/link";
import { requestResetOtpAction, resetPasswordAction } from "@/app/actions/auth";
import { getLocale } from "@/lib/i18n";
import { input, btn } from "@/lib/ui";

export default function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: { mobile?: string; sent?: string; error?: string };
}) {
  const ta = getLocale() === "ta";
  const sent = searchParams.sent === "1";
  const mobile = (searchParams.mobile ?? "").replace(/\D/g, "");

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="mb-2 font-serif text-3xl font-bold">
        {ta ? "கடவுச்சொல்லை மீட்டமை" : "Reset password"}
      </h1>

      {searchParams.error && (
        <p className="mb-4 rounded-[12px] bg-red-50 p-3 text-sm text-red-700">{searchParams.error}</p>
      )}

      {!sent ? (
        <>
          <p className="mb-6 text-sm text-shuttle">
            {ta
              ? "பதிவு செய்த கைபேசி எண்ணை உள்ளிடுங்கள். 6 இலக்க குறியீடு அனுப்பப்படும்."
              : "Enter your registered mobile number. We will send a 6-digit code."}
          </p>
          <form action={requestResetOtpAction} className="space-y-4">
            <input
              name="mobile"
              required
              pattern="[6-9][0-9]{9}"
              placeholder={ta ? "கைபேசி எண் (10 இலக்கங்கள்)" : "Mobile (10 digits)"}
              className={input}
            />
            <button className={btn}>{ta ? "குறியீட்டை அனுப்பு" : "Send code"}</button>
          </form>
        </>
      ) : (
        <>
          <p className="mb-6 text-sm text-shuttle">
            {ta
              ? `இந்த எண் பதிவு செய்யப்பட்டிருந்தால், ${mobile} எண்ணுக்கு குறியீடு அனுப்பப்பட்டுள்ளது. குறியீடு 10 நிமிடங்களுக்கு செல்லுபடியாகும்.`
              : `If this number is registered, a code has been sent to ${mobile}. The code is valid for 10 minutes.`}
          </p>
          <form action={resetPasswordAction} className="space-y-4">
            <input type="hidden" name="mobile" value={mobile} />
            <input
              name="otp"
              required
              pattern="[0-9]{6}"
              inputMode="numeric"
              placeholder={ta ? "6 இலக்க குறியீடு" : "6-digit code"}
              className={input}
            />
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
          <Link href="/forgot-password" className="mt-4 inline-block text-sm text-gold">
            {ta ? "வேறு எண்ணைப் பயன்படுத்து" : "Use a different number"}
          </Link>
        </>
      )}

    </main>
  );
}
