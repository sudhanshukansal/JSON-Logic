<script>
  import CalculatorPath from "$lib/components/CalculatorPath.svelte";
  import BalanceTransferCalculator from "$lib/components/BalanceTransferCalculator.svelte";
  import BtCalculatorForUnsecureLoan from "$lib/components/BtCalculatorForUnsecureLoan.svelte";
  import { page } from "$app/stores";
  import { onDestroy, onMount } from "svelte";
  import { get } from "svelte/store";
  import { browser } from "$app/environment";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import { calculatorsList } from "$lib/data/calculatorList";
  import Seo from "$lib/components/Seo.svelte";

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
    if (mobNav) {
      const mobNavbarRect = mobNav.getBoundingClientRect();
      mobOriginalOffsetTop = mobNavbarRect.top + window.scrollY;

      window.addEventListener("scroll", topHandleScroll);
    }
    return () => {
      window.removeEventListener("scroll", topHandleScroll);
    };
  });

  const Calculators = [
    { id: 1, label: "EMI Calculator", link: "/calculators/emi-calculator" },
    {
      id: 2,
      label: "Eligibility Calculator",
      link: "/calculators/eligibility-calculator",
    },
    {
      id: 3,
      label: "Affordability Calculator",
      link: "/calculators/affordability-calculator",
    },
    {
      id: 4,
      label: "Balance Transfer Calculator",
      link: "/calculators/balance-transfer-calculator",
    },
    {
      id: 5,
      label: "Stamp-Duty Calculator",
      link: "/calculators/stamp-duty-calculator",
    },
  ];

  let plannerNumber = 4;

  let loanTypeValue =
    get(page).url.searchParams.get("loanTypeValue") || "Home Loan";

  let unsubscribe = page.subscribe((page) => {
    loanTypeValue = page.url.searchParams.get("loanTypeValue") || "Home Loan";
  });

  onDestroy(() => {
    unsubscribe();
  });
  let showCalculator = false;
  let selectedCal = "Balance Transfer Calculator";

  $: showCalculator = selectedCal !== "";
</script>

<Seo
  type="WebPage"
  title="Balance Transfer Calculator – Save on EMIs & Interest Costs"
  description="Use our Balance Transfer Calculator to estimate savings on any loan. Lower EMIs, reduce interest, and improve financial planning."
  keywords="Balance Transfer Calculator, Loan Balance Transfer, Reduce EMI on Loans, Lower Loan Interest Rates, Loan Refinance Calculator, Debt Consolidation, Financial Planning for Loans, Best Balance Transfer Offers, Compare Loan Interest Rates, Lower EMI Loan Options"
/>

<section class="relative mx-1">
  <div id="testNav">
    <div
      class="md:hidden bg-white flex flex-col left-0 w-full z-30 pt-5 px-2 {isFixed
        ? 'fixed top-0 pb-4'
        : 0}"
    >
      <SelectNavigator
        bind:selectedValue={selectedCal}
        options={calculatorsList}
        icon="/icons/badge.svg"
        iconBg="bg-black"
      />
    </div>
  </div>
  <div class="relative mx-auto w-full">
    <div
      id="pageDesign"
      class="relative flex flex-col justify-center w-full bg-white items-center md:gap-[1rem] md:mx-auto md:pt-[2rem]"
    >
      <CalculatorPath
        calculators={calculatorsList}
        bind:activeId={plannerNumber}
      />

      <div
        class={`${
          isFixed
            ? "py-10 mx-auto text-center font-FourthHead text-subParaFont   border-b border-borderColor "
            : " "
        } md:hidden `}
      ></div>
      <div class="w-full">
        <div class="space-y-[2rem] w-full px-0 md:px-6 lg:px-12 pt-4">
          <div class="px-2">
            <h1
              class="hidden lg:flex mb-4 xs:mb-[2rem] font-ThirdHead text-minHeadFont xs:text-headFont w-full"
            >
              Balance Transfer Calculator
            </h1>
            <h2 class="font-Paragraph text-minParaFont lg:text-paraFont">
              A Balance Transfer Calculator estimates savings by shifting debt
              to a lower-interest loan, reducing EMIs, tenure, and total
              interest for better financial planning.
            </h2>
          </div>

          {#if loanTypeValue == "Personal Loan" || loanTypeValue == "Professional Loan" || loanTypeValue == "Business Loan"}
            <BtCalculatorForUnsecureLoan bind:loanType={loanTypeValue} />
          {:else}
            <BalanceTransferCalculator bind:loanType={loanTypeValue} />
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<style>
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
