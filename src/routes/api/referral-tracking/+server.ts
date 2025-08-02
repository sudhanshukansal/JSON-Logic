import { Applicant } from "$lib/database/mongo.js";
import { json } from "@sveltejs/kit";
import { ObjectId } from "mongodb";
export async function POST({ request }) {
    try {
        const { referrer } = await request.json();

        const referrerUser = await Applicant.findOne({ _id: new ObjectId(referrer) });


        return json({ message: "Referral tracked successfully", name: referrerUser.name });
    } catch (error) {
        console.error("Error tracking referral:", error);
        return json({ error: "An unexpected error occurred." }, { status: 500 });
    }
}
