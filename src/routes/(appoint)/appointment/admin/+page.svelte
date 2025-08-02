<script>
    export let data;
    let showActiveOnly = false; // ✅ Default: Show all appointments

    $: appointments = data.appointments; // ✅ Receives data from `+page.js` // ✅ Receives data from `+page.js`

    let filteredAppointments = [];
    let uniqueDates = [];
    let uniqueTypes = [];
    let selectedDate = "all";
    let searchQuery = "";
    let selectedType = "all";

    // Ensure Appointments Are Processed After Load
    $: if (appointments.length > 0) {
        generateDynamicFilters();
        applyFilters();
    }

    // Generate Filters Dynamically Based on Available Appointments
    function generateDynamicFilters() {
        uniqueDates = [
            ...new Set(
                appointments.flatMap(
                    (a) => a.AppointmentData?.map((d) => d.dateSelected) || [],
                ),
            ),
        ];
        uniqueTypes = [
            ...new Set(
                appointments.flatMap(
                    (a) =>
                        a.AppointmentData?.map((d) => d.typeOfAppointment) ||
                        [],
                ),
            ),
        ];
    }

    // Filters Automatically Update on Input Change
    $: if (
        searchQuery !== "" ||
        selectedDate !== "all" ||
        selectedType !== "all" ||
        showActiveOnly
    ) {
        applyFilters();
    }

    function applyFilters() {
        if (!Array.isArray(appointments) || appointments.length === 0) {
            console.warn("No appointments found.");
            filteredAppointments = [];
            return;
        }

        const currentTime = new Date(); // ✅ Get current date & time

        filteredAppointments = appointments
            .flatMap((appointment) => appointment.AppointmentData || [])
            .filter((data) => {
                const appointmentDateTime = new Date(
                    `${data.dateSelected}T${convertTo24HourFormat(data.time)}`,
                ); // ✅ Convert to date object
                const isActive = appointmentDateTime > currentTime; // ✅ Check if future

                return (
                    (selectedDate === "all" ||
                        data.dateSelected === selectedDate) &&
                    (selectedType === "all" ||
                        data.typeOfAppointment === selectedType) &&
                    (!showActiveOnly || isActive) && // ✅ Show only active if checkbox is checked
                    (searchQuery === "" ||
                        (data.name &&
                            data.name
                                .toLowerCase()
                                .includes(searchQuery.toLowerCase())) ||
                        (data.emailId &&
                            data.emailId
                                .toLowerCase()
                                .includes(searchQuery.toLowerCase())) ||
                        (data.mobileNo &&
                            String(data.mobileNo)
                                .toLowerCase()
                                .includes(searchQuery.toLowerCase())))
                );
            });
    }

    function convertTo24HourFormat(time) {
        if (!time) return "00:00:00";

        const [hourMinute, ampm] = time.split(" "); // Split "3:00 PM"
        let [hour, minute] = hourMinute.split(":");

        hour = parseInt(hour, 10);
        if (ampm.toLowerCase() === "pm" && hour !== 12) hour += 12;
        if (ampm.toLowerCase() === "am" && hour === 12) hour = 0;

        return `${String(hour).padStart(2, "0")}:${minute}:00`; // Format: HH:MM:SS
    }
</script>
<section class="pt-[5rem]">

    <h2 class="text-2xl font-bold text-center my-5">Admin - All Appointments</h2>
    <!-- 🔄 Dynamic Filters -->
    <div class="flex flex-wrap justify-center gap-4 mb-4">
        <label
            class="relative flex items-center cursor-pointer select-none text-gray-700 font-medium p-2 border rounded bg-white"
        >
            <!-- Hidden Checkbox -->
            <input
                type="checkbox"
                bind:checked={showActiveOnly}
                on:change={applyFilters}
                class="sr-only peer"
            />
    
            <!-- Toggle Switch -->
            <div
                class="w-12 h-6 bg-gray-300 rounded-full peer-checked:bg-green-500 relative transition-all duration-300"
            >
                <div
                    class="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 peer-checked:translate-x-6"
                ></div>
            </div>
    
            <!-- Label Text -->
            <span class="ml-3">Show Active Appointments</span>
        </label>
    
        <input
            type="text"
            bind:value={searchQuery}
            placeholder="Search by name, email, or phone"
            class="p-2 border rounded w-72"
            on:input={applyFilters}
        />
    
        <select
            bind:value={selectedDate}
            on:change={applyFilters}
            class="p-2 border rounded"
        >
            <option value="all">All Dates</option>
            {#each uniqueDates as date}
                <option value={date}>{date}</option>
            {/each}
        </select>
    
        <select
            bind:value={selectedType}
            on:change={applyFilters}
            class="p-2 border rounded"
        >
            <option value="all">All Types</option>
            {#each uniqueTypes as type}
                <option value={type}>{type}</option>
            {/each}
        </select>
    </div>
    
    <!-- 📅 Table -->
    {#if filteredAppointments.length > 0}
    <div class="overflow-x-auto">
        <table class="w-full border-collapse  shadow-md overflow-hidden">
            <thead class="bg-gray-200 text-gray-700 text-sm">
                <tr>
                    <th class="border border-gray-300 p-4">Date</th>
                    <th class="border border-gray-300 p-4">Time</th>
                    <th class="border border-gray-300 p-4">Name</th>
                    <th class="border border-gray-300 p-4">Email</th>
                    <th class="border border-gray-300 p-4">Phone</th>
                    <th class="border border-gray-300 p-4">Type</th>
                    <th class="border border-gray-300 p-4">Purpose</th>
                </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
                {#each filteredAppointments as data}
                    <tr class="hover:bg-gray-100 even:bg-gray-50">
                        <td class="border border-gray-300 p-4"
                            >{data?.dateSelected || "N/A"}</td
                        >
                        <td class="border border-gray-300 p-4"
                            >{data?.time || "N/A"}</td
                        >
                        <td
                            class="border border-gray-300 p-4 font-medium text-gray-900"
                            >{data?.name || "N/A"}</td
                        >
                        <td class="border border-gray-300 p-4 text-gray-600"
                            >{data?.emailId || "N/A"}</td
                        >
                        <td class="border border-gray-300 p-4"
                            >{data?.mobileNo || "N/A"}</td
                        >
                        <td class="border border-gray-300 p-4"
                            >{data?.typeOfAppointment || "N/A"}</td
                        >
                        <td class="border border-gray-300 p-4">
                            {#if data?.purposeOfAppointment}
                                <div class="bg-gray-100 p-2 rounded">
                                    {#each Object.entries(data.purposeOfAppointment).filter(([key]) => key !== "loading") as [key, value]}
                                        <p class="text-sm">
                                            <strong class="text-gray-700"
                                                >{key}:</strong
                                            >
                                            <span class="text-gray-600"
                                                >{value}</span
                                            >
                                        </p>
                                    {/each}
                                </div>
                            {:else}
                                <span class="text-gray-500 italic"
                                    >Not Available</span
                                >
                            {/if}
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>
       
    {:else}
        <p class="text-center text-gray-500 mt-4">No appointments found.</p>
    {/if}


</section>


