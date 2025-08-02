import { MSG91_TOKEN_AUTH, MSG91_WIDGET_ID } from "$env/static/private";
import { json } from "@sveltejs/kit";

const WIDGET_ID = MSG91_WIDGET_ID;
const TOKEN_AUTH = MSG91_TOKEN_AUTH;

export async function POST({ request, fetch }) {
  try {
    const { otpCode, reqId, mobileNumber } = await request.json();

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

    if (!response.ok) {
      throw new Error(
        `OTP verification failed: ${response.status} - ${JSON.stringify(result)}`
      );
    }

    if (result.type === "success") {
      const userCheck = await fetch("/api/check-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobileNumber }),
      });
      const userData = await userCheck.json();


      return json({
        success: true,
        userExists: userData.userExists,
        message: "OTP verified successfully",
      });
    }

    throw new Error(result.message || "OTP verification failed");
  } catch (error) {
    console.error("Verify OTP Error:", error.message);
    return json({ success: false, error: error.message }, { status: 401 });
  }
}
