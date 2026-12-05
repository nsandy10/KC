// Sends the reset code to the member's phone.
// Development: the code is printed in the terminal, so no SMS is needed to test.
// Production: connect an SMS provider (for example MSG91) here before launch.
export async function sendOtp(mobile: string, otp: string) {
  if (process.env.NODE_ENV !== "production") {
    console.log(`\n[DEV] Reset code for ${mobile}: ${otp}\n`);
    return;
  }
  throw new Error("SMS provider is not configured");
}
