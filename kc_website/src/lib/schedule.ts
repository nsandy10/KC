import { CHIT_MONTHS, monthlyPaise } from "./money";

export function buildSchedule(startDate: Date, totalRupees: number) {
  const amount = monthlyPaise(totalRupees);
  // TEST ONLY: TEST_FIRST_MONTH_RUPEE="true" makes month 1 cost Rs 1. Remove before launch.
  const testFirstMonth = process.env.TEST_FIRST_MONTH_RUPEE === "true";

  return Array.from({ length: CHIT_MONTHS }, (_, i) => {
    const monthNo = i + 1;
    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);
    return {
      monthNo,
      amountPaise: monthNo === 1 && testFirstMonth ? 100 : amount,
      dueDate,
      status: monthNo === CHIT_MONTHS ? ("KC_PAYS" as const) : ("DUE" as const),
    };
  });
}
