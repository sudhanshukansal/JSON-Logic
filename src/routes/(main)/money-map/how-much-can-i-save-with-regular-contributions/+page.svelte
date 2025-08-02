<script>
  import FdCalculator from "$lib/components/FdCalculator.svelte";
  import PathOfFinancialCalculator from "$lib/components/PathOfFinancialCalculator.svelte";
  import SaveGoalWithTenure from "$lib/components/SaveGoalWithTenure.svelte";
  import { onDestroy, onMount } from "svelte";
  import { browser } from "$app/environment";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import CalculatorPath from "$lib/components/CalculatorPath.svelte";
  import { moneyMapList } from "$lib/data/moneyMapList";
  import Seo from "$lib/components/Seo.svelte";

  let pathId = 4;
  let selectedTool = "Systematic Investment Plan(SIP)";

  let selectedCal = "How Much Can I Save With Regular Contributions?";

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
  
</script>

<Seo
  type="WebPage"
  title="Savings Goal Calculator – Grow Wealth with Regular Contributions"
  description="Plan your savings with regular contributions. Use our calculator to estimate growth with compounding interest & achieve financial goals faster."
  keywords="Savings Goal Calculator, Regular Contributions Savings, Compound Interest Calculator, Monthly Investment Planner, SIP Savings Growth, Long-Term Wealth Building, High-Return Investment Plan, Systematic Investment Planning, Financial Goal Calculator, Retirement Savings Growth"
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
          How Much Can I Save with regular Contributions?
        </h1>
        <h2 class="font-Paragraph text-minParaFont lg:text-paraFont">
          Determine the amount you need to save within a fixed tenure to reach
          your financial goal. This calculation considers your target amount,
          interest rate, and time frame to help you plan effective and
          consistent savings.
        </h2>
      </div>

      {#if selectedTool != "Fixed Deposit(FD)"}
        <SaveGoalWithTenure bind:toolsValue={selectedTool} />
      {:else}
        <FdCalculator bind:toolType={selectedTool} />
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
      <div class="col-span-12 md:col-span-8">
        <ul
          class="list-disc pl-4 pr-5 md:pr-0 space-y-4 font-Paragraph text-minParaFont lg:text-paraFont"
        >
          <li>
            <span class="font-FourthHead text-btnBg"
              >Consistent Contributions Build Wealth –
            </span> Regular savings, even small amounts, grow significantly over
            time due to compounding.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Investment Returns Multiply Savings –
            </span> Higher returns on investments (mutual funds, stocks) accelerate
            savings compared to low-yield accounts.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Compounding Increases Growth –
            </span> Reinvesting interest or returns allows savings to grow exponentially
            over time.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Longer Duration = Bigger Savings –
            </span> The earlier you start, the larger your savings grow, even with
            small monthly contributions.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Inflation Affects Savings Power –
            </span> Your savings should grow faster than inflation to maintain their
            real value.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Higher Contributions = Faster Growth –
            </span> Increasing your monthly savings boosts your total savings and
            shortens the time needed to reach your goal.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Lump Sums Speed Up Growth –
            </span> Adding extra money from bonuses or windfalls significantly increases
            total savings.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Expense Control Increases Savings –
            </span> Reducing unnecessary spending frees up more money for regular
            contributions.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Debt Affects Savings –
            </span> High-interest debt reduces how much you can save. Prioritize
            debt repayment to increase saving potential.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Use Savings Calculators –
            </span> Online tools estimate how much you can save over time with regular
            contributions and expected returns.
          </li>
        </ul>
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
</style>
