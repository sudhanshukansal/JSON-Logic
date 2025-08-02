import { appointments, Applicant } from '$lib/database/mongo';
import { json } from '@sveltejs/kit';

// GET handler to fetch all appointment schedules
export async function GET() {
    try {
        const data = await appointments.find().toArray();
        return json(data, { status: 200 });
    } catch (error) {
        console.error('Error fetching appointment schedules:', error);
        return json({ message: 'Failed to fetch appointment schedules' }, { status: 500 });
    }
}

// POST handler to add a new appointment schedule
export async function POST({ request }) {
    try {
        const { dateSelected } = await request.json();

        if (!dateSelected) {
            return json({ message: 'dateSelected is required' }, { status: 400 });
        }

        const existingSchedule = await appointments.find({ dateSelected }).toArray();
        if (existingSchedule.length === 0) {
            await appointments.insertOne({ dateSelected });
        }

        return json({ message: 'Date received successfully' }, { status: 200 });
    } catch (error) {
        console.error('Error adding appointment schedule:', error);
        return json({ message: 'Failed to process the request' }, { status: 500 });
    }
}

// PUT handler to update an appointment
export const PUT = async ({ request }) => {
    try {
        const { oldData, neData } = await request.json();

        if (!oldData || !neData) {
            return json({ message: 'oldData and newData are required' }, { status: 400 });
        }

        const { emailId, dateSelected, time } = oldData[0];
        const result = await Applicant.updateOne(
            {
                'AppointmentData.emailId': emailId,
                'AppointmentData.dateSelected': dateSelected,
                'AppointmentData.time': time
            },
            {
                $set: {
                    'AppointmentData.$.dateSelected': neData.dateSelected,
                    'AppointmentData.$.time': neData.time,
                    'AppointmentData.$.name': neData.name,
                    'AppointmentData.$.mobileNo': neData.mobileNo,
                    'AppointmentData.$.typeOfAppointment': neData.typeOfAppointment,
                    'AppointmentData.$.loginEmail': neData.loginEmail,
                    'AppointmentData.$.loginMobileNo': neData.loginMobileNo
                }
            }
        );

        if (result.modifiedCount > 0) {
            return json({ message: 'Appointment rescheduled successfully' }, { status: 200 });
        } else {
            return json({ message: 'Appointment not found or update failed' }, { status: 404 });
        }
    } catch (error) {
        console.error('Error updating appointment:', error);
        return json({ message: 'Failed to update appointment' }, { status: 500 });
    }
};

// DELETE handler to delete an appointment
export const DELETE = async ({ request }) => {
    try {
        const { dateSelected, time } = await request.json();

        if (!dateSelected || !time) {
            return json({ message: 'dateSelected and time are required' }, { status: 400 });
        }

        const result = await Applicant.updateOne(
            { 'AppointmentData.dateSelected': dateSelected, 'AppointmentData.time': time },
            {
                $pull: {
                    AppointmentData: { dateSelected, time }
                }
            }
        );

        if (result.modifiedCount > 0) {
            return json({ message: 'Appointment deleted successfully' }, { status: 200 });
        } else {
            return json({ message: 'Appointment not found' }, { status: 404 });
        }
    } catch (error) {
        console.error('Error deleting appointment:', error);
        return json({ message: 'Failed to delete appointment' }, { status: 500 });
    }
};
