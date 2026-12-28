"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";
import { buildSchedule } from "@/lib/schedule";
import { hashOtp } from "@/lib/otp";
import { randomBytes } from "crypto";

const RegisterSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  planId: z.string().min(1, "Choose a plan"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function registerAction(formData: FormData) {
  const parsed = RegisterSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    redirect(`/register?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }
  const d = parsed.data;
  const email = d.email ? d.email.toLowerCase() : null;

  const plan = await db.chitPlan.findUnique({ where: { id: d.planId } });
  if (!plan || !plan.active) redirect("/register?error=Invalid%20plan");

  const exists = await db.user.findFirst({
    where: { OR: [{ mobile: d.mobile }, ...(email ? [{ email }] : [])] },
  });
  if (exists) redirect("/register?error=Account%20already%20exists");

  const start = new Date();
  const user = await db.user.create({
    data: {
      name: d.name.trim(),
      mobile: d.mobile,
      email,
      passwordHash: await bcrypt.hash(d.password, 10),
      memberships: {
        create: {
          planId: plan.id,
          totalAmountPaise: plan.totalAmount * 100,
          startDate: start,
          schedule: { create: buildSchedule(start, plan.totalAmount) },
        },
      },
    },
  });

  await createSession({ userId: user.id, role: "MEMBER" });
  redirect("/dashboard");
}

export async function loginAction(formData: FormData) {
  const id = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const user = await db.user.findFirst({
    where: { OR: [{ email: id.toLowerCase() }, { mobile: id }] },
  });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    redirect("/login?error=Invalid%20credentials");
  }

  await createSession({ userId: user.id, role: user.role });
  redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
}

// Step 1 of password reset: send a code to the registered mobile.
export async function requestResetOtpAction(formData: FormData) {
  const mobile = String(formData.get("mobile") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    redirect("/forgot-password?error=Enter%20a%20valid%20mobile%20number");
  }
  if (!name) {
    redirect(`/forgot-password?mobile=${mobile}&error=${encodeURIComponent("Enter the name you registered with")}`);
  }

  const user = await db.user.findUnique({ where: { mobile } });
  const nameMatches =
    !!user && (user.name ?? "").trim().replace(/\s+/g, " ").toLowerCase() === name.toLowerCase();
  // Same message whether the number is unknown or the name is wrong, so numbers can't be checked.
  if (!user || !nameMatches) {
    redirect(`/forgot-password?mobile=${mobile}&error=${encodeURIComponent("We could not verify these details. Please contact KC.")}`);
  }

  // Details matched: issue a single-use token (valid 10 minutes). Only its hash is stored.
  const token = randomBytes(24).toString("hex");
  await db.user.update({
    where: { id: user.id },
    data: { resetOtpHash: hashOtp(token), resetOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000) },
  });
  redirect(`/forgot-password?mobile=${mobile}&verified=1&t=${token}`);
}

// Step 2 of password reset: check the code and set the new password.
export async function resetPasswordAction(formData: FormData) {
  const mobile = String(formData.get("mobile") ?? "").trim();
  const otp = String(formData.get("otp") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const back = `/forgot-password?mobile=${mobile}`;

  if (password.length < 8) redirect(`${back}&error=${encodeURIComponent("Password must be at least 8 characters")}`);

  const user = await db.user.findUnique({ where: { mobile } });
  const valid =
    user &&
    user.resetOtpHash &&
    user.resetOtpExpiresAt &&
    user.resetOtpExpiresAt > new Date() &&
    user.resetOtpHash === hashOtp(otp);

  if (!user || !valid) redirect(`${back}&error=${encodeURIComponent("Invalid or expired code")}`);

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(password, 10), resetOtpHash: null, resetOtpExpiresAt: null },
  });
  redirect("/login?reset=1");
}

export async function logoutAction() {
  destroySession();
  redirect("/");
}
