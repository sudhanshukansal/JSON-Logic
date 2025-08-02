<script>
  import PlannerPath from "$lib/components/PlannerPath.svelte";
  import LoanDetails from "$lib/components/LoanDetails.svelte";

  import Modal from "$lib/components/ModalSlot.svelte";
  import UpdatedEmiComponent from "$lib/components/UpdatedEmiComponent.svelte";
  import ExistingLoanDetailEmi from "$lib/components/ExistingLoanDetailEmi.svelte";

  import EmiChangeLineGraph from "$lib/components/EmiChangeLineGraph.svelte";
  import SinglelineGraph from "$lib/components/SinglelineGraph.svelte";
  import ThingsYouShould from "$lib/components/ThingsYouShould.svelte";
  import { onDestroy, onMount } from "svelte";
  
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";
  import Seo from "$lib/components/Seo.svelte";

  let plannerNumber = 2;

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
  let showDisclaimer = true;

  let maxLoanTenure = 360;

  let showEmiPlanner = true;
  let loanAmount = 2000000;
  let interestRate = 8.5;
  let loanTenure = 240;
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
  let minEmiValueError = false;
  let minimumEmiValue = 0;
  let maximumTimeOfLoan = 0;
  function calculateLoanTenure(principal, annualRate, emi) {
    let monthlyRate = annualRate / 12 / 100; // Convert annual rate to monthly rate
    // //console.log(emi, principal * monthlyRate, "tenureFunction");
    if (emi <= principal * monthlyRate) {
      return "EMI is too low to cover the interest. Increase EMI.";
    }

    let tenure =
      Math.log(emi / (emi - principal * monthlyRate)) /
      Math.log(1 + monthlyRate);
    return Math.ceil(tenure);
  }

  function calculateEMISchedule() {
    totalPartPaymentValue = 0;
    totalInterestValue = 0;
    monthlyArray = [];
    let [year, month] = selectedDate.split("-").map(Number);

    let startMonth = month;
    let startYear = year;
    let updatedEmiValue = 0;
    const monthlyInterestRate = interestRate / 12 / 100;
    let numberOfPayments = loanTenure;

    let emi =
      (loanAmount *
        monthlyInterestRate *
        Math.pow(1 + monthlyInterestRate, numberOfPayments)) /
      (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);

    let schedule = [];

    let outstandingPrincipal = loanAmount;
    let monthlyEmiTenure = numberOfPayments;
    if (updatedEmiData.length > 0) {
      if (maxLoanTenure > 300) {
        monthlyEmiTenure = 300;
      } else {
        monthlyEmiTenure = maxLoanTenure;
      }
    }

    for (let month = 0; month < monthlyEmiTenure + 1; month++) {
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
      const numericDate = `${year}- ${paymentDate.getMonth()}`;
      const formattedDate = `${monthName}-${year}`;
      const interest = outstandingPrincipal * monthlyInterestRate;
      totalInterestValue = totalInterestValue + interest;

      if (updatedEmiData.length > 0) {
        updatedEmiData.forEach((item, index) => {
          let arr = item.emiFrequency.split(" ");

          if (arr[0] == "Every") {
            let frequencyType = arr[2];
            let frequencyValue = arr[1];
            let interval = 0;
            if (frequencyType == "Years") {
              interval = Number(frequencyValue) * 12;
            } else if (frequencyType == "Months") {
              interval = Number(frequencyValue);
            }

            for (
              let i = item.startPoint;
              i <= item.endPoint;
              i = i + interval
            ) {
              if (i == month) {
                updatedEmiValue = updatedEmiValue + item.updatedEmiAmount;
                emi = emi + updatedEmiValue;
              }
            }
          } else if (arr[0] == "Custom") {
            if (item.startPoint <= month && item.endPoint >= month) {
              updatedEmiValue = updatedEmiValue + item.updatedEmiAmount;
              if (updatedEmiValue > Math.round(interest)) {
                emi = updatedEmiValue;
                minimumEmiValue = 0;
              } else if (updatedEmiValue < Math.round(interest)) {
                minimumEmiValue = Math.round(interest) + 1;
                maximumTimeOfLoan = calculateLoanTenure(
                  outstandingPrincipal,
                  interestRate,
                  minimumEmiValue
                );
                // //console.log(
                //   maximumTimeOfLoan,
                //   monthlyEmiTenure,
                //   outstandingPrincipal,
                //   "emi",
                //   minimumEmiValue
                // );

                minEmiValueError = true;
                updatedEmiData.splice(index, 1);
                updatedEmiData = [...updatedEmiData];
                return;
              }
            } else {
              emi = currentEmi;
            }
          }

          // }
          // if (item.emiFrequency == 'Every Year') {
          // 	for (let i = item.startPoint; i <= item.endPoint; i = i + 12) {
          // 		if (i == month) {
          // 			updatedEmiValue = updatedEmiValue + item.updatedEmiAmount;
          // 			emi = emi + updatedEmiValue;
          // 		}
          // 	}
          // } else if (item.emiFrequency == 'Every Two Year') {
          // 	for (let i = item.startPoint; i <= item.endPoint; i = i + 24) {
          // 		if (i == month) {
          // 			updatedEmiValue = updatedEmiValue + item.updatedEmiAmount;
          // 			emi = emi + updatedEmiValue;
          // 		}
          // 	}
          // } else if (item.emiFrequency == 'Custom Emi') {
          // 	if (item.startPoint <= month && item.endPoint >= month) {
          // 		updatedEmiValue = updatedEmiValue + item.updatedEmiAmount;
          // 		if (updatedEmiValue > Math.round(interest)) {
          // 			emi = updatedEmiValue;
          // 		} else if (updatedEmiValue < Math.round(interest)) {
          // 			minEmiValueError = true;
          // 			updatedEmiData.splice(index,1)
          // 			updatedEmiData=[...updatedEmiData]
          // 			return;
          // 		}
          // 	}
          // }
        });
      }

      updatedEmiValue = 0;

      if (emi > outstandingPrincipal) {
        emi = outstandingPrincipal + interest;
      }

      const principal = emi - interest;
      outstandingPrincipal -= principal + updatedPartPayment;
      outstandingPrincipal =
        outstandingPrincipal < 0 ? 0 : outstandingPrincipal;

      schedule.push({
        monthNumber: month + 1,
        formattedDate,
        numericDate,
        partPayment: updatedPartPayment,
        emi: emi,
        interest: interest,
        principal: principal,
        closingBalance: outstandingPrincipal,
      });
    }
    monthlyArray = schedule;
    yearlyData = groupByCalendarYear(monthlyArray);

    return;
  }

  let savingInterestAmount = 0;
  let savingTenure = 0;
  let actualData = [];

  let loanDetailsData = {};

  $: {
    if (loanDetailsData?.loanAmount) {
      loanAmount = Number(loanDetailsData.loanAmount);
      loanTenure = Number(loanDetailsData.loanTenure);
      maxLoanTenure = Number(loanDetailsData.maxLoanTenure);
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
    if (
      updatedEmiData.length > 0 ||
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

  
  let currentLoanRunning = "An existing loan";
 
  let remainingTenureError = false;
  $: {
    if (monthlyArray.length > 0) {
      if (
        Math.round(monthlyArray[monthlyArray.length - 1].closingBalance) > 10
      ) {
        remainingTenureError = true;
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
  let mobOriginalOffsetTop = 0;
  let isFixed = false;
  let selectedCal = "Flexible EMI Planner";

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
</script>

<Seo
  type="WebPage"
  title="Flexible EMI Planner – Optimize Loan Tenure & Repay Smartly"
  description="Plan your loan with a flexible EMI planner. Adjust EMI frequency, increase payments, and manage tenure for faster loan repayment."
  keywords="Flexible EMI Planner, Loan EMI Adjustment, Increase EMI Frequency, Loan Repayment Planner, Loan Tenure Management, EMI Increment Strategy, Loan Amortization Schedule, Personal Loan Calculator, Loan Repayment Flexibility, Interest and Principal Calculation"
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
      class=" relative mx-auto flex flex-col justify-center bg-white w-full"
    >
      <div class=" hidden md:block bg-white z-30 shadow-md pt-[2rem]">
        <PlannerPath bind:activeId={plannerNumber} />
      </div>

      <div
        class={`${
          isFixed
            ? "py-10 mx-auto text-center font-FourthHead text-subParaFont   border-b border-borderColor "
            : " "
        } md:hidden `}
      ></div>

      <div
        class="flex flex-col items-center justify-center gap-3 bg-white px-1 md:px-[1.5rem] lg:px-[3rem] mt-5"
      >
        
        {#if minEmiValueError}
          <Modal bind:showModal={minEmiValueError}>
            <div class=" ">
              <div class=" flex justify-between">
                <p class="text-paraFont">Flexible EMI Planner</p>
                <button
                  on:click={() => {
                    minEmiValueError = false;
                  }}
                  class="px-3 hover:bg-btnBg/80"
                  ><i class="fa-solid fa-xmark"></i></button
                >
              </div>

              <div>
                <ul
                  class="mt-2 list-disc pl-5 font-Paragraph text-minParaFont lg:text-paraFont"
                >
                  <li>
                    You can customize the minimum EMI to <span
                      class=" text-bold"
                      >{Math.round(minimumEmiValue).toLocaleString(
                        "en-IN"
                      )}</span
                    >, but your custom EMI is lower than this amount.
                  </li>
                  <li>
                    The EMI is not sufficient to cover even the interest accrued
                    on the loan.
                  </li>
                  <li>
                    As a result, the outstanding loan balance will not reduce as
                    expected.
                  </li>
                  <li>
                    Please increase your custom EMI to ensure proper repayment
                    of the loan.
                  </li>
                </ul>
              </div>

              <div class=" flex justify-center pt-4">
                <button
                  on:click={() => {
                    minEmiValueError = false;
                  }}
                  class="px-8 py-2 font-Paragraph text-minParaFont lg:text-paraFont bg-btnBg rounded-full"
                >
                  Close</button
                >
              </div>
            </div>
          </Modal>
        {/if}
        {#if remainingTenureError}
          <Modal bind:showModal={remainingTenureError}>
            <div class=" ">
              <div class=" flex justify-between">
                <p class="text-paraFont">Flexible EMI Planner</p>
                <button
                  on:click={() => {
                    remainingTenureError = false;
                  }}
                  class="px-3 hover:bg-btnBg/80"
                  ><i class="fa-solid fa-xmark"></i></button
                >
              </div>

              <!-- <div>
								<ul class="mt-2 list-disc pl-5 font-Paragraph text-minParaFont">
									<li>Your chosen custom EMI amount is too low.</li>
									<li>Even with the maximum available tenure, this EMI is not sufficient to fully repay the loan.</li>
									<li>This may result in an outstanding balance remaining at the end of the tenure.</li>
									<li>Please increase your custom EMI to ensure complete loan repayment within the available tenure.</li>
									<li>Kindly reduce your end date to ensure complete loan repayment within the available tenure.</li>
									<li>{Math.round(monthlyArray[monthlyArray.length - 1].closingBalance).toLocaleString('en-IN')}</li>
								</ul>
							</div> -->
              <div class=" font-Paragraph text-minParaFont">
                <ul class="mt-2 list-disc list-inside">
                  <li>
                    <span class=" font-Paragraph text-subParaFont"
                      >Insufficient EMI:</span
                    >
                    <ul class="list-disc list-inside ml-4">
                      <li>
                        The selected EMI is too low to fully repay the loan
                        within the available tenure.
                      </li>
                    </ul>
                  </li>
                  <li>
                    <span class=" font-Paragraph text-subParaFont"
                      >Outstanding Balance:</span
                    >
                    <ul class="list-disc list-inside ml-4">
                      <li>
                        This may result in a remaining balance of ₹ <span
                          class=" "
                          >{Math.round(
                            monthlyArray[monthlyArray.length - 1].closingBalance
                          ).toLocaleString("en-IN")}
                        </span> at the end of the tenure.
                      </li>
                    </ul>
                  </li>
                  <li>
                    <span class=" font-Paragraph text-subParaFont"
                      >Recommended Actions:</span
                    >
                    <ul class="list-disc list-inside ml-4">
                      <li>Increase your EMI to ensure complete repayment.</li>
                      <li>
                        Reduce the loan tenure to avoid any unpaid balance.
                      </li>
                    </ul>
                  </li>
                </ul>
                <p class="mt-4">
                  Please adjust your EMI or tenure to ensure full loan
                  repayment.
                </p>
              </div>

              <div class=" flex justify-center mt-3">
                <button
                  on:click={() => {
                    remainingTenureError = false;
                  }}
                  class="bg-btnBg/80 px-4 py-2 font-Paragraph"
                >
                  Close</button
                >
              </div>
            </div>
          </Modal>
        {/if}

        <div
          class="w-full border border-gray-200 bg-[#f4f4f4] px-3 py-6 shadow-md"
        >
          <div class="">
            <div class="pb-2">
              <div class=" flex justify-between">
                <p
                  class="font-FourthHead text-miniSubHead lg:text-minSubHead pb-2"
                >
                  Loan Details
                </p>
                    <div
                      class="font-FourthHead text-miniSubHead px-2"
                    >
                    
  
                      <button
                        on:click={scrollToSection}
                        class="  text-blue-400 underline"
                      >
                        Disclaimer
                      </button>
                      
                  </div>
                </div>
              {#if currentLoanRunning == "An existing loan"}
                <ExistingLoanDetailEmi bind:loanDetailsData  bind:currentLoanRunning />
              {:else if currentLoanRunning == "A new loan"}
                <LoanDetails bind:loanDetailsData bind:currentLoanRunning  />
              {/if}

              <!-- <div class=" flex justify-center gap-2 py-2">
								<div
									class=" w-56 flex justify-center gap-2 font-FourthHead text-paraFont py-3 border border-gray-200 shadow shadow-gray-300"
								>
									<p>Current EMI</p>
									<p class=" text-center">
										₹: {Math.round(
											currentEmi,
										).toLocaleString("en-IN")}
									</p>
								</div>
							</div> -->
            </div>
          </div>
        </div>

        <div class="w-full bg-white py-1">
          <div class="py-2">
            <UpdatedEmiComponent
              bind:monthlyArray
              bind:upDatedEmiData={updatedEmiData}
              bind:selectedDate
              bind:currentEmi
            />
          </div>
        </div>

        {#if currentEmi > 10}
          {#if updatedEmiData?.length > 0}
            <div class=" w-full">
              <div class="w-full overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr
                      class="bg-darkColor font-FifthHead md:text-subParaFont text-minParaFont text-white"
                    >
                      <th class="border border-gray-600 px-2 py-2"></th>
                      <th class="border border-gray-600 px-2 py-2"
                        >WithOut change emi</th
                      >
                      <th class="border border-gray-600 px-2 py-2"
                        >With change emi</th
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
                        {#if savingInterestAmount > 0}
                          {Math.round(savingInterestAmount).toLocaleString(
                            "en-IN"
                          )}
                          <span class=" text-btnBg text-xs">(Saving)</span>
                        {:else if savingInterestAmount < 0}
                          {Math.round(-savingInterestAmount).toLocaleString(
                            "en-IN"
                          )}
                          <span class=" text-dangerColor text-xs">(Extending)</span>
                        {/if}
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
                        {#if savingTenure > 0}
                          {Math.round(savingTenure).toLocaleString("en-IN")}
                          <span class=" text-btnBg text-xs">(Saving)</span>
                        {:else if savingTenure < 0}
                          {Math.round(-savingTenure).toLocaleString("en-IN")}
                          <span class=" text-dangerColor text-xs">(Extending)</span>
                        {/if}
                      </td>
                    </tr></tbody
                  >
                </table>
              </div>
            </div>
          {/if}
          <!-- <LineGraph /> -->
          <div class="w-full overflow-hidden">
            {#if updatedEmiData.length == 0}
              <SinglelineGraph bind:data={yearlyData} />
            {:else}
              <EmiChangeLineGraph bind:data={yearlyData} bind:actualData />
            {/if}
          </div>

          {#if monthlyArray.length > 0}
            <div class="relative mx-auto flex w-full flex-col gap-4 my-8">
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
                      <div class="text-darkColor h-[26rem] md:h-[32rem]">
                        {#if yearlyData.length >= 1}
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
        {/if}
      </div>
    </div>
    <section
      id="disclaimer"
      class="bg-darkColor text-white pt-4 md:pt-5 px-1 md:px-20"
    >
      <div class="mx-auto lg:w-11/12 xl:w-10/12 2xl:w-10/12">
        <!-- Layout Fix: Main Heading on Top Left, Content on Top Right -->
        <div
          class="flex md:flex-row flex-col md:gap-10 justify-between items-start w-full mx-auto"
        >
          <ThingsYouShould
            thinkKnow={{
              heading: "Things You Should Know",
              paraGraph: [
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg"
									>Informational Purpose :</span
								> The Flexible EMI Planner by Digital DSA is for informational
								purposes only.</div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg"
									>Bank and Loan-Specific Restrictions :</span
								> Flexible EMI options may vary based on the bank's
								policies and loan type.</div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><ul class="list-disc list-inside">
								<span class="font-FourthHead text-btnBg">Restrictions include :</span>	
									<li>Minimum or maximum EMI amounts.</li>
									<li>
										Limits on the number of EMI changes
										allowed.
									</li>
									<li>
										Lock-in periods restricting EMI
										adjustments.
									</li>
								</ul></div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg"
									>RBI Guidelines :</span
								> Certain conditions may be governed by RBI guidelines.</div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg"
									>Additional Charges :</span
								> Some banks may charge fees for EMI modifications.</div>`,
                `<div class="font-Paragraph text-minParaFont lg:text-paraFont"><span class="font-FourthHead text-btnBg"
								>Important :</span
							> Always check your loan agreement and consult your bank
							for specific terms. Digital DSA does not guarantee compliance
							with individual bank policies.</div>`,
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
