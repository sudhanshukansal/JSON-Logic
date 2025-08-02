<script>
  import { onMount } from "svelte";
  import { ToWords } from "to-words";
  import { tweened } from "svelte/motion";
  import { cubicOut } from "svelte/easing";
  import DatePickerYearAndMonth from "$lib/components/DatePickerYearAndMonth.svelte";
  import Select from "$lib/components/Select.svelte";
    import CurrencyFormateInput from "./CurrencyFormateInput.svelte";
  // import * as XLSX from "xlsx";
  const currentDate = new Date();
  let currentYear = currentDate.getFullYear();
  let currentMonth = currentDate.getMonth() + 1;
  let loanStartMinValue = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
  let loanEndMaxValue = "2064-12";
  let selectedDate = String(currentYear + "-" + currentMonth);
  let toolType = "Systematic Investment Plan(SIP)";

  // let frequencyValue = "Select an option";
  let isOpen = false;

  function selectOption(option) {
    frequencyValue = option;
    isOpen = false;
  }

  function toggleDropdown(event) {
    event.stopPropagation();
    isOpen = !isOpen;
  }

  function closeDropdown() {
    isOpen = false;
  }

  document.addEventListener("click", closeDropdown);

  let tableHeadLargeScreen = [
    "Month",
    "Opening Balance",
    "Interest Earned",
    "Withdrawal",
    "Closing Balance",
  ];
  let occupationArray = ["Government", "Private", "Business", "Other"];
  let ageValue = 45;
  let selectedOccupations = "Government";

  let riskLevel = "High";

  const toWords = new ToWords();
  let initialBalance = 10000000; // Default starting balance
  let monthlyWithdrawal = 50000; // Default monthly spending
  let annualInterestRate = 8; // Default interest rate in %
  let useAER = false; // Toggle for Nominal vs AER
  let startDate = new Date().toISOString().slice(0, 10); // Default to today
  // let tenureYears = 5; // Default tenure in years
  let tenureMonths = 120; // Additional months
  let result = {};
  let finalBalance = 0;
  let breakdown = [];
  let typeOfFrequency = "Money withdrawals";
  let monthlyWithdrawalError = "";
  let frequencyValue = "Monthly";
  let percentageValue = 10;
  let percentageFrequency = "% every year";
  function toolFunction() {
    if (toolType == "Systematic Investment Plan(SIP)") {
      if (riskLevel == "Low") {
        annualInterestRate = 8;
      } else if (riskLevel == "Medium") {
        annualInterestRate = 10;
      } else {
        annualInterestRate = 15;
      }
    } else if (toolType == "Recurring Deposit(RD)") {
      annualInterestRate = 7;
    } else if (toolType == "Fixed Deposit(FD)") {
      annualInterestRate = 7;
    } else if (toolType == "SWP") {
      annualInterestRate = 7;
    } else if (toolType == "Other") {
      annualInterestRate = undefined;
    }
  }

  let count = tweened(0, {
    duration: 500, // Animation duration in milliseconds
    easing: cubicOut, // Easing function
  });
  function animateTo(newValue) {
    count.set(newValue);
  }

  let totalWithdrawalAmount = 0;
  let totalInterestAmount = 0;
  let initialBalanceError = "";
  let annualInterestError = "";
  let incrementPercentageError = "";
  let exceptedError = "";
  let compoundFrequency = "Quarterly";
  let ageError = "";

  function changeFrequency() {
    if (monthlyWithdrawal < 0 || monthlyWithdrawal == undefined) {
      monthlyWithdrawalError = "Withdrawal cannot be less than 0";
    }
    if (
      frequencyValue == "% of closing balance, each month" ||
      frequencyValue == "% of closing balance, each year" ||
      frequencyValue == "% of interest earned, monthly" ||
      frequencyValue == "% of earnings monthly"
    ) {
      if (monthlyWithdrawal > 100) {
        monthlyWithdrawalError =
          "Withdrawal percentage cannot be more than 100%";
      }
    } else {
      if (monthlyWithdrawal < 500) {
        monthlyWithdrawalError = "Withdrawal amount must be at least ₹500";
      } else if (monthlyWithdrawal > initialBalance) {
        monthlyWithdrawalError =
          "Withdrawal amount cannot be more than your saving";
      }
    }

    if (
      frequencyValue == "Monthly" ||
      frequencyValue == "Half-yearly" ||
      frequencyValue == "Quarterly" ||
      frequencyValue == "Yearly"
    ) {
      if (percentageFrequency == "") {
        percentageValue = 10;
        percentageFrequency = "% every year";
      } else {
        if (percentageValue > 100) {
          incrementPercentageError = "Interest rate cannot be more than 100%";
        } else if (percentageValue < 0 || percentageValue == undefined) {
          incrementPercentageError = "Interest rate cannot be less than 0%";
        }
      }
    } else {
      percentageValue = 0;
      percentageFrequency = "";
    }
  }

  function convertMonths(totalMonths) {
    let years = Math.floor(totalMonths / 12);
    let months = totalMonths % 12;
    let yearTittle = "";
    let monthTittle = "";
    if (years > 1) {
      yearTittle = "Years";
    } else {
      yearTittle = "Year";
    }
    if (months > 1) {
      monthTittle = "Months";
    } else {
      monthTittle = "Month";
    }

    return `${years} ${yearTittle} and ${months} ${monthTittle}`;
  }
  // function scrollFunction() {
  //   let index = "resultView";

  //   const element = document.getElementById(index);
  //   const isMobile = window.innerWidth <= 768;
  //   if (element && !isMobile) {
  //     const offset = 55; // Offset in pixels
  //     const elementPosition =  element.getBoundingClientRect().top + window.scrollY;

  //     window.scrollTo({
  //       top: elementPosition - offset,
  //       behavior: "smooth",
  //     });
  //   } else {
  //     const offset = 55; // Offset in pixels
  //     const elementPosition =
  //       element.getBoundingClientRect().top + window.scrollY;

  //     window.scrollTo({
  //       top: elementPosition - offset,
  //       behavior: "smooth",
  //     });
  //   }
  // }
  function scrollFunction() {
    let index = "resultView";

    const element = document.getElementById(index);
    if (!element) return; // Prevents the error if element is null

    const isMobile = window.innerWidth <= 768;
    const offset = 55; // Offset in pixels
    const elementPosition =
      element.getBoundingClientRect().top + window.scrollY;

    window.scrollTo({
      top: elementPosition - offset,
      behavior: "smooth",
    });
  }

  function validate() {
    if (initialBalance < 10000) {
      initialBalanceError = "Amount must be at least 10 thousand";
    } else if (initialBalance > 100000000000) {
      initialBalanceError = "Amount cannot be more than 10 thousand crore.";
    }
    if (annualInterestRate < 0 || annualInterestRate == undefined) {
      annualInterestError = "Interest rate cannot be less than 0";
    } else if (annualInterestRate > 500) {
      annualInterestError = "Interest rate must be between 2 and 500";
    }
    if (ageValue < 18 || ageValue == undefined) {
      ageError = "Age should be greater than or equal to 18 years";
    } else if (ageValue > 120) {
      ageError = "Enter the valid age ";
    }
    changeFrequency();
    if (tenureMonths < 1) {
      exceptedError = "Expected years must be at least one.";
    } else if (tenureMonths > 80 * 12) {
      exceptedError = `Expected years cannot be more than ${80 * 12}`;
    }

    if (
      initialBalanceError != "" ||
      annualInterestError != "" ||
      monthlyWithdrawalError != "" ||
      incrementPercentageError != "" ||
      exceptedError != ""
    ) {
      return false;
    } else {
      return true;
    }
  }
  function formatDate(input) {
    const parts = input.split("-");
    if (parts.length === 2) {
      const year = parts[0];
      const month = parts[1].padStart(2, "0");
      const day = 10;
      return `${year}-${month}-${day}`;
    }
    return null;
  }

  function calculate() {
    startDate = formatDate(selectedDate);

    if (validate()) {
      totalWithdrawalAmount = 0;
      totalInterestAmount = 0;
      let balance = initialBalance;
      let totalMonths = tenureMonths;
      let rate;

      if (useAER) {
        rate = (Math.pow(1 + annualInterestRate / 100 / 12, 12) - 1) / 12;
      } else {
        rate = annualInterestRate / 100;
      }

      let start = new Date(startDate);

      breakdown = []; // Clear previous results
      let intervalDuration = 0;
      let percentageInterval = 0;
      let percentageOfWithdrawalAmount = monthlyWithdrawal;
      let tempBalance = monthlyWithdrawal;
      let driveWithdrawal = 0;
      let effectiveRate;
      switch (compoundFrequency) {
        case "Monthly":
          effectiveRate = rate / 12;
          break;
        case "Quarterly":
          effectiveRate = Math.pow(1 + rate / 4, 1 / 3) - 1;
          break;
        case "Half-Yearly":
          effectiveRate = Math.pow(1 + rate / 2, 1 / 6) - 1;
          break;
        case "Yearly":
          effectiveRate = Math.pow(1 + rate, 1 / 12) - 1;
          break;
        default:
          effectiveRate = rate / 12;
      }
      for (let i = 0; i < totalMonths; i++) {
        let openingBalance = balance;
        let interest = openingBalance * effectiveRate;
        totalInterestAmount = totalInterestAmount + interest;
        balance += interest;

        if (intervalDuration == i) {
          if (
            frequencyValue == "% of closing balance, each month" ||
            frequencyValue == "% of closing balance, each year"
          ) {
            if (balance > 5) {
              tempBalance = balance * (monthlyWithdrawal / 100);
            } else {
              tempBalance = balance;
            }
          } else if (
            frequencyValue == "% of interest earned, monthly" ||
            frequencyValue == "% of earnings monthly"
          ) {
            tempBalance = interest * (monthlyWithdrawal / 100);
          }
          if (
            (percentageFrequency == "% every year" ||
              percentageFrequency == "% every two years") &&
            percentageInterval == i &&
            i > 0
          ) {
            percentageOfWithdrawalAmount =
              percentageOfWithdrawalAmount * (1 + percentageValue / 100);

            tempBalance = percentageOfWithdrawalAmount;
          }

          if (balance > tempBalance) {
            balance -= tempBalance;
          } else {
            tempBalance = balance;
            balance -= tempBalance;
          }
          driveWithdrawal = tempBalance;
        } else {
          driveWithdrawal = 0;
        }
        if (frequencyValue == "Monthly" && intervalDuration == i) {
          intervalDuration += 1;
        } else if (frequencyValue == "Quarterly" && intervalDuration == i) {
          intervalDuration += 3;
        } else if (frequencyValue == "Half-yearly" && intervalDuration == i) {
          intervalDuration += 6;
        } else if (frequencyValue == "Yearly" && intervalDuration == i) {
          intervalDuration += 12;
        } else if (
          (frequencyValue == "% of closing balance, each month" ||
            frequencyValue == "% of interest earned, monthly") &&
          intervalDuration == i
        ) {
          intervalDuration += 1;
        } else if (
          (frequencyValue == "% of closing balance, each year" ||
            frequencyValue == "% of interest earned, yearly") &&
          intervalDuration == i
        ) {
          intervalDuration += 12;
        }

        if (percentageFrequency == "% every year" && percentageInterval == i) {
          percentageInterval = i + 12;
        } else if (
          percentageFrequency == "% every two years" &&
          percentageInterval == i
        ) {
          percentageInterval = i + 24;
        }
        totalWithdrawalAmount = totalWithdrawalAmount + tempBalance;

        breakdown.push({
          month: new Date(start),
          openingBalance: openingBalance, // Before transactions
          interestEarned: interest,
          withdrawal: driveWithdrawal,
          closingBalance: balance,
        });

        start.setMonth(start.getMonth() + 1);

        if (balance <= 1) {
          balance = 0;
          break;
        }
      }
      animateTo(totalWithdrawalAmount);

      finalBalance = Math.round(balance).toLocaleString("en-IN");
      if (balance > 0) {
        result = {
          remainingBalance: "Yes",
          tenureMonths,

          finalBalance,
        };
      } else {
        result = {
          remainingBalance: "No",

          tenureMonths,
        };
      }

      scrollFunction();
    }
  }

  onMount(() => {
    toolFunction();

    calculate();
  });
  let tableHead = [
    "Month",
    "Opening Balance",
    "Interest Earned",
    "Withdrawal",
    "Closing Balance",
  ];
