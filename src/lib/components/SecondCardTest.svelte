<script lang="ts">
  import {
    Calculator,
    TrendingUp,
    PieChart,
    GitBranch,
    Map,
    Clock,
  } from "lucide-svelte";
  import FeatureCardCover from "./FeatureCardCover.svelte";
  import { goto } from "$app/navigation";

  interface Feature {
    icon: typeof Calculator;
    title: string;
    description: string;
    link: string;
  }

  const features: Feature[] = [
    {
      icon: Calculator,
      link: "/money-map/how-long-will-your-savings-support-you",
      title: "Calculate Savings Duration",
      description:
        "Discover exactly how long your current savings will last in retirement",
    },
    {
      icon: TrendingUp,
      link: "/money-map/how-long-will-it-take-to-save",
      title: "Monthly Investment Estimates",
      description:
        "Get precise calculations for required monthly investments to meet your goals",
    },
    {
      icon: PieChart,
      link: "/money-map/how-to-reach-your-desired-corpus",
      title: "SIP Growth Tracking",
      description:
        "Monitor your SIP investments with real inflation impact analysis",
    },
    {
      icon: GitBranch,
      link: "/money-map/how-much-can-i-save-with-regular-contributions",
      title: "What-If Scenarios",
      description:
        "Simulate different financial scenarios to optimize your strategy",
    },
    {
      icon: Map,
      link: "/money-map/how-much-to-save-by-retirement",
      title: "Retirement Roadmap",
      description:
        "Build a personalized, step-by-step plan for your retirement journey",
    },
  ];
</script>

<div
  class="bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col gap-4 justify-between items-start"
>
  <div class="p-4 flex flex-col gap-4">
    <!-- Hero Section -->
    <div
      class="flex flex-col gap-2 font-ThirdHead text-title justify-start items-start"
    >
      <h1 class="">
        Will Your Money
        <span
          class="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600"
        >
          Outlive You?
        </span>
      </h1>
      <h2 class="font-ThirdHead text-title text-start">
        Or will you outlive your savings?
      </h2>
      <p class="text-para font-Paragraph text-start animate-pulse">
        Most people retire blind, unsure if their money will last. <br /> You don't
        have to.
      </p>
    </div>

    <!-- Features Section -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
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
  <!-- CTA Section -->
  <div
    class="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 py-10 w-full flex justify-center"
  >
    <div class="flex flex-col gap-2">
      <h2 class=" font-FourthHead text-subTitle">
        Ready to Secure Your Future?
      </h2>
      <p class="font-Paragraph text-para">
        Find out if you're retiring rich—or just retiring
      </p>

      <button
      on:click={() => goto("/money-map/how-long-will-your-savings-support-you")}
        class="bg-gray-800 hover:bg-gray-900 text-white py-2 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl inline-flex items-center gap-3 font-Paragraph text-para text-center justify-center"
      >
        <Clock class="w-4 h-4" />
        Start Your Wealth Check-Up Now
      </button>

      <div class="flex items-center justify-center gap-2 text-gray-700">
        <div class="w-2 h-2 bg-gray-700 rounded-full"></div>
        <span class="font-Paragraph text-leastPara">100% Free Analysis</span>
        <div class="w-2 h-2 bg-gray-700 rounded-full"></div>
        <span class="font-Paragraph text-leastPara">No Hidden Charges</span>
        <div class="w-2 h-2 bg-gray-700 rounded-full"></div>
        <span class="font-Paragraph text-leastPara">Instant Results</span>
      </div>
    </div>
  </div>
</div>
