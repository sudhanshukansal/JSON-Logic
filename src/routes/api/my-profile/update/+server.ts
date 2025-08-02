import { json } from "@sveltejs/kit";
import { Applicant } from "$lib/database/mongo.js";
import type { RequestHandler } from "@sveltejs/kit";
import { z } from "zod";

const requestSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    mobileNumber: z.string().regex(/^\d{10,15}$/, "Mobile number must be 10-15 digits"),
    address: z.string().min(5, "Address must be at least 5 characters"),
    city: z.string().min(2, "City is required"),
    country: z.string().min(2, "Country is required"),
    state: z.string().min(2, "State is required"),
    zipcode: z.string().regex(/^\d{6}$/, "Zipcode must be 6 digits"),
    gender: z.enum(["Male", "Female", "Other"], { message: "Gender is required" }),
    occupation: z.enum(["Government Job", "Private Job", "Business", "Other"], {
        message: "Occupation is required",
    }),
    isWhatsappSame: z.boolean(),
    whatsappNumber: z.string().regex(/^\d{10,15}$/, "Invalid WhatsApp number").optional(),
}).refine(
    (data) => data.isWhatsappSame || (!data.isWhatsappSame && data.whatsappNumber),
    { message: "WhatsApp number is required if different from mobile", path: ["whatsappNumber"] }
);

interface RequestBody {
    name?: string;
    email?: string;
    mobileNumber?: string;
    address?: string;
    city?: string;
    country?: string;
    state?: string;
    zipcode?: string;
    gender?: string;
    occupation?: string;
    isWhatsappSame?: boolean;
    whatsappNumber?: string;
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

        // Validate the request data
        const result = requestSchema.safeParse(data);
        if (!result.success) {
            return json(
                { success: false, error: result.error.issues[0].message },
                { status: 400 }
            );
        }

        const {
            name,
            email,
            mobileNumber,
            address,
            city,
            country,
            state,
            zipcode,
            gender,
            occupation,
            isWhatsappSame,
            whatsappNumber
        } = result.data;

        const numericMobile = Number(mobileNumber);
        const numericWhatsapp = Number(isWhatsappSame ? mobileNumber : whatsappNumber);

        // First, find the user by current mobileNumber
        const currentUser = await Applicant.findOne({ mobileNumber: numericMobile });

        if (!currentUser) {
            return json(
                { success: false, error: "User not found with this mobile number" },
                { status: 404 }
            );
        }

        // Check if another user already uses the new mobile number
        const duplicateUser = await Applicant.findOne({
            mobileNumber: numericMobile,
            _id: { $ne: currentUser._id } // exclude self
        });

        if (duplicateUser) {
            return json(
                { success: false, error: "Mobile number already in use by another user" },
                { status: 400 }
            );
        }

        // Update user profile
        const updateResult = await Applicant.findOneAndUpdate(
            { _id: currentUser._id },
            {
                $set: {
                    name,
                    email,
                    mobileNumber: numericMobile,
                    whatsappNumber: numericWhatsapp,
                    address,
                    city,
                    country,
                    state,
                    zipcode,
                    gender,
                    occupation,
                    isWhatsappSame,
                    updatedAt: new Date()
                }
            },
            { returnDocument: "after" }
        );

        if (!updateResult) {
            return json(
                { success: false, error: "Failed to update user profile" },
                { status: 500 }
            );
        }


        const user = updateResult;

        // Update session cookie
        const updatedSessionData = {
            id: user._id.toString(),
            name: user.name,
            mobileNumber: user.mobileNumber,
            email: user.email,
            gender: user.gender,
        };

        cookies.set("session", JSON.stringify(updatedSessionData), {
            httpOnly: true,
            path: "/",
            maxAge: 60 * 60 * 24, // 1 day
            secure: process.env.NODE_ENV !== "development",
            sameSite: "strict", // Stricter for security
        });

        // Return updated user data
        return json(
            {
                success: true,
                data: {
                    user: {
                        id: user._id.toString(),
                        name: user.name,
                        mobileNumber: user.mobileNumber,
                        email: user.email,
                        address: user.address,
                        city: user.city,
                        country: user.country,
                        state: user.state,
                        zipcode: user.zipcode,
                        gender: user.gender,
                        occupation: user.occupation,
                        isWhatsappSame: user.isWhatsappSame,
                        whatsappNumber: user.whatsappNumber,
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
        console.error("Error updating profile:", error);

        // Handle MongoDB duplicate key error
        if (error.code === 11000) {
            const field = Object.keys(error.keyValue)[0];
            return json(
                {
                    success: false,
                    error: `${field === "email" ? "Email" : "Mobile number"} already in use`,
                },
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