</script>

<section class="w-full mx-auto">
  <div
    class="grid justify-center px-1 md:px-2 lg:px-0 grid-cols-12 gap-4 lg:gap-[2rem]"
  >
    <div
      class="relative grid gap-4 md:gap-8 bg-mainBg py-4 lg:py-6 px-3 shadow-md w-full col-span-12 md:col-span-6"
    >
      <div class=" grid xl:grid-cols-2 grid-cols-1 gap-4 md:gap-8">
        <div>
          <div class="flex flex-col gap-2 pb-4">
            <p class="font-FourthHead text-minParaFont lg:text-paraFont">
              Occupation
            </p>

            <Select
              selectId="frequency"
              classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
              optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
              chevronColor="text-black pr-2"
              options={["Government", "Private", "Business", "Other"]}
              bind:selectedValue={selectedOccupations}
            />

            <!-- <select
              bind:value={selectedOccupations}
              class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
            >
              {#each occupationArray as item}
                <option value={item}>{item}</option>
              {/each}
            </select> -->
          </div>
        </div>

        <div>
          <div class="flex flex-col gap-2 pb-4">
            <p class="font-FourthHead text-minParaFont lg:text-paraFont">
              Current age
            </p>
            <div
              class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
            >
              <input
                on:wheel={(event) => event.currentTarget.blur()}
                class="w-full ml-2 pt-2 pb-1 pl-0 pr-2 outline-none"
                type="number"
                bind:value={ageValue}
              />
              <p class="p-2">Years</p>
            </div>
          </div>
          {#if ageError}
            <p class=" text-dangerColor text-xs">{ageError}</p>
          {/if}
        </div>
      </div>
      <div class="flex flex-col gap-4">
        <div class="flex flex-col">
          <p class="font-FourthHead text-minParaFont lg:text-paraFont">
            What is your current or expected retirement savings
          </p>
          <CurrencyFormateInput bind:inputsValue={initialBalance} placeHolder="Enter Current value" 
            onInput={()=> {
              initialBalanceError = "";
              monthlyWithdrawalError = "";
            }}
           />
          <!-- <div
            class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont mt-2"
          >
            <p class="p-2 font-FourthHead">₹</p>
            <input
              on:wheel={(event) => event.currentTarget.blur()}
              bind:value={initialBalance}
              on:input={() => {
                initialBalanceError = ""; 
                monthlyWithdrawalError = "";
              }}
              class="w-[50%] pt-2 pb-2 pl-0 pr-2 outline-none"
              type="number"
            />
          </div> -->
          {#if initialBalanceError}
            <p class="text-dangerColor text-xs">{initialBalanceError}</p>
          {:else if initialBalance > 0}
            <p class=" text-xs text-black">
              {toWords.convert(initialBalance)}
            </p>
          {/if}
        </div>
      </div>
      <div class=" grid xl:grid-cols-2 grid-cols-1 gap-4 md:gap-8">
        <div class="pb-4">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-minParaFont lg:text-paraFont">
              Expected tenure <span
                class="font-Paragraph lg:text-subParaFont text-minParaFont"
                >(savings will support you)</span
              >
            </p>
            <div
              class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
            >
              <input
                on:wheel={(event) => event.currentTarget.blur()}
                bind:value={tenureMonths}
                on:input={() => {
                  exceptedError = "";
                }}
                class="w-full pt-2 pb-2 pl-2 pr-0 outline-none"
                type="number"
              />
              <p class="p-2">Months</p>
            </div>
          </div>
          {#if exceptedError}
            <p class="text-dangerColor text-xs">{exceptedError}</p>
          {/if}
        </div>
        <div class="pb-4">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-minParaFont lg:text-paraFont">
              Start Date <span
                class="font-Paragraph text-minParaFont lg:text-subParaFont"
                >(from when withdrawal starts)</span
              >
            </p>

            <div>
              <DatePickerYearAndMonth
                bind:startDate={loanStartMinValue}
                bind:endDate={loanEndMaxValue}
                bind:dateValue={selectedDate}
                typeOfStartDate="startDate"
              />
            </div>
          </div>
        </div>
      </div>
      <div class="grid grid-cols-1 gap-4 md:gap-8">
        <div class="pb-4">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-minParaFont lg:text-paraFont">
              Tools 
            </p>

            <Select
              selectId="frequency"
              classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
              optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
              chevronColor="text-black pr-2"
              options={[
                "Systematic Investment Plan(SIP)",
                "Recurring Deposit(RD)",
                "Fixed Deposit(FD)",
                "Other",
              ]}
              bind:selectedValue={toolType}
              on:change={() => {
                toolFunction();
              }}
            />
            <!-- <select
              bind:value={toolType}
              on:change={() => {
                toolFunction();
              }}
              class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
            >
              <option value="SIP">Systematic Investment Plan(SIP)</option>
              <option value="RD">Recurring Deposit(RD)</option>
              <option value="FD">Fixed Deposit(FD)</option>
              <option value="other">Other</option>
            </select> -->
          </div>
        </div>
        {#if toolType == "Systematic Investment Plan(SIP)"}
          <div class=" pb-4">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                Your risk appetite <span
                  class="font-Paragraph text-minParaFont lg:text-subParaFont"
                  >(risk level)</span
                >
              </p>
              <Select
                selectId="frequency"
                classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
                optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
                chevronColor="text-black pr-2"
                options={["Low", "Medium", "High"]}
                bind:selectedValue={riskLevel}
                on:change={() => {
                  toolFunction();
                }}
              />
              <!--               
              <select
                bind:value={riskLevel}
                on:change={() => {
                  toolFunction();
                }}
                class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select> -->
            </div>
          </div>
        {:else}
          <div class="pb-4">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                Expected annual return <span
                  class="font-Paragraph text-minParaFont lg:text-subParaFont"
                  >(Rate of Interest)</span
                >
              </p>
              <div
                class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
              >
                <p class="p-2 font-FourthHead">%</p>
                <input
                  on:wheel={(event) => event.currentTarget.blur()}
                  bind:value={annualInterestRate}
                  on:input={() => {
                    annualInterestError = "";
                  }}
                  class="w-full pt-2 pb-2 pl-0 pr-2 outline-none"
                  type="number"
                />
              </div>
            </div>
            {#if annualInterestError}
              <p class="text-dangerColor text-xs">{annualInterestError}</p>
            {/if}
          </div>
        {/if}
      </div>
      {#if toolType == "Systematic Investment Plan(SIP)"}
        <div class="pb-4">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-minParaFont lg:text-paraFont">
              Expected annual return <span
                class="font-Paragraph text-minParaFont lg:text-subParaFont"
                >(Rate of Interest)</span
              >
            </p>
            <div
              class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
            >
              <p class="p-2 font-FourthHead">%</p>
              <input
                on:wheel={(event) => event.currentTarget.blur()}
                bind:value={annualInterestRate}
                on:input={() => {
                  annualInterestError = "";
                }}
                class="w-full pt-2 pb-2 pl-0 pr-2 outline-none"
                type="number"
              />
            </div>
          </div>
          {#if annualInterestError}
            <p class="text-dangerColor text-xs">{annualInterestError}</p>
          {/if}
        </div>
      {/if}
      <div class=" pb-4">
        <div class="flex flex-col gap-2">
          <p class="font-FourthHead text-minParaFont lg:text-paraFont">
            Compound Interest Frequency
          </p>

          <Select
            selectId="frequency"
            classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
            optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
            chevronColor="text-black pr-2"
            options={["Monthly", "Quarterly", "Half-Yearly", "Yearly"]}
            bind:selectedValue={compoundFrequency}
          />
          <!-- <select
            bind:value={compoundFrequency}
            class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
          >
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="half-yearly">Half-Yearly</option>
            <option value="yearly">Yearly</option>
          </select> -->
        </div>
        {#if compoundFrequency != "Quarterly"}
          <p class=" mt-2 font-Paragraph text-subParaFont text-black">
            * Most Indian banks calculate interest on a quarterly basis
          </p>
        {/if}
      </div>

      <div class="grid grid-cols-1 gap-4 md:gap-8">
        <div class="">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-minParaFont lg:text-paraFont">
              Withdrawal Amount <span
                class="font-FourthHead text-minParaFont lg:text-paraFont"
              >
                {#if frequencyValue == "Monthly" || frequencyValue == "Half-yearly" || frequencyValue == "Quarterly" || frequencyValue == "Yearly"}
                  (₹)
                {:else}
                  (%)
                {/if}
              </span>
            </p>
            <div
              class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
            >
              {#if frequencyValue == "Monthly" || frequencyValue == "Half-yearly" || frequencyValue == "Quarterly" || frequencyValue == "Yearly"}
                <p class="p-2 font-FourthHead">₹</p>
              {:else}
                <p class="p-2 font-FourthHead">%</p>
              {/if}

              <input
                on:wheel={(event) => event.currentTarget.blur()}
                bind:value={monthlyWithdrawal}
                on:input={() => {
                  monthlyWithdrawalError = "";
                }}
                class="w-full pt-2 pb-2 pl-0 pr-2 outline-none"
                type="number"
              />
            </div>
          </div>
          {#if monthlyWithdrawalError}
            <p class=" text-dangerColor text-xs">{monthlyWithdrawalError}</p>
          {:else if monthlyWithdrawal > 0}
            <p class=" text-xs text-black">
              {toWords.convert(monthlyWithdrawal)}
            </p>
          {/if}
        </div>
        <div class="pb-4">
          <div class="input-group">
            <p class="font-FourthHead text-minParaFont lg:text-paraFont mb-2">
              Withdrawal Frequency
            </p>

            <Select
              selectId="frequency"
              classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
              optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
              chevronColor="text-black pr-2"
              options={[
                {
                  heading: "Money withdrawals",
                  items: ["Monthly", "Quarterly", "Half-Yearly", "Yearly"],
                },
                {
                  heading: "Percentage of closing balance",
                  items: [
                    "% of closing balance, each month",
                    "% of closing balance, each year",
                  ],
                },
                {
                  heading: "Percentage of interest earned ",
                  items: [
                    "% of interest earned, monthly",
                    "% of interest earned, yearly",
                  ],
                },
              ]}
              bind:selectedValue={frequencyValue}
              on:change={() => {
                changeFrequency();
              }}
            />

            <!-- <select
              id="frequency"
              bind:value={frequencyValue}
              on:change={() => {
                changeFrequency();
              }}
              class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
            >
              <optgroup label="Money withdrawals">
                <option value="Monthly">Monthly </option>
                <option value="Quarterly">Quarterly</option>
                <option value="Half-yearly">Half-Yearly </option>
                <option value="Yearly">Yearly</option>
              </optgroup>
              <optgroup label="Percentage of closing balance">
                <option value="% each month"
                  >% of closing balance, each month</option
                >
                <option value="% each year">
                  % of closing balance, each year</option
                >
              </optgroup>
              <optgroup label="Percentage of interest earned ">
                <option value="% of earnings monthly"
                  >% of interest earned, monthly</option
                >
                <option value="% of earnings yearly"
                  >% of interest earned, yearly</option
                >
              </optgroup>
            </select> -->
          </div>
        </div>
      </div>
      {#if frequencyValue == "Monthly" || frequencyValue == "Half-yearly" || frequencyValue == "Quarterly" || frequencyValue == "Yearly"}
        <div class="grid xl:grid-cols-2 grid-cols-1 gap-4 md:gap-8">
          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-2 pb-4">
              <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                Increment In Withdrawal
              </p>
              <div
                class="flex items-center border border-black bg-white font-FourthHead text-minParaFont lg:text-paraFont"
              >
                <p class="p-2 font-FourthHead">%</p>
                <input
                  on:wheel={(event) => event.currentTarget.blur()}
                  bind:value={percentageValue}
                  on:input={() => {
                    incrementPercentageError = "";
                  }}
                  class="w-full pt-2 pb-2 pl-0 pr-2 outline-none font-Paragraph text-minParaFont lg:text-paraFont"
                  type="number"
                />
              </div>
              {#if incrementPercentageError}
                <p class=" text-xs text-dangerColor">{incrementPercentageError}</p>
              {/if}
            </div>
          </div>
          <div class="">
            <div class="input-group">
              <p class="font-FourthHead text-minParaFont lg:text-paraFont mb-2">
                Increment Frequency
              </p>

              <Select
                selectId="frequency"
                classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
                optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
                chevronColor="text-black pr-2"
                options={[
                  {
                    heading: "Increase the withdrawal, by %",
                    items: ["% every year", "% every two years"],
                  },
                ]}
                bind:selectedValue={percentageFrequency}
              />

              <!-- <select
                id="frequency"
                bind:value={percentageFrequency}
                class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
              >
                <optgroup label="Increase the withdrawal, by percentage">
                  <option value="% every year"> every year</option>
                  <option value="% every two years"> in every two years</option>
                </optgroup>
              </select> -->
            </div>
          </div>
        </div>
      {/if}

      <div class="text-center">
        <button
          class="w-full rounded-full bg-btnBg border px-[3rem] py-3 font-Paragraph text-minParaFont lg:text-paraFont hover:opacity-90 md:w-auto"
          on:click={calculate}>Calculate</button
        >
      </div>
    </div>

    {#if breakdown.length > 0}
      <div
        id="resultView"
        class="flex flex-col py-[2rem] lg:py-[4rem] gap-[2rem] lg:gap-[4rem] bg-darkColor col-span-12 md:col-span-6"
      >
        <div
          class="flex flex-col items-center justify-center gap-2 text-center text-black p-[2rem] bg-mainBg border-x border-darkColor border-dotted lg:border-none w-full mx-auto"
        >
          {#if result}
            {#if result.remainingBalance == "Yes"}
              <p
                class="w-full font-FifthHead text-miniHeadFont md:text-mobHeadFont"
              >
                {result.tenureMonths} months<br />
                <span class="font-Paragraph text-minParaFont lg:text-paraFont"
                  >That's how long your savings will support you.</span
                >
              </p>
            {:else}
              <p
                class=" w-full font-FifthHead text-miniHeadFont md:text-mobHeadFont"
              >
                {convertMonths(breakdown.length)}<br>
                <span class="font-Paragraph text-minParaFont lg:text-paraFont"
                  >Your money will run out before your expected duration.</span
                >
              </p>
            {/if}
          {/if}

          <div
            class="h-[2px] w-full mt-3 bg-gradient-to-r from-transparent via-darkColor to-transparent"
          ></div>

          <p class="font-FifthHead text-miniHeadFont md:text-mobHeadFont"></p>
          <p class="font-Paragraph text-minParaFont lg:text-paraFont">
            Total Withdrawal Amount : <span
              class="bg-btnBg px-2 font-FourthHead"
            >
              ₹ {Math.round($count).toLocaleString("en-IN")}</span
            >
          </p>
          {#if result}
            {#if result.remainingBalance == "Yes"}
              <p class="font-Paragraph text-minParaFont lg:text-paraFont">
                Remaining Balance After 120 Months: <span
                  class="bg-btnBg px-2 font-FourthHead"
                >
                  ₹ {result.finalBalance}</span
                >
              </p>
            {/if}
          {/if}

          <!-- {#if result}
            {#if result.remainingBalance == "Yes"}
              <div
                class=" pt-2 md:pt-4 font-FourthHead text-minParaFont lg:text-paraFont"
              >
                Your remaining balance after is
                <br />
                <p class=" text-btnBg font-FifthHead text-mobSubHead mt-3">
                  ₹ {result.finalBalance}
                </p>
              </div>
            {:else}
              <p class=" text-btnBg font-Paragraph text-paraFont text-center">
                Your money will run out before your expected duration i.e within {convertMonths(
                  breakdown.length,
                )}
              </p>
            {/if}
          {/if} -->
        </div>

        <div
          class="flex flex-col text-center gap-4 bg-black p-6 text-white w-auto"
        >
          <div class=" flex justify-between border-b border-gray-700 pb-5 py-2">
            <p class="font-FifthHead text-minParaFont lg:text-paraFont">
              Initial balance
            </p>
            <p
              class="font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead"
            >
              ₹ {Math.round(initialBalance).toLocaleString("en-IN")}
            </p>
          </div>
          <div class="flex justify-between border-b border-gray-700 pb-5 py-2">
            <p class="font-FifthHead text-minParaFont lg:text-paraFont">
              Total Interest
            </p>
            <p
              class="font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead"
            >
              ₹ {Math.round(totalInterestAmount).toLocaleString("en-IN")}
            </p>
          </div>
          <div class="flex justify-between py-2">
            <p class="font-FifthHead text-minParaFont lg:text-paraFont">
              <!-- Time until balance hits zero -->
              End Date
            </p>
            <p
              class="font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead"
            >
              {breakdown[breakdown.length - 1].month.toLocaleDateString(
                "en-US",
                { year: "numeric", month: "short" },
              )}
            </p>
          </div>
        </div>
      </div>
    {/if}

    <div
      class="relative mx-auto flex w-full flex-col gap-4 overflow-hidden mb-8 col-span-12"
    >
      <div class="w-full flex-col gap-2 text-black">
        <div class=" mx-auto space-y-0 xs:space-y-6">
          <div class="relative mx-auto flex w-full flex-col gap-4">
            <div class="w-full flex-col gap-2 text-darkColor">
              <div class="mx-auto w-full">
                <div
                  class="mx-auto h-[26rem] w-full border border-black overflow-x-auto md:h-[32rem]"
                >
                  <div class="w-full">
                    <div
                      class="w-full sticky min-w-[600px] top-0 z-10 grid overflow-x-auto grid-cols-5 bg-darkColor text-center text-white"
                    >
                      {#each tableHeadLargeScreen as item}
                        <div
                          class="w-full p-2 font-FifthHead text-minParaFont lg:text-subParaFont"
                        >
                          {item}
                        </div>
                      {/each}
                    </div>
                    <div
                      class="grid min-w-[600px] overflow-x-auto grid-cols-5 border-b border-white text-center"
                    >
                      {#each breakdown as entry}
                        <div
                          class="p-2 border-b border-black font-Paragraph text-minParaFont"
                        >
                          {entry.month.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                          })}
                        </div>
                        <div
                          class="p-2 border-b border-black font-Paragraph text-minParaFont"
                        >
                          {Number(entry.openingBalance).toLocaleString(
                            "en-IN",
                            {
                              minimumFractionDigits: 3,
                              maximumFractionDigits: 3,
                            },
                          )}
                        </div>
                        <div
                          class="p-2 border-b border-black font-Paragraph text-minParaFont"
                        >
                          {Number(entry.interestEarned).toLocaleString(
                            "en-IN",
                            {
                              minimumFractionDigits: 3,
                              maximumFractionDigits: 3,
                            },
                          )}
                        </div>
                        <div
                          class="p-2 border-b border-black font-Paragraph text-minParaFont"
                        >
                          {Number(entry.withdrawal).toLocaleString("en-IN", {
                            minimumFractionDigits: 3,
                            maximumFractionDigits: 3,
                          })}
                        </div>
                        <div
                          class="p-2 border-b border-black font-Paragraph text-minParaFont"
                        >
                          {Number(entry.closingBalance).toLocaleString(
                            "en-IN",
                            {
                              minimumFractionDigits: 3,
                              maximumFractionDigits: 3,
                            },
                          )}
                        </div>
                      {/each}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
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
</style>
