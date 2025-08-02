<script>
    import { goto } from "$app/navigation";
    import Loader from "$lib/components/Loader.svelte";
    import { appointmentData } from "$lib/store/stores.js";
   
    import { onMount } from "svelte";
    import { fly } from "svelte/transition";
    import { page } from "$app/state";
    import FormLogo from "$lib/components/FormLogo.svelte";
    let loaderValue = false;
    let selectedDate = null;
    let selectedTime = null;
    let daysInMonth = [];
    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();
    let defaultTimeslots = [
        { time: "3:00 PM", status: "available" },
        { time: "3:25 PM", status: "available" },
        { time: "3:50 PM", status: "available" },
        { time: "4:15 PM", status: "available" },
        { time: "4:40 PM", status: "available" },
        { time: "5:05 PM", status: "available" },
    ];
    let timeslots = [...defaultTimeslots];
    let availableDates = [];
    let showCalendar = true;
   
    let typeOfAppointment = null;
    export let data;
   
    const loadAvailableDates = async () => {
        loading = true;
        try {
            const response = await fetch("/api/appointment");
            availableDates = await response.json();
            loading = false;
        } catch (error) {
            console.error("Failed to load available dates:", error);
        }
    };
    const isToday = (date) => {
        if (!date) return false;
        const today = new Date();
        return (
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
        );
    };
    const generateCalendar = () => {
        daysInMonth = [];
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
            daysInMonth.push(null);
        }

        for (let day = 1; day <= totalDays; day++) {
            const date = new Date(currentYear, currentMonth, day);
            daysInMonth.push(date);
        }
    };
    $: if (showCalendar) {
        fetchTimeslots();
    }
    const fetchTimeslots = async () => {
        if (!selectedDate) return;

        try {
            const slots = defaultTimeslots.map((slot) => ({ ...slot }));

            const matchingDate = availableDates.find(
                (item) => item.dateSelected === selectedDate,
            );

            if (matchingDate) {
                matchingDate.AppointmentData.forEach((appointment) => {
                    const slotIndex = slots.findIndex(
                        (slot) => slot.time === appointment.time,
                    );
                    if (slotIndex !== -1) {
                        slots[slotIndex].status = "booked";
                    }
                });
            }

            timeslots = slots;
        } catch (error) {
            console.error("Failed to fetch timeslots:", error);
            timeslots = defaultTimeslots.map((slot) => ({ ...slot }));
        }
    };
    const getAvailabilityCount = (date) => {
        return timeslots.filter((slot) => slot.status == "available").length;
    };

    const getAvailabilityClass = (count) => {
        if (count > 4) return "high-availability";
        if (count > 2) return "medium-availability";
        if (count > 0) return "low-availability";
        return "no-availability";
    };

    const formatDate = (date) => {
        if (!date) return "";
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const day = date.getDate().toString().padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    const selectDate = (date) => {
        if (!date || isDateDisabled(date)) return;
        selectedDate = formatDate(date);
        selectedTime = null;
        fetchTimeslots();
        (activeState.Calendar = false), (activeState.Slots = true);
    };

    const isDateDisabled = (date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date < today || date.getDay() === 0;
    };

    const changeMonth = (direction) => {
        currentMonth += direction;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear -= 1;
        } else if (currentMonth > 11) {
            currentMonth = 0;
            currentYear += 1;
        }
        generateCalendar();
    };

    onMount(async () => {
        loaderValue = true;
        await loadAvailableDates();
        generateCalendar();
        loaderValue = false;
    });
    let loading = false;

    $: $appointmentData.selectedDate =
        page.data.activeAppointments[0].dateSelected;
    $: $appointmentData.selectedTime = page.data.activeAppointments[0].time;
    $: $appointmentData.typeOfAppointment = typeOfAppointment;
    $: $appointmentData.newDate = selectedDate;
    $: $appointmentData.newTime = selectedTime;
    let activeState = {
        Calendar: true,
        Slots: false,
    };
</script>

