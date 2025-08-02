import { json } from "@sveltejs/kit";
import { Applicant } from "$lib/database/mongo.js";
import type { RequestHandler } from "@sveltejs/kit";
import { z } from "zod";

const requestSchema = z.object({
    mobileNumber: z.string().regex(/^\d{10,15}$/, "Mobile number must be 10-15 digits"),
    newMobileNumber: z.string().regex(/^\d{10,15}$/, "New mobile number must be 10-15 digits"),
}).refine(
    (data) => data.mobileNumber !== data.newMobileNumber,
    { message: "New mobile number must be different", path: ["newMobileNumber"] }
);

interface RequestBody {
    mobileNumber?: string;
    newMobileNumber?: string;
}

export const POST: RequestHandler = async ({ request, cookies, locals }) => {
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

        const { mobileNumber, newMobileNumber } = result.data;

        // Check if new mobile number already exists
        const existingUser = await Applicant.findOne({
            mobileNumber: newMobileNumber,
            _id: { $ne: locals.user.id },
        });
        if (existingUser) {
            return json(
                { success: false, error: "Mobile number already in use" },
                { status: 400 }
            );
        }

        // Find user and verify old mobile number
        const user = await Applicant.findOne({
            _id: locals.user.id,
            mobileNumber,
        });
        if (!user) {
            return json(
                { success: false, error: "User not found or mobile number does not match" },
                { status: 404 }
            );
        }

        // Update mobile number and whatsappNumber (if isWhatsappSame is true)
        const updateData: any = {
            mobileNumber: newMobileNumber,
            updatedAt: new Date(),
        };
        if (user.isWhatsappSame) {
            updateData.whatsappNumber = newMobileNumber;
        }

        const updateResult = await Applicant.findOneAndUpdate(
            { _id: locals.user.id },
            { $set: updateData },
            { returnDocument: "after" }
        );

        if (!updateResult) {
            return json(
                { success: false, error: "Failed to update mobile number" },
                { status: 500 }
            );
        }

        const updatedUser = updateResult;

        // Update session cookie
        const sessionData = {
            id: updatedUser._id.toString(),
            name: updatedUser.name,
            mobileNumber: updatedUser.mobileNumber,
            email: updatedUser.email,
            gender: updatedUser.gender,
        };

        cookies.set("session", JSON.stringify(sessionData), {
            httpOnly: true,
            path: "/",
            maxAge: 60 * 60 * 24, // 1 day
            secure: process.env.NODE_ENV !== "development",
            sameSite: "strict",
        });

        // Return updated user data
        return json(
            {
                success: true,
                data: {
                    user: {
                        id: updatedUser._id.toString(),
                        name: updatedUser.name,
                        mobileNumber: updatedUser.mobileNumber,
                        email: updatedUser.email,
                        address: updatedUser.address,
                        city: updatedUser.city,
                        country: updatedUser.country,
                        state: updatedUser.state,
                        zipcode: updatedUser.zipcode,
                        gender: updatedUser.gender,
                        occupation: updatedUser.occupation,
                        isWhatsappSame: updatedUser.isWhatsappSame,
                        whatsappNumber: updatedUser.whatsappNumber,
                    },
                },
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "no-store, private",
                },
            }
        );
    } catch (error: any) {
        console.error("Error updating mobile number:", error);

        // Handle MongoDB duplicate key error
        if (error.code === 11000) {
            return json(
                { success: false, error: "Mobile number already in use" },
                { status: 400 }
            );
        }

        // Handle MongoDB connection errors
        if (error.name === "MongoServerError") {
            return json(
                { success: false, error: "Database error. Please try again later." },
                { status: 500 }
            );
        }

        // Generic error
        return json(
            { success: false, error: error.message || "Server error. Please try again later." },
            { status: 500 }
        );
    }
};