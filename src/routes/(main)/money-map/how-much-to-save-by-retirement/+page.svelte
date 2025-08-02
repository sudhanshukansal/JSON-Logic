<script>
  import ReverseCalculationsOfMoneyLast from "$lib/components/ReverseCalculationsOfMoneyLast.svelte";
  import { onMount } from "svelte";
  import { browser } from "$app/environment";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import CalculatorPath from "$lib/components/CalculatorPath.svelte";
  import { moneyMapList } from "$lib/data/moneyMapList";
  import Seo from "$lib/components/Seo.svelte";

  let pathId = 2;
  let selectedCal = "How Much to Save by Retirement?";

  $: selectedCal;

  let topOffset = 120;
  let smScreen = 60;

  let mobOriginalOffsetTop = 0;
  let originalOffsetTop = 0;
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
  title="Retirement Savings Calculator – Plan for a Stress-Free Future"
  description="Discover how much to save for retirement. Plan ahead with our calculator to ensure steady income & financial security for years."
  keywords="Retirement savings calculator, How much to save for retirement, Retirement planning calculator, Monthly retirement savings goal, Retirement corpus calculator, Inflation-adjusted retirement income, Financial planning for retirement, Secure retirement savings plan, Early retirement savings tips, Passive income in retirement"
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
        icon="/icons/badge.svg"
        iconBg="bg-black"
      />
    </div>
  </div>

  <div
    id="pageDesign"
    class="relative flex flex-col justify-center w-full bg-white items-center md:gap-[1rem] mx-auto lg:pt-[2rem]"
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
          ? "py-[2.5rem] mx-auto text-center font-FourthHead text-subParaFont border-b border-borderColor "
          : " "
      } md:hidden `}
    ></div>

    <div class="space-y-[2rem] w-full px-0 lg:px-12 pt-4">
      <div class="px-2">
        <h1
          class="hidden md:block mb-4 xs:mb-[2rem] font-ThirdHead text-minHeadFont xs:text-headFont w-full"
        >
          How Much to Save by Retirement?
        </h1>
        <h2 class="font-Paragraph text-minParaFont lg:text-paraFont">
          Discover the ideal amount you need to save by retirement to ensure a
          steady, inflation-adjusted monthly income for the next 20 or 30 years.
          This calculator helps you plan ahead, accounting for annual increases,
          so you can enjoy financial security and a comfortable lifestyle
          throughout your retirement years.
        </h2>
      </div>

      <div>
        <ReverseCalculationsOfMoneyLast />
      </div>
    </div>

    <!-- thing you know  -->
  </div>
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
            class="list-disc pl-4 pr-8 md:pr-0 space-y-4 font-Paragraph text-minParaFont lg:text-paraFont"
          >
            <li class="">
              <span class="font-FourthHead text-btnBg"
                >Retirement Goal –
              </span>Save 25-30 times your annual expenses to maintain your
              desired lifestyle without financial stress during retirement. More
              savings ensure long-term security.
            </li>
            <li class="">
              <span class="font-FourthHead text-btnBg"
                >4% Withdrawal Rule –
              </span>Withdraw 4% yearly from your retirement corpus to sustain
              expenses for approximately 30 years without depleting your savings
              too soon.
            </li>
            <li class="">
              <span class="font-FourthHead text-btnBg"
                >Investment Growth –
              </span>Your savings should grow 6-10% annually through smart
              investments, ensuring your money lasts and keeps pace with
              inflation.
            </li>
            <li class="">
              <span class="font-FourthHead text-btnBg"
                >Retirement Age & Longevity –
              </span>Longer life means more savings required. Delaying
              retirement gives more time for your investments to grow and
              accumulate wealth.
            </li>
            <li>
              <span class="font-FourthHead text-btnBg"
                >Multiple Income Streams –
              </span> Passive income from rentals, dividends, and annuities reduces
              reliance on savings, helping sustain your financial needs in retirement.
            </li>

            <li>
              <span class="font-FourthHead text-btnBg"
                >Medical Expenses –
              </span> Rising healthcare costs can drain savings. A good health insurance
              plan and emergency fund safeguard against unexpected medical expenses.
            </li>

            <li>
              <span class="font-FourthHead text-btnBg">Use Calculators – </span>
              Regularly review and adjust your retirement savings using financial
              calculators to stay on track and ensure adequate funds.
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</section>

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
