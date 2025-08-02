<script>
  import SavingGoal from "$lib/components/SavingGoal.svelte";
  import PathOfFinancialCalculator from "$lib/components/PathOfFinancialCalculator.svelte";
  import FdWithSavingGoal from "$lib/components/FdWithSavingGoal.svelte";
  import { onDestroy, onMount } from "svelte";
  import { browser } from "$app/environment";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import FindDeposit from "$lib/components/FindDeposit.svelte";
  import CalculatorPath from "$lib/components/CalculatorPath.svelte";
  import { moneyMapList } from "$lib/data/moneyMapList";
  import Seo from "$lib/components/Seo.svelte";

  let pathId = 3;

  let selectedCal = "How Long Will it Take to Save?";

  $: selectedCal;

  let topOffset = 120;
  let smScreen = 60;

  let mobOriginalOffsetTop = 0;
  let isFixed = false;

  const topHandleScroll = () => {
    const scrollPosition = window.scrollY; // Get the current scroll position

    if (scrollPosition >= mobOriginalOffsetTop) {
      isFixed = true; // Fix the navbar when it touches the top
    } else {
      isFixed = false; // Restore the navbar to its original position
    }
  };
  onMount(() => {
    if (!browser) return;

    const mobNav = document.getElementById("testNav");
    // let calculatorDisplay = document.getElementById("emiThings");
    if (mobNav) {
      // const displayNavbarRect = calculatorDisplay.getBoundingClientRect();
      const mobNavbarRect = mobNav.getBoundingClientRect();
      // originalOffsetTop = displayNavbarRect.top + window.scrollY;
      mobOriginalOffsetTop = mobNavbarRect.top + window.scrollY;

      window.addEventListener("scroll", topHandleScroll);
    }
    return () => {
      window.removeEventListener("scroll", topHandleScroll);
    };
  });

  onMount(() => {
    if (!browser) return;

    const handleScroll = () => {
      if (window.innerWidth < 768) {
        smScreen = window.scrollY > 0 ? 0 : 60;
      } else {
        topOffset = window.scrollY > 0 ? 0 : 120;
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  });

  let selectionTool = "Systematic Investment Plan(SIP)";
</script>

<Seo
  type="WebPage"
  title="Savings Goal Calculator – Plan & Achieve Your Financial Goals"
  description="Estimate time to reach your savings goal. Adjust investments, track progress, and beat inflation with our Savings Goal Calculator."
  keywords="Savings Goal Calculator, Time to Save Calculator, Investment Goal Planner, Monthly Savings Estimator, Financial Goal Tracker, Compound Interest Savings, SIP Savings Calculator, Achieve Financial Goals, Inflation-Adjusted Savings, Automated Monthly Savings"
/>

<section class="relative mx-auto w-full px-1 lg:px-0">
  <div id="testNav">
    <div
      class="md:hidden bg-white flex flex-col left-0 w-full z-30 pt-5 px-2 {isFixed
        ? 'fixed top-0 pb-4'
        : 0}"
    >
      <SelectNavigator
        bind:selectedValue={selectedCal}
        options={moneyMapList}
        iconBg="bg-black"
        icon="/icons/badge.svg"
      />
    </div>
  </div>
  <div
    id="pageDesign"
    class="relative flex flex-col justify-center w-full bg-white items-center md:gap-[1rem] mx-auto md:pt-[2rem]"
  >
    <!-- <PathOfFinancialCalculator bind:activeId={pathId} /> -->
    <CalculatorPath
      calculators={moneyMapList}
      bind:activeId={pathId}
      mdGridCols="md:grid-cols-3"
      closeNavPosition="thingsKnow"
      moneyMapBool={true}
    />
    <div
      class={`${
        isFixed
          ? "py-[2.5rem] mx-auto text-center font-FourthHead text-subParaFont   border-b border-borderColor "
          : " "
      } md:hidden `}
    ></div>

    <div class="space-y-[2rem] w-full px-0 md:px-6 lg:px-12 pt-4">
      <div class="px-2">
        <h1
          class="hidden md:flex mb-4 xs:mb-[2rem] font-ThirdHead text-minHeadFont xs:text-headFont w-full"
        >
          How Long Will it Take to Save?
        </h1>
        <h2 class="font-Paragraph text-minParaFont lg:text-paraFont">
          This calculator helps you estimate the time needed to reach your
          savings goal based on your monthly contributions, expected returns,
          and inflation. Adjust your savings amount or investment strategy to
          achieve your financial target faster and plan for a secure future.
        </h2>
      </div>
      {#if selectionTool != "Fixed Deposit(FD)"}
        <SavingGoal bind:toolsValue={selectionTool} />
      {:else}
        <FdWithSavingGoal bind:toolType={selectionTool} />
      {/if}
    </div>
  </div>
</section>
<div
  id="thingsKnow"
  class="text-white w-full mx-auto px-1 lg:px-0 xl:w-full bg-darkColor"
>
  <div class="w-full xl:w-full 2xl:w-[87%] mx-auto">
    <div
      class="grid grid-cols-12 gap-[2rem] border-t border-iconColor px-4 py-[4rem]"
    >
      <div class="col-span-12 md:col-span-4">
        <h2
          class="font-ThirdHead text-minSubHead md:text-miniHeadFont text-start"
        >
          Things You Should Know
        </h2>
      </div>
      <div class="col-span-12 md:pr-0 md:col-span-8">
        <div class="overflow-hidden">
          <ul
            class="list-disc space-y-4 font-Paragraph text-minParaFont lg:text-paraFont px-5 md:px-0"
          >
            <li>
              <span class="font-FourthHead text-btnBg"
                >Consistent Saving is Key –
              </span>
              Regular monthly contributions ensure steady growth. Automate savings
              to maintain discipline and avoid unnecessary spending.
            </li>
            <li>
              <span class="font-FourthHead text-btnBg"
                >Investment Returns Impact Growth –</span
              >
              Saving ₹10,000 monthly in a fixed deposit vs. mutual funds yields different
              results due to compounding and returns.
            </li>
            <li>
              <span class="font-FourthHead text-btnBg"
                >Inflation Reduces Value –
              </span>
              If inflation is 6%, your savings need to grow faster to maintain their
              real purchasing power over time.
            </li>
            <li>
              <span class="font-FourthHead text-btnBg"
                >Reducing Expenses Increases Savings –
              </span>
              Cutting unnecessary spending frees up more money to contribute towards
              your savings goal each month.
            </li>
            <li>
              <span class="font-FourthHead text-btnBg"
                >Use a Savings Calculator –</span
              >
              An online tool helps determine the exact monthly contribution needed
              based on your goal, timeframe, and expected returns.
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
    white-space: nowrap;
  }

  @media (min-width: 1401px) and (max-width: 2560px) {
    #pageDesign {
      width: 1360px;
    }
  }
  @media (min-width: 2560px) and (max-width: 3860px) {
    #pageDesign {
      width: 2000px;
    }
  }
  @media (min-width: 3861px) {
    #pageDesign {
      width: 3000px;
    }
  }

  @media (min-width: 1024px) and (max-width: 1400px) {
    #pageDesign {
      width: 95%;
    }
  }

  /* @media (min-width: 1401px) and (max-width: 2560px) {
    #calculator {
      width: 1360px;
    }
  }
  @media (min-width: 2560px) and (max-width: 3860px) {
    #calculator {
      width: 2000px;
    }
  }
  @media (min-width: 3861px) {
    #calculator {
      width: 3000px;
    }
  }

  @media (min-width: 1024px) and (max-width: 1400px) {
    #calculator {
      width: 95%; 
    }
  } */
</style>
