import { Applicant } from '$lib/database/mongo.js';

export async function load({ locals, url }) {
    try {
        if (!locals.user) {
            return { activeAppointments: [] }
        }
        const { mobileNumber } = locals.user;
        const userAppointments = await Applicant.findOne({ mobileNumber });

        if (!userAppointments || !userAppointments.AppointmentData) {
            return {
                user: locals.user,
                activeAppointments: []
            };
        }
        const activeAppointments = userAppointments.AppointmentData.filter(
            (appointment) => !isDateOrTimeExpired(appointment)
        );

        return {
            user: locals.user,
            activeAppointments
        };

    } catch (error) {
        console.error('Error loading user data:', error);
        return {
            user: null,
            activeAppointments: [],
            error: 'Failed to load data. Please try again later.'
        };
    }
}
function isDateOrTimeExpired(appointment) {
    try {
        const currentDate = new Date();

        // Parse the date from the appointment
        const [year, month, day] = appointment.dateSelected.split('-'); // Assuming date format is YYYY-MM-DD

        // Extract the time and AM/PM
        const [time, ampm] = appointment.time.split(' '); // Assuming time format is HH:mm AM/PM
        const [hour, minute] = time.split(':'); // Split hour and minute

        // Convert the time to 24-hour format
        let hoursIn24Format = parseInt(hour, 10);
        if (ampm.toLowerCase() === 'pm' && hoursIn24Format !== 12) {
            hoursIn24Format += 12;
        }
        if (ampm.toLowerCase() === 'am' && hoursIn24Format === 12) {
            hoursIn24Format = 0;
        }

        // Create a Date object for the appointment
        const appointmentDate = new Date(
            `${year}-${month}-${day}T${String(hoursIn24Format).padStart(2, '0')}:${minute}:00`
        );

        // Compare the appointment date with the current date
        return currentDate > appointmentDate; // Returns true if expired
    } catch (error) {
        console.error('Error checking date or time expiry:', error);
        return true; // Treat as expired in case of an error
    }
}

