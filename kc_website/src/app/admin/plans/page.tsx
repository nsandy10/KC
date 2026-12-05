import { db } from "@/lib/db";
import { updatePlan } from "@/app/actions/admin";
import { monthlyPaise, formatINR } from "@/lib/money";
import { card, input, btn } from "@/lib/ui";

export default async function PlansAdmin() {
  const plans = await db.chitPlan.findMany({ orderBy: { totalAmount: "asc" } });

  return (
    <div className="space-y-6">
      {plans.map((p) => (
        <form key={p.id} action={updatePlan} className={`${card} grid gap-3 md:grid-cols-3`}>
          <input type="hidden" name="id" value={p.id} />
          <input name="nameEn" defaultValue={p.nameEn} className={input} />
          <input name="nameTa" defaultValue={p.nameTa} className={input} />
          <input name="badge" defaultValue={p.badge ?? ""} placeholder="Badge" className={input} />
          <input name="totalAmount" type="number" min={1} defaultValue={p.totalAmount} className={input} />
          <input name="shotsFree" type="number" min={0} defaultValue={p.shotsFree} className={input} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" defaultChecked={p.active} /> Active
          </label>
          <p className="text-sm text-shuttle md:col-span-2">
            Member monthly (months 1–11): {formatINR(monthlyPaise(p.totalAmount))} · KC pays month 12
          </p>
          <button className={`${btn} md:col-span-3`}>Save plan</button>
        </form>
      ))}
      <p className="text-xs text-shuttle">
        Changing a plan updates new registrations only. Existing members keep their frozen schedule.
      </p>
    </div>
  );
}
