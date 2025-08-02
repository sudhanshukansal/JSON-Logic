<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import { Banks } from "$lib/data/BankName.js";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import AlertModal from "$lib/components/AlertModal.svelte";
  import { _ } from "svelte-i18n";

  let modal = false;
  let previousDataIsAvailable = false;
  let dataLost = false;

  let loaderValue = true;

  $: {
    if ($applicationData?.LoanName) {
      loaderValue = false;
    }
  }
  onMount(() => {
    const currentValue = $applicationData?.LoanName;

    const timeout = setTimeout(() => {
      if (!currentValue) {
        if (window.history.length > 3) {
          modal = true;
          previousDataIsAvailable = true;
        } else {
          modal = true;
          dataLost = true;
        }
      }
    }, 6000); // 6seconds

    return () => {
      clearTimeout(timeout);
    };
  });

  let errorOfDeptConsolidation = "";
  $: {
    if ($applicationData) {
      $applicationData.pageName = "existingLoanInformation";
      if (!$applicationData.totalPrincipalOfLimits) {
        $applicationData.totalPrincipalOfLimits = 0;
      }
      if (!$applicationData.existingPrincipal) {
        $applicationData.existingPrincipal = 0;
      }

      // delete $applicationData.loanDetailsInputs;
      // delete $applicationData.tableLoanEntries;
      // delete $applicationData.tableLimitEntries;
      if (!$applicationData.loanDetailsInputs) {
        $applicationData.loanDetailsInputs = [
          {
            loanType: "",
            bankName: "",
            selectedToClose: "",
            emi: "",
            emiFormatted: "",
            totalLimit: "",
            totalLimitFormatted: "",
            tenure: "",
            interestRate: "",
            remainingLimit: "",
            remainingLimitFormatted: "",
            remainingTenure: "",
            utilizedAmountFormatted: "",
            utilizedAmount: "",
          },
        ];
      }
      if (!$applicationData.tableLoanEntries) {
        $applicationData.tableLoanEntries = [];
      }
      if (!$applicationData.tableLimitEntries) {
        $applicationData.tableLimitEntries = [];
      }
    }
  }

  function formatIndian(x) {
    if (!x) return "";
    let lastThree = x.slice(-3);
    let other = x.slice(0, -3);
    return other
      ? other.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree
      : lastThree;
  }
  let loanTypeOptions = [];
  let personalLoanType = [
    "Home Loan",
    "Plot and Construction Loan",
    "Loan Against Property",
    "Personal Loan",
    "Vehicle Loan",
    "Gold Loan",
    "Credit Card Loan",
    "Consumer Durable Loan",
    "Insta Loan",
    "Education Loan",
    "OD Limit",
    "CC Limit",
    "Dropline OD",
    "Other Type Loan",
  ];
  let businessLoanType = [
    "Business Loan - Unsecured",
    "Business Loan - Secured",
    "Loan Against Property",
    "Machinery Loan",
    "Vehicle Loan",
    "Property Loan",
    "OD Limit",
    "CC Limit",
    "Dropline OD",
    "Other Type Loan",
  ];

  $: {
    if ($applicationData.LoanName == "Personal Loan") {
      loanTypeOptions = personalLoanType;
    } else {
      loanTypeOptions = businessLoanType;
    }
  }
  ///////// api  call to get loan details////////////
  let dataOfObject: any;
  async function callApi() {
    try {
      const response = await fetch("/api/offerCalculation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify($applicationData),
      });

      if (response.ok) {
        dataOfObject = await response.json();
      } else {
      }
    } catch (error) {
      ////console.log('Error:');
    }
  }
  onMount(() => {
    callApi();
  });
  /////// find obligations and Principal ///////
  function findObligationsAndPrincipal() {
    let totalObligations = 0;
    let runningEmiOfLoanEntries = [];
    runningEmiOfLoanEntries = $applicationData.tableLoanEntries
      .filter((loan) => loan.selectedToClose === "Keep Running")
      .map((loan) => loan.emi);
    totalObligations += runningEmiOfLoanEntries
      .map(Number)
      .reduce((sum, val) => sum + val, 0);
    $applicationData.allApplicantDetails[0].totalEMIs = totalObligations;
    /////////////// principal////////////////
    let totalPrincipal = 0;
    let runningPrincipalOfLoanEntries = [];
    
    runningPrincipalOfLoanEntries = $applicationData.tableLoanEntries
      .filter((loan) => loan.selectedToClose === "Closed by this loan")
      .map((loan) => loan.principalOutStanding);

    totalPrincipal += runningPrincipalOfLoanEntries
      .map(Number)
      .reduce((sum, val) => sum + val, 0);
    $applicationData.existingPrincipal = totalPrincipal;
    
  }
  /////// find totalLimit///////
  function findTotalLimit() {
    let totalLimitOD = 0;
    let dodObligations = 0;
    let allDODLimit = [];
    let obligationsLimit = [];
    obligationsLimit = $applicationData.tableLimitEntries
      .filter(
        (loan) =>
          loan.selectedToClose === "Keep Running" &&
          loan.loanType != "Dropline OD"
      )
      .map((loan) => loan.totalLimit);

    totalLimitOD += obligationsLimit
      .map(Number)
      .reduce((sum, val) => sum + val, 0);

    allDODLimit = $applicationData.tableLimitEntries
      .filter(
        (loan) =>
          loan.selectedToClose === "Keep Running" &&
          loan.loanType == "Dropline OD"
      )
      .map((loan) => loan.remainingLimit);

    dodObligations += allDODLimit
      .map(Number)
      .reduce((sum, val) => sum + val, 0);
    $applicationData.allApplicantDetails[0].totalLimit =
      totalLimitOD + dodObligations;

    ////////// principal /////////////////
    let totalPrincipal = 0;
    let runningPrincipalOfLoanEntries = [];
    let dodLimit = [];
    let totalDOD = 0;
    runningPrincipalOfLoanEntries = $applicationData.tableLimitEntries
      .filter(
        (loan) =>
          loan.selectedToClose === "Closed by this loan" &&
          loan.loanType != "Dropline OD"
      )
      .map((loan) => loan.totalLimit);

    dodLimit = $applicationData.tableLimitEntries
      .filter(
        (loan) =>
          loan.selectedToClose === "Closed by this loan" &&
          loan.loanType == "Dropline OD"
      )
      .map((loan) => loan.remainingLimit);

    totalPrincipal += runningPrincipalOfLoanEntries
      .map(Number)
      .reduce((sum, val) => sum + val, 0);
    totalDOD += dodLimit.map(Number).reduce((sum, val) => sum + val, 0);

    $applicationData.totalPrincipalOfLimits = totalPrincipal + totalDOD;
  }
  ////// addData////

  function addMore() {
    checkEmptyField();
    if ($applicationData.existingFormValid) {
      errorOfDeptConsolidation = "";
      if (
        $applicationData.loanDetailsInputs[0].loanType == "OD Limit" ||
        $applicationData.loanDetailsInputs[0].loanType == "CC Limit" ||
        $applicationData.loanDetailsInputs[0].loanType == "Dropline OD"
      ) {
        let data = JSON.parse(
          JSON.stringify($applicationData.loanDetailsInputs[0])
        );
        $applicationData.tableLimitEntries.push(data);
        ////od//////////
        findTotalLimit();
      } else {
        let data = JSON.parse(
          JSON.stringify($applicationData.loanDetailsInputs[0])
        );
        data.principalOutStanding = calculateLoanAmount(
          data.emi,
          data.tenure,
          data.interestRate
        );
        $applicationData.tableLoanEntries.push(data);
        ///////// obligations /////
        findObligationsAndPrincipal();
      }

      callApi();
      delete $applicationData.loanDetailsInputs;
      $applicationData.existingFormValid = false;
    }
  }
  /////// error object  ////////
  let errorData = {
    loanTypeError: "",
    bankNameError: "",
    selectedToCloseError: "",
    emiError: "",
    tenureError: "",
    limitError: "",
    interestError: "",
    remainingLimitError: "",
    remainingTenureError: "",
    utilizedAmountError: "",
  };
  /////////// function to check field Empty  /////////
  function checkEmptyField() {
    if ($applicationData.loanDetailsInputs[0].loanType == "") {
      errorData.loanTypeError =   $_("existing_loan_information.loan_type_error");
    }
    if ($applicationData.loanDetailsInputs[0].bankName == "") {
      errorData.bankNameError =   $_("existing_loan_information.bank_name_error")
    }

    if ($applicationData.loanDetailsInputs[0].selectedToClose == "") {
      errorData.selectedToCloseError =   $_("existing_loan_information.loan_require_close")
    }
    if ($applicationData.loanDetailsInputs[0].tenure == "") {
      errorData.tenureError =   $_("existing_loan_information.tenure_error");
    }

    if ($applicationData.loanDetailsInputs[0].interestRate == "") {
      errorData.interestError =   $_("existing_loan_information.interest_error");
    }
    if (
      $applicationData.loanDetailsInputs[0].loanType == "OD Limit" ||
      $applicationData.loanDetailsInputs[0].loanType == "CC Limit" ||
      $applicationData.loanDetailsInputs[0].loanType == "Dropline OD"
    ) {
      errorData.emiError = "";
      if ($applicationData.loanDetailsInputs[0].totalLimit == "") {
        errorData.limitError =   $_("existing_loan_information.required_total_limit");
      }
    } else {
      errorData.limitError = "";
      if ($applicationData.loanDetailsInputs[0].emi == "") {
        errorData.emiError =   $_("existing_loan_information.required_EMI");
      }
    }

    errorData = { ...errorData };

    return !Object.values(errorData).some((value) => value !== "");
  }
  //////////// input fields validation  /////////////////
  function validateForm() {
    if (
      $applicationData.loanDetailsInputs[0].loanType == "OD Limit" ||
      $applicationData.loanDetailsInputs[0].loanType == "CC Limit"
    ) {
      $applicationData.loanDetailsInputs[0].emi = "";
      $applicationData.loanDetailsInputs[0].emiFormatted = "";
      errorData.emiError = "";

      if (
        $applicationData.loanDetailsInputs[0].totalLimit < 100000 &&
        $applicationData.loanDetailsInputs[0].totalLimit
      ) {
        errorData.limitError =   $_("existing_loan_information.limit_error")
      }

      if (
        $applicationData.loanDetailsInputs[0].tenure > 12 &&
        $applicationData.loanDetailsInputs[0].tenure
      ) {
        errorData.tenureError =   $_("existing_loan_information.tenure_should_error")
      }

      errorData = { ...errorData };

      let valid =
        $applicationData.loanDetailsInputs[0].loanType &&
        $applicationData.loanDetailsInputs[0].interestRate &&
        $applicationData.loanDetailsInputs[0].tenure &&
        $applicationData.loanDetailsInputs[0].totalLimit &&
        $applicationData.loanDetailsInputs[0].selectedToClose &&
        $applicationData.loanDetailsInputs[0].bankName;

      if (valid && !Object.values(errorData).some((value) => value !== "")) {
        $applicationData.existingFormValid = true;
      } else {
        $applicationData.existingFormValid = false;
      }
    } else if (
      $applicationData.loanDetailsInputs[0].loanType == "Dropline OD"
    ) {
   
      $applicationData.loanDetailsInputs[0].emi = "";
      $applicationData.loanDetailsInputs[0].emiFormatted = "";
      errorData.emiError = "";

      if (
        $applicationData.loanDetailsInputs[0].totalLimit < 100000 &&
        $applicationData.loanDetailsInputs[0].totalLimit
      ) {
        errorData.limitError =   $_("existing_loan_information.limit_error")
      }

      if (
        $applicationData.loanDetailsInputs[0].tenure > 84 &&
        $applicationData.loanDetailsInputs[0].tenure
      ) {
        errorData.tenureError =   $_("existing_loan_information.tenure_less_than84")
      }
      if (
        $applicationData.loanDetailsInputs[0].remainingLimit < 100000 &&
        $applicationData.loanDetailsInputs[0].remainingLimit
      ) {
        errorData.remainingLimitError =   $_("existing_loan_information.limit_error")
      }
      if (
        parseFloat($applicationData.loanDetailsInputs[0].remainingLimit) >
        parseFloat($applicationData.loanDetailsInputs[0].totalLimit)
      ) {
        errorData.remainingLimitError =   $_("existing_loan_information.limit_less_than_total_limit")
      } else {
        errorData.remainingLimitError = "";
      }
      if (
        parseFloat($applicationData.loanDetailsInputs[0].tenure) <
        parseFloat($applicationData.loanDetailsInputs[0].remainingTenure)
      ) {
        errorData.remainingTenureError =
           $_("existing_loan_information.tenure_not_greater")
      }
      if (
        parseFloat($applicationData.loanDetailsInputs[0].remainingTenure) <
        parseFloat($applicationData.loanDetailsInputs[0].remainingTenure)
      ) {
        errorData.remainingTenureError =
           $_("existing_loan_information.tenure_not_greater");
      }
      if (
        parseFloat($applicationData.loanDetailsInputs[0].remainingLimit) <
        parseFloat($applicationData.loanDetailsInputs[0].utilizedAmount)
      ) {
        errorData.utilizedAmountError =  $_("existing_loan_information.utilized_error");
      } else {
        errorData.utilizedAmountError = "";
      }

      errorData = { ...errorData };

      let valid =
        $applicationData.loanDetailsInputs[0].loanType &&
        $applicationData.loanDetailsInputs[0].interestRate &&
        $applicationData.loanDetailsInputs[0].tenure &&
        $applicationData.loanDetailsInputs[0].totalLimit &&
        $applicationData.loanDetailsInputs[0].remainingLimit &&
        $applicationData.loanDetailsInputs[0].remainingTenure &&
        $applicationData.loanDetailsInputs[0].utilizedAmount &&
        $applicationData.loanDetailsInputs[0].selectedToClose &&
        $applicationData.loanDetailsInputs[0].bankName;

      if (valid && !Object.values(errorData).some((value) => value !== "")) {
        $applicationData.existingFormValid = true;
      } else {
        $applicationData.existingFormValid = false;
      }
    } else {
      $applicationData.loanDetailsInputs[0].totalLimit = "";
      $applicationData.loanDetailsInputs[0].totalLimitFormatted = "";
      errorData.limitError = "";

      if (
        $applicationData.loanDetailsInputs[0].emi < 1000 &&
        $applicationData.loanDetailsInputs[0].emi
      ) {
        errorData.emiError =  $_("existing_loan_information.emi_error");
      }

      if (
        $applicationData.loanDetailsInputs[0].tenure > 480 &&
        $applicationData.loanDetailsInputs[0].tenure
      ) {
        errorData.tenureError =  $_("existing_loan_information.tenure_less_than_error");
      }

      errorData = { ...errorData };

      let valid =
        $applicationData.loanDetailsInputs[0].loanType &&
        $applicationData.loanDetailsInputs[0].interestRate &&
        $applicationData.loanDetailsInputs[0].tenure &&
        $applicationData.loanDetailsInputs[0].emi &&
        $applicationData.loanDetailsInputs[0].selectedToClose &&
        $applicationData.loanDetailsInputs[0].bankName;

      if (valid && !Object.values(errorData).some((value) => value !== "")) {
        $applicationData.existingFormValid = true;
      } else {
        $applicationData.existingFormValid = false;
      }
    }
  }
  ////////////// delete function for loan details///////////////////
  function deleteData(data, index) {
    if (
      data.loanType == "OD Limit" ||
      data.loanType == "CC Limit" ||
      data.loanType == "Dropline OD"
    ) {
      $applicationData.tableLimitEntries =
        $applicationData.tableLimitEntries.filter((_, i) => i !== index);
      findTotalLimit();
    } else {
      $applicationData.tableLoanEntries =
        $applicationData.tableLoanEntries.filter((_, i) => i !== index);
      findObligationsAndPrincipal();
    }

    callApi();
  }
  ////////////// edit data ///////////
  function editData(data, index) {
    // Reset loanDetailsInputs and set first item
    $applicationData.loanDetailsInputs = [data];
    errorData = {
      loanTypeError: "",
      bankNameError: "",
      selectedToCloseError: "",
      emiError: "",
      tenureError: "",
      limitError: "",
      interestError: "",
    };

    if (
      data.loanType === "OD Limit" ||
      data.loanType === "CC Limit" ||
      data.loanType === "Dropline OD"
    ) {
      $applicationData.tableLimitEntries =
        $applicationData.tableLimitEntries.filter((_, i) => i !== index);
      findTotalLimit();
    } else {
      $applicationData.tableLoanEntries =
        $applicationData.tableLoanEntries.filter((_, i) => i !== index);
      findObligationsAndPrincipal();
    }
    callApi();
  }

  /////// function for calculate LoanAmount/ principal ////////////////
  function calculateLoanAmount(emi, tenure, annualRate) {
    let monthlyRate = annualRate / 12 / 100;
    if (monthlyRate === 0) return emi * tenure;
    const factor = (1 - Math.pow(1 + monthlyRate, -tenure)) / monthlyRate;
    return Math.round(emi * factor);
  }
  let ObligationsError = "";
  let highestPossibleLoanAmount = 0;
  let errorOfOutstanding = "";

  $: {
    if ($applicationData.allApplicantDetails?.length > 0) {
      if (
        $applicationData.allApplicantDetails[0].totalEMIs >=
        $applicationData.allApplicantDetails[0].monthlyIncome
      ) {
        ObligationsError = $_("existing_loan_information.obligation_error");
      } else {
        ObligationsError = "";
      }

      if (
        $applicationData.totalPrincipalOfLimits > 0 ||
        $applicationData.existingPrincipal > 0
      ) {
        $applicationData.principalOutstanding =
          $applicationData.totalPrincipalOfLimits +
          $applicationData.existingPrincipal;
      } else {
        $applicationData.principalOutstanding = 0;
      }
      if (ObligationsError == "" && dataOfObject) {
        highestPossibleLoanAmount =
          dataOfObject.data?.highestPossibleLoanAmount;
        if (
          highestPossibleLoanAmount < $applicationData.principalOutstanding &&
          highestPossibleLoanAmount > 0
        ) {
          errorOfOutstanding = $_("existing_loan_information.error_outstanding");
        } else {
          errorOfOutstanding = "";
        }
      }
      if ($applicationData) {
        loaderValue = false;
      }
    }
  }

  let filterPrincipalToClose = [];

  function getFilterPrincipalToClose() {
    if ($applicationData.tableLoanEntries.length > 0) {
      let arrayOfPrincipalOutstanding = $applicationData.tableLoanEntries
        .filter((loan) => loan.selectedToClose === "Closed by this loan")
        .map((loan) => loan.principalOutStanding);

      filterPrincipalToClose = [];
      if (arrayOfPrincipalOutstanding.length > 1) {
        arrayOfPrincipalOutstanding = arrayOfPrincipalOutstanding.sort(
          (a, b) => b - a
        );
        let totalValue = arrayOfPrincipalOutstanding
          .map(Number)
          .reduce((sum, val) => sum + val, 0);
       
      }

      let eligibleAmount = highestPossibleLoanAmount;

      arrayOfPrincipalOutstanding.map((item) => {
        if (item < eligibleAmount) {
          filterPrincipalToClose.push(item);
          eligibleAmount = eligibleAmount - item;
        }
      });
    }
  }

  $: {
    if (errorOfOutstanding == "") {
      filterPrincipalToClose = [];
    }

   
  }

  function getErrorOfDeptConsolidation() {
    if (
      !$applicationData.principalOutstanding ||
      $applicationData.principalOutstanding == 0
    ) {
      errorOfDeptConsolidation = $_("existing_loan_information.error_dept_consolidation")
       
    } else {
      errorOfDeptConsolidation = "";
    }
  }
