import { json } from "@sveltejs/kit";
import { MSG91_TOKEN_AUTH, MSG91_WIDGET_ID } from "$env/static/private";

const WIDGET_ID = MSG91_WIDGET_ID;
const TOKEN_AUTH = MSG91_TOKEN_AUTH;

export async function POST({ request, fetch }) {
  try {
    const { mobileNumber } = await request.json();

    if (!mobileNumber || !/^[6-9]\d{9}$/.test(mobileNumber)) {
      return json({ error: "Invalid mobile number" }, { status: 400 });
    }

    const identifier = `91${mobileNumber}`;
    const payload = { identifier, tokenAuth: TOKEN_AUTH, widgetId: WIDGET_ID };
    const otpResponse = await fetch(
      "https://api.msg91.com/api/v5/widget/sendOtp",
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

    const otpData = await otpResponse.json();

    if (!otpResponse.ok) {
      throw new Error(
        `OTP send failed: ${otpResponse.status} - ${JSON.stringify(otpData)}`
      );
    }

    if (otpData.type === "success") {
      return json({
        success: true,
        requestId: otpData.message,
        message: "OTP sent successfully",
      });
    } else {
      throw new Error(otpData.message || "Failed to send OTP");
    }
  } catch (error) {
    console.error("OTP Send Error:", error.message);
    return json({ success: false, error: error.message }, { status: 500 });
  }
}
