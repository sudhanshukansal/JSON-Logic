export async function load({ fetch }) {
    try {
        const response = await fetch("/api/appointmentdate/admin");
        const data = await response.json();


        if (!data.success || !Array.isArray(data.appointments)) {
            console.error("Error fetching data:", data.message || "Invalid response");
            return { appointments: [] }; // Ensure an empty array is returned if data is invalid
        }

        return { appointments: data.appointments }; // ✅ Correct return format
    } catch (error) {
        console.error("Failed to fetch appointments:", error);
        return { appointments: [] }; // Ensure no crash even if fetch fails
    }
}
