import { Applicant } from '$lib/database/mongo.js';
import { redirect } from '@sveltejs/kit';

export async function load({ locals, url }) {
    // //console.log(locals);
    if (!locals.user) {
        const originalUrl = url.pathname + url.search;
        throw redirect(302, `/login?redirect=${encodeURIComponent(originalUrl)}`);
    }
    let Application = await Applicant.findOne({ mobileNumber: locals.user?.mobileNumber })
    if (!Application.Applications || !Application.documents) {
        locals.Application = [];
        locals.Documents = [];
    } else {

        locals.Application = Application.Applications;
        locals.Documents = Application.documents;
    }
    return {
        user: locals.user,
        Application: locals.Application,
        Documents: locals.Documents,
        Appointment: Application?.AppointmentData ? Application.AppointmentData : [],
    };
}
