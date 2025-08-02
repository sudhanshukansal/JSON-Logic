import { Applicant } from "$lib/database/mongo";
import { json } from "@sveltejs/kit";
export async function POST({ request }) {
  try {
    const { mobileNumber, url } = await request.json();

    // Query database for existing user
    const userExists = await Applicant.findOne({ mobileNumber });
    if (!userExists) {
      return json(
        { error: "User not found. Please check the mobile number." },
        { status: 404 }
      );
    }

    if (userExists.referralLink) {
      return json({
        message: "Referral link already exists",
        referralLink: userExists.referralLink,
      });
    }
    const uniqueToken = userExists?._id.toString(); // or use another unique identifier
    const referralLink = `${url}/refer-&-earn/referrer?referrer=${uniqueToken}`;

    await Applicant.updateOne({ mobileNumber }, { $set: { referralLink } });

    return json({
      message: "Referral link generated successfully",
      referralLink,
    });
  } catch (error) {
    console.error("Error generating referral link:", error);
    return json({ error: "An unexpected error occurred. Please try again." }, { status: 500 });
  }
}