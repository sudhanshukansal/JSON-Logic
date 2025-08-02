export function getUserConfirmationTemplate({
  userName,
  applicationName,
  bankName,
}) {
  return `
    <div style="max-width: 600px; margin: auto; background-color: #ffffff; padding: 24px; border-radius: 8px; font-family: Arial, sans-serif; color: #333333; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
      <!-- Header / Logo -->
      <div style="text-align: center; margin-bottom: 24px;">
        <img src="https://digitaldsa.com/logo/newLogo.png" alt="Digital DSA Logo" style="max-height: 60px;" />
      </div>

      <!-- Greeting -->
      <h2 style="font-size: 24px; margin-bottom: 16px;">
        🎉 Hi ${userName},
      </h2>

      <!-- Message Body -->
      <p style="font-size: 16px; line-height: 1.6; margin-bottom: 16px;">
        Thank you for choosing <strong>Digital DSA</strong> to apply for your <strong>${applicationName}</strong>. 
        We're excited to help you begin your journey with <strong>${bankName}</strong>.
      </p>

      <h3 style="font-size: 18px; margin-top: 24px; margin-bottom: 12px;">🔜 What Happens Next?</h3>
      <p style="font-size: 16px; line-height: 1.6; margin-bottom: 16px;">
        Our dedicated support team will reach out to you shortly with the next steps. 
        We'll be right beside you to answer any questions and ensure a smooth application process.
      </p>

      <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
        If you need immediate assistance, feel free to reply to this email or call us directly at 
        <a href="tel: 120-4994466" style="color: #1a73e8; text-decoration: none;"> 120-4994466</a>. 📞
      </p>

      <!-- Closing -->
      <p style="font-size: 16px; font-weight: 600; margin-bottom: 32px;">
        We’re here to help — every step of the way, right up to your loan approval! 🏁
      </p>

      <!-- Footer -->
      <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 32px 0;" />
      <div style="text-align: center; font-size: 14px; color: #777777;">
        <p>Digital DSA • <a href="mailto:support@digitaldsa.com" style="color: #1a73e8; text-decoration: none;">support@digitaldsa.in</a></p>
        <p><a href="https://www.digitaldsa.com" target="_blank" style="color: #1a73e8; text-decoration: none;">www.digitaldsa.com</a></p>
        <p style="margin-top: 12px;">© ${new Date().getFullYear()} Digital DSA. All rights reserved.</p>
      </div>
    </div>
  `;
}
