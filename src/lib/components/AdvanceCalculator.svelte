<script lang="ts">
  import {
    Calculator,
    TrendingUp,
    Layers,
    ChartLine,
    PiggyBank,
    Shield,
    Clock,
  } from "lucide-svelte";
  import FeatureCardCover from "./FeatureCardCover.svelte";
  import { goto } from "$app/navigation";

  interface Feature {
    icon: typeof Calculator;
    title: string;
    link: string;
  }

  const features: Feature[] = [
    {
      icon: Calculator,
      link: "/planners/part-payment-planner",
      title: "Part Payment",
    },
    {
      icon: TrendingUp,
      link: "/planners/flexible-emi-planner",
      title: "EMI Increment",
    },
    {
      icon: Layers,
      link: "/planners/both",
      title: "Smart Combination",
    },
  ];
</script>

<div
  class="bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col justify-between gap-4 w-full h-full"
>
  <div class="flex flex-col justify-between gap-4 mx-auto w-full p-4">
    <!-- Header Section -->
    <div
      class="flex flex-col gap-2 font-ThirdHead text-title justify-start items-start"
    >
      <h1>
        Get Free From Loans <br />
        <span
          class="text-transparent text-start flex items-start bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600"
        >
          Years Earlier
        </span>
      </h1>
      <p class="text-para font-Paragraph text-start animate-pulse">
        Smart repayment strategies that save lakhs in interest and reduce your
        loan tenure by years. Choose your path to financial freedom.
      </p>
    </div>

    <!-- Features Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      {#each features as feature, index}
        <div
          class="animate-fade-in-up"
          style="animation-delay: {index * 100}ms"
        >
          <FeatureCardCover {...feature} />
        </div>
      {/each}
    </div>
  </div>
  <!-- Benefits Grid -->
  <div
    class="flex flex-col gap-4 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 p-4"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <div class="flex items-start gap-2">
        <div class="flex justify-center items-center">
          <PiggyBank color="#16a34a" size="24" />
        </div>
        <div class="flex flex-col items-start">
          <p class="font-FourthHead text-para">Interest Saving</p>
          <p class="font-Paragraph text-leastMiniFont text-start">
            Save 30-60% on total interest payments with optimized repayment
            strategies.
          </p>
        </div>
      </div>

      <div class="flex items-start gap-2">
        <div class="flex justify-center items-center">
          <ChartLine color="#9333ea" size="24" />
        </div>
        <div class="flex flex-col items-start">
          <p class="font-FourthHead text-para">Real-time Tracking</p>
          <p class="font-Paragraph text-leastMiniFont text-start">
            Monitor your progress with detailed analytics and milestone alerts.
          </p>
        </div>
      </div>

      <div class="flex items-start gap-2">
        <div class="flex justify-center items-center">
          <Clock color="#2563eb" size="22" />
        </div>
        <div class="flex flex-col items-start">
          <p class="font-FourthHead text-para">Reduced Tenure</p>
          <p class="font-Paragraph text-leastMiniFont text-start">
            Cut your loan duration by 5-10 years with smart payment planning.
          </p>
        </div>
      </div>

      <div class="flex items-start gap-2">
        <div class="flex justify-center items-center">
          <Shield color="#ea580c" size="24" />
        </div>
        <div class="flex flex-col items-start">
          <p class="font-FourthHead text-para">Risk Management</p>
          <p class="font-Paragraph text-leastMiniFont text-start">
            Maintain emergency funds while optimizing loan repayments.
          </p>
        </div>
      </div>
    </div>
    <!-- CTA Button -->
    <div class="flex flex-col gap-2">
      <button
        on:click={() => goto("/planners/part-payment-planner")}
        class="bg-gray-800 hover:bg-gray-900 text-white py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl inline-flex items-center text-center justify-center gap-3 font-Paragraph text-para"
      >
        <Clock class="w-5 h-5" />
        Start Your Wealth Check-Up Now
      </button>

      <div class="flex flex-wrap justify-center gap-4 text-gray-700">
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 bg-gray-700 rounded-full"></div>
          <span class="font-Paragraph text-leastPara">100% Free Analysis</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 bg-gray-700 rounded-full"></div>
          <span class="font-Paragraph text-leastPara">No Hidden Charges</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 bg-gray-700 rounded-full"></div>
          <span class="font-Paragraph text-leastPara">Instant Results</span>
        </div>
      </div>
    </div>
  </div>
</div>
