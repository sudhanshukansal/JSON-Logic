<script>
  import { goto } from "$app/navigation";
  import CounterBanner from "./CounterBanner.svelte";
  import { PhoneCall, Compass } from "lucide-svelte";
</script>

<div class="flex flex-col justify-start w-full gap-[2rem]">
  <div
    class="flex flex-col gap-2 font-ThirdHead text-title justify-start items-start"
  >
    <h1>Not Just the Best Loan</h1>
    <div>
      Get <span class="bg-btnBg px-2 font-ThirdHead text-title"
        >Lifetime Support
      </span> from Experts.
    </div>
  </div>
  <div>
    <p class="space-y-1">
      <span class="font-thin flex gap-1">
        <span class="italic font-FifthHead custom-pulse">Stop Overpaying</span>,
        in ignorance.
        <img src="/icons/banned.svg" alt="banned-icon" class="h-6 ml-2" />
      </span>
      <span class="font-thin flex gap-2">
        Always take
        <span class="italic font-FifthHead custom-pulse"
          >informed decisions</span
        >
        <img src="/icons/lightbulb.svg" alt="lightbulb-icon" class="h-6" />
      </span>
    </p>
  </div>

  <p class=" font-Paragraph text-para text-slate-800">
    From loan selection to final EMI <br /> our Digital DSA team is with you at every
    step.
  </p>
  <div class="grid grid-cols-2 gap-4">
    <button
      type="button"
      on:click={() => goto("/get-started/how-can-we-help")}
      class="bg-btnBg hover:bg-btnBg/90 text-black py-3 px-4 rounded-xl transition-all duration-300 transform hover:shadow-xl inline-flex items-center gap-3 font-Paragraph text-para text-center justify-center"
      ><Compass size="20" /> Explore Loan Options</button
    >
    <button
      type="button"
      on:click={() => goto("/appointment")}
      class="bg-gray-800 hover:bg-gray-900 text-white py-3 px-4 rounded-xl transition-all duration-300 transform hover:shadow-xl inline-flex items-center gap-3 font-Paragraph text-para text-center justify-center"
      ><PhoneCall size="20" /> Talk to an Advisor</button
    >
  </div>

  <div class="w-full h-[1px] bg-gray-200"></div>
  <div class="flex flex-col gap-[2rem] bg-gray-200 py-8 px-4">
    <div class="flex flex-col gap-2 items-start">
      <p
        class="font-FourthHead text-subParaFont md:text-minSubHead underline decoration-2 underline-offset-[4px] decoration-btnBg"
      >
        Our Statistics
      </p>
      <div class="flex flex-col md:flex-row gap-4 items-start">
        <div class="font-FifthHead text-subParaFont">
          <p>ISO 9001-2018 Certified.</p>
        </div>
        <div class="flex flex-col md:flex-row gap-2">
          <div>
            <i class="fa-solid text-black fa-star"></i>
            <i class="fa-solid text-black fa-star"></i>
            <i class="fa-solid text-black fa-star"></i>
            <i class="fa-solid text-black fa-star"></i>
            <i class="fa-solid text-black fa-star-half-stroke"></i>
          </div>
          <p class="font-FifthHead text-subParaFont">
            4.9 <span class="font-SubPara text-minParaFont text-black"
              >(18,767 votes)</span
            >
          </p>
        </div>
      </div>
    </div>
    <CounterBanner />
  </div>
</div>

<style>
  .custom-pulse {
    animation: pulseColor 7s infinite;
  }

  @keyframes pulseColor {
    0% {
      color: black;
    }
    50% {
      color: #ffcc00;
    }
    100% {
      color: black;
    }
  }
</style>
