<script>
  import { goto } from "$app/navigation";
  import { page } from "$app/stores";

  $: activeAppointment = $page.data.activeAppointments;
  let isBooking = false;

  async function handleBookAppointment(url) {
    isBooking = true;
    try {
      await goto(url); // or your booking logic here
    } finally {
      isBooking = false;
    }
  }


</script>

<main
  class="mx-auto md:max-w-full h-screen relative px-4 md:px-8 flex justify-center items-center"
>
  <section class="overflow-hidden">
    <div class="mx-auto">
      <div class="flex flex-col gap-2 text-center">
        <h1 class="font-ThirdHead text-title md:text-headFont">
          <span
            >Book Your Free <span
              class="underline decoration-4 underline-offset-4 decoration-btnBg"
              >Appointment
            </span>Today!</span
          >
        </h1>
        <p class="font-Paragraph text-para">
          Get Started for Free – Your First Step to Better Solutions.
        </p>

        <div
          class="flex flex-col md:flex-row md:gap-4 justify-center items-center mt-2"
        >
          <p class="font-FifthHead text-minParaFont">ISO 9001-2018 Certified</p>
          <div class="flex md:flex-row gap-2 items-center">
            <div class="flex items-center gap-1 text-[#fc0]">
              <i class="fa-solid fa-star"></i>
              <i class="fa-solid fa-star"></i>
              <i class="fa-solid fa-star"></i>
              <i class="fa-solid fa-star"></i>
              <i class="fa-solid fa-star-half-stroke"></i>
            </div>
            <p class="font-FifthHead text-minParaFont">
              4.9 <span class="font-SubPara text-leastMiniFont text-black"
                >(18,767 votes)</span
              >
            </p>
          </div>
        </div>

        <!-- Appointment Booking Info -->
        <div
          class="justify-start flex flex-col gap-2 font-FifthHead text-subParaFont md:py-10 md:w-[80%] mx-auto"
        >
          <div class="flex flex-wrap justify-center font-FifthHead">
            <p class="font-FourthHead text-cardHeading text-black">
              1. What You Can Book an Appointment For :
            </p>
            <!-- <br /> -->
            <p class="font-Paragraph text-para">
              New loan | Balance transfer | Balance transfer with top-up | Loan
              against property
            </p>
          </div>
          <div class="flex flex-col flex-wrap justify-center font-FifthHead">
            <p class="font-FourthHead text-cardHeading text-black">
              2. You Can Book an Appointment as :
            </p>
            <!-- <br /> -->
            <p class="font-Paragraph text-para">A phone | A video call</p>
          </div>
        </div>

        <!-- Appointment Button -->
        <div
          class="flex justify-center px-10 lg:px-0 item-center md:w-full mt-10 lg:mt-4"
        >
          {#if !$page.data.user}
            <button
              class="w-full rounded-full border px-[1.4rem] py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto bg-btnBg border-btnBg flex items-center justify-center gap-2 disabled:opacity-50"
              disabled={isBooking}
              on:click={() =>
                handleBookAppointment(
                  "/appointment/purpose-of-the-appointment"
                )}
            >
              {#if isBooking}
                <span class="loader"></span>
              {/if}
              Login to Book Appointment
            </button>
          {:else if activeAppointment.length > 0}
            <button
              class="w-full rounded-full border md:px-[2rem] px-[1.4rem] py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto bg-btnBg border-btnBg flex items-center justify-center gap-2 disabled:opacity-50"
              disabled={isBooking}
              on:click={() =>
                handleBookAppointment("/appointment/my-appointment")}
            >
              {#if isBooking}
                <span class="loader"></span>
              {/if}
              Check Your Appointment
            </button>
          {:else}
            <button
              class="w-full rounded-full border md:px-[2rem] px-[1.4rem] py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto bg-btnBg border-btnBg flex items-center justify-center gap-2 disabled:opacity-50"
              on:click={() =>
                handleBookAppointment(
                  "/appointment/purpose-of-the-appointment"
                )}
              disabled={isBooking}
            >
              {#if isBooking}
                <span class="loader"></span>
              {/if}
              I'm ready to Book
            </button>
          {/if}
        </div>
      </div>
    </div>
  </section>
</main>

<style>
  .loader {
    display: inline-block;
    width: 1rem;
    height: 1rem;
    border: 2px solid black;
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
