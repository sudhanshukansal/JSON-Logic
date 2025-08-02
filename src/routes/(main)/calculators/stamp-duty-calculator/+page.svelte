<script>
  import CalculatorPath from "$lib/components/CalculatorPath.svelte";
  import StampDuty from "$lib/components/StampDuty.svelte";
  import { onDestroy, onMount } from "svelte";
  import { browser } from "$app/environment";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import { calculatorsList } from "$lib/data/calculatorList";
  import Seo from "$lib/components/Seo.svelte";

  let plannerNumber = 5;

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
  $: {
    if (!selectedCal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }
  let showCalculator = false;
  let selectedCal = "Stamp-Duty Calculator";

  $: showCalculator = selectedCal !== "";
</script>

<Seo
  type="WebPage"
  title="Stamp Duty Calculator – Calculate Charges & Registration Fees"
  description="Use our Stamp Duty Calculator to estimate charges & registration fees for property transactions in India. Optimize costs with accurate insights."
  keywords="Stamp Duty Calculator, Stamp Duty in India, Property Registration Charges, Circle Rate Calculation, Stamp Duty for Property, Stamp Duty for Agricultural Land, Stamp Duty for Women Buyers, Property Tax Calculator, Registry Charges in India, Legal Property Fees"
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
  <!-- main-content  -->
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
          <div class=" px-2">
            <h1
              class="hidden lg:flex mb-4 xs:mb-[2rem] font-ThirdHead text-minHeadFont xs:text-headFont w-full"
            >
              Stamp-duty Calculator
            </h1>
            <h2 class="font-Paragraph text-minParaFont lg:text-paraFont">
              Stamp Duty is a tax on property transactions, ensuring legal
              validity. Payment methods include e-stamping, stamp paper, or
              franking.
            </h2>
          </div>

          <StampDuty />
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
