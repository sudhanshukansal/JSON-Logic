<script>
  import AffordabilityCalculator from "$lib/components/AffordabilityCalculator.svelte";
  import CalculatorPath from "$lib/components/CalculatorPath.svelte";
  import { onMount } from "svelte";
  import { browser } from "$app/environment";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import { calculatorsList } from "$lib/data/calculatorList";
  import Seo from "$lib/components/Seo.svelte";

  let plannerNumber = 3;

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

  // let loanValue = get(page).url.searchParams.get("loanValue") || "Home Loan";

  // let unsubscribe = page.subscribe((page) => {
  //   loanValue = page.url.searchParams.get("loanValue") || "Home Loan";
  // });

  // onDestroy(() => {
  //   unsubscribe();
  // });
  let showCalculator = false;
  let selectedCal = "Affordability Calculator";

  $: showCalculator = selectedCal !== "";
</script>

<Seo
  type="WebPage"
  title="Home & Plot Loan Affordability Calculator – Check Loan Eligibility"
  description="Estimate your home & plot loan affordability with our calculator. Check EMIs, borrowing capacity & interest rates. Unlock your dream home!"
  keywords="Home loan affordability calculator, Plot loan calculator, Loan eligibility check, Affordable property value calculator, Loan EMI calculator, Borrowing capacity estimator, Best home loan interest rates, Plot loan interest rates, Loan pre-approval calculator, Home loan affordability tool, Loan EMI estimation tool, Affordable property value, Interest rate comparison, Loan approval support, Down payment affordability"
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

    <div class="space-y-[2rem] w-full px-0 md:px-6 lg:px-12 pt-4">
      <div class=" px-2">
        <h1
          class="hidden md:flex mb-4 xs:mb-[2rem] font-ThirdHead text-minHeadFont xs:text-headFont w-full"
        >
          Affordability Calculator
        </h1>
        <h2 class="font-Paragraph text-minParaFont lg:text-paraFont">
          A Home & Plot Loan Affordability Calculator estimates borrowing
          capacity, EMIs, and affordability based on income, expenses, and
          debts.
        </h2>
      </div>
      <!-- Desktop component -->
      <AffordabilityCalculator />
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
