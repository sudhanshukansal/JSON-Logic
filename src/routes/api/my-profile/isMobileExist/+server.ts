import { json } from "@sveltejs/kit";
import { Applicant } from "$lib/database/mongo.js";
import type { RequestHandler } from "@sveltejs/kit";

interface RequestBody {
  mobileNumber?: string;
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const data = (await request.json()) as RequestBody;
    const { mobileNumber } = data;

    // Validate mobileNumber presence
    if (!mobileNumber) {
      return json(
        { success: false, error: "Mobile number is required" },
        { status: 400 }
      );
    }

    // Sanitize and validate mobile number
    const sanitizedMobile = mobileNumber.replace(/\D/g, "");
    const mobileRegex = /^\d{10,15}$/;
    if (!mobileRegex.test(sanitizedMobile)) {
      return json(
        { success: false, error: "Mobile number must be 10-15 digits" },
        { status: 400 }
      );
    }

    // Query MongoDB for existing mobile number
    // Note: Assuming mobileNumber is stored as Double in MongoDB
    const userExists = await Applicant.findOne({ mobileNumber: Number(sanitizedMobile) });

    // If you change mobileNumber to String in MongoDB schema, use this instead:
    // const userExists = await Applicant.findOne({ mobileNumber: sanitizedMobile });

    return json(
      { success: true, userExists: userExists !== null },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error checking mobile number:", error);

    // Handle specific MongoDB errors
    if (error.name === "MongoServerError") {
      return json(
        { success: false, error: "Database error. Please try again later." },
        { status: 500 }
      );
    }

    // Handle invalid number format (e.g., Number() conversion fails)
    // if (error instanceof TypeError || isNaN(Number(mobileNumber))) {
    //   return json(
    //     { success: false, error: "Invalid mobile number format" },
    //     { status: 400 }
    //   );
    // }

    // Generic error
    return json(
      { success: false, error: error.message || "Server error. Please try again later." },
      { status: 500 }
    );
  }
};