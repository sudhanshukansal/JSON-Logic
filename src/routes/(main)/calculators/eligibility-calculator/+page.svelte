<script>
  import CalculatorPath from "$lib/components/CalculatorPath.svelte";
  import EligibilityCalculator from "$lib/components/EligibilityCalculator.svelte";
  import AllTypeOfEligibility from "$lib/components/AllTypeOfEligiblity.svelte";
  import { page } from "$app/stores";
  import { onDestroy, onMount } from "svelte";
  import { get } from "svelte/store";
  import { browser } from "$app/environment";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { calculatorsList } from "$lib/data/calculatorList";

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
  let plannerNumber = 2;

  let loanValue = get(page).url.searchParams.get("loanValue") || "Home Loan";

  let unsubscribe = page.subscribe((page) => {
    loanValue = page.url.searchParams.get("loanValue") || "Home Loan";
  });

  onDestroy(() => {
    unsubscribe();
  });

  $: {
    if (!selectedCal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }
  let showCalculator = false;
  let selectedCal = "Eligibility Calculator";

  $: showCalculator = selectedCal !== "";
</script>

<Seo
  type="WebPage"
  title="Loan Eligibility Calculator – Check Your Maximum Loan Amount"
  description="Use our Loan Eligibility Calculator to find out how much you can borrow for home, plot, personal, or business loans. Compare banks & apply online!"
  keywords="loan eligibility calculator, home loan eligibility, plot loan eligibility, business loan eligibility, personal loan calculator, loan comparison, loan amount estimator, EMI calculator, best loan offers, loan approval check, mortgage eligibility, LAP calculator, loan interest rates"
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
      class="relative flex flex-col justify-center w-full bg-white items-center md:gap-[1rem]  md:mx-auto md:pt-[2rem]"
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
        <div class="space-y-[2rem] w-full  md:px-6 lg:px-12 pt-4">
          <div class=" px-2">
            <h1
              class="hidden md:flex mb-4 xs:mb-[2rem] font-ThirdHead text-minHeadFont xs:text-headFont w-full"
            >
              Eligibility Calculator
            </h1>
            <h2 class="font-Paragraph text-minParaFont lg:text-paraFont">
              An Eligibility Calculator evaluates loan eligibility based on
              income, obligations, and creditworthiness.
            </h2>
          </div>

          {#if loanValue === "Personal Loan" || loanValue === "Business Loan" || loanValue === "Professional Loan"}
            <AllTypeOfEligibility bind:selectedLoanType={loanValue} />
          {:else}
            <EligibilityCalculator bind:loanTypeValue={loanValue} />
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  @media (min-width: 1024px) and (max-width: 1400px) {
    #calculator {
      width: 95%;
    }
  }
  @media (min-width: 1401px) and (max-width: 2560px) {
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

  @media (min-width: 1401px) and (max-width: 2560px) {
    #pageDesign,
    #stickyNav {
      width: 1360px;
    }
  }
  @media (min-width: 2560px) and (max-width: 3860px) {
    #pageDesign,
    #stickyNav {
      width: 2000px;
    }
  }
  @media (min-width: 3861px) {
    #pageDesign,
    #stickyNav {
      width: 3000px;
    }
  }

  @media (min-width: 1024px) and (max-width: 1400px) {
    #pageDesign,
    #stickyNav {
      width: 95%;
    }
  }
</style>
