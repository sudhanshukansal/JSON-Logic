// +page.server.ts
import { Applicant } from '$lib/database/mongo.js';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) throw redirect(302, '/login');

	try {
		const userDoc = await Applicant.findOne({ mobileNumber: locals.user.mobileNumber });
		if (!userDoc) throw redirect(302, '/error?message=User profile not found');
		return {
			user: locals.user,
			Applications: JSON.stringify(userDoc),
		};
	} catch (error) {
		console.error('Error loading user data:', error);
		throw redirect(302, '/error?message=Failed to load profile');
	}
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'You must be logged in to update your profile' });
		}

		try {
			const formData = await request.formData();
			const formDataObject = {
				name: formData.get("name"),
				email: formData.get("email"),
				mobileNumber: formData.get("mobile"), // using string here to match zod
				address: formData.get("address"),
				city: formData.get("city"),
				country: formData.get("country"),
				state: formData.get("state"),
				zipcode: formData.get("zipcode"),
				gender: formData.get("gender"),
				occupation: formData.get("occupation"),
				whatsappNumber: formData.get("whatsapp"),
				isWhatsappSame: formData.get("whatsappSame")

			};

			if (locals.user.mobileNumber !== Number(formDataObject.mobileNumber)) {
				return fail(403, {
					error: 'You cannot change your mobile number as it is linked to your account',
					fields: formDataObject
				});
			}

			const parsedData = formDataObject
			
			const userDoc = await Applicant.findOne({ mobileNumber: Number(parsedData.mobileNumber) });
			if (!userDoc) {
				return fail(404, { error: 'User profile not found', fields: formDataObject });
			}

			const updateResult = await Applicant.updateOne(
				{ mobileNumber: Number(parsedData.mobileNumber) },
				{
					$set: {
						name: parsedData.name,
						email: parsedData.email,
						communicationEmailVerified: true,
						address: parsedData.address,
						city: parsedData.city,
						country: parsedData.country,
						state: parsedData.state,
						zipcode: parsedData.zipcode,
						gender: parsedData.gender,
						occupation: parsedData.occupation,
						whatsappNumber: parsedData.whatsappNumber,
						isWhatsappSame: parsedData.isWhatsappSame,
						updatedAt: new Date()
					}
				}
			);

			if (updateResult.matchedCount === 0) {
				return fail(404, { error: 'User profile not found', fields: formDataObject });
			}

			if (updateResult.modifiedCount === 0) {
				return { success: 'No changes were made to the profile', fields: formDataObject };
			}

			const updatedUser = await Applicant.findOne({ mobileNumber: Number(parsedData.mobileNumber) });

			return {
				success: 'Profile updated successfully',
				Applications: JSON.stringify(updatedUser)
			};
		} catch (error) {
			console.error('Error updating profile:', error);
			return fail(500, { error: 'An internal server error occurred' });
		}
	}
};
