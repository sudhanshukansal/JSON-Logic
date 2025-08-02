<script>
  import { page } from "$app/state";
  import Loader from "$lib/components/Loader.svelte";
  import { appointmentData } from "$lib/store/stores.js";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { onMount } from "svelte";

  $: selectedDate = $appointmentData.selectedDate; // Currently selected date
  $: selectedTime = $appointmentData.selectedTime; // Currently selected time

  let userEmail = page.data.user?.email || "";
  let userName = page.data.user?.name || "";
  let userPhone = page.data.user?.mobileNumber || "";

  // ✅ Store user details in `appointmentData`
  appointmentData.update((data) => ({
    ...data,
    userName,
    userEmail,
    userPhone,
  }));

  export let data;

  let loaderValue = false;

  let showPopup = false;
  let bookingConfirmed = false;

  let buttonText = "Go to Home Page";
  let redirectTimeout;

  // Auto-redirect after 5 seconds
  onMount(() => {
    redirectTimeout = setTimeout(() => {
      buttonText = "Redirecting to homepage...";
      window.location.href = "/";
    }, 5000);
  });

  // Manual redirect (cancels auto)
  function goToHomePage() {
    // clearTimeout(redirectTimeout);
    buttonText = "Redirecting to homepage...";
    window.location.href = "/";
  }

  // Booking API

  const submitForm = async () => {
    let formData = $appointmentData;

    let missingFields = [];
    if (!formData.userName) missingFields.push("userName");
    if (!formData.userEmail) missingFields.push("userEmail");
    if (!formData.userPhone) missingFields.push("userPhone");
    if (!formData.selectedDate) missingFields.push("selectedDate");
    if (!formData.selectedTime) missingFields.push("selectedTime");
    if (!formData.typeOfAppointment) missingFields.push("typeOfAppointment");

    if (missingFields.length > 0) {
      return;
    }

    try {
      appointmentData.update((data) => ({ ...data, loading: true }));

      const response = await fetch("/api/appointmentdate/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.userName,
          emailId: formData.userEmail,
          mobileNo: formData.userPhone,
          dateSelected: formData.selectedDate,
          time: formData.selectedTime,
          typeOfAppointment: formData.typeOfAppointment,
          loginEmail: formData.userEmail,
          loginMobileNo: formData.userPhone,
          purposeOfAppointment: $appointmentData,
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

  // Auto-log the appointment data
</script>

{#if !loaderValue}
  <section
    class="w-full bg-white text-black rounded-3xl z-10 shadow-lg shadow-firstBg/50 border relative"
    id="formData"
  >
    <div class="absolute right-[1rem] md:right-[2rem] top-4 md:w-full">
      <FormLogo mobileFill="black" />
    </div>
    <div
      class="flex flex-col md:flex-row gap-8 justify-center px-[1rem] md:px-[2rem] lg:px-0 mx-auto w-full md:pb-10"
    >
      <!-- Form Content -->
      <div class="flex flex-col w-full lg:w-11/12 justify-center">
        <div class="flex w-[80%] lg:w-full py-[1rem] md:py-[2rem]">
          <h2 class="font-ThirdHead text-mobSubHead md:text-headFont">
            Verify Your Personal Details
          </h2>
        </div>

        <div class="md:space-y-4 text-subParaFont md:text-paraFont">
          <div class="flex items-center pb-5 text-left">
            <label for="name" class="w-1/5 text-gray-700 font-FourthHead"
              >Name:</label
            >
            <input
              id="name"
              type="text"
              bind:value={userName}
              class=" bg-transparent border-b flex-1 w-4/5 border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none"
              disabled
            />
          </div>

          <div class="flex items-center pb-5">
            <label for="email" class="w-1/5 text-gray-700 font-FourthHead"
              >Email:</label
            >
            <input
              id="email"
              type="email"
              bind:value={userEmail}
              class="bg-transparent border-b flex-1 w-4/5 border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none"
              disabled
            />
          </div>

          <div class="flex items-center pb-5">
            <label for="phone" class="w-1/5 text-gray-700 font-FourthHead"
              >Mobile:</label
            >
            <input
              id="phone"
              type="tel"
              bind:value={userPhone}
              class="bg-transparent border-b flex-1 w-4/5 border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none"
              disabled
            />
          </div>

          <div class="flex items-center pb-5">
            <label for="date" class="w-1/5 text-gray-700 font-FourthHead"
              >Date:</label
            >
            <input
              id="date"
              type="text"
              bind:value={selectedDate}
              class="bg-transparent border-b flex-1 w-4/5 border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none"
              disabled
            />
          </div>

          <div class="flex items-center pb-5">
            <label for="time" class="w-1/5 text-gray-700 font-FourthHead"
              >Time:</label
            >
            <input
              id="time"
              type="text"
              bind:value={selectedTime}
              class="bg-transparent border-b flex-1 w-4/5 border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none"
              disabled
            />
          </div>
        </div>

        <div
          class="flex flex-row justify-between gap-4 mx-auto w-full md:pb-0 py-[1.5rem]"
        >
          <button
            type="button"
            id="backBtn"
            on:click={() => {
              window.history.back();
            }}
            class="md:w-2/12 w-4/12 py-3 font-Paragraph text-para text-gray-600 bg-white hover:bg-gray-200 rounded-md shadow-md transition-all duration-300 border"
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
            Book Appointment
          </button>

          {#if showPopup}
            <div
              class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50"
            >
              <div
                class="bg-white p-6 rounded-lg shadow-lg text-center items-center justify-center flex flex-col mx-4 md:mx-0"
              >
                <div class="h-[5rem]">
                  <img
                    src="/gif/Success.gif"
                    alt="success-gif"
                    class="h-full"
                  />
                </div>
                <div class="flex flex-col gap-[3rem]">
                  <div class="flex flex-col gap-2">
                    <h2 class="font-FourthHead text-subTitle">
                      Appointment Confirmed
                    </h2>
                    <p class="font-Paragraph text-para">
                      Your appointment has been successfully booked.
                    </p>
                  </div>
                  <button
                    on:click={goToHomePage}
                    class="w-full rounded-full bg-yellow-500 px-5 py-3 text-black font-Paragraph text-para hover:bg-yellow-600 transition"
                  >
                    {buttonText}
                  </button>
                </div>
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
      border-color: rgba(234, 154, 25, 0.963); /* Semi-transparent yellow */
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
      border-color: rgba(234, 154, 25, 0.963); /* Semi-transparent yellow */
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
