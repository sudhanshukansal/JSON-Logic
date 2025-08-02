import { Applicant } from '$lib/database/mongo.js';
import { redirect } from '@sveltejs/kit';

export async function load({ locals, url }) {
    // Redirect unauthenticated users
    if (!locals.user) {
        throw redirect(302, `/login?redirect=${encodeURIComponent(url.pathname + url.search)}`);
    }

    const mobileNumber = locals.user?.mobileNumber;
    if (!mobileNumber) {
        return { user: locals.user, activeAppointments: [] };
    }

    try {
        const userAppointments = await Applicant.findOne({ mobileNumber });

        if (!userAppointments?.AppointmentData?.length) {
            return { user: locals.user, activeAppointments: [] };
        }

        // Filter only active appointments
        const activeAppointments = userAppointments.AppointmentData.filter(
            (appointment) => !isDateOrTimeExpired(appointment)
        );

        return { user: locals.user, activeAppointments };
    } catch (error) {
        console.error('❌ Error fetching appointments:', error);
        return { user: locals.user, activeAppointments: [] }; // Fail gracefully
    }
}

// Helper function to check if a date or time is expired
function isDateOrTimeExpired(appointment) {
    try {
        const currentDate = new Date();

        // Parse the date (assuming format: YYYY-MM-DD)
        const [year, month, day] = appointment.dateSelected.split('-').map(Number);
        if (!year || !month || !day) throw new Error('Invalid date format');

        // Parse the time (assuming format: HH:mm AM/PM)
        const [time, ampm] = appointment.time.split(' ');
        const [hour, minute] = time.split(':').map(Number);
        if (isNaN(hour) || isNaN(minute)) throw new Error('Invalid time format');

        // Convert to 24-hour format
        let hoursIn24Format = hour;
        if (ampm.toLowerCase() === 'pm' && hoursIn24Format !== 12) hoursIn24Format += 12;
        if (ampm.toLowerCase() === 'am' && hoursIn24Format === 12) hoursIn24Format = 0;

        // Construct appointment Date object in UTC (avoiding timezone issues)
        const appointmentDate = new Date(Date.UTC(year, month - 1, day, hoursIn24Format, minute));

        // Compare with the current date (also in UTC)
        return currentDate > appointmentDate;
    } catch (error) {
        console.error('⚠️ Error parsing appointment date:', error);
        return true; // Assume expired on error
    }
}
