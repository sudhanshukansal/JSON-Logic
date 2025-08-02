<script>
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import FormLogo from "$lib/components/FormLogo.svelte";

  let appointmentDetails = page.data.activeAppointments[0];

  let isRescheduling = false;
  let isCanceling = false;
  let isLoading = false;
  let appointmentActive = true;

  const handleReschedule = () => {
    isRescheduling = true;
  };

  const confirmReschedule = () => {
    goto("/appointment/pick-a-slot-to-reschedule");
    isRescheduling = false;
  };

  const cancelReschedule = () => {
    isRescheduling = false;
  };

  const handleCancel = () => {
    isCanceling = true;
  };
  const confirmCancel = async () => {
    try {
      isLoading = true;
      // Ensure active appointments exist
      if (!appointmentDetails || appointmentDetails.length === 0) {
        alert("⚠️ No active appointment found to cancel.");
        isLoading = false;
        return;
      }

      // Extract user details
      const userEmail = appointmentDetails.loginEmail;
      const userPhone = appointmentDetails.loginMobileNo;

      // Call the backend API
      const response = await fetch("/api/appointmentdate/cancel", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailId: userEmail,
          mobileNo: userPhone,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        alert("❌ Failed to cancel the appointment: " + result.message);
        isLoading = false;
        return;
      }
      location.href = "/appointment";
      // Force page reload
    } catch (error) {
      console.error("❌ Error cancelling appointment:", error);
      alert("❌ Something went wrong. Please try again.");
    } finally {
      isLoading = false;
    }
  };
  const cancelCancel = () => {
    isCanceling = false;
  };
</script>

<section
  class="w-full bg-white text-black rounded-3xl z-10 shadow-lg shadow-firstBg/50 border relative"
  id="formData"
