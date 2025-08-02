<script>
  import { onMount } from "svelte";
  import Button from "./Button.svelte";
  import { tweened } from "svelte/motion";
  import { cubicOut } from "svelte/easing";
  import { goto } from "$app/navigation";

  import { ToWords } from "to-words";
  import Select from "./Select.svelte";
  import CurrencyFormateInput from "./CurrencyFormateInput.svelte";
  const toWords = new ToWords();
  let loanAmount = 5e6;
  let maxLoanAmount = 1e9;
  let interestRate = 8.5;
  let loanTenure;
  let rotate = false;
  function toggleDropdown() {
    rotate = !rotate;
  }

  let frequencyValue = "Months";
  $: {
    if (frequencyValue == "Months") {
      loanTenure = 240;
      loanTenureError = "";
    } else {
      loanTenure = 20;
      loanTenureError = "";
    }
  }

  let count = tweened(0, {
    duration: 500, // Animation duration in milliseconds
    easing: cubicOut, // Easing function
  });
  function animateTo(newValue) {
    count.set(newValue);
  }

  let tableHeadLargeScreen = [
    "Year",
    "Principal",
    "Interest Amount",
    "EMIs",
    "Closing Balance",
    "Loan Paid to Date",
  ];

  let dt = new Date();
  let currentYear = dt.getFullYear();
  let currentMonth = dt.getMonth() + 1;
  let selectedDate = String(currentYear + "-" + currentMonth);

  const formatIndianNumber = (value) => {
    if (!value || isNaN(value)) return value;
    return new Intl.NumberFormat("en-IN").format(value);
  };
  const handleInputLoanAmount = (event) => {
    const rawValue = event.target.value.replace(/[^0-9]/g, "");
    loanAmount = parseFloat(rawValue) || 0;
    if (loanAmount > maxLoanAmount) {
      loanAmount = maxLoanAmount;
    }

    event.target.value = formatIndianNumber(loanAmount);
  };

  let actualInterestRate = 0;
  let currentEmi = 0;
  let arrayEmiMonthlyWise = [];

  function emiFunction() {
    currentEmi = 0;
    actualInterestRate = 0;
    arrayEmiMonthlyWise = [];
    let [year, month] = selectedDate.split("-").map(Number);

    let startMonth = month;
    let startYear = year;
    let monthlyYearTenure;
    const monthlyInterestRate = interestRate / 12 / 100;
    if (frequencyValue == "Years") {
      monthlyYearTenure = loanTenure * 12;
    } else {
      monthlyYearTenure = loanTenure;
    }
    let numberOfPayments = monthlyYearTenure;
    let emi =
      (loanAmount *
        monthlyInterestRate *
        Math.pow(1 + monthlyInterestRate, numberOfPayments)) /
      (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);

    currentEmi = emi;
    let schedule = [];

    let outstandingPrincipal = loanAmount;

    for (let month = 0; month < numberOfPayments + 1; month++) {
      if (
        Math.round(outstandingPrincipal) == 0 ||
        Math.round(outstandingPrincipal) < 0
      ) {
        break;
      }

      const paymentDate = new Date(startYear, startMonth + month - 1);
      const monthName = paymentDate.toLocaleString("default", {
        month: "short",
      });
      const year = paymentDate.getFullYear();
      const numericDate = `${year}- ${paymentDate.getMonth()}`;
      const formattedDate = `${monthName}-${year}`;
      const interest = outstandingPrincipal * monthlyInterestRate;
      actualInterestRate = actualInterestRate + interest;
      if (emi > outstandingPrincipal) {
        emi = outstandingPrincipal + interest;
      }
      const principal = emi - interest;
      outstandingPrincipal -= principal;
      outstandingPrincipal =
        outstandingPrincipal < 0 ? 0 : outstandingPrincipal;

      schedule.push({
        monthNumber: month + 1,
        formattedDate,
        numericDate,
        emi: emi,
        interest: interest,
        principal: principal,
        closingBalance: outstandingPrincipal,
      });
    }
    arrayEmiMonthlyWise = schedule;
    animateTo(currentEmi);

    return;
  }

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

  function groupByFinancialYear(data) {
    const groupedData = [];
    let currentYear = null;
    let yearData = [];

    data.forEach((item, index) => {
      const [month, year] = item.formattedDate.split("-");
      const monthNum = new Date(`${month} 1, 2020`).getMonth() + 1;
      const financialYear =
        monthNum >= 4
          ? `${year}-${parseInt(year) + 1}`
          : `${parseInt(year) - 1}-${year}`;

      if (currentYear !== financialYear) {
        if (yearData.length > 0) {
          let yearSummary = [];
          let sumOfEMI = yearData.reduce((sum, item) => sum + item.emi, 0);
          let sumOfInterest = yearData.reduce(
            (sum, item) => sum + item.interest,
            0
          );
          let sumOfPrincipal = yearData.reduce(
            (sum, item) => sum + item.principal,
            0
          );
          let sumOfOpeningBalance =
            yearData[0].closingBalance +
            yearData[0].principal -
            yearData[0].emi;
          let sumOfClosingBalance =
            yearData[yearData.length - 1].closingBalance;

          yearSummary.push({
            emiValue: sumOfEMI,
            close_bal: sumOfClosingBalance,
            interest_month: sumOfInterest,
            financialYearValue: currentYear,
            opening_balance: sumOfOpeningBalance,
            principal_month: sumOfPrincipal,
            tenur: yearData.length, // Count of months in the year
          });

          groupedData.push({
            financialYear: yearSummary,
            data: yearData,
          });
        }
        currentYear = financialYear;
        yearData = [];
      }
      yearData.push(item);
    });

    // Handle the last year's data after the loop
    if (yearData.length > 0) {
      let yearSummary = [];
      let sumOfEMI = yearData.reduce((sum, item) => sum + item.emi, 0);
      let sumOfInterest = yearData.reduce(
        (sum, item) => sum + item.interest,
        0
      );
      let sumOfPrincipal = yearData.reduce(
        (sum, item) => sum + item.principal,
        0
      );
      let sumOfOpeningBalance =
        yearData[0].closingBalance + yearData[0].principal - yearData[0].emi;
      let sumOfClosingBalance = yearData[yearData.length - 1].closingBalance;

      yearSummary.push({
        emiValue: sumOfEMI,
        close_bal: sumOfClosingBalance,
        interest_month: sumOfInterest,
        financialYearValue: currentYear,
        opening_balance: sumOfOpeningBalance,
        principal_month: sumOfPrincipal,
        tenur: yearData.length, // Count of months in the last year
      });

      groupedData.push({ financialYear: yearSummary, data: yearData });
    }

    return groupedData;
  }

  let finical_value = true;
  let yearlyData = [];
  function changeTable() {
    finical_value = !finical_value;
    if (arrayEmiMonthlyWise.length > 0) {
      if (finical_value) {
        yearlyData = [];
        yearlyData = groupByCalendarYear(arrayEmiMonthlyWise);
      } else {
        yearlyData = [];
        yearlyData = groupByFinancialYear(arrayEmiMonthlyWise);
      }
    }
  }

  onMount(() => {
    emiFunction();
    if (arrayEmiMonthlyWise.length > 0) {
      yearlyData = [];
      yearlyData = groupByCalendarYear(arrayEmiMonthlyWise);
    }
  });

  let loanTenureError = "";
  let interestRateError = "";
  let loanAmountError = "";
  let skeletonValue = false;
  function skeletonFunction() {
    skeletonValue = true;
    yearlyData = [];
  }

  function finalCalculate() {
    if (frequencyValue == "Years") {
      if (loanTenure < 1) {
        loanTenureError = "Enter a loan tenure of at least 1 years.";
      } else if (loanTenure > 40) {
        loanTenureError = "Enter a loan tenure of up to 40 years.";
      }
    } else if (frequencyValue == "Months") {
      if (loanTenure < 12) {
        loanTenureError = "Enter a loan tenure of at least 12 months.";
      } else if (loanTenure > 480) {
        loanTenureError = "Enter a loan tenure of up to 480 months.";
      }
    }

    if (interestRate < 3.5) {
      interestRateError = "Enter an Interest rate of at least 3.5 %.";
    } else if (interestRate > 80) {
      interestRateError = "Enter an Interest rate of up to 80 %.";
    }
    if (loanAmount < 50000) {
      loanAmountError = "Enter loan amount at lest ₹: 50,000";
    }
    if (
      interestRateError == "" &&
      loanTenureError == "" &&
      loanAmountError == ""
    ) {
      skeletonValue = false;
      emiFunction();

      if (arrayEmiMonthlyWise.length > 0) {
        if (finical_value) {
          yearlyData = [];
          yearlyData = groupByCalendarYear(arrayEmiMonthlyWise);
        } else {
          yearlyData = [];
          yearlyData = groupByFinancialYear(arrayEmiMonthlyWise);
        }
      }
      scrollCalculatorFunction();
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
    }, 100);
  }
  ////////
  let showPdf = false;
  let loanDetails = {};
  $: {
    loanDetails = {
      loanAmount: loanAmount,
      loanTenure: loanTenure,
      interestRate: interestRate,
    };
  }
  function scrollCalculatorFunction() {
    let index = "resultView";

    const element = document.getElementById(index);
    const isMobile = window.innerWidth <= 768;

    if (element && isMobile) {
      const offset = 55; // Offset in pixels
      const elementPosition =
        element.getBoundingClientRect().top + window.scrollY;

      window.scrollTo({
        top: elementPosition - offset,
        behavior: "smooth",
      });
    }
  }
  // function scrollTableFunction() {
  //   const element = document.getElementById("amortizationTable");
  //   const isMobile = window.innerWidth <= 768;

  //   if (element && isMobile) {
  //     const offset = 105; // Offset in pixels
  //     const elementPosition =
  //       element.getBoundingClientRect().top + window.scrollY;

  //     window.scrollTo({
  //       top: elementPosition - offset,
  //       behavior: "smooth",
  //     });
  //   }
  // }

  let secondAmount = 100;
