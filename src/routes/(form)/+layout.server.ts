import { redirect } from '@sveltejs/kit';
import { Applicant } from '$lib/database/mongo.js';

export async function load({ locals, url }) {
    if (!locals.user) {
        const originalUrl = url.pathname + url.search;
        throw redirect(302, `/login?redirect=${encodeURIComponent(originalUrl)}`);
    }
    let Application = await Applicant.findOne({ mobileNumber: locals.user?.mobileNumber })
    if (!Application.Applications) {
        locals.Application = [];
    } else {
        locals.Application = Application.Applications;
    }
    return {
        user: locals.user,
        Application: locals.Application,
    };
}
