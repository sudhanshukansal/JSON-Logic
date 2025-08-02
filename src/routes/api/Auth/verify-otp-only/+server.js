import { json } from "@sveltejs/kit";
import {
  RESEND_API_KEY,
  VITE_SMTP_USER,
  MSG91_TOKEN_AUTH,
  MSG91_WIDGET_ID,
} from "$env/static/private";
import { Resend } from "resend";

const resend = new Resend(RESEND_API_KEY);

const WIDGET_ID = MSG91_WIDGET_ID;
const TOKEN_AUTH = MSG91_TOKEN_AUTH;

export async function POST({ request, fetch }) {
  try {
    const { otpCode, reqId, userName, newNumber } = await request.json();

    if (!otpCode || otpCode.length !== 4 || !/^\d{4}$/.test(otpCode)) {
      return json(
        { success: false, error: "Invalid OTP. Must be a 4-digit number" },
        { status: 400 }
      );
    }

    if (!reqId) {
      return json(
        { success: false, error: "reqId is required" },
        { status: 400 }
      );
    }

    const payload = {
      otp: otpCode,
      reqId: reqId, // Ensure this matches MSG91's expected key
      widgetId: WIDGET_ID,
      tokenAuth: TOKEN_AUTH,
    };

    const response = await fetch(
      "https://api.msg91.com/api/v5/widget/verifyOtp",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          tokenauth: TOKEN_AUTH,
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const result = await response.json();

    if (result.type === "success") {
      await sendAdminNewApplicationNotification({ userName, newNumber });

      return json({
        success: true,
        message: "OTP verified successfully",
      });
    }

    throw new Error(result.message || "OTP verification failed");
  } catch (error) {
    console.error("Verify OTP Error:", error.message);
    return json({ success: false, error: error.message }, { status: 401 });
  }
}

// mail
async function sendAdminNewApplicationNotification({ userName, newNumber }) {
  const subject = `New Application Received: ${userName}!`;

  const html = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2>📥 New Application Received</h2>
        <p>Hello,</p>
        <p><strong>${userName}</strong> has submitted a new loan application through the Digital DSA platform, his updated number is <strong>${newNumber}</strong></p>
        <p>Please log in to the admin dashboard to review the details and take further action.</p>
        <br />
        <p>Best regards,<br />Digital DSA Team</p>
      </div>
    `;

  try {
    const message = await resend.emails.send({
      from: `Digital DSA <${VITE_SMTP_USER}>`,
      to: `Digital DSA <${VITE_SMTP_USER}>`,
      subject,
      html,
    });
    if (message.error) {
      throw new Error(message.error.message);
    }
    return { success: true, message: "Admin notification sent successfully" };
  } catch (error) {
    console.error("Failed to send admin notification:", error.message || error);
    return { success: false, message: "Failed to send admin notification" };
  }
}
