import { getCms } from "@/lib/cms";
import { saveCms } from "@/app/actions/admin";
import { card, input, btn } from "@/lib/ui";

export default async function CmsPage() {
  const c = await getCms([
    "about_en", "about_ta", "contact_address", "contact_phone", "contact_email", "contact_whatsapp",
    "terms_en", "terms_ta",
  ]);

  return (
    <form action={saveCms} className={`${card} space-y-4`}>
      <label className="block text-sm">Terms &amp; Conditions (English, one point per line)</label>
      <textarea name="terms_en" defaultValue={c.terms_en} rows={6} className={input} />
      <label className="block text-sm">Terms &amp; Conditions (Tamil, one point per line)</label>
      <textarea name="terms_ta" defaultValue={c.terms_ta} rows={6} className={input} />
      <label className="block text-sm">About us (English)</label>
      <textarea name="about_en" defaultValue={c.about_en} rows={4} className={input} />
      <label className="block text-sm">About us (Tamil)</label>
      <textarea name="about_ta" defaultValue={c.about_ta} rows={4} className={input} />
      <label className="block text-sm">Address</label>
      <input name="contact_address" defaultValue={c.contact_address} className={input} />
      <label className="block text-sm">Phone</label>
      <input name="contact_phone" defaultValue={c.contact_phone} className={input} />
      <label className="block text-sm">Email</label>
      <input name="contact_email" defaultValue={c.contact_email} className={input} />
      <label className="block text-sm">WhatsApp number (country code, no +)</label>
      <input name="contact_whatsapp" defaultValue={c.contact_whatsapp} className={input} />
      <button className={btn}>Save and publish</button>
    </form>
  );
}