>
  <div class="absolute right-[1rem] md:right-[2rem] top-4 md:w-full">
    <FormLogo mobileFill="black" />
  </div>
  <div
    class="flex flex-col md:flex-row gap-8 justify-center px-[1rem] md:px-[2rem] lg:px-0 mx-auto w-full pb-[1.5rem] md:pb-10"
  >
    <div class="flex flex-col w-full lg:w-11/12 justify-center">
      <!-- <div class="py-[2rem]">
        <div class="flex w-[80%] lg:w-full">
          <h2 class="font-ThirdHead text-mobSubHead md:text-headFont">
            Your Appointment Details
          </h2>
        </div>
      </div> -->
      <div class="flex w-[80%] lg:w-full py-[1rem] md:py-[2rem]">
        <h2 class="font-ThirdHead text-mobSubHead md:text-headFont">
          Your Appointment Details
        </h2>
      </div>
      {#if Array(appointmentActive).length > 0}
        <div class=" mb-5">
          <div class="md:space-y-4 text-subParaFont md:text-paraFont">
            <div class="flex items-center pb-5 text-left">
              <label for="name" class="w-1/5 text-gray-700 font-FourthHead"
                >Name :
              </label>
              <input
                id="name"
                type="text"
                bind:value={appointmentDetails.name}
                class="flex-1 w-4/5 bg-transparent border-b border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none cursor-not-allowed"
                disabled
              />
            </div>

            <div class="flex items-center pb-5 text-left">
              <label for="email" class="w-1/5 text-gray-700 font-FourthHead"
                >Email :
              </label>
              <input
                id="email"
                type="email"
                bind:value={appointmentDetails.emailId}
                class="flex-1 w-4/5 bg-transparent border-b border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none cursor-not-allowed"
                disabled
              />
            </div>

            <div class="flex items-center pb-5 text-left">
              <label for="phone" class="w-1/5 text-gray-700 font-FourthHead"
                >Mobile :
              </label>
              <input
                id="phone"
                type="tel"
                bind:value={appointmentDetails.mobileNo}
                class="flex-1 w-4/5 bg-transparent border-b border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none cursor-not-allowed"
                disabled
              />
            </div>

            <div class="flex items-center pb-5 text-left">
              <label for="date" class="w-1/5 text-gray-700 font-FourthHead"
                >Date :
              </label>
              <input
                id="date"
                type="text"
                bind:value={appointmentDetails.dateSelected}
                class="flex-1 w-4/5 bg-transparent border-b border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none cursor-not-allowed"
                disabled
              />
            </div>

            <div class="flex items-center md:pb-5 text-left">
              <label for="time" class="w-1/5 text-gray-700 font-FourthHead"
                >Time :
              </label>
              <input
                id="time"
                type="text"
                bind:value={appointmentDetails.time}
                class="flex-1 w-4/5 bg-transparent border-b border-gray-300 font-Paragraph text-para text-gray-700 px-2 focus:outline-none cursor-not-allowed"
                disabled
              />
            </div>
          </div>
        </div>

        <div class="flex flex-col md:flex-row gap-2 md:gap-10 justify-center">
          <button
            class="w-full rounded-full border px-[2rem] py-3 font-Paragraph text-para hover:opacity-90 md:w-auto bg-btnBg border-btnBg"
            on:click={handleReschedule}>Reschedule</button
          >
          <button
            class="w-full rounded-full border px-[2rem] py-3 font-Paragraph text-para hover:opacity-90 md:w-auto border-black"
            on:click={handleCancel}>Cancel Appointment</button
          >
        </div>
      {:else}
        <p class="text-gray-500 font-FourthHead text-para text-center">
          ⚠️ No active appointment found.
        </p>
      {/if}
    </div>
  </div>
</section>

{#if isRescheduling}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
  >
    <div
      class="w-[90%] max-w-md rounded-2xl bg-white p-6 shadow-xl transition-all duration-300 sm:p-8 flex flex-col gap-4"
    >
      <h3 class="font-FourthHead text-subTitle text-gray-800 mb-2 text-center">
        Reschedule Appointment
      </h3>
      <p class="text-center font-Paragraph text-para text-gray-500 mb-6">
        Are you sure you want to reschedule your appointment?
      </p>

      <div class="flex flex-col sm:flex-row gap-2 sm:gap-4">
        <button
          class="w-full rounded-full bg-yellow-500 px-5 py-3 text-black font-Paragraph text-para hover:bg-yellow-600 transition"
          on:click={confirmReschedule}
        >
          Reschedule
        </button>
        <button
          class="w-full rounded-full border border-gray-300 px-5 py-3 text-gray-700 font-Paragraph text-para hover:bg-gray-100 transition"
          on:click={cancelReschedule}
        >
          Back
        </button>
      </div>
    </div>
  </div>
{/if}

{#if isCanceling}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
  >
    <div
      class="w-[90%] max-w-md rounded-2xl bg-white p-6 shadow-xl transition-all duration-300 sm:p-8 flex flex-col gap-4"
    >
      <h3
        class="font-FourthHead text-subTitle text-dangerColor mb-2 text-center"
      >
        Cancel Appointment
      </h3>
      <p class="text-center font-Paragraph text-para text-gray-500 mb-6">
        Are you sure you want to cancel your appointment?
      </p>

      <div class="flex flex-col sm:flex-row gap-4">
        <button
          class="w-full flex justify-center items-center gap-2 rounded-full bg-dangerColor px-5 py-3 text-white font-Paragraph text-para hover:bg-dangerColor/70 transition"
          on:click={confirmCancel}
        >
          {#if isLoading}
            <span class="loader border-white border-t-transparent"></span>
          {/if}
          Cancel
        </button>

        <button
          class="w-full rounded-full border border-gray-300 px-5 py-3 text-gray-700 font-Paragraph text-para hover:bg-gray-100 transition"
          on:click={cancelCancel}
        >
          Back
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .loader {
    display: inline-block;
    width: 1rem;
    height: 1rem;
    border: 2px solid white;
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
</style>
