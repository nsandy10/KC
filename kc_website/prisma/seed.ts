import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const plans = [
  { slug: "starter", nameEn: "Starter Plan", nameTa: "தொடக்கத் திட்டம்", totalAmount: 3000, shotsFree: 0, badge: "12 Months" },
  { slug: "classic", nameEn: "Classic Plan", nameTa: "கிளாசிக் திட்டம்", totalAmount: 5000, shotsFree: 0, badge: "12 Months" },
  { slug: "premium", nameEn: "Premium Plan", nameTa: "பிரீமியம் திட்டம்", totalAmount: 10000, shotsFree: 0, badge: "Most Popular" },
  { slug: "elite", nameEn: "Elite Plan", nameTa: "எலைட் திட்டம்", totalAmount: 15000, shotsFree: 25, badge: "Exclusive Offer" },
  { slug: "royal", nameEn: "Royal Plan", nameTa: "ராயல் திட்டம்", totalAmount: 20000, shotsFree: 30, badge: "Most Exclusive" },
];

async function main() {
  for (const p of plans) {
    await db.chitPlan.upsert({ where: { slug: p.slug }, update: {}, create: p });
  }

  const email = process.env.ADMIN_EMAIL;
  const mobile = process.env.ADMIN_MOBILE;
  const password = process.env.ADMIN_PASSWORD;
  if (email && mobile && password) {
    const passwordHash = await bcrypt.hash(password, 10);
    await db.user.upsert({
      where: { email },
      update: { role: "ADMIN", passwordHash },
      create: { name: "Admin", email, mobile, role: "ADMIN", passwordHash },
    });
  }

  const cms: Record<string, string> = {
    about_en: "KC – Kanagu Crackers brings families together through celebration. Join our Pattasu Chit and enjoy festive crackers with a 12th month paid by us.",
    about_ta: "KC – கனகு பட்டாசு குடும்பங்களை கொண்டாட்டத்தால் ஒன்றிணைக்கிறது. எங்கள் பட்டாசு சீட்டில் சேருங்கள்; 12-ஆம் மாதம் நாங்கள் செலுத்துவோம்.",
    contact_address: "Sivakasi Main Road, Tamil Nadu – 626123",
    contact_phone: "+91 00000 00000",
    contact_email: "care@kanagucrackers.in",
    contact_whatsapp: "919000000000",
  };
  for (const [key, value] of Object.entries(cms)) {
    await db.cmsContent.upsert({ where: { key }, update: {}, create: { key, value } });
  }
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });