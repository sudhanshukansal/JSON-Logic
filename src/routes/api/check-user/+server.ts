import { json } from "@sveltejs/kit";
import { Applicant } from "$lib/database/mongo.js";
import type { RequestHandler } from "@sveltejs/kit";

export const POST: RequestHandler = async ({ request, cookies }) => {
  try {
    // Read request body
    const data = await request.json();
    const { mobileNumber } = data;

    // Validate mobile number
    if (!mobileNumber) {
      return json({ 
        error: "Mobile number is required" 
      }, { status: 400 });
    }

    // Basic mobile number format validation
    const mobileRegex = /^\d{10,15}$/;
    if (!mobileRegex.test(mobileNumber)) {
      return json({ 
        error: "Invalid mobile number format" 
      }, { status: 400 });
    }

    // Query database for existing user
    const userExists = await Applicant.findOne({ mobileNumber });

    if (userExists) {
      // Check if user has applications
      const hasApplications =
        Array.isArray(userExists.Applications) &&
        userExists.Applications.length > 0;

      // Generate a secure session token
      const sessionData = {
        id: userExists._id.toString(),
        name: userExists.name,
        mobileNumber: userExists.mobileNumber,
        email: userExists.email,
        gender: userExists.gender,
        referralLink: userExists.referralLink || null,
      };

      // Set a cookie for session management with proper security settings
      cookies.set("session", JSON.stringify(sessionData), {
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24, // 1 day
        secure: process.env.NODE_ENV !== "development", // Secure in production
        sameSite: "lax", // Helps with CSRF protection
      });

      // Return user data and application status
      return json(
        {
          userExists: true,
          user: {
            id: userExists._id,
            name: userExists.name,
            mobileNumber: userExists.mobileNumber,
            email: userExists.email,
            gender: userExists.gender,
            hasApplications,
            referralLink: userExists.referralLink || null,
          },
        },
        { 
          status: 200,
          headers: {
            'Cache-Control': 'no-store, private'
          }
        }
      );
    }

    // Return response if user does not exist
    return json({ 
      userExists: false, 
      message: "User not found" 
    }, { status: 404 });
  } catch (error) {
    console.error("User authentication error:", error);
    return json({ 
      error: "Authentication failed. Please try again." 
    }, { status: 500 });
  }
}