</script>

<section class=" ">
  <div class="grid justify-center md:grid-cols-7 gap-6 md:gap-[2rem]">
    <div
      class="relative grid gap-[1rem] bg-[#f4f4f4] py-6 px-3 shadow-md md:col-span-3"
    >
      <div class="flex flex-col gap-4 pb-[2rem]">
        <div class="flex flex-col gap-2">
          <p class="font-FourthHead text-minParaFont lg:text-paraFont">
            Loan Amount <span class="font-Paragraph text-minParaFont">(₹)</span>
          </p>

          <div>
            <CurrencyFormateInput
              bind:inputsValue={loanAmount}
              placeHolder={loanAmountError}
              onInput={() => {
                loanAmountError = "";

                skeletonFunction();
              }}
            />

            {#if loanAmountError}
              <p class=" text-xs text-dangerColor">{loanAmountError}</p>
            {:else if loanAmount > 0}
              <p class=" text-xs text-black pl-2">
                {toWords.convert(loanAmount)}
              </p>
            {/if}
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <p class="font-FourthHead text-minParaFont lg:text-paraFont">
            Annual interest rate
          </p>
          <div
            class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont"
          >
            <p class="p-2">%</p>
            <input
              bind:value={interestRate}
              on:wheel={(event) => event.currentTarget.blur()}
              on:input={() => {
                interestRateError = "";
                skeletonFunction();
              }}
              class="w-full pt-2 pb-2 pl-0 pr-2 outline-none"
              type="number"
            />
          </div>
          {#if interestRateError}
            <p class="text-xs text-dangerColor">{interestRateError}</p>
          {/if}
        </div>

        <div class="flex flex-col gap-2">
          <p class="font-FourthHead text-minParaFont lg:text-paraFont">
            Loan Terms
            <!-- <span class="font-Paragraph text-minParaFont"
                >(in months)</span
              > -->
          </p>
          <div
            class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont"
          >
            <input
              bind:value={loanTenure}
              on:wheel={(event) => event.currentTarget.blur()}
              on:input={() => {
                loanTenureError = "";
                skeletonFunction();
              }}
              class="w-full pt-2 pb-2 pl-2 pr-0 outline-none"
              type="number"
            />

            <Select
              selectId="frequency"
              classFont="font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-black text-white rounded-none py-2"
              optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
              chevronColor="text-white "
              options={["Months", "Years"]}
              bind:selectedValue={frequencyValue}
            />
          </div>
          {#if loanTenureError}
            <p class=" text-xs text-dangerColor">{loanTenureError}</p>
          {/if}
        </div>
      </div>
      <div class="flex justify-center">
        <button
          class="w-full rounded-full bg-btnBg border px-[3rem] py-3 font-Paragraph text-minParaFont md:text-paraFont hover:opacity-90 md:w-auto"
          on:click={() => {
            finalCalculate();
          }}>Calculate</button
        >
      </div>
    </div>

    {#if skeletonValue}
      <div
        id="resultView"
        class=" grid items-center justify-center gap-2 bg-darkColor p-[2rem] md:col-span-4"
      >
        <div class="flex flex-col gap-[2rem]">
          <div
            class="mt-[2rem] flex flex-col items-center justify-center gap-2 text-center text-white md:mt-0"
          >
            <div>
              <div
                class="font-Paragraph text-minHeadFont flex gap-2 justify-start items-start py-2"
              >
                <div
                  class="h-2 animate-pulse my-auto rounded bg-gray-700 w-28"
                ></div>
              </div>
              <div class="font-Paragraph text-minHeadFont flex gap-2">
                <div
                  class="h-2 animate-pulse my-auto rounded bg-gray-700 w-36"
                ></div>
              </div>
            </div>
          </div>
          <div
            class="h-[2px] w-full bg-gradient-to-r from-transparent via-white to-transparent"
          ></div>

          <div class="grid grid-cols-3 gap-[2rem] text-center text-white">
            <div class="col-span-1 grid justify-center gap-2">
              <div>
                <div
                  class="font-Paragraph text-minHeadFont flex gap-2 justify-start items-start py-2"
                >
                  <div
                    class="h-2 animate-pulse my-auto rounded bg-gray-700 w-28"
                  ></div>
                </div>
                <div class="font-Paragraph text-minHeadFont flex gap-2">
                  <div
                    class="h-2 animate-pulse my-auto rounded bg-gray-700 w-36"
                  ></div>
                </div>
              </div>
            </div>
            <div class="col-span-1 grid justify-center gap-2">
              <div>
                <div
                  class="font-Paragraph text-minHeadFont flex gap-2 justify-start items-start py-2"
                >
                  <div
                    class="h-2 animate-pulse my-auto rounded bg-gray-700 w-28"
                  ></div>
                </div>
                <div class="font-Paragraph text-minHeadFont flex gap-2">
                  <div
                    class="h-2 animate-pulse my-auto rounded bg-gray-700 w-36"
                  ></div>
                </div>
              </div>
            </div>
            <div class="col-span-1 grid justify-center gap-2">
              <div>
                <div
                  class="font-Paragraph text-minHeadFont flex gap-2 justify-start items-start py-2"
                >
                  <div
                    class="h-2 animate-pulse my-auto rounded bg-gray-700 w-28"
                  ></div>
                </div>
                <div class="font-Paragraph text-minHeadFont flex gap-2">
                  <div
                    class="h-2 animate-pulse my-auto rounded bg-gray-700 w-36"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    {:else}
      <div
        id="resultView"
        class=" grid gap-2 bg-darkBg py-[2rem] bg-darkColor md:p-[2rem] md:col-span-4"
      >
        <div
          class="flex flex-col gap-[2rem] p-[1rem] bg-mainBg border-x border-darkColor border-dotted lg:border-none w-full"
        >
          <div
            class="flex flex-col items-center justify-center gap-2 text-center text-black"
          >
            <p class="font-Paragraph text-mobSubHead md:text-minHeadFont">
              ₹ {Math.round($count).toLocaleString("en-IN")}
            </p>
            <p class="font-Paragraph text-minParaFont md:text-paraFont">
              Monthly Payment
            </p>
          </div>
          <div
            class="h-[2px] w-full bg-gradient-to-r from-transparent via-black to-transparent"
          ></div>

          <div class="grid grid-cols-3 gap-[2rem] text-center text-black">
            <!-- {#each financialDetails as item}
              <div class="col-span-1 grid justify-center gap-2">
                <p class="font-Paragraph text-minParaFont md:text-paraFont">
                  {item.label}
                </p>
                <p class="font-Paragraph text-minParaFont sm:text-paraFont">
                  ₹{Math.round(item.value).toLocaleString("en-IN")}
                </p>
              </div>
            {/each} -->
            <div class="col-span-1 grid justify-center gap-2">
              <p class="font-Paragraph text-minParaFont md:text-paraFont">
                Principal
              </p>
              <p class="font-Paragraph text-minParaFont sm:text-paraFont">
                ₹{Math.round(loanAmount).toLocaleString("en-IN")}
              </p>
            </div>
            <div class="col-span-1 grid justify-center gap-2">
              <p class="font-Paragraph text-minParaFont md:text-paraFont">
                Total Interest
              </p>
              <p class="font-Paragraph text-minParaFont sm:text-paraFont">
                ₹ {Math.round(actualInterestRate).toLocaleString("en-IN")}
              </p>
            </div>
            <div class="col-span-1 grid justify-center gap-2">
              <p class="font-Paragraph text-minParaFont md:text-paraFont">
                Total Amount
              </p>
              <p class="font-Paragraph text-minParaFont md:text-paraFont">
                ₹ {Math.round(actualInterestRate + loanAmount).toLocaleString(
                  "en-IN"
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
      <!-- <p
        class="text-linkColor font-Paragraph text-minParaFont md:text-paraFont  text-end pr-2"
        on:click={scrollTableFunction}
      >
        See Amortization table <i class="fa-solid fa-angles-down arrow"></i>
      </p> -->
    {/if}

    <!-- on bigger screen  -->

    <div
      id="amortizationTable"
      class="hidden md:block relative mx-auto w-full flex-col gap-4 overflow-hidden md:col-span-7"
    >
      <div class="w-full flex-col gap-2 text-black">
        <div class="mx-auto md:space-y-6">
          <div class="flex items-center justify-center">
            <div>
              <label
                class="mx-auto flex cursor-pointer items-center justify-center mb-6 xs:mb-0 gap-4 py-4"
              >
                <span class="font-FourthHead text-minParaFont lg:text-paraFont"
                  >Calendar Year</span
                >
                <input
                  type="checkbox"
                  value="0"
                  class="peer sr-only"
                  on:change={changeTable}
                />
                <div
                  class="peer relative h-6 w-11 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-[#ffcc00] after:transition-all after:content-[''] peer-checked:bg-gray-300 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-1 peer-focus:ring-[#ffcc00] rtl:peer-checked:after:-translate-x-full"
                ></div>
                <span class="font-FourthHead text-minParaFont lg:text-paraFont"
                  >Financial Year</span
                >
              </label>
            </div>
          </div>

          {#if arrayEmiMonthlyWise.length > 0}
            <div class="relative mx-auto flex w-full flex-col gap-4">
              <div class="w-full flex-col gap-2 text-darkColor">
                <div class="mx-auto w-full">
                  <!-- Scrollable container -->
                  <div
                    class="mx-auto h-[26rem] w-full border border-black overflow-x-auto md:h-[32rem]"
                  >
                    <!-- Table container -->
                    <div class="w-full">
                      <!-- Table Header -->
                      <div
                        class="sticky top-0 z-10 grid min-w-[600px] grid-cols-6 bg-darkColor text-center text-white"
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
                      <div class="text-darkColor">
                        {#if yearlyData.length > 0}
                          {#each yearlyData as tb, primaryIndex}
                            {#each tb.financialYear as dt, index}
                              <!-- Row -->
                              <div
                                id="details-{primaryIndex}"
                                role="button"
                                tabindex="0"
                                class="grid min-w-[600px] cursor-pointer grid-cols-6 border-b border-[#b4b5b6] text-center hover:bg-gray-100"
                                on:click={() => toggleDetails(primaryIndex)}
                                on:keydown={(event) => {
                                  if (
                                    event.key === "Enter" ||
                                    event.key === " "
                                  ) {
                                    toggleDetails(primaryIndex);
                                  }
                                }}
                              >
                                <div
                                  class="flex items-center justify-center gap-2 p-2 font-FifthHead text-minParaFont"
                                >
                                  <span
                                    class="flex h-5 w-5 items-center justify-center rounded-full bg-darkColor"
                                  >
                                    <i
                                      class={`fa-solid ${tb.showDetails ? "fa-minus" : "fa-plus"} text-center text-white`}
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
                                  class="grid min-w-[600px] grid-cols-6 border-b border-white bg-darkColor text-center text-white"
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
        </div>
      </div>
    </div>

    <!-- On mobile screen table -->
    <div
      class=" md:hidden block relative mx-auto w-full flex-col gap-4 overflow-hidden md:col-span-7"
    >
      <details on:toggle={toggleDropdown}>
        <summary
          class="flex items-center justify-between px-4 py-2 bg-gray-200 cursor-pointer"
        >
          <span class="text-black font-semibold">Amortization Table</span>
          <span
            class="text-xl transition-transform duration-200"
            style="transform: rotate({rotate ? '180deg' : '0deg'})"
          >
            <i class="fa-solid fa-angle-down text-gray-600 text-sm"></i>
          </span>
        </summary>

        <div
          id="amortizationTable"
          class="relative mx-auto flex w-full flex-col gap-4 overflow-hidden"
        >
          <div class="w-full flex-col gap-2 text-black">
            <div class="mx-auto md:space-y-6">
              <div class="flex items-center justify-center">
                <label
                  class="mx-auto flex cursor-pointer items-center justify-center mb-6 xs:mb-0 gap-4 py-4"
                >
                  <span
                    class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >Calendar Year</span
                  >
                  <input
                    type="checkbox"
                    value="0"
                    class="peer sr-only"
                    on:click={changeTable}
                  />
                  <div
                    class="peer relative h-6 w-11 rounded-full bg-gray-200 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5
                    after:rounded-full after:border after:border-gray-300 after:bg-[#ffcc00] after:transition-all after:content-['']
                    peer-checked:bg-gray-300 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none
                    peer-focus:ring-1 peer-focus:ring-[#ffcc00] rtl:peer-checked:after:-translate-x-full"
                  ></div>
                  <span
                    class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >Financial Year</span
                  >
                </label>
              </div>

              {#if arrayEmiMonthlyWise.length > 0}
                <div class="relative mx-auto flex w-full flex-col gap-4">
                  <div class="w-full flex-col gap-2 text-darkColor">
                    <div class="mx-auto w-full">
                      <!-- Scrollable container -->
                      <div
                        class="mx-auto h-[26rem] w-full border border-black overflow-x-auto md:h-[32rem]"
                      >
                        <div class="w-full">
                          <!-- Table Header -->
                          <div
                            class="sticky top-0 z-10 grid min-w-[600px] grid-cols-6 bg-darkColor text-center text-white"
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
                          <div class="text-darkColor">
                            {#if yearlyData.length > 0}
                              {#each yearlyData as tb, primaryIndex}
                                {#each tb.financialYear as dt, index}
                                  <!-- Row -->
                                  <div
                                    id="details-{primaryIndex}"
                                    class="grid min-w-[600px] cursor-pointer grid-cols-6 border-b border-[#b4b5b6] text-center hover:bg-gray-100"
                                    on:click={() => toggleDetails(primaryIndex)}
                                  >
                                    <div
                                      class="flex items-center justify-center gap-2 p-2 font-FifthHead text-minParaFont"
                                    >
                                      <span
                                        class="flex h-5 w-5 items-center justify-center rounded-full bg-darkColor"
                                      >
                                        <i
                                          class={`fa-solid ${tb.showDetails ? "fa-minus" : "fa-plus"} text-center text-white`}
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
                                      {Math.round(
                                        dt.interest_month
                                      ).toLocaleString("en-IN")}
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
                                        ((loanAmount -
                                          Math.round(dt.close_bal)) /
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
                                      class="grid min-w-[600px] grid-cols-6 border-b border-white bg-darkColor text-center text-white"
                                    >
                                      <div
                                        class="p-2 font-FifthHead text-minParaFont"
                                      >
                                        {bt.formattedDate}
                                      </div>
                                      <div
                                        class="p-2 font-Paragraph text-minParaFont"
                                      >
                                        {Math.round(
                                          bt.principal
                                        ).toLocaleString("en-IN")}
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
                                          Number(bt.principal) +
                                            Number(bt.interest)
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

              <div class="flex justify-center">
                <!-- Placeholder for PDF functionality -->
              </div>
            </div>
          </div>
        </div>
      </details>
    </div>

    <!-- Help us improve our calculator -->
    <div
      class="flex flex-col items-center justify-center gap-4 border border-borderColor p-[2rem] md:col-span-3"
    >
      <p
        class="font-ThirdHead text-minSubHead md:text-miniHeadFont text-center"
      >
        Help us improve our calculator
      </p>

      <button
        on:click={() => {
          goto("/complaint-compliment#feedback");
        }}
        class="w-full rounded-full border px-[3rem] py-3 font-Paragraph text-minParaFont md:text-paraFont hover:opacity-90 md:w-auto bg-btnBg"
      >
        Click here</button
      >
    </div>

    <div
      class="grid gap-[2rem] border border-borderColor p-[1rem] md:p-[2rem] md:col-span-4"
    >
      <div class="grid gap-4 md:mt-[1.5rem]">
        <h2
          class="font-ThirdHead text-minSubHead md:text-miniHeadFont text-center"
        >
          Why apply for conditional pre-approval?
        </h2>
        <p class="font-paragraph text-minParaFont md:text-minParaFont">
          Get conditional pre-approval so you can confidently find your
          property. Chat to one of our lenders or start your application online
          in 10 minutes.
        </p>
      </div>
      <div class="grid gap-4">
        <div class="grid gap-2">
          <p class="font-ThirdHead text-minSubHead md:text-miniHeadFont">
            What you'll get
          </p>
          <ul
            class="pl-4 list-disc font-paragraph text-minParaFont md:text-minParaFont"
          >
            <li class="  ">A tailored interest rate when you speak to us</li>
            <li class="">
              Market news & insights for suburbs you're interested in
            </li>
            <li class="">Ongoing expert lending support</li>
            <li class="">
              An estimate of how much you can borrow based on the information
              you provide
            </li>
          </ul>
        </div>
        <div class="grid gap-4 mt-[2rem]">
          <div class="">
            <Button
              btnName="Book an Appointment"
              btnColor="#ffcc00"
              link="/appointment"
            />
          </div>
          <div class="">
            <Button
              btnName="Check Conditional Approval"
              link="/get-started/how-can-we-help"
              btnBorder="#E3E3E3"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .custom-radio {
    width: 16px;
    height: 16px;
    accent-color: #007bff;
  }

  .text-feedbackText {
    color: #333;
  }

  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  /* Hide spinners for Firefox */
  input[type="number"] {
    -moz-appearance: textfield;
  }
  /* scrollbar css  */
  /* width */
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

  .special-details:nth-child(even) {
    background-color: #f1f1f1;
  }
  .special-details:nth-child(odd) {
    background-color: white;
  }

  /* Underline */
  .underline {
    position: absolute;
    bottom: 0;
    height: 2px;
    width: 0;
    background-color: #a31414;
    transition:
      width 0.3s ease,
      left 0.3s ease,
      background-color 0.3s ease;
  }

  /* end here  */

  .number-display,
  .number-input {
    cursor: pointer;
    padding: 5px;
    text-align: center;
  }

  .number-input {
    width: 8rem;
  }

  details[open] summary ~ * {
    animation: ease-opacity-t-b 0.5s ease;
  }

  summary {
    cursor: pointer;
  }
  i {
    transition: all 0.3s;
  }

  /*end here  */

  table,
  td,
  th {
    /* border: 1px solid; */
    text-align: center;
    /* height: 50px; */
  }
  th {
    top: 0px;
    position: sticky;
    /* background: #a31414; */
  }

  table {
    border-collapse: collapse;
    width: 100%;
  }
  #table_2 {
    display: none;
  }
  /* #button_month {
		background-color: rgb(22, 104, 22);
	} */

  /* see amortization table  below md screen , arrow up  down animation */
  .arrow {
    font-size: 15px;
    animation: upDown 1.5s infinite alternate ease-in-out;
  }

  @keyframes upDown {
    0% {
      transform: translateY(2px);
    }
    100% {
      transform: translateY(-2px);
    }
  }
</style>
