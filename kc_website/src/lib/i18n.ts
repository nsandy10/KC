import { cookies } from "next/headers";

const en = {
  hero_title: "Celebrate More. Pay Less.",
  hero_sub: "Join a 12-month Pattasu Chit. Pay 11 months, and we pay the 12th.",
  plans: "Plans",
  join: "Join Now",
  login: "Login",
  logout: "Logout",
  register: "Register",
  my_plan: "My Plan",
  choose_plan: "Choose a plan",
  no_plan: "You have no active plan.",
  total_value: "Total celebration value",
  monthly: "Monthly",
  months_paid: "Months paid",
  month: "Month",
  kc_pays: "Paid by KC",
  status_due: "Due",
  status_pending: "Pending verification",
  status_paid: "Paid",
  pay_now: "Pay this month",
  pay_closed: "Online payments open soon.",
  upi_hint: "Tap the button in your UPI app, or scan the QR. Pay the exact amount shown.",
  utr_label: "UTR / transaction reference",
  submit: "Submit payment details",
  pending_msg: "Thank you! Your payment is being verified. Your profile will be updated within 2–3 days.",
  rejected: "Rejected:",
};

const ta: Record<keyof typeof en, string> = {
  hero_title: "அதிகமாகக் கொண்டாடுங்கள். குறைவாகச் செலுத்துங்கள்.",
  hero_sub: "12 மாத பட்டாசு சீட்டில் சேருங்கள். 11 மாதங்கள் செலுத்துங்கள்; 12-ஆம் மாதம் நாங்கள் செலுத்துவோம்.",
  plans: "திட்டங்கள்",
  join: "இப்போதே சேருங்கள்",
  login: "உள்நுழை",
  logout: "வெளியேறு",
  register: "பதிவு செய்",
  my_plan: "என் திட்டம்",
  choose_plan: "திட்டத்தைத் தேர்ந்தெடு",
  no_plan: "உங்களுக்கு செயலில் உள்ள திட்டம் இல்லை.",
  total_value: "மொத்த கொண்டாட்ட மதிப்பு",
  monthly: "மாதத் தவணை",
  months_paid: "செலுத்திய மாதங்கள்",
  month: "மாதம்",
  kc_pays: "KC செலுத்தும்",
  status_due: "செலுத்த வேண்டியது",
  status_pending: "சரிபார்ப்பில்",
  status_paid: "செலுத்தப்பட்டது",
  pay_now: "இந்த மாதம் செலுத்து",
  pay_closed: "ஆன்லைன் பணம் செலுத்தல் விரைவில் தொடங்கும்.",
  upi_hint: "UPI செயலியில் பட்டனை அழுத்தவும் அல்லது QR-ஐ ஸ்கேன் செய்யவும். காட்டிய சரியான தொகையைச் செலுத்தவும்.",
  utr_label: "UTR / பரிவர்த்தனை எண்",
  submit: "பணம் செலுத்தல் விவரங்களைச் சமர்ப்பி",
  pending_msg: "நன்றி! உங்கள் பணம் சரிபார்க்கப்படுகிறது. 2–3 நாட்களுக்குள் உங்கள் சுயவிவரம் புதுப்பிக்கப்படும்.",
  rejected: "நிராகரிக்கப்பட்டது:",
};

export type Locale = "en" | "ta";
export type TKey = keyof typeof en;

export function getLocale(): Locale {
  return cookies().get("locale")?.value === "ta" ? "ta" : "en";
}

export function getT() {
  const l = getLocale();
  return (k: TKey) => (l === "ta" ? ta[k] : en[k]);
}
