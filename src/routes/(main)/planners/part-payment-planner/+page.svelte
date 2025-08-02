<script>
  import { fly, fade } from "svelte/transition";

  import PlannerPath from "$lib/components/PlannerPath.svelte";

  import ExistingLoanInformation from "$lib/components/ExistingLoanInformation.svelte";
  import NewPartPayment from "$lib/components/NewPartPayment.svelte";
  import NewLoanDetails from "$lib/components/NewLoanDetails.svelte";
  import LineGraph from "$lib/components/LineGraph.svelte";
  import SinglelineGraph from "$lib/components/SinglelineGraph.svelte";
  import ThingsYouShould from "$lib/components/ThingsYouShould.svelte";
  import ButtonBanner from "$lib/components/ButtonBanner.svelte";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import { onMount } from "svelte";
  import Seo from "$lib/components/Seo.svelte";
  import Select from "$lib/components/Select.svelte";

  let plannerNumber = 1;
  let mobOriginalOffsetTop = 0;
  let isFixed = false;
  let selectedCal = "Part-Payment Planner";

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

  let purposeOfPartPayment = "Reduce the loan tenure";

  let showPartPayment = true;

  let loanAmount = 2000000;
  let interestRate = 8.5;
  let loanTenure = 20;
  let dt = new Date();
  let currentYear = dt.getFullYear();
  let currentMonth = dt.getMonth() + 1;
  let selectedDate = String(currentYear + "-" + currentMonth);
  let currentEmi = 0;
  let actualInterestRate = 0;
  let monthlyArray = [];
  let totalPartPaymentValue = 0;
  let totalInterestValue = 0;
  let tableHeadLargeScreen = [
    "Year",
    "Principal",
    "Part-Payment",
    "Interest Amount",
    "EMIs",
    "Closing Balance",
    "Loan Paid to Date",
  ];
  let monthlyPartPayment = [];
  let yearlyPartPayment = [];
  let quarterlyPartPayment = [];
  let lumpSumPartPayment = [];
  let updatedEmiData = [];

  let currentLoanRunning = "An existing loan";
  let showDisclaimer = true;

  let yearlyData = [];
  function groupByCalendarYear(data) {
    const groupedData = [];
    let currentYear = null;
    let yearData = [];

    data.forEach((item) => {
      const [month, year] = item.formattedDate.split("-");

      if (currentYear !== year) {
        if (yearData.length > 0) {
          let yearSummary = [];
          let sumOfEMI = yearData.reduce((sum, item) => {
            const emi = Number(item.emi);
            return sum + emi;
          }, 0);
          let PartPayment = yearData.reduce((sum, item) => {
            const partPaymentBL = Number(item.partPayment);
            return sum + partPaymentBL;
          }, 0);

          let sumOfInterest = yearData.reduce((sum, item) => {
            const interestBL = Number(item.interest);
            return sum + interestBL;
          }, 0);

          let sumOfPrincipal = yearData.reduce((sum, item) => {
            const principalBL = Number(item.principal);
            return sum + principalBL;
          }, 0);

          // let sumOfOpeningBalance = yearData[0].opening_balance.replace(/,/g, '');
          let sumOfClosingBalance =
            yearData[yearData.length - 1].closingBalance;

          yearSummary.push({
            emiValue: sumOfEMI,
            close_bal: sumOfClosingBalance,
            Part_payment: PartPayment,
            interest_month: sumOfInterest,
            financialYearValue: currentYear,
            // opening_balance: sumOfOpeningBalance,
            principal_month: sumOfPrincipal,
            tenur: yearData.length,
          });

          groupedData.push({
            financialYear: yearSummary,
            data: yearData,
          });
        }
        currentYear = year;
        yearData = [];
      }
      yearData.push(item);
    });

    // Handle the last year's data after the loop
    if (yearData.length > 0) {
      let yearSummary = [];
      let sumOfEMI = yearData.reduce((sum, item) => {
        const emi = Number(item.emi);
        return sum + emi;
      }, 0);
      let PartPayment = yearData.reduce((sum, item) => {
        const partPaymentBL = Number(item.partPayment);
        return sum + partPaymentBL;
      }, 0);

      let sumOfInterest = yearData.reduce((sum, item) => {
        const interestBL = Number(item.interest);
        return sum + interestBL;
      }, 0);

      let sumOfPrincipal = yearData.reduce((sum, item) => {
        const principalBL = Number(item.principal);
        return sum + principalBL;
      }, 0);

      // let sumOfOpeningBalance = yearData[0].opening_balance.replace(/,/g, '');
      let sumOfClosingBalance = yearData[yearData.length - 1].closingBalance;

      yearSummary.push({
        emiValue: sumOfEMI,
        close_bal: sumOfClosingBalance,
        Part_payment: PartPayment,
        interest_month: sumOfInterest,
        financialYearValue: currentYear,

        principal_month: sumOfPrincipal,
        tenur: yearData.length,
      });

      groupedData.push({ financialYear: yearSummary, data: yearData });
    }
    return groupedData;
  }
  function calculateEMISchedule() {
    totalPartPaymentValue = 0;
    totalInterestValue = 0;
    monthlyArray = [];
    let [year, month] = selectedDate.split("-").map(Number);

    const startMonth = month;
    const startYear = year;

    const monthlyInterestRate = interestRate / 12 / 100;
    const numberOfPayments = loanTenure;

    let emi =
      (loanAmount *
        monthlyInterestRate *
        Math.pow(1 + monthlyInterestRate, numberOfPayments)) /
      (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);

    let schedule = [];
    let outstandingPrincipal = loanAmount;

    for (let month = 0; month < numberOfPayments + 1; month++) {
      if (
        Math.round(outstandingPrincipal) == 0 ||
        Math.round(outstandingPrincipal) < 0
      ) {
        break;
      }

      let updatedPartPayment = 0;
      const paymentDate = new Date(startYear, startMonth + month - 1);
      const monthName = paymentDate.toLocaleString("default", {
        month: "short",
      });
      const year = paymentDate.getFullYear();
      const numericDate = `${year}-${paymentDate.getMonth()}`;
      const formattedDate = `${monthName}-${year}`;
      const interest = outstandingPrincipal * monthlyInterestRate;

      totalInterestValue += interest;

      if (monthlyPartPayment.length > 0) {
        monthlyPartPayment.forEach((item) => {
          let increment = 0;
          switch (item.frequencyValue) {
            case "Quarterly":
              increment = 3;
              break;
            case "Half-Yearly":
              increment = 6;
              break;
            case "Yearly":
              increment = 12;
              break;
            case "Every Two Years":
              increment = 24;
              break;
            case "Every Three Years":
              increment = 36;
              break;
            case "Lump Sum (One-time payment)":
              if (item.startPoint === month) updatedPartPayment += item.amount;
              return;
            case "Custom":
              increment =
                item.customButtonFrequency === "Mo."
                  ? Number(item.customFrequencyValue)
                  : Number(item.customFrequencyValue) * 12;
              break;
          }
          for (let i = item.startPoint; i <= item.endPoint; i += increment) {
            if (i === month) updatedPartPayment += item.amount;
          }
        });

        if (purposeOfPartPayment == "Reduce the EMI") {
          emi = Math.round(
            (outstandingPrincipal *
              monthlyInterestRate *
              Math.pow(1 + monthlyInterestRate, numberOfPayments - month)) /
              (Math.pow(1 + monthlyInterestRate, numberOfPayments - month) - 1)
          );
        } else if (purposeOfPartPayment == "Both") {
          if (updatedPartPayment > 0) {
            //  emi = emi - updatedPartPayment * 0.004;
            emi = emi - updatedPartPayment / (numberOfPayments - month);
          }
        }
      }

      if (emi + updatedPartPayment > outstandingPrincipal) {
        if (emi > outstandingPrincipal) {
          emi = outstandingPrincipal + interest;
          updatedPartPayment = 0;
        } else {
          updatedPartPayment = outstandingPrincipal - emi;
        }
      }

      totalPartPaymentValue += updatedPartPayment;
      const principal = emi - interest;
      outstandingPrincipal -= principal + updatedPartPayment;
      outstandingPrincipal = Math.max(outstandingPrincipal, 0);

      schedule.push({
        monthNumber: month + 1,
        formattedDate,
        numericDate,
        partPayment: updatedPartPayment,
        emi,
        interest,
        principal,
        closingBalance: outstandingPrincipal,
      });
    }

    monthlyArray = schedule;
    yearlyData = groupByCalendarYear(monthlyArray);
  }

  let savingInterestAmount = 0;
  let savingTenure = 0;

  let loanDetailsData = {};
  let actualData = [];

  $: {
    if (loanDetailsData?.loanAmount) {
      loanAmount = Number(loanDetailsData.loanAmount);
      loanTenure = Number(loanDetailsData.loanTenure);
      interestRate = Number(loanDetailsData.interestRate);
      actualInterestRate = Number(loanDetailsData.actualInterestRate);
      selectedDate = loanDetailsData.selectedDate;
      currentEmi = Number(loanDetailsData.currentEmi);
      actualData = loanDetailsData.yearlyDataWithOutAnyChange;

      if (currentEmi > 10) {
        calculateEMISchedule();
      }

      savingInterestAmount = 0;
      savingTenure = 0;
    }
    if (purposeOfPartPayment) {
      if (currentEmi > 10) {
        calculateEMISchedule();
      }

      savingInterestAmount = 0;
      savingTenure = 0;
    }
    if (
      lumpSumPartPayment.length > 0 ||
      quarterlyPartPayment.length > 0 ||
      yearlyPartPayment.length > 0 ||
      monthlyPartPayment.length > 0
    ) {
      if (currentEmi > 10) {
        calculateEMISchedule();
        savingInterestAmount = Math.round(
          actualInterestRate - totalInterestValue
        );
        savingTenure = loanTenure - (monthlyArray.length - 1);
      }
    }
  }

  function goToElement(index) {
    const element = document.getElementById(`details-${index}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function toggleDetails(index) {
    yearlyData = yearlyData.map((item, i) => {
      if (i === index) {
        item.showDetails = !item.showDetails;
      } else {
        item.showDetails = false;
      }
      return item;
    });

    setTimeout(() => {
      if (yearlyData[index].showDetails) {
        goToElement(index);
      }
    }, 50);
  }

  function scrollToSection() {
    const disclaimerElement = document.getElementById("disclaimer");
    if (disclaimerElement) {
      disclaimerElement.scrollIntoView({ behavior: "smooth" });
    }
  }
</script>

<Seo
  type="WebPage"
  title="Partial Loan Payment Calculator – Reduce Tenure & Save Interest"
  description="Plan partial loan payments to reduce tenure & save interest. Calculate EMI impact, principal paid & closing balance with our loan tool."
  keywords="Partial Loan Payments, Loan Part-Payment Calculator, Reduce Loan Tenure, Loan EMI Calculator, Loan Prepayment Planning, Loan Closure Calculator, Loan Repayment Schedule, Early Loan Repayment, Loan Interest Savings, Part-Payment Benefits"
/>

<section class="relative px-1 lg:px-0">
  <div id="testNav">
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
      class=" flex flex-col justify-center w-full bg-white mx-auto"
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

      <div
        class="flex flex-col items-center justify-center gap-3 bg-white px-1 md:px-[1.5rem] lg:px-[3rem]"
      >
        <div
          class="w-full border border-gray-200 bg-[#f4f4f4] px-3 py-6 shadow-md md:mb-2 mt-5"
        >
          <div class="">
            <div class="pb-2">
              <div class=" flex justify-between">
                <p
                  class="font-FourthHead text-miniSubHead lg:text-minSubHead pb-2"
                >
                  Loan Details
                </p>
                <div class="font-FourthHead text-miniSubHead px-2">
                  <button
                    on:click={scrollToSection}
                    class="  text-blue-400 underline"
                  >
                    Disclaimer
                  </button>
                </div>
              </div>

              {#if currentLoanRunning == "An existing loan"}
                <ExistingLoanInformation
                  bind:loanDetailsData
                  bind:purposeOfPartPayment
                  bind:currentLoanRunning
                />
              {:else if currentLoanRunning == "A new loan"}
                <NewLoanDetails
                  bind:loanDetailsData
                  bind:purposeOfPartPayment
                  bind:currentLoanRunning
                />
              {/if}
            </div>
          </div>
        </div>
        <div class="w-full bg-white py-1 md:mb-3">
          <div class="py-2 w-full">
            {#if showPartPayment}
              <div transition:fly={{ y: -50, duration: 500 }}>
                <NewPartPayment
                  bind:selectedDate
                  bind:loanAmount
                  bind:tenure={loanTenure}
                  bind:monthlyArray
                  bind:monthlyPartpaymentArray={monthlyPartPayment}
                />
              </div>
            {/if}
          </div>
        </div>
        {#if currentEmi > 10}
          {#if monthlyPartPayment?.length > 0}
            <div class=" w-full md:mb-8">
              <div class="w-full overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr
                      class="bg-darkColor font-FifthHead md:text-subParaFont text-minParaFont text-white"
                    >
                      <th class="border border-gray-600 px-2 py-2"></th>
                      <th class="border border-gray-600 px-2 py-2"
                        >WithOut part-Payment</th
                      >
                      <th class="border border-gray-600 px-2 py-2"
                        >With part-Payment</th
                      >
                      <th class="border border-gray-600 px-2 py-2"
                        >Difference</th
                      >
                    </tr>
                  </thead>
                  <tbody class=" bg-darkColor text-white">
                    <tr>
                      <td
                        class="border border-gray-600 bg-darkColor px-3 py-2 text-start font-FifthHead md:text-subParaFont text-minParaFont text-white"
                        >Loan Amount</td
                      >
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(loanAmount).toLocaleString("en-IN")}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(loanAmount).toLocaleString("en-IN")}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        ------
                      </td>
                    </tr>
                    <tr>
                      <td
                        class="border border-gray-600 bg-darkColor px-3 py-2 text-start font-FifthHead md:text-subParaFont text-minParaFont text-white"
                        >Total Part Payment</td
                      >
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        -----
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(totalPartPaymentValue).toLocaleString(
                          "en-IN"
                        )}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        ------
                      </td>
                    </tr>
                    <tr>
                      <td
                        class="border border-gray-600 bg-darkColor px-3 py-2 text-start font-FifthHead md:text-subParaFont text-minParaFont text-white"
                        >Total Interest Amount</td
                      >
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(actualInterestRate).toLocaleString("en-IN")}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(totalInterestValue).toLocaleString("en-IN")}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(savingInterestAmount).toLocaleString(
                          "en-IN"
                        )}
                        <span class=" text-btnBg text-xs">(Saving)</span>
                      </td>
                    </tr>
                    <tr>
                      <td
                        class="border border-gray-600 bg-darkColor px-3 py-2 text-start font-FifthHead md:text-subParaFont text-minParaFont text-white"
                        >Total Payment (Principal + Interest)</td
                      >
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(
                          actualInterestRate + loanAmount
                        ).toLocaleString("en-IN")}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(
                          totalInterestValue + loanAmount
                        ).toLocaleString("en-IN")}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        ------
                      </td>
                    </tr>
                    <tr>
                      <td
                        class="border border-gray-600 bg-darkColor px-3 py-2 text-start font-FifthHead md:text-subParaFont text-minParaFont text-white"
                        >Total Tenure (Months)</td
                      >
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(loanTenure).toLocaleString("en-IN")}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(monthlyArray.length - 1).toLocaleString(
                          "en-IN"
                        )}
                      </td>
                      <td
                        class="border border-gray-600 px-3 py-2 text-center font-Paragraph md:text-subParaFont text-minParaFont"
                      >
                        {Math.round(savingTenure).toLocaleString("en-IN")}
                        <span class=" text-btnBg text-xs">(Saving)</span>
                      </td>
                    </tr></tbody
                  >
                </table>
              </div>
            </div>
          {/if}

          <div class="w-full overflow-hidden">
            {#if totalPartPaymentValue == 0}
              <SinglelineGraph bind:data={yearlyData} />
            {:else if totalPartPaymentValue > 2}
              <LineGraph bind:data={yearlyData} bind:actualData />
            {/if}
          </div>

          {#if monthlyArray.length > 0}
            <div
              class="relative mx-auto flex w-full flex-col gap-4 border mt-8 border-black"
            >
              <div class="w-full flex-col gap-2 text-darkColor">
                <div class="mx-auto w-full">
                  <!-- Scrollable container -->
                  <div
                    class="mx-auto w-full overflow-x-auto border border-black"
                  >
                    <!-- Table container -->
                    <div class="w-full md:overflow-hidden">
                      <!-- Table Header -->
                      <div
                        class="sticky top-0 z-10 grid min-w-[600px] grid-cols-7 bg-darkColor text-center text-white"
                      >
                        {#each tableHeadLargeScreen as dt}
                          <div
                            class="p-2 font-FifthHead text-minParaFont lg:text-subParaFont"
                          >
                            {dt}
                          </div>
                        {/each}
                      </div>

                      <!-- Table Body -->
                      <div class="text-darkColor h-[26rem] md:h-[32rem]">
                        {#if yearlyData.length >= 1}
                          {#each yearlyData as tb, primaryIndex}
                            {#each tb.financialYear as dt, index}
                              <!-- Row -->
                              <div
                                id="details-{primaryIndex}"
                                class="grid min-w-[600px] cursor-pointer grid-cols-7 border-b border-[#b4b5b6] text-center hover:bg-gray-100"
                                on:click={() => toggleDetails(primaryIndex)}
                              >
                                <div
                                  class="flex items-center justify-center gap-2 p-2 font-FifthHead text-minParaFont"
                                >
                                  <span
                                    class="flex h-5 w-5 items-center justify-center rounded-full bg-darkColor"
                                  >
                                    <i
                                      class={`fa-solid ${
                                        tb.showDetails ? "fa-minus" : "fa-plus"
                                      } text-center text-white`}
                                    ></i>
                                  </span>
                                  {dt.financialYearValue}
                                </div>
                                <div
                                  class="p-2 font-Paragraph text-minParaFont"
                                >
                                  {Math.round(
                                    dt.principal_month
                                  ).toLocaleString("en-IN")}
                                </div>
                                <div
                                  class="p-2 font-Paragraph text-minParaFont"
                                >
                                  {Math.round(dt.Part_payment).toLocaleString(
                                    "en-IN"
                                  )}
                                </div>
                                <div
                                  class="p-2 font-Paragraph text-minParaFont"
                                >
                                  {Math.round(dt.interest_month).toLocaleString(
                                    "en-IN"
                                  )}
                                </div>
                                <div
                                  class="p-2 font-Paragraph text-minParaFont"
                                >
                                  {Math.round(
                                    dt.principal_month + dt.interest_month
                                  ).toLocaleString("en-IN")}
                                </div>
                                <div
                                  class="p-2 font-Paragraph text-minParaFont"
                                >
                                  {Math.round(dt.close_bal).toLocaleString(
                                    "en-IN"
                                  )}
                                </div>
                                <div
                                  class="p-2 font-Paragraph text-minParaFont"
                                >
                                  {(
                                    ((loanAmount - Math.round(dt.close_bal)) /
                                      loanAmount) *
                                    100
                                  ).toFixed(2)}%
                                </div>
                              </div>
                            {/each}

                            {#if tb.showDetails}
                              {#each tb.data as bt, i}
                                <!-- Expanded Details Row -->
                                <div
                                  class="grid min-w-[600px] grid-cols-7 border-b border-white bg-darkColor text-center text-white"
                                >
                                  <div
                                    class="p-2 font-FifthHead text-minParaFont"
                                  >
                                    {bt.formattedDate}
                                  </div>
                                  <div
                                    class="p-2 font-Paragraph text-minParaFont"
                                  >
                                    {Math.round(bt.principal).toLocaleString(
                                      "en-IN"
                                    )}
                                  </div>
                                  <div
                                    class="p-2 font-Paragraph text-minParaFont"
                                  >
                                    {Math.round(bt.partPayment).toLocaleString(
                                      "en-IN"
                                    )}
                                  </div>
                                  <div
                                    class="p-2 font-Paragraph text-minParaFont"
                                  >
                                    {Math.round(bt.interest).toLocaleString(
                                      "en-IN"
                                    )}
                                  </div>
                                  <div
                                    class="p-2 font-Paragraph text-minParaFont"
                                  >
                                    {Math.round(
                                      Number(bt.principal) + Number(bt.interest)
                                    ).toLocaleString("en-IN")}
                                  </div>
                                  <div
                                    class="p-2 font-Paragraph text-minParaFont"
                                  >
                                    {Math.round(
                                      bt?.closingBalance
                                    ).toLocaleString("en-IN")}
                                  </div>
                                  <div
                                    class="p-2 font-Paragraph text-minParaFont"
                                  >
                                    {(
                                      ((loanAmount -
                                        Math.round(bt.closingBalance)) /
                                        loanAmount) *
                                      100
                                    ).toFixed(2)}%
                                  </div>
                                </div>
                              {/each}
                            {/if}
                          {/each}
                        {/if}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          {/if}
        {/if}
      </div>
      <div>
        <ButtonBanner
          contents={{
            heading: `EMI Increment & Part-Payment Rules`,
            btnName: "Check now	",
            btnLink: "/emi-partpayment-rules",

            btnColor: "#ffcc00",
          }}
        />
      </div>
    </div>

    <section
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
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg">Informational Purpose :</span> The Part Payment
								Planner provided by Digital DSA is for informational
								purposes only.</div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg">Bank and Loan-Specific Restrictions :</span
								>
								Part payment options may vary based on the bank's
								policies and the type of loan.</div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><ul class="list-disc list-inside">
									<span class="font-FourthHead text-btnBg"> Restrictions can include :</span>
									<li>
										Minimum or maximum amount allowed per part
										payment.
									</li>
									<li>
										Limits on the number of part payments permitted
										within a year.
									</li>
									<li>
										Lock-in periods during which part payments are
										not allowed.
									</li>

								</ul></div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg">RBI Guidelines :</span>
								Certain conditions may be subject to Reserve Bank
								of India (RBI) guidelines, which regulate banking
								practices across India.</div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg">Additional Charges:</span>
								Some banks may levy charges or penalties on part
								payments, depending on the loan agreement.</div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg">Important :</span>
							Always check the terms and conditions of your loan agreement
							and consult your bank for precise details about part
							payment policies before making any decisions. Digital DSA
							does not guarantee compliance with individual loan agreements
							or bank-specific conditions.</div>`,
              ],
            }}
            disc="list-disc"
          />
        </div>
      </div>
    </section>
  </div>
</section>

<style>
  /* Explicitly hide number input spinners */
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  ::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }

  /* Track */
  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  /* Handle */
  ::-webkit-scrollbar-thumb {
    background: black;
  }

  /* Handle on hover */
  ::-webkit-scrollbar-thumb:hover {
    background: #555;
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
      width: 95%; /* Shrinks to 90% of its original size */
    }
  }
</style>
