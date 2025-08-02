<script lang="ts">
    import { page } from "$app/state";
    import { goto } from "$app/navigation";
    import Loader from "$lib/components/Loader.svelte";

    export let data;
    let appointmentDetails = page.data.Appointment?.[0] || null;
    // console.log("Appointment Details:", appointmentDetails);
    let isRescheduling = false;
    let newDate = appointmentDetails?.dateSelected || "";
    let newTime = appointmentDetails?.time || "";
    let availableDates = [];
    let timeslots = [];
    let errorMessage = "";
    let successMessage = "";
    let loaderValue = false;
    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();
    let daysInMonth = [];

    const defaultTimeslots = [
        { time: "3:00 PM", status: "available" },
        { time: "3:25 PM", status: "available" },
        { time: "3:50 PM", status: "available" },
        { time: "4:15 PM", status: "available" },
        { time: "4:40 PM", status: "available" },
        { time: "5:05 PM", status: "available" },
    ];

    async function loadAvailableSlots() {
        try {
            const response = await fetch("/api/appointment");
            if (!response.ok)
                throw new Error("Failed to fetch appointment data");
            availableDates = await response.json();
            // console.log("Available Dates from API:", availableDates);
            generateCalendar();
            updateTimeslots();
        } catch (error) {
            console.error("Failed to load available slots:", error);
            errorMessage = "Failed to load available slots";
        }
    }

    function generateCalendar() {
        daysInMonth = [];
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
            daysInMonth.push(null);
        }
        for (let day = 1; day <= totalDays; day++) {
            daysInMonth.push(new Date(currentYear, currentMonth, day));
        }
    }

    function updateTimeslots() {
        timeslots = defaultTimeslots.map((slot) => {
            if (!newDate) return { ...slot, status: "available" };
            const matchingDate = availableDates.find(
                (item) => item.dateSelected === newDate,
            );
            if (
                matchingDate &&
                matchingDate.AppointmentData.some(
                    (app) => app.time === slot.time,
                )
            ) {
                return { ...slot, status: "booked" };
            }
            return { ...slot, status: "available" };
        });
        // console.log("Updated Timeslots:", timeslots);
    }

    function selectDate(date) {
        if (!date || isDateDisabled(date)) return;
        newDate = formatDate(date);
        newTime = "";
        updateTimeslots();
    }

    function formatDate(date) {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const day = date.getDate().toString().padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    function isDateDisabled(date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const formattedDate = formatDate(date);
        const matchingDate = availableDates.find(
            (item) => item.dateSelected === formattedDate,
        );
        return (
            date < today ||
            date.getDay() === 0 ||
            (matchingDate &&
                matchingDate.AppointmentData.length >= defaultTimeslots.length)
        );
    }

    function changeMonth(direction) {
        currentMonth += direction;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear -= 1;
        } else if (currentMonth > 11) {
            currentMonth = 0;
            currentYear += 1;
        }
        generateCalendar();
    }

    async function handleReschedule() {
        if (
            !appointmentDetails?.mobileNo ||
            !appointmentDetails?.dateSelected ||
            !appointmentDetails?.time ||
            !newDate ||
            !newTime
        ) {
            errorMessage = "Please ensure all appointment details are provided";
            return;
        }

        loaderValue = true;
        try {
            await loadAvailableSlots();
            appointmentDetails = page.data.Appointment?.[0] || null;
            // console.log(
            //     "Refreshed Appointment Details:",
            //     JSON.stringify(appointmentDetails, null, 2),
            // );

            if (!appointmentDetails) {
                errorMessage = "No appointment data available to reschedule";
                loaderValue = false;
                return;
            }

            const payload = {
                mobileNo: Number(appointmentDetails.mobileNo),
                dateSelected: String(appointmentDetails.dateSelected).trim(),
                time: String(appointmentDetails.time).trim(),
                newDate: String(newDate).trim(),
                newTime: String(newTime).trim(),
                newTypeAppointment: String(
                    appointmentDetails.typeOfAppointment || "Phone Call",
                ).trim(),
            };
            // console.log("Reschedule Payload:", payload);

            const response = await fetch("/api/appointmentdate/reschedule", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            // console.log("Reschedule Response:", result);

            if (response.ok && result.success) {
                appointmentDetails.dateSelected = newDate;
                appointmentDetails.time = newTime;
                isRescheduling = false;
                successMessage =
                    result.message || "Appointment successfully rescheduled!";
                errorMessage = "";
                await loadAvailableSlots();
            } else {
                errorMessage =
                    result.message ===
                    "No matching appointment found or update failed"
                        ? "The original appointment couldn’t be found. Data refreshed."
                        : result.message || "Failed to reschedule appointment";
                successMessage = "";
            }
        } catch (error) {
            console.error("Error rescheduling:", error);
            errorMessage = "An unexpected error occurred while rescheduling";
            successMessage = "";
        } finally {
            loaderValue = false;
        }
    }

    async function handleCancel() {
        if (!appointmentDetails?.loginEmail || !appointmentDetails?.loginMobileNo) {
            errorMessage = "Missing required appointment details for cancellation";
            return;
        }

        loaderValue = true;
        try {
            const payload = {
                emailId: String(appointmentDetails.loginEmail).trim(),
                mobileNo: Number(appointmentDetails.loginMobileNo),
            };
            // console.log("Cancel Payload:", payload);

            const response = await fetch("/api/appointmentdate/cancel", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            // console.log("Cancel Response:", result);

            if (response.ok && result.success) {
                successMessage = result.message || "Appointment successfully cancelled!";
                errorMessage = "";
                appointmentDetails = null; // Clear appointment details
                setTimeout(() => goto("/booked-appointment"), 2000); // Redirect after 2 seconds
            } else {
                errorMessage = result.message || "Failed to cancel appointment";
                successMessage = "";
            }
        } catch (error) {
            console.error("Error cancelling appointment:", error);
            errorMessage = "An unexpected error occurred while cancelling";
            successMessage = "";
        } finally {
            loaderValue = false;
        }
    }

    function toggleReschedule() {
        isRescheduling = !isRescheduling;
        if (isRescheduling) {
            loadAvailableSlots();
        }
        errorMessage = "";
        successMessage = "";
    }

    function handleBookAppointment() {
        goto("/appointment"); // Redirect to booking page
    }
</script>

{#if !loaderValue}
    <section class="w-full md:p-4">
        <div class="flex justify-between mb-4 md:mb-10 mt-3">
            <h1 class="font-ThirdHead text-minSubHead lg:text-minHeadFont">
                My Appointment
            </h1>
        </div>

        <div class="flex items-center justify-center md:px-4">
            <div class="w-full md:max-w-[48rem] overflow-hidden">
                {#if appointmentDetails}
                    <div class="relative">
                        <div
                            class="bg-gradient-to-r from-yellow-500 to-yellow-300 pb-40 rounded-lg"
                        >
                            <div class="flex justify-between items-start">
                                <div class="p-3 md:p-6">
                                    <h1
                                        class="font-ThirdHead text-mobSubHead lg:text-minHeadFont text-black mb-2"
                                    >
                                        Appointment Confirmed
                                    </h1>
                                    <p class="text-gray-600 text-sm">
                                        Your appointment has been successfully scheduled
                                    </p>
                                </div>
                                <div
                                    class="m-3 mr-5 md:m-6 bg-white/30 flex justify-center items-center gap-1 text-gray-600 text-xs md:text-minParaFont border-none px-2 py-[2px] rounded-full"
                                >
                                    <i class="fa-regular fa-circle-check"></i>
                                    <span>Confirmed</span>
                                </div>
                            </div>
                        </div>

                        <div class="relative px-2 md:px-6 -mt-36">
                            <div
                                class="bg-white rounded-xl shadow-lg p-3 md:p-6 space-y-3 border"
                            >
                                <div
                                    class="flex items-center bg-dividerColor rounded-lg py-4 md:p-4"
                                >
                                    <div
                                        class="bg-white h-10 w-10 px-3 py-3 rounded-full hidden md:block text-btnBg"
                                    >
                                        <img src="/icons/userBg.svg" alt="User Icon" />
                                    </div>
                                    <div class="ml-4">
                                        <p class="text-sm font-medium text-gray-600">Name</p>
                                        <p class="text-lg font-semibold text-black">
                                            {appointmentDetails.name}
                                        </p>
                                    </div>
                                </div>

                                <div class="flex flex-col gap-4">
                                    <div class="bg-dividerColor rounded-lg py-4 md:p-4">
                                        <div class="flex items-center">
                                            <div
                                                class="bg-white px-2.5 py-2 rounded-full hidden md:block"
                                            >
                                                <img
                                                    src="/icons/mailBg.svg"
                                                    class="h-6 w-5"
                                                    alt="Email Icon"
                                                />
                                            </div>
                                            <div class="ml-4">
                                                <p class="text-sm font-medium text-gray-600">
                                                    Email
                                                </p>
                                                <p class="text-sm font-semibold text-black">
                                                    {appointmentDetails.emailId}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="bg-dividerColor rounded-lg py-4 md:p-4">
                                        <div class="flex items-center">
                                            <div
                                                class="bg-white px-3 py-2 rounded-full hidden md:block"
                                            >
                                                <img
                                                    src="/icons/phone-icon.svg"
                                                    class="h-6 w-4"
                                                    alt="Phone Icon"
                                                />
                                            </div>
                                            <div class="ml-4">
                                                <p class="text-sm font-medium text-gray-600">
                                                    Phone
                                                </p>
                                                <p class="text-sm font-semibold text-black">
                                                    {appointmentDetails.mobileNo}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="bg-dividerColor rounded-lg p-3 md:p-6">
                                    {#if isRescheduling}
                                        <div class="flex flex-col gap-4">
                                            <div>
                                                <label
                                                    class="text-sm font-medium text-gray-600 mb-2 block"
                                                    >New Date</label
                                                >
                                                <div class="border rounded-lg p-2 bg-white">
                                                    <div
                                                        class="flex justify-between items-center mb-2"
                                                    >
                                                        <button
                                                            on:click={() => changeMonth(-1)}
                                                            class="text-yellow-500"
                                                        >
                                                            <svg
                                                                class="w-5 h-5"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                viewBox="0 0 24 24"
                                                            >
                                                                <path
                                                                    stroke-linecap="round"
                                                                    stroke-linejoin="round"
                                                                    stroke-width="2"
                                                                    d="M15 19l-7-7 7-7"
                                                                />
                                                            </svg>
                                                        </button>
                                                        <span class="font-semibold">
                                                            {new Date(
                                                                currentYear,
                                                                currentMonth,
                                                            ).toLocaleString("default", {
                                                                month: "long",
                                                                year: "numeric",
                                                            })}
                                                        </span>
                                                        <button
                                                            on:click={() => changeMonth(1)}
                                                            class="text-yellow-500"
                                                        >
                                                            <svg
                                                                class="w-5 h-5"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                viewBox="0 0 24 24"
                                                            >
                                                                <path
                                                                    stroke-linecap="round"
                                                                    stroke-linejoin="round"
                                                                    stroke-width="2"
                                                                    d="M9 5l7 7-7 7"
                                                                />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                    <div
                                                        class="grid grid-cols-7 gap-1 text-center text-sm"
                                                    >
                                                        {#each ["S", "M", "T", "W", "T", "F", "S"] as day}
                                                            <div class="font-bold text-gray-600">
                                                                {day}
                                                            </div>
                                                        {/each}
                                                        {#each daysInMonth as day}
                                                            {#if day}
                                                                <button
                                                                    on:click={() => selectDate(day)}
                                                                    class="p-2 rounded-full {!isDateDisabled(day)
                                                                        ? 'bg-yellow-100 hover:bg-yellow-200'
                                                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'} {newDate ===
                                                                    formatDate(day)
                                                                        ? 'bg-yellow-500 text-white'
                                                                        : ''}"
                                                                    disabled={isDateDisabled(day)}
                                                                >
                                                                    {day.getDate()}
                                                                </button>
                                                            {:else}
                                                                <div></div>
                                                            {/if}
                                                        {/each}
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <label
                                                    class="text-sm font-medium text-gray-600 mb-2 block"
                                                    >New Time</label
                                                >
                                                <div class="grid grid-cols-2 gap-2">
                                                    {#each timeslots as slot}
                                                        {#if slot.status === "available"}
                                                            <button
                                                                on:click={() =>
                                                                    (newTime = slot.time)}
                                                                class="p-2 border rounded-lg {newTime ===
                                                                slot.time
                                                                    ? 'bg-yellow-500 text-white'
                                                                    : 'bg-white hover:bg-yellow-100'}"
                                                            >
                                                                {slot.time}
                                                            </button>
                                                        {/if}
                                                    {/each}
                                                </div>
                                            </div>

                                            <div class="flex gap-2 mt-4">
                                                <button
                                                    on:click={handleReschedule}
                                                    class="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                                    disabled={!newDate || !newTime || (newDate === appointmentDetails.dateSelected && newTime === appointmentDetails.time)}
                                                >
                                                    Save Changes
                                                </button>
                                                <button
                                                    on:click={() => {
                                                        isRescheduling = false;
                                                        newDate =
                                                            appointmentDetails.dateSelected;
                                                        newTime = appointmentDetails.time;
                                                        errorMessage = "";
                                                        successMessage = "";
                                                    }}
                                                    class="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    {:else}
                                        <div
                                            class="flex flex-row items-center gap-4 md:gap-0 md:justify-around"
                                        >
                                            <div class="flex items-center">
                                                <div
                                                    class="bg-white px-2.5 py-2 rounded-full hidden md:block"
                                                >
                                                    <img
                                                        src="/icons/calender.svg"
                                                        class="h-6 w-5"
                                                        alt="Calendar Icon"
                                                    />
                                                </div>
                                                <div class="ml-4">
                                                    <p
                                                        class="text-sm font-medium text-gray-600"
                                                    >
                                                        Date
                                                    </p>
                                                    <p
                                                        class="text-lg font-semibold text-black"
                                                    >
                                                        {appointmentDetails.dateSelected}
                                                    </p>
                                                </div>
                                            </div>
                                            <div class="flex items-center">
                                                <div
                                                    class="bg-white px-2.5 py-2 rounded-full hidden md:block"
                                                >
                                                    <img
                                                        src="/icons/clock.svg"
                                                        class="h-6 w-5"
                                                        alt="Clock Icon"
                                                    />
                                                </div>
                                                <div class="ml-4">
                                                    <p
                                                        class="text-sm font-medium text-gray-600"
                                                    >
                                                        Time
                                                    </p>
                                                    <p
                                                        class="text-lg font-semibold text-black"
                                                    >
                                                        {appointmentDetails.time}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </div>

                            <div class="mt-4">
                                {#if successMessage}
                                    <p class="text-green-600 mb-2 text-center">
                                        {successMessage}
                                    </p>
                                {/if}
                                {#if errorMessage}
                                    <p class="text-red-600 mb-2 text-center">
                                        {errorMessage}
                                    </p>
                                {/if}
                                {#if !isRescheduling}
                                    <div class="flex justify-end w-full gap-2">
                                        <button
                                            on:click={toggleReschedule}
                                            class="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
                                        >
                                            Reschedule
                                        </button>
                                        <button
                                            on:click={handleCancel}
                                            class="bg-red-500 text-white w-full md:w-fit  px-2 md:px-4 py-2 rounded-lg hover:bg-red-600"
                                        >
                                            Cancel Appointment
                                        </button>
                                    </div>
                                {/if}
                            </div>
                        </div>
                    </div>
                {:else}
                    <div class="text-center py-20">
                        <h2 class="font-FifthHead text-paraFont lg:text-mobSubHead text-gray-700 mb-6">
                            There are no appointments booked
                        </h2>
                        <button
                            on:click={handleBookAppointment}
                            class="bg-btnBg text-black px-4 md:px-6 py-1.5 md:py-2 rounded-lg hover:shadow-md"
                        >
                            Book Appointment
                        </button>
                    </div>
                {/if}
            </div>
        </div>
    </section>
{:else}
    <div class="flex flex-col items-center justify-center h-screen">
        <Loader />
    </div>
{/if}