</script>

{#if modal}
  <AlertModal bind:showModal={modal} bind:previousDataIsAvailable bind:dataLost>
    {#if previousDataIsAvailable}
      <p class=" font-Paragraph text-paraFont py-1">
        Your data has been lost on this page. Please go back.
      </p>
      <button
        class=" font-Paragraph text-paraFont px-6 py-1 rounded-full bg-btnBg text-black mt-2"
        on:click={() => {
          window.history.back();
        }}
      >
        Go Back
      </button>
    {:else if dataLost}
      <p class=" font-Paragraph text-paraFont py-1">
        Your data has been lost. Redirecting to the home page.
      </p>
      <button
        class=" font-Paragraph text-paraFont px-6 py-1 rounded-full bg-btnBg text-black mt-2"
        on:click={() => {
          goto("/");
        }}
      >
        Go To Home
      </button>
    {/if}
  </AlertModal>
{/if}

{#if !loaderValue}
  <section
    class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
  >
    {#if $isMobile}
      <div class="flex flex-col justify-center w-full">
        <div
          class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl"
        >
          <FormLogo />
        </div>
        <div
          class="flex flex-col w-full lg:w-11/12 gap-2 px-4 pt-[1rem] justify-center"
        >
          <h2
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("existing_loan_information.title_existing")}
          </h2>

          <div class="flex flex-col gap-2 mt-6">
            <p class="font-FourthHead text-subPara">
                {$_("existing_loan_information.existing_obligation")}
            </p>
            <div class="flex gap-2 relative">
              <p class="font-Paragraph text-leastPara italic">
               {$_("existing_loan_information.desc_existing_obligation")}
              </p>
              <div class=" absolute -left-[2.2rem]">
                <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
              </div>
            </div>
          </div>
          <div class=" mt-[2rem]">
            <div class="space-y-[4rem] w-full">
              {#if $applicationData.loanDetailsInputs?.length > 0}
                {#each $applicationData.loanDetailsInputs as entry, i}
                  <div class="relative">
                    <div class="flex justify-between bg-gray-500 rounded-t-lg">
                      <p
                        class=" bg-gray-200 text-leastMiniFont px-2 py-1 rounded-tl-lg"
                      >
                          {$_("existing_loan_information.entry_detail")}
                      </p>
                    </div>

                    <div
                      class="border-b border-r border-l rounded-b-lg px-2 py-[1.5rem] shadow-sm space-y-[2rem]"
                    >
                      <div class="grid gap-y-6 gap-x-2">
                        <div class="flex flex-col justify-between">
                          <label for="" class="font-FourthHead text-subPara">
                            {$_("existing_loan_information.entry_type")}
                          </label>

                          <div class="w-full relative flex items-center">
                            <div
                              class="h-full flex justify-center items-center w-9 rounded-tl-md rounded-bl-md bg-gray-500"
                            >
                              <img
                                src="/icons/loanBag.svg"
                                alt=""
                                class="w-5"
                              />
                            </div>

                            <select
                              bind:value={entry.loanType}
                              class="w-full border p-2 rounded-tr-md {entry.loanType ===
                              ''
                                ? 'text-gray-400'
                                : ''} rounded-br-md text-leastPara outline-none bg-white"
                              on:change={() => {
                                errorData.loanTypeError = "";
                                validateForm();
                              }}
                            >
                              <option value="" disabled selected hidden
                                >Select Loan Type</option
                              >
                              {#if loanTypeOptions?.length > 0}
                                {#each loanTypeOptions as option}
                                  <option class="text-black" value={option}
                                    >{option}</option
                                  >
                                {/each}
                              {/if}
                            </select>
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.loanTypeError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.loanTypeError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                        <!-- bank name -->
                        <div class="flex flex-col justify-between">
                          <label for="" class="font-FourthHead text-subPara">
                           {$_("existing_loan_information.bank_name")}
                          </label>

                          <div class="w-full relative flex items-center h-full">
                            <div
                              class="h-full flex justify-center items-center w-9 rounded-tl-md rounded-bl-md bg-gray-500"
                            >
                              <img
                                src="/icons/bankIcon.svg"
                                alt=""
                                class="w-5"
                              />
                            </div>

                            <select
                              bind:value={entry.bankName}
                              class="w-full border p-2 rounded-tr-md {entry.bankName ===
                              ''
                                ? 'text-gray-400'
                                : ''} rounded-br-md text-leastPara outline-none bg-white"
                              on:change={() => {
                                errorData.bankNameError = "";
                                validateForm();
                              }}
                            >
                              <option value="" disabled selected hidden
                                >Select Bank</option
                              >
                              {#each Banks as item}
                                <option value={item} class="text-black"
                                  >{item}</option
                                >
                              {/each}
                            </select>
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.bankNameError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.bankNameError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                        <!-- Closure Plan -->
                        <div class="flex flex-col justify-between">
                          <label for="" class="font-FourthHead text-subPara"
                            >{$_("existing_loan_information.closure_plan")}</label
                          >
                          <div class="w-full relative flex items-center">
                            <div
                              class="h-full flex justify-center items-center w-9 rounded-tl-md rounded-bl-md bg-gray-500"
                            >
                              <img src="/icons/check.svg" alt="" class="w-5" />
                            </div>

                            <select
                              bind:value={entry.selectedToClose}
                              class="w-full border p-2 rounded-tr-md {entry.selectedToClose ===
                              ''
                                ? 'text-gray-400'
                                : ''} rounded-br-md text-leastPara outline-none bg-white"
                              on:change={() => {
                                errorData.selectedToCloseError = "";
                                validateForm();
                              }}
                            >
                              <option value="" disabled selected hidden
                                >Select option</option
                              >
                              <option class="text-black" value="By Self">
                                Self-funded (before loan disbursement)
                              </option>

                              <option
                                class="text-black"
                                value="Closed by this loan"
                              >
                                Will be closed by this loan
                              </option>

                              <option class="text-black" value="Keep Running">
                                Continue running as it is
                              </option>
                            </select>
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.selectedToCloseError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.selectedToCloseError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                        {#if entry.loanType == "OD Limit" || entry.loanType == "CC Limit"}
                          <!-- Total Limit -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              > {$_("existing_loan_information.total_limit")}</label
                            >
                            <div class="w-full relative">
                              <div
                                class="h-full flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md bg-gray-500"
                              >
                                <i class="fa-solid fa-indian-rupee-sign"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.totalLimitFormatted}
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                inputmode="numeric"
                                placeholder=" Enter Total Limit"
                                maxlength="13"
                                on:input={(e) => {
                                  const raw = e.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 13);
                                  entry.totalLimit = raw;
                                  entry.totalLimitFormatted = formatIndian(raw);
                                  errorData.limitError = "";
                                  validateForm();
                                }}
                              />
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.limitError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor"
                                  >
                                    {errorData.limitError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>

                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              >{$_(
                              "existing_loan_information.sanction_tenure"
                            )}</label
                            >
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-regular fa-calendar"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.tenure}
                                maxlength="3"
                                inputmode="numeric"
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                on:input={(e) => {
                                  let raw = e.target.value.replace(/\D/g, "");
                                  if (raw.startsWith("0")) raw = raw.slice(1);
                                  entry.tenure = raw.slice(0, 3);
                                  e.target.value = entry.tenure;
                                  errorData.tenureError = "";
                                  validateForm();
                                }}
                              />
                              <span
                                class="absolute top-2 left-10 text-gray-400 text-leastPara transition-all duration-800 pointer-events-none"
                                class:right-3={entry.tenure.length > 0}
                                class:left-10={entry.tenure.length === 0}
                              >
                                {entry.tenure.length > 0
                                  ? entry.tenure == 1
                                    ? "month"
                                    : "months"
                                  : "In months"}
                              </span>
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.tenureError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor mt-1"
                                  >
                                    {errorData.tenureError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>

                          <!-- Interest Rate -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              > {@html $_("existing_loan_information.interest_rate")}
                            </label>
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-solid fa-percent"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.interestRate}
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                inputmode="decimal"
                                placeholder=" Enter interest rate"
                                maxlength="5"
                                on:input={(e) => {
                                  errorData.interestError = "";
                                  validateForm();
                                  let val = e.target.value;

                                  val = val.replace(/[^0-9.]/g, "");

                                  const parts = val.split(".");
                                  if (parts.length > 2) {
                                    parts.length = 2;
                                  }

                                  if (parts.length === 1) {
                                    val = parts[0].slice(0, 2);
                                  } else {
                                    const integer = parts[0].slice(0, 2);
                                    const decimal = parts[1].slice(0, 2);
                                    val = integer + "." + decimal;
                                  }

                                  if (val.length === 3 && !val.includes(".")) {
                                    val = val.slice(0, 2) + "." + val[2];
                                  }

                                  entry.interestRate = val;
                                  e.target.value = val;
                                }}
                              />

                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.interestError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor"
                                  >
                                    {errorData.interestError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>
                        {:else if entry.loanType == "Dropline OD"}
                          <!-- Total Limit -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              > {$_("existing_loan_information.sanction_limit")}</label
                            >
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-solid fa-indian-rupee-sign"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.totalLimitFormatted}
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                placeholder=" Enter Total Limit"
                                inputmode="numeric"
                                maxlength="13"
                                on:input={(e) => {
                                  const raw = e.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 13);
                                  entry.totalLimit = raw;
                                  entry.totalLimitFormatted = formatIndian(raw);
                                  errorData.limitError = "";
                                  validateForm();
                                }}
                              />
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.limitError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor"
                                  >
                                    {errorData.limitError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>

                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              >  {$_(
                              "existing_loan_information.sanction_tenure"
                            )}</label
                            >
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-regular fa-calendar"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.tenure}
                                maxlength="3"
                                inputmode="numeric"
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                on:input={(e) => {
                                  let raw = e.target.value.replace(/\D/g, "");
                                  if (raw.startsWith("0")) raw = raw.slice(1);
                                  entry.tenure = raw.slice(0, 3);
                                  e.target.value = entry.tenure;
                                  errorData.tenureError = "";
                                  validateForm();
                                }}
                              />
                              <span
                                class="absolute top-2 left-10 text-gray-400 text-leastPara transition-all duration-800 pointer-events-none"
                                class:right-3={entry.tenure.length > 0}
                                class:left-10={entry.tenure.length === 0}
                              >
                                {entry.tenure?.length > 0
                                  ? entry.tenure == 1
                                    ? "month"
                                    : "months"
                                  : "In months"}
                              </span>
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.tenureError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor mt-1"
                                  >
                                    {errorData.tenureError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>

                          <!-- Interest Rate -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              > {@html $_("existing_loan_information.interest_rate")}
                            </label>
                            <div class="w-full relative">
                              <div
                                class={`h-full  bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md`}
                              >
                                <i class="fa-solid fa-percent"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.interestRate}
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                placeholder=" Enter interest rate"
                                inputmode="decimal"
                                maxlength="5"
                                on:input={(e) => {
                                  errorData.interestError = "";
                                  validateForm();
                                  let val = e.target.value;

                                  val = val.replace(/[^0-9.]/g, "");

                                  const parts = val.split(".");
                                  if (parts.length > 2) {
                                    parts.length = 2;
                                  }

                                  if (parts.length === 1) {
                                    val = parts[0].slice(0, 2);
                                  } else {
                                    const integer = parts[0].slice(0, 2);
                                    const decimal = parts[1].slice(0, 2);
                                    val = integer + "." + decimal;
                                  }

                                  if (val.length === 3 && !val.includes(".")) {
                                    val = val.slice(0, 2) + "." + val[2];
                                  }

                                  entry.interestRate = val;
                                  e.target.value = val;
                                }}
                              />
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.interestError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor"
                                  >
                                    {errorData.interestError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>
                          <!-- Remianing Limit -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              > {$_(
                              "existing_loan_information.remaining_limit_current"
                            )}</label
                            >
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-solid fa-indian-rupee-sign"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.remainingLimitFormatted}
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                placeholder=" Enter Total Limit"
                                inputmode="numeric"
                                maxlength="13"
                                on:input={(e) => {
                                  const raw = e.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 13);

                                  entry.remainingLimit = raw;
                                  entry.remainingLimitFormatted =
                                    formatIndian(raw);
                                  errorData.remainingLimitError = "";
                                  validateForm();
                                }}
                              />
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.remainingLimitError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor"
                                  >
                                    {errorData.remainingLimitError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>
                          <!-- Remaining Tenure -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              >{$_(
                              "existing_loan_information.remaining_tenure"
                            )}</label
                            >
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-regular fa-calendar"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.remainingTenure}
                                maxlength="3"
                                inputmode="numeric"
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                on:input={(e) => {
                                  let raw = e.target.value.replace(/\D/g, "");
                                  if (raw.startsWith("0")) raw = raw.slice(1);
                                  entry.remainingTenure = raw.slice(0, 3);
                                  e.target.value = entry.tenure;
                                  errorData.remainingTenureError = "";
                                  validateForm();
                                }}
                              />
                              <span
                                class="absolute top-2 left-10 text-gray-400 text-leastPara transition-all duration-800 pointer-events-none"
                                class:right-3={entry.remainingTenure.length > 0}
                                class:left-10={entry.remainingTenure.length ===
                                  0}
                              >
                                {entry.remainingTenure?.length > 0
                                  ? entry.remainingTenure == 1
                                    ? "month"
                                    : "months"
                                  : "In months"}
                              </span>
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.remainingTenureError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor mt-1"
                                  >
                                    {errorData.remainingTenureError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>
                          <!-- Utilized Limit -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              >{$_(
                              "existing_loan_information.utilized_amount"
                            )}</label
                            >
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-solid fa-indian-rupee-sign"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.utilizedAmountFormatted}
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                placeholder=" Enter Total Limit"
                                inputmode="numeric"
                                maxlength="13"
                                on:input={(e) => {
                                  const raw = e.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 13);
                                  entry.utilizedAmount = raw;
                                  entry.utilizedAmountFormatted =
                                    formatIndian(raw);
                                  errorData.utilizedAmountError = "";
                                  validateForm();
                                }}
                              />
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.utilizedAmountError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor"
                                  >
                                    {errorData.utilizedAmountError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>
                        {:else}
                          <!-- EMI -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              >{@html $_("existing_loan_information.emi_monthly")}
                            </label>
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-solid fa-indian-rupee-sign"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.emiFormatted}
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                inputmode="numeric"
                                placeholder=" Enter EMI"
                                maxlength="11"
                                on:input={(e) => {
                                  let raw = e.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 11);
                                  entry.emi = raw;
                                  entry.emiFormatted = formatIndian(raw);
                                  errorData.emiError = "";
                                  validateForm();
                                }}
                              />
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.emiError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor mt-1"
                                  >
                                    {errorData.emiError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>

                          <!-- Remaining Tenure -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              >{$_(
                              "existing_loan_information.remaining_tenure"
                            )}</label
                            >
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-regular fa-calendar"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.tenure}
                                maxlength="3"
                                inputmode="numeric"
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                on:input={(e) => {
                                  let raw = e.target.value.replace(/\D/g, "");
                                  if (raw.startsWith("0")) raw = raw.slice(1);
                                  entry.tenure = raw.slice(0, 3);
                                  e.target.value = entry.tenure;
                                  errorData.tenureError = "";
                                  validateForm();
                                }}
                              />
                              <span
                                class="absolute top-2 left-10 text-gray-400 text-leastPara transition-all duration-800 pointer-events-none"
                                class:right-3={entry.tenure.length > 0}
                                class:left-10={entry.tenure.length === 0}
                              >
                                {entry.tenure.length > 0
                                  ? entry.tenure == 1
                                    ? "month"
                                    : "months"
                                  : "In months"}
                              </span>
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.tenureError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor"
                                  >
                                    {errorData.tenureError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>

                          <!-- Interest rate -->
                          <div class="flex flex-col justify-between">
                            <label for="" class="font-FourthHead text-subPara"
                              >{@html $_("existing_loan_information.interest_rate")}
                            </label>
                            <div class="w-full relative">
                              <div
                                class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                              >
                                <i class="fa-solid fa-percent"></i>
                              </div>
                              <input
                                type="text"
                                bind:value={entry.interestRate}
                                class="w-full border p-2 pl-10 rounded text-leastPara outline-none"
                                placeholder=" Enter interest rate"
                                inputmode="decimal"
                                maxlength="5"
                                on:input={(e) => {
                                  errorData.interestError = "";
                                  validateForm();
                                  let val = e.target.value;

                                  val = val.replace(/[^0-9.]/g, "");
                                  const parts = val.split(".");
                                  if (parts.length > 2) {
                                    parts.length = 2;
                                  }

                                  if (parts.length === 1) {
                                    val = parts[0].slice(0, 2);
                                  } else {
                                    const integer = parts[0].slice(0, 2);
                                    const decimal = parts[1].slice(0, 2);
                                    val = integer + "." + decimal;
                                  }

                                  if (val.length === 3 && !val.includes(".")) {
                                    val = val.slice(0, 2) + "." + val[2];
                                  }

                                  entry.interestRate = val;
                                  e.target.value = val;
                                }}
                              />
                              <div class="absolute -bottom-5 left-0">
                                {#if errorData.interestError}
                                  <p
                                    class="text-leastMiniFont text-dangerColor"
                                  >
                                    {errorData.interestError}
                                  </p>
                                {/if}
                              </div>
                            </div>
                          </div>
                        {/if}
                      </div>
                      {#if entry.interestRate && errorData.interestError == "" && entry.tenure && errorData.tenureError == "" && entry.emi && errorData.emiError == ""}
                        <div class="flex gap-2 relative">
                          <p class=" font-Paragraph text-leastPara italic">
                            Based on your inputs, your approximate <span
                              class="font-FourthHead text-leastPara"
                              >Principal Outstanding</span
                            >
                            is ₹
                            <span
                              class=" font-FourthHead text-leastPara bg-btnBg px-2"
                              >{calculateLoanAmount(
                                entry.emi,
                                entry.tenure,
                                entry.interestRate
                              ).toLocaleString("en-IN")}.</span
                            >
                            If your actual outstanding fluctuates between
                            <span class="font-FourthHead text-leastPara"
                              >₹10,000</span
                            >
                            to
                            <span class="font-FourthHead text-leastPara"
                              >₹20,000</span
                            > from this amount, it's acceptable. However, if it exceeds
                            this range, please recheck your inputs.
                          </p>

                          <div class=" absolute -left-[2.2rem]">
                            <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                          </div>
                        </div>
                      {/if}
                    </div>
                  </div>
                {/each}
              {/if}
            </div>

            {#if ObligationsError == "" && errorOfOutstanding == ""}
              <div class="mt-2 text-end">
                <button
                  on:click={addMore}
                  class={`p-1 rounded transition text-black duration-200 text-para font-Paragraph ${$applicationData.existingFormValid ? "bg-btnBg " : "bg-gray-400"}`}
                >
                  {$_("existing_loan_information.add_more")}
                </button>
              </div>
            {/if}

            {#if ObligationsError && errorOfOutstanding == ""}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-5"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>
                <div>
                  <p class="font-Paragraph text-leastPara italic">
                    {ObligationsError}
                  </p>
                </div>
              </div>
            {:else if errorOfOutstanding}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-5"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>
                <div>
                  <p class="font-Paragraph text-leastPara italic">
                    {errorOfOutstanding}
                  </p>
                  <p class="font-Paragraph text-leastPara italic">
                    Would you like suggestions on which existing loan you could
                    close to move forward with this application? <br />
                    <button
                      on:click={getFilterPrincipalToClose}
                      class=" bg-btnBg font-Paragraph px-2"
                      >Click here to see recommendations.</button
                    >
                  </p>
                </div>
              </div>
            {/if}

            {#if $applicationData.tableLoanEntries?.length > 0}
              <div class="overflow-x-auto mt-5">
                <table class="w-full border border-gray-300 mt-5">
                  <thead class=" font-Paragraph text-leastPara bg-gray-100">
                     <tr>
                    <th class="border border-gray-300 px-2 py-1"> {$_("existing_loan_information.entry_type")}</th>
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.bank_name")}</th>
                    <th class="border border-gray-300 px-2 py-1"
                      >{$_("existing_loan_information.closure_plan")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.EMI_head")}</th>
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.tenure_head")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1"
                      >{$_("existing_loan_information.int_head")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.action_head")}</th>
                  </tr>
                  </thead>
                  <tbody>
                    {#each $applicationData.tableLoanEntries as entry, index}
                      <tr class="font-Paragraph text-leastPara">
                        <td class="border border-gray-300 px-2 py-1">
                          {#if filterPrincipalToClose.length > 0}
                            {#if filterPrincipalToClose.includes(entry.principalOutStanding)}
                              <i class="fa-solid fa-circle-check text-green-500"
                              ></i>
                            {:else}
                              <i class="fa-solid fa-circle-xmark text-dangerColor"
                              ></i>
                            {/if}
                          {/if}
                          {entry.loanType}
                        </td>
                        <td class="border border-gray-300 px-2 py-1"
                          >{entry.bankName}</td
                        >
                        <td class="border border-gray-300 px-2 py-1"
                          >{entry.selectedToClose}</td
                        >
                        <td class="border border-gray-300 px-2 py-1 text-center"
                          >{entry.emiFormatted}</td
                        >
                        <td class="border border-gray-300 px-2 py-1 text-center"
                          >{entry.tenure}</td
                        >
                        <td class="border border-gray-300 px-2 py-1 text-center"
                          >{entry.interestRate}</td
                        >

                        <td
                          class="border border-gray-300 px-2 py-1 text-center"
                        >
                          <div class=" flex justify-between px-2">
                            <button
                              class=" hover:bg-white px-1 rounded-sm"
                              on:click={() => {
                                editData(entry, index);
                              }}
                            >
                              <i class="fa-solid fa-pen-to-square text-btnBg"
                              ></i>
                            </button>
                            <button
                              class=" hover:bg-white px-1 rounded-sm"
                              on:click={() => {
                                deleteData(entry, index);
                              }}
                            >
                              <i class="fa-solid fa-trash text-dangerColor"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    {/each}
                  </tbody>
                </table>
              </div>
            {/if}

            {#if $applicationData.tableLimitEntries?.length > 0}
              <div class="overflow-x-auto mt-5">
                <table class="w-full border border-gray-300 mt-5">
                  <thead class="font-Paragraph text-leastPara bg-gray-100">
                   <tr>
                    <th class="border border-gray-300 px-2 py-1"> {$_("existing_loan_information.entry_type")}</th>
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.bank_name")}</th>
                    <th class="border border-gray-300 px-2 py-1"
                      >{$_("existing_loan_information.closure_plan")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.total_limit")}</th>
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.tenure_head")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1"
                      >{$_("existing_loan_information.int_head")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.action_head")}</th>
                  </tr>
                  </thead>
                  <tbody>
                    {#each $applicationData.tableLimitEntries as entry, index}
                      <tr class="font-Paragraph text-leastPara">
                        <td class="border border-gray-300 px-2 py-1"
                          >{entry.loanType}</td
                        >
                        <td class="border border-gray-300 px-2 py-1"
                          >{entry.bankName}</td
                        >
                        <td class="border border-gray-300 px-2 py-1"
                          >{entry.selectedToClose}</td
                        >
                        <td class="border border-gray-300 px-2 py-1 text-center"
                          >{entry.totalLimitFormatted}</td
                        >
                        <td class="border border-gray-300 px-2 py-1 text-center"
                          >{entry.tenure}</td
                        >
                        <td class="border border-gray-300 px-2 py-1 text-center"
                          >{entry.interestRate}</td
                        >

                        <td
                          class="border border-gray-300 px-2 py-1 text-center"
                        >
                          <div class=" flex justify-between px-2">
                            <button
                              class=" hover:bg-white px-1 rounded-sm"
                              on:click={() => {
                                editData(entry, index);
                              }}
                            >
                              <i class="fa-solid fa-pen-to-square text-btnBg"
                              ></i>
                            </button>
                            <button
                              class=" hover:bg-white px-1 rounded-sm"
                              on:click={() => {
                                deleteData(entry, index);
                              }}
                            >
                              <i class="fa-solid fa-trash text-dangerColor"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    {/each}
                  </tbody>
                </table>
              </div>
            {/if}
            {#if errorOfDeptConsolidation}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-5"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>
                <div>
                  <p class="font-Paragraph text-leastPara italic">
                    {errorOfDeptConsolidation}
                  </p>
                </div>
              </div>
            {/if}
            {#if ($applicationData.tableLoanEntries?.length > 0 || $applicationData.tableLimitEntries?.length > 0) && ObligationsError == "" && errorOfOutstanding == "" && $applicationData.principalOutstanding > 0}
              <NavigationButton bind:loaderValue />
            {:else}
              <div
                class="flex flex-row w-full py-[1.5rem] justify-between gap-4"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={() => {
                    history.back();
                  }}>{$_("back_btn")}</button
                >
                {#if ($applicationData.tableLoanEntries?.length > 0 || $applicationData.tableLimitEntries?.length > 0) && (!$applicationData.principalOutstanding || $applicationData.principalOutstanding == 0)}
                  <button
                    type="button"
                    id="backBtn"
                    on:click={getErrorOfDeptConsolidation}
                    class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                    >{$_("next_btn")}
                  </button>
                {/if}
              </div>
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div
          class="flex flex-col w-full lg:w-11/12 gap-2 pt-[1rem] justify-center"
        >
          <h2
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("existing_loan_information.title_existing")}
          </h2>
        </div>
        <div class="flex flex-col gap-2 mt-6">
          <p class="font-FourthHead text-subParaFont lg:text-paraFont">
            {$_("existing_loan_information.existing_obligation")}
          </p>
          <div class="flex gap-2 relative">
            <p class="font-Paragraph text-minParaFont italic">
              {$_("existing_loan_information.desc_existing_obligation")}
            </p>
            <div class=" absolute -left-[2.2rem]">
              <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
            </div>
          </div>
        </div>
        <div class=" mt-[2rem]">
          <div class="space-y-[4rem] w-full">
            {#if $applicationData.loanDetailsInputs?.length > 0}
              {#each $applicationData.loanDetailsInputs as entry}
                <div class="relative">
                  <div class="flex justify-between bg-gray-500 rounded-t-lg">
                    <p
                      class=" bg-gray-200 text-leastMiniFont px-2 py-1 rounded-tl-lg"
                    >
                      {$_("existing_loan_information.entry_detail")}
                    </p>
                  </div>

                  <div
                    class="border-b border-r border-l rounded-b-lg p-4 py-[1.5rem] shadow-sm space-y-[2rem]"
                  >
                    <div
                      class="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-6"
                    >
                      <div class="flex flex-col justify-between">
                        <label
                          for=""
                          class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                        >
                          {$_("existing_loan_information.entry_type")}
                        </label>

                        <div class="w-full relative flex items-center">
                          <div
                            class="h-full bg-gray-500 flex justify-center items-center w-9 rounded-tl-md rounded-bl-md"
                          >
                            <img src="/icons/loanBag.svg" alt="" class="w-5" />
                          </div>

                          <select
                            bind:value={entry.loanType}
                            class="w-full border p-2 rounded-tr-md {entry.loanType ===
                            ''
                              ? 'text-gray-400'
                              : ''} rounded-br-md text-leastPara outline-none bg-white"
                            on:change={() => {
                              errorData.loanTypeError = "";
                              validateForm();
                            }}
                          >
                            <option value="" disabled selected hidden
                              >Select Loan Type</option
                            >
                            {#if loanTypeOptions?.length > 0}
                              {#each loanTypeOptions as option}
                                <option class="text-black" value={option}
                                  >{option}</option
                                >
                              {/each}
                            {/if}
                          </select>
                          <div class="absolute -bottom-5 left-0">
                            {#if errorData.loanTypeError}
                              <p class="text-leastMiniFont text-dangerColor">
                                {errorData.loanTypeError}
                              </p>
                            {/if}
                          </div>
                        </div>
                      </div>
                      <!-- bank name -->
                      <div class="flex flex-col justify-between">
                        <label
                          for=""
                          class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                        >
                          {$_("existing_loan_information.bank_name")}
                        </label>

                        <div class="w-full relative flex items-center h-full">
                          <div
                            class="h-full bg-gray-500 flex justify-center items-center w-9 rounded-tl-md rounded-bl-md"
                          >
                            <img src="/icons/bankIcon.svg" alt="" class="w-5" />
                          </div>

                          <select
                            class="w-full border p-2 rounded-tr-md {entry.bankName ===
                            ''
                              ? 'text-gray-400'
                              : ''} rounded-br-md text-leastPara outline-none bg-white"
                            bind:value={entry.bankName}
                            on:change={() => {
                              errorData.bankNameError = "";
                              validateForm();
                            }}
                          >
                            <option value="" disabled selected hidden
                              >Select Bank</option
                            >
                            {#each Banks as item}
                              <option value={item} class="text-black"
                                >{item}</option
                              >
                            {/each}
                          </select>
                          <div class="absolute -bottom-5 left-0">
                            {#if errorData.bankNameError}
                              <p class="text-leastMiniFont text-dangerColor">
                                {errorData.bankNameError}
                              </p>
                            {/if}
                          </div>
                        </div>
                      </div>
                      <!-- Closure Plan -->
                      <div class="flex flex-col justify-between">
                        <label
                          for=""
                          class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                        >
                          {$_("existing_loan_information.closure_plan")}</label
                        >
                        <div class="w-full relative flex items-center">
                          <div
                            class="h-full bg-gray-500 flex justify-center items-center w-9 rounded-tl-md rounded-bl-md"
                          >
                            <img src="/icons/check.svg" alt="" class="w-5" />
                          </div>

                          <select
                            bind:value={entry.selectedToClose}
                            class="w-full border p-2 rounded-tr-md {entry.selectedToClose ===
                            ''
                              ? 'text-gray-400'
                              : ''} rounded-br-md text-leastPara outline-none bg-white"
                            on:change={() => {
                              errorData.selectedToCloseError = "";
                              validateForm();
                            }}
                          >
                            <option value="" disabled selected hidden
                              >Select option</option
                            >
                            <option class="text-black" value="By Self">
                              Self-funded (before loan disbursement)
                            </option>

                            <option
                              class="text-black"
                              value="Closed by this loan"
                            >
                              Will be closed by this loan
                            </option>

                            <option class="text-black" value="Keep Running">
                              Continue running as it is
                            </option>
                          </select>
                          <div class="absolute -bottom-5 left-0">
                            {#if errorData.selectedToCloseError}
                              <p class="text-leastMiniFont text-dangerColor">
                                {errorData.selectedToCloseError}
                              </p>
                            {/if}
                          </div>
                        </div>
                      </div>
                      {#if entry.loanType == "OD Limit" || entry.loanType == "CC Limit"}
                        <!-- Total Limit -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                          >
                            {$_("existing_loan_information.total_limit")}</label
                          >
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-solid fa-indian-rupee-sign"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.totalLimitFormatted}
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              placeholder=" Enter Total Limit"
                              inputmode="numeric"
                              maxlength="13"
                              on:input={(e) => {
                                const raw = e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 13);
                                entry.totalLimit = raw;
                                entry.totalLimitFormatted = formatIndian(raw);
                                errorData.limitError = "";
                                validateForm();
                              }}
                            />
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.limitError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.limitError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>

                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                          >
                            {$_(
                              "existing_loan_information.sanction_tenure"
                            )}</label
                          >
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-regular fa-calendar"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.tenure}
                              maxlength="3"
                              inputmode="numeric"
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              on:input={(e) => {
                                let raw = e.target.value.replace(/\D/g, "");
                                if (raw.startsWith("0")) raw = raw.slice(1);
                                entry.tenure = raw.slice(0, 3);
                                e.target.value = entry.tenure;
                                errorData.tenureError = "";
                                validateForm();
                              }}
                            />
                            <span
                              class="absolute top-2 left-10 text-gray-400 text-miniParaFont transition-all duration-800 pointer-events-none"
                              class:right-3={entry.tenure.length > 0}
                              class:left-10={entry.tenure.length === 0}
                            >
                              {entry.tenure?.length > 0
                                ? entry.tenure == 1
                                  ? "month"
                                  : "months"
                                : "In months"}
                            </span>
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.tenureError}
                                <p
                                  class="text-leastMiniFont text-dangerColor mt-1"
                                >
                                  {errorData.tenureError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>

                        <!-- Interest Rate -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                          >
                            {@html $_("existing_loan_information.interest_rate")}
                          </label>
                          <div class="w-full relative">
                            <div
                              class={`h-full  bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md`}
                            >
                              <i class="fa-solid fa-percent"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.interestRate}
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              placeholder=" Enter interest rate"
                              inputmode="decimal"
                              maxlength="5"
                              on:input={(e) => {
                                errorData.interestError = "";
                                validateForm();
                                let val = e.target.value;

                                val = val.replace(/[^0-9.]/g, "");

                                const parts = val.split(".");
                                if (parts.length > 2) {
                                  parts.length = 2;
                                }

                                if (parts.length === 1) {
                                  val = parts[0].slice(0, 2);
                                } else {
                                  const integer = parts[0].slice(0, 2);
                                  const decimal = parts[1].slice(0, 2);
                                  val = integer + "." + decimal;
                                }

                                if (val.length === 3 && !val.includes(".")) {
                                  val = val.slice(0, 2) + "." + val[2];
                                }

                                entry.interestRate = val;
                                e.target.value = val;
                              }}
                            />
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.interestError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.interestError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                      {:else if entry.loanType == "Dropline OD"}
                        <!-- Total Limit -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                          >
                            {$_(
                              "existing_loan_information.sanction_limit"
                            )}</label
                          >
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-solid fa-indian-rupee-sign"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.totalLimitFormatted}
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              placeholder=" Enter Total Limit"
                              inputmode="numeric"
                              maxlength="13"
                              on:input={(e) => {
                                const raw = e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 13);
                                entry.totalLimit = raw;
                                entry.totalLimitFormatted = formatIndian(raw);
                                errorData.limitError = "";
                                validateForm();
                              }}
                            />
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.limitError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.limitError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>

                        <!-- Total Tenure -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                          >
                            {$_(
                              "existing_loan_information.sanction_tenure"
                            )}</label
                          >
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-regular fa-calendar"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.tenure}
                              maxlength="3"
                              inputmode="numeric"
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              on:input={(e) => {
                                let raw = e.target.value.replace(/\D/g, "");
                                if (raw.startsWith("0")) raw = raw.slice(1);
                                entry.tenure = raw.slice(0, 3);
                                e.target.value = entry.tenure;
                                errorData.tenureError = "";
                                validateForm();
                              }}
                            />
                            <span
                              class="absolute top-2 left-10 text-gray-400 text-miniParaFont transition-all duration-800 pointer-events-none"
                              class:right-3={entry.tenure.length > 0}
                              class:left-10={entry.tenure.length === 0}
                            >
                              {entry.tenure?.length > 0
                                ? entry.tenure == 1
                                  ? "month"
                                  : "months"
                                : "In months"}
                            </span>
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.tenureError}
                                <p
                                  class="text-leastMiniFont text-dangerColor mt-1"
                                >
                                  {errorData.tenureError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>

                        <!-- Interest Rate -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                          >
                            {@html $_("existing_loan_information.interest_rate")}
                          </label>
                          <div class="w-full relative">
                            <div
                              class={`h-full  bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md`}
                            >
                              <i class="fa-solid fa-percent"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.interestRate}
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              placeholder=" Enter interest rate"
                              inputmode="decimal"
                              maxlength="5"
                              on:input={(e) => {
                                errorData.interestError = "";
                                validateForm();
                                let val = e.target.value;

                                val = val.replace(/[^0-9.]/g, "");

                                const parts = val.split(".");
                                if (parts.length > 2) {
                                  parts.length = 2;
                                }

                                if (parts.length === 1) {
                                  val = parts[0].slice(0, 2);
                                } else {
                                  const integer = parts[0].slice(0, 2);
                                  const decimal = parts[1].slice(0, 2);
                                  val = integer + "." + decimal;
                                }

                                if (val.length === 3 && !val.includes(".")) {
                                  val = val.slice(0, 2) + "." + val[2];
                                }

                                entry.interestRate = val;
                                e.target.value = val;
                              }}
                            />
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.interestError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.interestError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                        <!-- Remianing Limit -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                          >
                            {$_(
                              "existing_loan_information.remaining_limit_current"
                            )}</label
                          >
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-solid fa-indian-rupee-sign"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.remainingLimitFormatted}
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              placeholder=" Enter Total Limit"
                              inputmode="numeric"
                              maxlength="13"
                              on:input={(e) => {
                                const raw = e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 13);

                                entry.remainingLimit = raw;
                                entry.remainingLimitFormatted =
                                  formatIndian(raw);
                                errorData.remainingLimitError = "";
                                validateForm();
                              }}
                            />
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.remainingLimitError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.remainingLimitError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                        <!-- Remaining Tenure -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                            >{$_(
                              "existing_loan_information.remaining_tenure"
                            )}</label
                          >
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-regular fa-calendar"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.remainingTenure}
                              maxlength="3"
                              inputmode="numeric"
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              on:input={(e) => {
                                let raw = e.target.value.replace(/\D/g, "");
                                if (raw.startsWith("0")) raw = raw.slice(1);
                                entry.remainingTenure = raw.slice(0, 3);
                                e.target.value = entry.tenure;
                                errorData.remainingTenureError = "";
                                validateForm();
                              }}
                            />
                            <span
                              class="absolute top-2 left-10 text-gray-400 text-miniParaFont transition-all duration-800 pointer-events-none"
                              class:right-3={entry.remainingTenure.length > 0}
                              class:left-10={entry.remainingTenure.length === 0}
                            >
                              {entry.remainingTenure?.length > 0
                                ? entry.remainingTenure == 1
                                  ? "month"
                                  : "months"
                                : "In months"}
                            </span>
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.remainingTenureError}
                                <p
                                  class="text-leastMiniFont text-dangerColor mt-1"
                                >
                                  {errorData.remainingTenureError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                        <!-- Utilized Limit -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                            >{$_(
                              "existing_loan_information.utilized_amount"
                            )}</label
                          >
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-solid fa-indian-rupee-sign"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.utilizedAmountFormatted}
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              placeholder=" Enter Total Limit"
                              inputmode="numeric"
                              maxlength="13"
                              on:input={(e) => {
                                const raw = e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 13);
                                entry.utilizedAmount = raw;
                                entry.utilizedAmountFormatted =
                                  formatIndian(raw);
                                errorData.utilizedAmountError = "";
                                validateForm();
                              }}
                            />
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.utilizedAmountError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.utilizedAmountError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                      {:else}
                        <!-- EMI -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                            >{@html $_("existing_loan_information.emi_monthly")}
                          </label>
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-solid fa-indian-rupee-sign"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.emiFormatted}
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              placeholder=" Enter EMI"
                              inputmode="numeric"
                              maxlength="11"
                              on:input={(e) => {
                                let raw = e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 11);
                                entry.emi = raw;
                                entry.emiFormatted = formatIndian(raw);
                                errorData.emiError = "";
                                validateForm();
                              }}
                            />
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.emiError}
                                <p
                                  class="text-leastMiniFont text-dangerColor mt-1"
                                >
                                  {errorData.emiError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>

                        <!-- Remaining Tenure -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                            >{$_(
                              "existing_loan_information.remaining_tenure"
                            )}</label
                          >
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-regular fa-calendar"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.tenure}
                              maxlength="3"
                              inputmode="numeric"
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              on:input={(e) => {
                                let raw = e.target.value.replace(/\D/g, "");
                                if (raw.startsWith("0")) raw = raw.slice(1);
                                entry.tenure = raw.slice(0, 3);
                                e.target.value = entry.tenure;
                                errorData.tenureError = "";
                                validateForm();
                              }}
                            />
                            <span
                              class="absolute top-2 left-10 text-gray-400 text-miniParaFont transition-all duration-800 pointer-events-none"
                              class:right-3={entry.tenure?.length > 0}
                              class:left-10={entry.tenure?.length === 0}
                            >
                              {entry.tenure?.length > 0
                                ? entry.tenure == 1
                                  ? "month"
                                  : "months"
                                : "In months"}
                            </span>
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.tenureError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.tenureError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>

                        <!-- Interest rate -->
                        <div class="flex flex-col justify-between">
                          <label
                            for=""
                            class="font-FifthHead text-minParaFont lg:text-miniParaFont"
                            >{@html $_("existing_loan_information.interest_rate")}
                          </label>
                          <div class="w-full relative">
                            <div
                              class="h-full bg-gray-500 flex px-[1rem] justify-center items-center w-3 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md"
                            >
                              <i class="fa-solid fa-percent"></i>
                            </div>
                            <input
                              type="text"
                              bind:value={entry.interestRate}
                              class="w-full border p-2 pl-10 rounded text-miniParaFont outline-none"
                              placeholder=" Enter interest rate"
                              inputmode="decimal"
                              maxlength="5"
                              on:input={(e) => {
                                errorData.interestError = "";
                                validateForm();
                                let val = e.target.value;

                                val = val.replace(/[^0-9.]/g, "");
                                const parts = val.split(".");
                                if (parts.length > 2) {
                                  parts.length = 2;
                                }

                                if (parts.length === 1) {
                                  val = parts[0].slice(0, 2);
                                } else {
                                  const integer = parts[0].slice(0, 2);
                                  const decimal = parts[1].slice(0, 2);
                                  val = integer + "." + decimal;
                                }

                                if (val.length === 3 && !val.includes(".")) {
                                  val = val.slice(0, 2) + "." + val[2];
                                }

                                entry.interestRate = val;
                                e.target.value = val;
                              }}
                            />
                            <div class="absolute -bottom-5 left-0">
                              {#if errorData.interestError}
                                <p class="text-leastMiniFont text-dangerColor">
                                  {errorData.interestError}
                                </p>
                              {/if}
                            </div>
                          </div>
                        </div>
                      {/if}
                    </div>
                    {#if entry.interestRate && errorData.interestError == "" && entry.tenure && errorData.tenureError == "" && entry.emi && errorData.emiError == ""}
                      <div class="flex gap-2 relative">
                        <p class=" font-Paragraph text-minParaFont italic">
                          Based on your inputs, your approximate <span
                            class="font-FourthHead text-minParaFont"
                            >Principal Outstanding</span
                          >
                          is ₹
                          <span
                            class=" font-FourthHead text-minParaFont bg-btnBg px-2"
                            >{calculateLoanAmount(
                              entry.emi,
                              entry.tenure,
                              entry.interestRate
                            ).toLocaleString("en-IN")}.</span
                          >
                          If your actual outstanding fluctuates between
                          <span class="font-FourthHead text-minParaFont"
                            >₹10,000</span
                          >
                          to
                          <span class="font-FourthHead text-minParaFont"
                            >₹20,000</span
                          > from this amount, it's acceptable. However, if it exceeds
                          this range, please recheck your inputs.
                        </p>

                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    {/if}
                  </div>
                </div>
              {/each}
            {/if}
          </div>
          {#if ObligationsError == "" && errorOfOutstanding == ""}
            <div class="mt-2 text-end">
              <button
                on:click={addMore}
                class={`p-1 rounded transition text-black duration-200 text-para font-Paragraph ${$applicationData.existingFormValid ? "bg-btnBg " : "bg-gray-400"}`}
              >
                {$_("existing_loan_information.add_more")}
              </button>
            </div>
          {/if}
          {#if ObligationsError && errorOfOutstanding == ""}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-5"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>
              <div>
                <p class="font-Paragraph text-miniParaFont italic">
                  {ObligationsError}
                </p>
              </div>
            </div>
          {:else if errorOfOutstanding}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-5"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>
              <div>
                <p class="font-Paragraph text-miniParaFont italic">
                  {errorOfOutstanding}
                </p>
                <p class="font-Paragraph text-miniParaFont italic">
                  Would you like suggestions on which existing loan you could
                  close to move forward with this application? <br />
                  <button
                    on:click={getFilterPrincipalToClose}
                    class=" bg-btnBg font-Paragraph px-2"
                    >Click here to see recommendations.</button
                  >
                </p>
              </div>
            </div>
          {/if}

          {#if $applicationData.tableLoanEntries?.length > 0}
            <div class="overflow-x-auto mt-5">
              <table class="w-full border border-gray-300 mt-5">
                <thead class="font-FifthHead text-minParaFont bg-gray-100">
                  <tr>
                    <th class="border border-gray-300 px-2 py-1"> {$_("existing_loan_information.entry_type")}</th>
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.bank_name")}</th>
                    <th class="border border-gray-300 px-2 py-1"
                      >{$_("existing_loan_information.closure_plan")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.EMI_head")}</th>
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.tenure_head")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1"
                      >{$_("existing_loan_information.int_head")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.action_head")}</th>
                  </tr>
                </thead>
                <tbody>
                  {#each $applicationData.tableLoanEntries as entry, index}
                    <tr class="font-Paragraph text-miniParaFont">
                      <td class="border border-gray-300 px-2 py-1">
                        {#if filterPrincipalToClose.length > 0}
                          {#if filterPrincipalToClose.includes(entry.principalOutStanding)}
                            <i class="fa-solid fa-circle-check text-green-500"
                            ></i>
                          {:else}
                            <i class="fa-solid fa-circle-xmark text-dangerColor"
                            ></i>
                          {/if}
                        {/if}
                        {entry.loanType}
                      </td>
                      <td class="border border-gray-300 px-2 py-1"
                        >{entry.bankName}</td
                      >
                      <td class="border border-gray-300 px-2 py-1"
                        >{entry.selectedToClose}</td
                      >
                      <td class="border border-gray-300 px-2 py-1 text-center"
                        >{entry.emiFormatted}</td
                      >
                      <td class="border border-gray-300 px-2 py-1 text-center"
                        >{entry.tenure}</td
                      >
                      <td class="border border-gray-300 px-2 py-1 text-center"
                        >{entry.interestRate}</td
                      >

                      <td class="border border-gray-300 px-2 py-1 text-center">
                        <div class=" flex justify-between px-2">
                          <button
                            class=" hover:bg-white px-1 rounded-sm"
                            on:click={() => {
                              editData(entry, index);
                            }}
                          >
                            <i class="fa-solid fa-pen-to-square text-btnBg"></i>
                          </button>
                          <button
                            class=" hover:bg-white px-1 rounded-sm"
                            on:click={() => {
                              deleteData(entry, index);
                            }}
                          >
                            <i class="fa-solid fa-trash text-dangerColor"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          {/if}

          {#if $applicationData.tableLimitEntries?.length > 0}
            <div class="overflow-x-auto mt-5">
              <table class="w-full border border-gray-300 mt-5">
                <thead class="font-FifthHead text-minParaFont bg-gray-100">
                  <tr>
                    <th class="border border-gray-300 px-2 py-1"> {$_("existing_loan_information.entry_type")}</th>
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.bank_name")}</th>
                    <th class="border border-gray-300 px-2 py-1"
                      >{$_("existing_loan_information.closure_plan")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.total_limit")}</th>
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.tenure_head")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1"
                      >{$_("existing_loan_information.int_head")}</th
                    >
                    <th class="border border-gray-300 px-2 py-1">{$_("existing_loan_information.action_head")}</th>
                  </tr>
                </thead>
                <tbody>
                  {#each $applicationData.tableLimitEntries as entry, index}
                    <tr class="font-Paragraph text-miniParaFont">
                      <td class="border border-gray-300 px-2 py-1"
                        >{entry.loanType}</td
                      >
                      <td class="border border-gray-300 px-2 py-1"
                        >{entry.bankName}</td
                      >
                      <td class="border border-gray-300 px-2 py-1"
                        >{entry.selectedToClose}</td
                      >
                      <td class="border border-gray-300 px-2 py-1 text-center"
                        >{entry.totalLimitFormatted}</td
                      >
                      <td class="border border-gray-300 px-2 py-1 text-center"
                        >{entry.tenure}</td
                      >
                      <td class="border border-gray-300 px-2 py-1 text-center"
                        >{entry.interestRate}</td
                      >

                      <td class="border border-gray-300 px-2 py-1 text-center">
                        <div class=" flex justify-between px-2">
                          <button
                            class=" hover:bg-white px-1 rounded-sm"
                            on:click={() => {
                              editData(entry, index);
                            }}
                          >
                            <i class="fa-solid fa-pen-to-square text-btnBg"></i>
                          </button>
                          <button
                            class=" hover:bg-white px-1 rounded-sm"
                            on:click={() => {
                              deleteData(entry, index);
                            }}
                          >
                            <i class="fa-solid fa-trash text-dangerColor"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          {/if}
          {#if errorOfDeptConsolidation}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-5"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>
              <div>
                <p class="font-Paragraph text-miniParaFont italic">
                  {errorOfDeptConsolidation}
                </p>
              </div>
            </div>
          {/if}
          {#if ($applicationData.tableLoanEntries?.length > 0 || $applicationData.tableLimitEntries?.length > 0) && ObligationsError == "" && errorOfOutstanding == "" && $applicationData.principalOutstanding > 0}
            <NavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
              <button
                type="button"
                id="backBtn"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                on:click={() => {
                  history.back();
                }}>{$_("back_btn")}</button
              >
              {#if ($applicationData.tableLoanEntries?.length > 0 || $applicationData.tableLimitEntries?.length > 0) && (!$applicationData.principalOutstanding || $applicationData.principalOutstanding == 0)}
                <button
                  type="button"
                  id="backBtn"
                  on:click={getErrorOfDeptConsolidation}
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  >{$_("next_btn")}
                </button>
              {/if}
            </div>
          {/if}
        </div>
      </div>
    {/if}
  </section>
{:else}
  <div class="flex flex-col items-center justify-center h-screen">
    <Loader />
  </div>
{/if}

<style>
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    margin: 0;
  }
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }
</style>