{#if !loaderValue}
    <section
        class="w-full bg-white text-black rounded-3xl z-10 shadow-md shadow-firstBg/50 border dark:border-fadeColor/50 relative"
        id="formData"
    >
        <div class="absolute right-[2rem] top-4 w-full">
            <FormLogo />
        </div>
        <div
            class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full"
        >
            <div
                class="flex flex-col w-full lg:w-11/12 md:gap-4 justify-center"
            >
                <div class="">
                    <div class=" md:py-5 pt-[4rem] md:pt-[5rem]">
                        <div
                            class="flex justify-between mx-auto w-full items-center"
                        >
                            <h2
                                class="font-ThirdHead text-mobSubHead md:text-headFont"
                            >
                                Choose Date & Time
                            </h2>
                        </div>

                        <div
                            class="flex flex-col gap-2 flex-start w-full mt-2 md:mt-[2rem]"
                        >
                            <h3
                                class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                                Plan Your Appointment in Just a Few Steps
                            </h3>
                            <p class="font-Paragraph text-minParaFont">
                                Get Started by Selecting Your Preferred Date,
                                Time & Type of Appointment
                            </p>
                        </div>
                    </div>
                    <div class="grid mt-4">
                        {#if activeState.Slots}
                            <div transition:fly={{ x: 400, duration: 500 }}>
                                <!-- Header -->
                                <h3
                                    class="font-FifthHead text-paraFont md:text-minSubHead text-center mb-8"
                                >
                                    Available Timeslots on <br />
                                    <span class="font-bold text-btnBg">
                                        {selectedDate || "Selected Date"}
                                    </span>
                                </h3>

                                <!-- Timeslots Grid -->
                                <div
                                    class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10"
                                >
                                    {#each timeslots as slot}
                                        <button
                                            class="flex flex-col items-center justify-center border rounded-md
                                                   transition-all duration-200 py-2
                                                   {slot.status === 'booked'
                                                ? 'bg-gray-50 border-gray-200 cursor-not-allowed'
                                                : 'hover:border-btnBg hover:bg-yellow-50 border-gray-200'} 
                                                   {slot.time === selectedTime
                                                ? 'bg-yellow-50 border-btnBg text-btnBg'
                                                : ''}"
                                            on:click={() =>
                                                slot.status === "available"
                                                    ? (selectedTime = slot.time)
                                                    : null}
                                            disabled={slot.status === "booked"}
                                        >
                                            <span class="text-sm"
                                                >{slot.time}</span
                                            >
                                            {#if slot.status === "booked"}
                                                <span
                                                    class="text-xs text-dangerColor"
                                                    >Unavailable</span
                                                >
                                            {/if}
                                        </button>
                                    {/each}
                                </div>

                                <!-- Appointment Type Selection -->
                                <div class="mt-4">
                                    <p
                                        class="block font-FifthHead text-paraFont md:text-minSubHead text-center mb-4"
                                    >
                                        Type of Appointment
                                    </p>
                                    <div
                                        class="grid grid-cols-2 gap-4 justify-center"
                                    >
                                        <button
                                            class="flex flex-col items-center justify-center gap-2 px-4 py-2 rounded-xl border
                                                     transition-all duration-200
                                                     {typeOfAppointment ===
                                            'Video Call'
                                                ? 'bg-yellow-50 border-btnBg text-btnBg'
                                                : 'border-gray-200 hover:border-btnBg hover:bg-yellow-50'}"
                                            on:click={() =>
                                                (typeOfAppointment =
                                                    "Video Call")}
                                        >
                                            <svg
                                                class="w-5 h-5"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2"
                                            >
                                                <path d="M23 7l-7 5 7 5V7z" />
                                                <rect
                                                    x="1"
                                                    y="5"
                                                    width="15"
                                                    height="14"
                                                    rx="2"
                                                    ry="2"
                                                />
                                            </svg>
                                            <span class="text-sm"
                                                >Video Call</span
                                            >
                                        </button>

                                        <button
                                            class="flex flex-col items-center justify-center gap-2 px-4 py-2 rounded-xl border
                                                     transition-all duration-200
                                                     {typeOfAppointment ===
                                            'Phone Call'
                                                ? 'bg-yellow-50 border-btnBg text-btnBg'
                                                : 'border-gray-200 hover:border-btnBg hover:bg-yellow-50'}"
                                            on:click={() =>
                                                (typeOfAppointment =
                                                    "Phone Call")}
                                        >
                                            <svg
                                                class="w-5 h-5"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2"
                                            >
                                                <path
                                                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                                                />
                                            </svg>
                                            <span class="text-sm"
                                                >Phone Call</span
                                            >
                                        </button>
                                    </div>
                                </div>
                            </div>
                        {:else if activeState.Calendar}
                            <div
                                class="rounded-lg border border-gray-300 md:col-span-2"
                            >
                                <div
                                    class="grid grid-cols-3 items-center md:px-3 py-5 bg-white text-xs md:text-[1.3rem] font-semibold text-white text-center rounded-t-lg"
                                >
                                    <div
                                        class="arrow-left"
                                        on:click={() => changeMonth(-1)}
                                    >
                                        <svg
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke-width="1.5"
                                            stroke="currentColor"
                                            aria-hidden="true"
                                            data-slot="icon"
                                            class="h-5 text-btnBg"
                                            ><path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                d="M15.75 19.5 8.25 12l7.5-7.5"
                                            ></path></svg
                                        >
                                    </div>
                                    <h3
                                        class="text-[#ff9c12] items-center justify-center flex font-semibold"
                                    >
                                        {new Date(
                                            currentYear,
                                            currentMonth,
                                        ).toLocaleString("default", {
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </h3>
                                    <div
                                        class="arrow-right"
                                        on:click={() => changeMonth(1)}
                                    >
                                        <svg
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke-width="1.5"
                                            stroke="currentColor"
                                            aria-hidden="true"
                                            data-slot="icon"
                                            class="h-5 text-btnBg"
                                            ><path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                d="m8.25 4.5 7.5 7.5-7.5 7.5"
                                            ></path></svg
                                        >
                                    </div>
                                </div>
                                <div
                                    class="grid grid-cols-7 text-center border-t-2 justify-center px-[1rem] md:py-5 text-md font-bold text-slate-600"
                                >
                                    <div>S</div>
                                    <div>M</div>
                                    <div>T</div>
                                    <div>W</div>
                                    <div>T</div>
                                    <div>F</div>
                                    <div>S</div>
                                </div>
                                <div class="calendar">
                                    {#each daysInMonth as day}
                                        <div
                                            class=" day text-center text-sm font-medium p-1 md:p-3 rounded cursor-pointer transition duration-200 ease-in-out bg-gray-200/60 hover:bg-gray-300
                                      {day && isToday(day) ? 'today' : ''} 
                                      {day && formatDate(day) === selectedDate
                                                ? 'selected'
                                                : ''} 
                                      {day && !isDateDisabled(day)
                                                ? Object.keys(
                                                      availableDates,
                                                  ).includes(formatDate(day))
                                                    ? getAvailabilityClass(
                                                          getAvailabilityCount(
                                                              day,
                                                          ),
                                                      )
                                                    : 'no-data'
                                                : 'disabled'}"
                                            on:click={() =>
                                                day && !isDateDisabled(day)
                                                    ? selectDate(day)
                                                    : null}
                                        >
                                            {day ? day.getDate() : ""}
                                        </div>
                                    {/each}
                                </div>
                            </div>
                        {/if}
                    </div>
                </div>
                <div
                    class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
                >
                    <div
                        class="flex flex-row mx-auto pt-[2rem] md:pb-8 justify-between gap-4 w-full"
                    >
                        {#if activeState.Calendar}
                            <button
                                type="button"
                                id="backBtn"
                                on:click={() => history.back()}
                                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                                >Back</button
                            >
                        {:else}
                            <button
                                type="button"
                                id="backBtn"
                                on:click={() => {
                                    (activeState.Calendar = true),
                                        (activeState.Slots = false);
                                }}
                                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                                >Back</button
                            >
                        {/if}

                        {#if selectedTime && typeOfAppointment}
                        <button
                            type="button"
                            id="nextBtn"
                            on:click={() =>
                                goto("appointment-confirmation-to-reschedule")}
                            class="md:w-4/12 font-Paragraph text-minParaFont lg:text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect
                            {!(
                                selectedDate &&
                                selectedTime &&
                                typeOfAppointment
                            )
                                ? 'cursor-not-allowed'
                                : ''}"
                            disabled={!(
                                selectedDate &&
                                selectedTime &&
                                typeOfAppointment
                            )}>Next</button
                        >
                            
                        {/if}

                        
                    </div>
                </div>
            </div>
        </div>
    </section>
{:else}
    <div class="flex flex-col items-center justify-center h-screen">
        <Loader />
    </div>
{/if}

<style>
    .test {
        box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
    }

    @keyframes radiation {
        0% {
            border-color: rgb(182, 10, 1); /* Semi-transparent yellow */
            box-shadow: 0 0 5px rgba(191, 7, 182, 0.852);
        }
        50% {
            border-color: rgba(255, 255, 0, 1); /* Fully opaque yellow */
            box-shadow: 0 0 15px rgba(255, 255, 0, 0.8);
        }
        100% {
            border-color: rgba(
                234,
                154,
                25,
                0.963
            ); /* Semi-transparent yellow */
            box-shadow: 0 0 5px rgba(169, 79, 27, 0.337);
        }
    }

    .radiation-effect {
        animation: radiation 1s infinite; /* Adjust duration as needed */
    }

    .glowEffect {
        width: 220px;
        height: 50px;
        border: none;
        outline: none;
        color: #fff;
        background: #111;
        cursor: pointer;
        position: relative;
        z-index: 0;
        border-radius: 10px;
    }

    .glowEffect:before {
        content: "";
        background: linear-gradient(
            45deg,
            #ff0000,
            #ff7300,
            #fffb00,
            #48ff00,
            #00ffd5,
            #002bff,
            #7a00ff,
            #ff00c8,
            #ff0000
        );
        position: absolute;
        top: -2px;
        left: -2px;
        background-size: 400%;
        z-index: -1;
        filter: blur(5px);
        width: calc(100% + 4px);
        height: calc(100% + 4px);
        animation: glowing 20s linear infinite;
        opacity: 1; /* Set the opacity to 1 by default */
        transition: opacity 0.3s ease-in-out;
        border-radius: 10px;
    }

    .glowEffect:active:after {
        background: transparent;
    }

    .glowEffect:after {
        z-index: -1;
        content: "";
        position: absolute;
        width: 100%;
        height: 100%;
        background: #111;
        border: 2px solid #fcb650;
        left: 0;
        top: 0;
        border-radius: 10px;
    }

    @keyframes glowing {
        0% {
            background-position: 0 0;
        }
        50% {
            background-position: 400% 0;
        }
        100% {
            background-position: 0 0;
        }
    }
    .toggle-btn {
        padding: 0.55rem;
        width: 115px;
        font-size: 12px;
        /* border: 1px solid #ddd; */
        /* border-radius: 5px; */
        text-align: center;
        cursor: pointer;
        transition:
            background-color 0.2s ease,
            transform 0.1s ease;
    }
    .toggle-btn.active {
        background-color: #f0f0f0;
        border-color: #f0f0f0;
        color: #231f20;
    }

    @keyframes radiation {
        0% {
            border-color: rgb(182, 10, 1); /* Semi-transparent yellow */
            box-shadow: 0 0 5px rgba(191, 7, 182, 0.852);
        }
        50% {
            border-color: rgba(255, 255, 0, 1); /* Fully opaque yellow */
            box-shadow: 0 0 15px rgba(255, 255, 0, 0.8);
        }
        100% {
            border-color: rgba(
                234,
                154,
                25,
                0.963
            ); /* Semi-transparent yellow */
            box-shadow: 0 0 5px rgba(169, 79, 27, 0.337);
        }
    }

    .radiation-effect {
        animation: radiation 1s infinite; /* Adjust duration as needed */
    }

    .glowEffect {
        width: 220px;
        height: 50px;
        border: none;
        outline: none;
        color: #fff;
        background: #111;
        cursor: pointer;
        position: relative;
        z-index: 0;
        border-radius: 10px;
    }

    .glowEffect:before {
        content: "";
        background: linear-gradient(
            45deg,
            #ff0000,
            #ff7300,
            #fffb00,
            #48ff00,
            #00ffd5,
            #002bff,
            #7a00ff,
            #ff00c8,
            #ff0000
        );
        position: absolute;
        top: -2px;
        left: -2px;
        background-size: 400%;
        z-index: -1;
        filter: blur(5px);
        width: calc(100% + 4px);
        height: calc(100% + 4px);
        animation: glowing 20s linear infinite;
        opacity: 1; /* Set the opacity to 1 by default */
        transition: opacity 0.3s ease-in-out;
        border-radius: 10px;
    }

    .glowEffect:active:after {
        background: transparent;
    }

    .glowEffect:after {
        z-index: -1;
        content: "";
        position: absolute;
        width: 100%;
        height: 100%;
        background: #111;
        border: 2px solid #fcb650;
        left: 0;
        top: 0;
        border-radius: 10px;
    }

    @keyframes glowing {
        0% {
            background-position: 0 0;
        }
        50% {
            background-position: 400% 0;
        }
        100% {
            background-position: 0 0;
        }
    }

    .calendar {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 0.25rem;
        margin: 1rem;
        margin-top: 0;
        border-radius: 0 0 10px 10px;
        overflow: hidden;
    }

    .day {
        text-align: center;
        /* font-size: 14px; */
        font-weight: 500;
        /* padding: 12px; */
        /* border-radius: 2px; */
        cursor: pointer;
        transition:
            background-color 0.2s ease,
            transform 0.1s ease;
    }

    .day:hover {
        background-color: #e0e0e0;
    }

    .day.selected {
        /* background-color: #64c8fda9; */
        color: rgb(66, 139, 228);
        font-weight: bold;
        border-color: #03a9f4;
    }

    .day.disabled {
        background-color: #cdcdcd;
        cursor: not-allowed;
    }

    .timeslots {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        margin-top: 10px;
    }

    .timeslot {
        padding: 0.55rem;
        width: 115px;
        font-size: 12px;
        border: 1px solid #ddd;
        border-radius: 5px;
        text-align: center;
        cursor: pointer;
        transition:
            background-color 0.2s ease,
            transform 0.1s ease;
    }

    .timeslot:hover {
        border-color: #ffc107;
    }

    .timeslot.booked {
        cursor: not-allowed;
        /* border-color: #ffc107; */
        color: #ffc107;
    }

    .timeslot.selected {
        background-color: #ededed;
        border-color: #dddcdc;
    }

    button:disabled {
        background-color: #ddd;
        border: 1px solid #ddd;
        cursor: not-allowed;
    }

    .actions {
        margin-top: 2rem;
        display: flex;
        gap: 1rem;
    }

    .day.high-availability {
        background-color: #06ff4d53; /* Green */
        border-color: #00c85343;
    }
    .day.high-availability:hover {
        background-color: #e0e0e0;
    }

    .day.medium-availability {
        background-color: #ffecb3; /* Yellow */
        border-color: #ffc107;
    }
    .day.medium-availability:hover {
        background-color: #e0e0e0;
    }

    .day.low-availability {
        background-color: #ff0019; /* Red */
        border-color: #ff0000a9;
    }
    .day.low-availability:hover {
        background-color: #e0e0e0;
    }

    .day.no-availability {
        background-color: hsla(0, 94%, 79%, 0.575); /* Grey */
        cursor: not-allowed;
    }

    .day.no-availability:hover {
        background-color: #e0e0e0;
    }

    .day.selected {
        color: #9e9e9e;
        border: 1px solid #9e9e9e;
    }

    .day.disabled {
        background-color: #e0e0e0; /* Grey for disabled dates */
        color: #9e9e9e; /* Dim text */
        cursor: not-allowed;
    }

    .day.today {
        /* background-color: #ffffff;  */
        color: #ff5151; /* Black text */
        font-weight: bold; /* Make it stand out */
        border: 1px solid gray; /* Add a border for visibility */
    }

    .day.today:hover {
        background-color: #f0f0f0; /* Slight hover effect */
    }

    .arrow-left {
        display: flex;
        justify-content: start;
        align-items: center;
        cursor: pointer;
        /* padding-right: 50px; */
        text-align: center;
        /* margin-top: 4px; */
    }
    .arrow-right {
        cursor: pointer;
        display: flex;
        justify-content: end;
        /* padding-left: 50px; */
        align-items: center; /* margin-top: 4px; */
    }

    .appointment-btn {
        margin-top: 1rem;
        font-family: sans-serif;
        font-size: 0.875rem;
        background: #fc0;
        border: 1px solid #fc0;
        display: inline-block;
        height: 3rem;
        min-width: 11.25rem;
        width: auto;
        padding: 0 1.5rem;
        border-radius: 1.5rem;
        text-align: center;
        color: #231f20;
    }

    .cancel-btn {
        line-height: 1.25rem;
        margin-top: 1rem;
        font-family: CBABeaconSans, sans-serif;
        font-size: 0.875rem;
        border: 1px solid #231f20;
        margin-bottom: 2rem;
        display: inline-block;
        height: 3rem;
        min-width: 11.25rem;
        width: auto;
        padding: 0 1.5rem;
        border-radius: 1.5rem;
        text-align: center;
        text-decoration: none;
        color: #231f20;
        touch-action: manipulation;
        text-transform: none;
        overflow: visible;
    }
</style>
