import { AllAppointmentSchedule } from "$lib/database/mongo";
import { json } from "@sveltejs/kit";
export async function GET() {
    try {
        const data = await AllAppointmentSchedule.find({}).toArray();
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize today's date
        // Filter out past dates
        const filteredData = data
            .filter(item => {
                const dateObj = new Date(item.dateSelected);
                return dateObj >= today; // Keep only today or future dates
            });

        
        return json(filteredData, { status: 200 });
    } catch (error) {
        console.error('Error fetching appointment schedules:', error);
        return json({ message: 'Failed to fetch appointment schedules' }, { status: 500 });
    }
}


