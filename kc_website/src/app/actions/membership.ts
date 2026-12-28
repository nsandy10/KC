"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { buildSchedule } from "@/lib/schedule";

// A signed-in member joins one more chit plan. Each plan gets its own 12-month schedule.
export async function joinPlanAction(formData: FormData) {
  const { userId } = await requireUser();
  const planId = String(formData.get("planId") ?? "");

  const plan = await db.chitPlan.findUnique({ where: { id: planId } });
  if (!plan || !plan.active) redirect("/dashboard?error=invalid_plan");

  // A repeat join happens only when the member confirmed it in the popup (allowRepeat=1).
  const existing = await db.membership.findFirst({ where: { userId, planId: plan.id, status: "ACTIVE" } });
  const allowRepeat = String(formData.get("allowRepeat") ?? "") === "1";
  if (existing && !allowRepeat) redirect(`/dashboard?plan=${existing.id}&error=already_joined`);

  const start = new Date();
  const created = await db.membership.create({
    data: {
      userId,
      planId: plan.id,
      totalAmountPaise: plan.totalAmount * 100,
      startDate: start,
      schedule: { create: buildSchedule(start, plan.totalAmount) },
    },
  });

  redirect(`/dashboard?plan=${created.id}&joined=1`);
}
