<script>
    import { page } from "$app/state";
    import Loader from "$lib/components/Loader.svelte";
    import { appointmentData } from "$lib/store/stores.js";
    import { goto } from "$app/navigation";
    import FormLogo from "$lib/components/FormLogo.svelte";
    let userEmail = page.data.user?.email || "";
    let userName = page.data.user?.name || "";
    let userPhone = page.data.user?.mobileNumber || "";

    export let data;

    let loaderValue = false;

    let showPopup = false;
    let bookingConfirmed = false;
    function goToHomePage() {
        goto("/");
    }
    const submitForm = async () => {
        try {
            appointmentData.update((data) => ({ ...data, loading: true }));

            const response = await fetch("/api/appointmentdate/reschedule", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    emailId: userEmail,
                    mobileNo: userPhone,
                    dateSelected: $appointmentData.selectedDate,
                    time: $appointmentData.selectedTime,
                    newDate: $appointmentData.newDate,
                    newTime: $appointmentData.newTime,
                    newTypeAppointment: $appointmentData.typeOfAppointment,
                }),
            });
            const result = await response.json();

            if (result.success) {
                appointmentData.update((data) => ({
                    ...data,
                    confirmationView: true,
                }));
                bookingConfirmed = true;
            } else {
                bookingConfirmed = false;
            }
        } catch (error) {
            console.error("❌ Error booking appointment:", error);
        } finally {
            appointmentData.update((data) => ({ ...data, loading: false }));
        }
    };
</script>

{#if !loaderValue}
    <section
        class="w-full bg-white text-black rounded-3xl z-10 shadow-lg shadow-firstBg/50 border dark:border-fadeColor/50 relative"
        id="formData"
    >
        <div class="absolute right-[2rem] top-4 w-full">
            <FormLogo />
        </div>
        <div
            class="flex flex-col md:flex-row gap-8 justify-center px-4 md:px-8 lg:px-0 mx-auto w-full"
        >
            <!-- Form Content -->
            <div class="flex flex-col w-full lg:w-11/12 gap-6 justify-center">
                <div class="">
                    <!-- Header Section -->
                    <div class="pb-5 pt-[5rem]">
                        <div class="md:pb-5">
                            <div
                                class="flex justify-between items-center mx-auto w-full"
                            >
                                <h2
                                    class="font-ThirdHead text-mobSubHead md:text-headFont"
                                >
                                    Verify Your Personal Details
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div class=" grid">
                        <div class="space-y-0 md:space-y-4">
                            <div class="flex items-center pb-5">
                                <label
                                    for="name"
                                    class="w-1/3 text-gray-700 font-FourthHead"
                                    >Name :</label
                                >
                                <input
                                    id="name"
                                    type="text"
                                    bind:value={userName}
                                    class="flex-1 bg-transparent border-b border-gray-300 text-sm text-gray-700 px-2 focus:outline-none"
                                    disabled
                                />
                            </div>

                            <div class="flex items-center pb-5">
                                <label
                                    for="email"
                                    class="w-1/3 text-gray-700 font-FourthHead"
                                    >Email :</label
                                >
                                <input
                                    id="email"
                                    type="email"
                                    bind:value={userEmail}
                                    class="flex-1 bg-transparent border-b border-gray-300 text-sm text-gray-700 px-2 focus:outline-none"
                                    disabled
                                />
                            </div>

                            <div class="flex items-center pb-5">
                                <label
                                    for="phone"
                                    class="w-1/3 text-gray-700 font-FourthHead"
                                    >Mobile :</label
                                >
                                <input
                                    id="phone"
                                    type="tel"
                                    bind:value={userPhone}
                                    class="flex-1 bg-transparent border-b border-gray-300 text-sm text-gray-700 px-2 focus:outline-none"
                                    disabled
                                />
                            </div>

                            <div class="flex items-center pb-5">
                                <label
                                    for="date"
                                    class="w-1/3 text-gray-700 font-FourthHead"
                                    >Date:</label
                                >
                                <input
                                    id="date"
                                    type="text"
                                    bind:value={$appointmentData.newDate}
                                    class="flex-1 bg-transparent border-b border-gray-300 text-sm text-gray-700 px-2 focus:outline-none"
                                    disabled
                                />
                            </div>

                            <div class="flex items-center md:pb-5">
                                <label
                                    for="time"
                                    class="w-1/3 text-gray-700 font-FourthHead"
                                    >Time :</label
                                >
                                <input
                                    id="time"
                                    type="text"
                                    bind:value={$appointmentData.newTime}
                                    class="flex-1 bg-transparent border-b border-gray-300 text-sm text-gray-700 px-2 focus:outline-none"
                                    disabled
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    class="flex flex-row justify-between gap-4 mx-auto w-full mb-8 pt-2"
                >
                    <button
                        type="button"
                        id="backBtn"
                        on:click={() => {
                            window.history.back();
                        }}
                        class="md:w-2/12 w-4/12 py-3 font-medium text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md shadow-sm transition-all duration-300"
                    >
                        Back
                    </button>

                    <button
                        on:click={async () => {
                            loaderValue = true;
                            await submitForm();
                            loaderValue = false;
                            if (bookingConfirmed) {
                                showPopup = true;
                            }
                        }}
                        type="button"
                        id="nextBtn"
                        class="md:w-4/12 w-full py-3 font-medium text-sm text-white bg-btnBg hover:bg-blue-600 rounded-md shadow-lg glowEffect transition-all duration-300"
                    >
                        Reschedule
                    </button>

                    {#if showPopup}
                        <div
                            class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50"
                        >
                            <div
                                class="bg-white p-6 rounded-lg shadow-lg text-center items-center justify-center flex flex-col"
                            >
                                <svg
                                    fill="#16d066"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                    stroke="#16d066"
                                    width="30"
                                    height="30"
                                >
                                    <path
                                        d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2Zm5.676,8.237-6,5.5a1,1,0,0,1-1.383-.03l-3-3a1,1,0,1,1,1.414-1.414l2.323,2.323,5.294-4.853a1,1,0,1,1,1.352,1.474Z"
                                    ></path>
                                </svg>

                                <h2 class="text-xl font-bold mt-2 mb-4">
                                    Appointment Confirmed
                                </h2>
                                <p class="mb-4">
                                    Your appointment has been successfully
                                    Reschedule.
                                </p>
                                <button
                                    on:click={goToHomePage}
                                    class="appointment-btn"
                                >
                                    Go to Home Page
                                </button>
                            </div>
                        </div>
                    {/if}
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

    button:disabled {
        background-color: #ddd;
        border: 1px solid #ddd;
        cursor: not-allowed;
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
</style>
