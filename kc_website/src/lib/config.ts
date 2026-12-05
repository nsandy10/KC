export const config = {
  paymentsEnabled: process.env.PAYMENTS_ENABLED === "true",
  upiId: process.env.UPI_ID ?? "",
  upiPayeeName: process.env.UPI_PAYEE_NAME ?? "KC Kanagu Crackers",
  verificationDays: 3,
};
