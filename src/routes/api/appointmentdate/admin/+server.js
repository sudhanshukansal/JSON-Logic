import { AllAppointmentSchedule } from '$lib/database/mongo';
import { json } from '@sveltejs/kit';

export async function GET() {
  try {
    const appointments = await AllAppointmentSchedule.find({}).toArray();
    return json({ success: true, appointments });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return json({ success: false, message: 'Failed to fetch appointments.' }, { status: 500 });
  }
}
