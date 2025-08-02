<script>
 
  import { onDestroy, onMount } from "svelte";
  import { browser } from "$app/environment";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import FindDeposit from "$lib/components/FindDeposit.svelte";
  import { moneyMapList } from "$lib/data/moneyMapList";
  import CalculatorPath from "$lib/components/CalculatorPath.svelte";
  import Seo from "$lib/components/Seo.svelte";

  let pathId = 5;
  let selectedCal = "How Long Will Your Savings Support You?";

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
  title="Reach Your Savings Goals Faster with Our Smart Calculator"
  description="Use our Savings Goal Calculator to determine monthly savings needed. Plan smart with SIP, compounding, and achieve your financial goals."
  keywords="Savings Goal Calculator, Financial Goal Planning, Monthly Investment Calculator, SIP Calculator Online, Retirement Savings Plan, Compound Interest Savings, Investment Growth Calculator, Systematic Investment Plan, How to Save for Goals, Achieve Financial Goals"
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
          class="hidden lg:flex mb-4 xs:mb-[2rem] font-ThirdHead text-minHeadFont xs:text-headFont w-full"
        >
          How to reach your desired corpus
        </h1>
        <h2 class="font-Paragraph text-minParaFont lg:text-paraFont">
          This calculator helps you figure out <span class=" font-FourthHead">
            how much you need to save (or invest) <span
              class=" italic
          underline underline-offset-4">regularly</span
            ></span
          > to reach your financial goal. It considers factors like interest rates,
          time period, and compounding frequency, giving you a clear plan for achieving
          your target amount.
        </h2>
      </div>
      <FindDeposit />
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
              >Consistent Saving is Key –
            </span>Regular monthly contributions ensure steady growth. Automate
            savings to maintain discipline and avoid unnecessary spending.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Investment Returns Impact Growth –</span
            > Saving ₹10,000 monthly in a fixed deposit vs. mutual funds yields different
            results due to compounding and returns.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Inflation Reduces Value –
            </span>If inflation is 6%, your savings need to grow faster to
            maintain their real purchasing power over time.
          </li>
          <li>
            <span class="font-FourthHead text-btnBg"
              >Reducing Expenses Increases Savings –
            </span> Cutting unnecessary spending frees up more money to contribute
            towards your savings goal each month.
          </li>

          <li>
            <span class="font-FourthHead text-btnBg"
              >Use a Savings Calculator –</span
            > An online tool helps determine the exact monthly contribution needed
            based on your goal, timeframe, and expected returns.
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
