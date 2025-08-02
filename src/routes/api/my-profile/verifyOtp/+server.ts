import { json } from "@sveltejs/kit";
import { Applicant } from "$lib/database/mongo.js";
import type { RequestHandler } from "@sveltejs/kit";
import { z } from "zod";
import { MSG91_TOKEN_AUTH, MSG91_WIDGET_ID } from "$env/static/private";

const WIDGET_ID = MSG91_WIDGET_ID;
const TOKEN_AUTH = MSG91_TOKEN_AUTH;

// Validate environment variables at startup
if (!WIDGET_ID || !TOKEN_AUTH) {
    throw new Error("MSG91 configuration is missing");
}

const requestSchema = z.object({
    otpCode: z.string().regex(/^\d{4}$/, "OTP must be a 4-digit number"),
    reqId: z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "Invalid request ID"),
});

interface RequestBody {
    otpCode: string;
    reqId: string;
}

interface Msg91Response {
    type: string;
    message?: string;
    code?: string;
}

export const POST: RequestHandler = async ({ request, locals }) => {
    try {
        // Enforce authentication
        if (!locals.user) {
            return json(
                { success: false, error: "Unauthorized access" },
                { status: 403 }
            );
        }

        // Parse and validate request body
        const data = (await request.json()) as RequestBody;
        const result = requestSchema.safeParse(data);
        if (!result.success) {
            return json(
                { success: false, error: result.error.issues[0].message },
                { status: 400 }
            );
        }

        const { otpCode, reqId } = result.data;
     
        // Prepare MSG91 payload
        const payload = {
            otp: otpCode,
            reqId,
            widgetId: WIDGET_ID,
        };

        // Call MSG91 API
        const response = await fetch(
            "https://api.msg91.com/api/v5/widget/verifyOtp",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "tokenauth": TOKEN_AUTH,
                    "Accept": "application/json",
                },
                body: JSON.stringify(payload),
            }
        );

        const resultMsg91 = (await response.json()) as Msg91Response;

        if (!response.ok) {
            const errorMsg = resultMsg91.message || `HTTP ${response.status}`;
            if (response.status === 429) {
                return json(
                    { success: false, error: "Too many requests. Try again later." },
                    { status: 429 }
                );
            }
            throw new Error(`OTP verification failed: ${errorMsg}`);
        }

        if (resultMsg91.type !== "success") {
            const errorMsg = resultMsg91.message || "Unknown error";
            if (errorMsg.includes("Invalid OTP") || errorMsg.includes("expired")) {
                return json(
                    { success: false, error: "Invalid or expired OTP" },
                    { status: 400 }
                );
            }
            throw new Error(`OTP verification failed: ${errorMsg}`);
        }

        // Optionally update Applicant to mark mobile number as verified
        await Applicant.updateOne(
            { _id: locals.user.id },
            { $set: { mobileNumberVerified: true, updatedAt: new Date() } }
        );

        return json(
            {
                success: true,
                message: "OTP verified successfully",
                reqId,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Verify OTP Error:", {
            message: error.message,
            stack: error.stack,
            userId: locals.user?.id,
        });

        // Handle network errors
        if (error.message.includes("network") || error.message.includes("Failed to fetch")) {
            return json(
                { success: false, error: "Network error. Please check your connection." },
                { status: 503 }
            );
        }

        // Handle MSG91-specific errors
        if (error.message.includes("verification failed")) {
            return json(
                { success: false, error: "Invalid or expired OTP" },
                { status: 400 }
            );
        }

        // Generic error
        return json(
            { success: false, error: "Server error. Please try again later." },
            { status: 500 }
        );
    }
};