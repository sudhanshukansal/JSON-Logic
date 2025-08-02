<script>
  import { financialWellbeingValue } from "$lib/store/stores";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";

  let fillPercentage = 0;
  let value = 0;
  function incrementFill() {
    let interval = setInterval(() => {
      if (fillPercentage < value) {
        fillPercentage += 1;
      } else {
        clearInterval(interval);
      }
    }, 8);
  }
  onMount(() => {
    value = Math.round($financialWellbeingValue);
    if (value > 0) {
      incrementFill();
    }
  });
</script>

<section
  class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
>
  <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
    <div class="flex flex-col gap-2 flex-start w-full">
      <h2 class="font-FirstHead text-minSubHead md:text-headFont">
        Based on your answers, <br /> you’re just coping
      </h2>
    </div>

    <div class="flex flex-col gap-2 mt-[2rem]">
      <div class=" font-Paragraph text-minHeadFont flex justify-between">
        <p class="font-FourthHead text-subParaFont lg:text-paraFont">
          Your score: {fillPercentage}
        </p>
      </div>
      <div class="flex flex-col gap-4 py-2">
        <div
          class="grid grid-cols-4 gap-2 font-Paragraph text-minParaFont items-center"
        >
          <div class="font-Paragraph text-para text-start">Having trouble</div>
          <div class="font-Paragraph text-para text-center">Just coping</div>
          <div class="font-Paragraph text-para text-center">Getting by</div>
          <div class="font-Paragraph text-para text-center">Doing great</div>
        </div>

        <div class="container">
          <div class="fill" style="width: {fillPercentage}%;"></div>
        </div>
        <p class="font-Paragraph text-para">
          Which one would be most helpful to improve your Financial Wellbeing?
        </p>
      </div>
      <div class="flex justify-center items-center py-[1.5rem]">
        <button
          type="button"
          on:click={() => goto("/")}
          class="bg-black text-white py-2 px-4 rounded-md">Go to Home</button
        >
      </div>
    </div>
  </div>
</section>

<style>
  .container {
    width: 100%;
    height: 20px; /* Adjust height as needed */
    background-color: #e0e0e0; /* Light background for the container */
    border-radius: 5px;
    overflow: hidden;
    position: relative;
  }

  .fill {
    height: 100%;
    background-color: #ffcc00; /* Green color for the fill */
    transition: width 0.3s ease; /* Smooth transition for width changes */
  }
</style>
