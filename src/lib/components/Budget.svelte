<script>
  // import HomeExpenses from './HomeExpenses.svelte';
  import HomeExpenses from "$lib/components/HomeExpenses.svelte";
  import IncomeComponent from "$lib/components/IncomeComponent.svelte";
  import LifeStyleExpenses from "$lib/components/LifeStyleExpenses.svelte";
  import Summary from "$lib/components/SummaryResult.svelte";
  import ThingsYouShould from "$lib/components/ThingsYouShould.svelte";
  import { onMount } from "svelte";
  import PlannerPath from "./PlannerPath.svelte";
  import SelectNavigator from "./SelectNavigator.svelte";
  import Seo from "./Seo.svelte";

  let plannerNumber = 4;
  let selectedCal = "Budget Planner";
  let isFixed = false;
  let mobOriginalOffsetTop = 0;

  const topHandleScroll = () => {
    const scrollPosition = window.scrollY; // Get the current scroll position
    if (scrollPosition >= mobOriginalOffsetTop) {
      isFixed = true; // Fix the navbar when it touches the top
    } else {
      isFixed = false; // Restore the navbar to its original position
    }
  };

  onMount(() => {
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

  let selectedTab = "incomeTab";
  let nextButton = 1;
  let selectedIncomeOption = "no";
  $: {
    if (nextButton === 1) {
      selectedTab = "incomeTab";
    } else if (nextButton === 2) {
      selectedTab = "householdTab";
    } else if (nextButton === 3) {
      selectedTab = "lifestyleTab";
    } else if (nextButton === 4) {
      selectedTab = "summaryTab";
    }
  }
  function printPage() {
    window.print();
  }

  function scrollToSection() {
    const disclaimerElement = document.getElementById("disclaimer");
    if (disclaimerElement) {
      disclaimerElement.scrollIntoView({ behavior: "smooth" });
    }
  }

  const Calculators = [
    {
      id: 1,
      label: "Part-Payment Planner",
      link: "/planners/part-payment-planner",
    },
    {
      id: 2,
      label: "Flexible EMI Planner",
      link: "/planners/flexible-emi-planner",
    },
    {
      id: 3,
      label: "Both (Part-Payments & EMI Planners)",
      link: "/planners/both",
    },
    {
      id: 4,
      label: "Budget Planner",
      link: "/planners/budget-planner",
    },
  ];

  $: selectedTab =
    nextButton === 1
      ? "incomeTab"
      : nextButton === 2
        ? "householdTab"
        : nextButton === 3
          ? "lifestyleTab"
          : nextButton === 4
            ? "summaryTab"
            : "incomeTab"; // Fallback

  // Function to navigate to previous tab
  const goToPreviousTab = () => {
    if (nextButton > 1) {
      nextButton--;
    }
  };

  // Function to navigate to next tab
  const goToNextTab = () => {
    if (nextButton < 4) {
      nextButton++;
    }
  };
</script>

<Seo
  type="WebPage"
  title="Budget Planner – Organize Income & Expenses Smartly"
  description="Use our Budget Planner to track income & expenses. Plan savings, manage taxes & achieve financial goals with ease. Start now!"
  keywords="Budget planner, Income and expense tracker, Personal finance management, Savings planner, Monthly budget calculator, Track income and expenses, Financial goals planner, Net income calculator, Household budget planning, Smart financial planning"
/>

<section class="relative">
  <div id="testNav" class=" ">
    <div
      class="md:hidden bg-white flex flex-col left-0 w-full z-30 pt-5 px-2 {isFixed
        ? 'fixed top-0 pb-4'
        : 0}"
    >
      <SelectNavigator
        bind:selectedValue={selectedCal}
        options={Calculators}
        icon="/icons/badge.svg"
        iconBg="bg-black"
      />
    </div>
  </div>

  <div class=" w-full">
    <div
      id="pageDesign"
      class="relative mx-auto flex flex-col justify-center bg-white w-full"
    >
      <div class=" hidden md:block bg-white z-30 shadow-md pt-[2rem]">
        <PlannerPath bind:activeId={plannerNumber} />
      </div>
      <div
        class={`${
          isFixed
            ? "py-10 mx-auto text-center font-FourthHead text-subParaFont border-b border-borderColor "
            : " "
        } md:hidden `}
      ></div>
      <div class="px-[0.5rem] md:px-[1.5rem] lg:px-[3rem]">
        <div class="w-full py-[3rem]">
          <div
            class="text-center flex flex-wrap justify-center gap-1 font-FifthHead text-subParaFont"
          >
            Read the

            <button
              on:click={scrollToSection}
              class="  text-blue-400 underline"
            >
              disclaimer
            </button>
            for budget planner.
          </div>
        </div>

        <div class="w-full">
          <div
            class="pb-4 px-2 w-full flex justify-between font-FourthHead text-paraFont"
          >
            <span class="flex gap-2"
              ><span class="text-dangerColor">*</span> = Required field</span
            >
            <button
              on:click={printPage}
              class=" flex items-center gap-2 text-paraFont"
              ><i class="fa-solid fa-print"></i> Print</button
            >
          </div>
          <div class="bg-black text-white">
            <div
              class="lg:flex grid grid-cols-2 font-FifthHead text-minParaFont"
            >
              <button
                on:click={() => {
                  selectedTab = "incomeTab";
                  nextButton = 1;
                }}
                class="w-full px-4 py-3 border border-white font-FourthHead text-minParaFont md:text-paraFont {selectedTab ==
                'incomeTab'
                  ? 'bg-btnBg text-black px-2 py-1 border-btnBg'
                  : ''} ">Income</button
              >
              <button
                on:click={() => {
                  selectedTab = "householdTab";
                  nextButton = 2;
                }}
                class="w-full px-4 py-3 border border-white font-FourthHead text-minParaFont md:text-paraFont {selectedTab ==
                'householdTab'
                  ? 'bg-btnBg text-black px-2 py-1 border-btnBg'
                  : ''}">Household Expenses</button
              >
              <button
                on:click={() => {
                  selectedTab = "lifestyleTab";
                  nextButton = 3;
                }}
                class="w-full px-4 py-3 border border-white font-FourthHead text-minParaFont md:text-paraFont {selectedTab ==
                'lifestyleTab'
                  ? 'bg-btnBg text-black px-2 py-1 border-btnBg'
                  : ''}">Lifestyle Expenses</button
              >
              <button
                on:click={() => {
                  selectedTab = "summaryTab";
                  nextButton = 4;
                }}
                class="w-full px-4 py-3 border border-white font-FourthHead text-minParaFont md:text-paraFont {selectedTab ==
                'summaryTab'
                  ? 'bg-btnBg text-black px-2 py-1 border-btnBg'
                  : ''}">Summary</button
              >
            </div>
          </div>

          <div class=" mb-[4rem]">
            <div
              class="border border-gray-200 bg-[#f4f4f4] shadow-md font-Paragraph mx-auto"
            >
              {#if selectedTab == "incomeTab"}
                <IncomeComponent bind:selectedOption={selectedIncomeOption} />
              {:else if selectedTab == "householdTab"}
                <HomeExpenses />
              {:else if selectedTab == "lifestyleTab"}
                <LifeStyleExpenses />
              {:else if selectedTab == "summaryTab"}
                <Summary />
              {/if}

              <div class="mx-3 my-2">
                <div class="flex justify-between gap-4">
                  {#if selectedTab != "incomeTab"}
                    <button
                      on:click={() => {
                        nextButton = nextButton - 1;
                      }}
                      class="rounded-full bg-btnBg border px-[3rem] py-3 font-Paragraph text-minParaFont md:text-paraFont hover:opacity-90 md:w-auto"
                      >Back</button
                    >
                  {:else}
                    <button
                      class=" font-Paragraph rounded-xl px-8 text-minParaFont py-1"
                    ></button>
                  {/if}
                  {#if selectedTab != "summaryTab"}
                    <button
                      on:click={() => {
                        nextButton = nextButton + 1;
                      }}
                      class="rounded-full bg-btnBg border px-[3rem] py-3 font-Paragraph text-minParaFont md:text-paraFont hover:opacity-90 md:w-auto"
                      >Next</button
                    >
                  {:else}
                    <button class=" font-FifthHead rounded-xl px-8 text-sm py-1"
                    ></button>
                  {/if}
                </div>
              </div>
            </div>
            <!-- pagination -->
            <div
              class="flex items-center justify-center gap-4 mt-4 font-FourthHead text-subParaFont"
            >
              <span
                class="cursor-pointer"
                on:click={goToPreviousTab}
                class:opacity-50={nextButton === 1}
              >
                <i class="fa-solid fa-chevron-left text-black"></i>
              </span>

              <div class="flex items-center">
                <span>{nextButton}</span>
                <span
                  ><i class="fa-solid fa-slash fa-rotate-90 text-black"
                  ></i></span
                >
                <span>4</span>
              </div>

              <span
                class="cursor-pointer"
                on:click={goToNextTab}
                class:opacity-50={nextButton === 4}
              >
                <i class="fa-solid fa-chevron-right text-black"></i>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div
      id="disclaimer"
      class="bg-darkColor text-white pt-4 md:pt-5 px-1 md:px-20"
    >
      <div class="mx-auto lg:w-11/12 xl:w-10/12 2xl:w-10/12">
        <div
          class="flex md:flex-row flex-col md:gap-10 justify-between items-start w-full mx-auto"
        >
          <ThingsYouShould
            thinkKnow={{
              heading: "Things You Should Know",
              paraGraph: [
                `<span class="font-semibold text-btnBg">Organize your budget :</span> It’s easy finding out how much more you can put away regularly to meet
        your goals sooner. Simply enter your current income and expenses in the
        table below, picking from our suggested fields or adding your own to
        configure it just the way you want. You can then try varying the amount
        you spend to see how it affects your budget.`,
                `<span class="font-semibold text-btnBg">Note :</span> You will need to enter your gross
        salary or wages (ie the amount you earn before tax has been taken out). The
        budget planner summary will then work out your net income, after the appropriate
        income tax and Medicare levy amounts have been deducted.`,
              ],
            }}
            disc="list-disc"
          />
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
      width: 95%; /* Shrinks to 90% of its original size */
    }
  }
</style>
