<script>
  import "../../app.css";
  import { onMount } from "svelte";
  import Button from "./Button.svelte";
  import { Banks } from "$lib/data/BankName";
  import CalculatorModelApply from "./CalculatorModelApply.svelte";
  import { ToWords } from "to-words";
  import { fly, slide } from "svelte/transition";
  import { goto } from "$app/navigation";
  import CompaireCalculatorResult from "./CompaireCalculatorResult.svelte";
  import CurrencyFormateInput from "./CurrencyFormateInput.svelte";
  import Select from "./Select.svelte";

  // remove the first element from banks and add No preference
  Banks.shift();
  Banks.unshift("No preference");
  
  const toWords = new ToWords();

  const creditScoreRanges = [
    { min: 0, max: 600, value: 0 },
    { min: 650, max: 699, value: 1 },
    { min: 700, max: 729, value: 2 },
    { min: 730, max: 749, value: 3 },
    { min: 750, max: 779, value: 4 },
    { min: 780, max: 799, value: 5 },
    { min: 800, max: 900, value: 6 },
  ];

  let scrollFunctionCall = false;

  let loanIsFor = [
    { value: 1, title: "It's just me", name: "Myself (Primary applicant)" },
  ];

  let loanType = [
    { loanName: "Home Loan", ROI: "Home Loan" },
    { loanName: "LAP(Loan Against Property)", ROI: "LAP" },
    { loanName: "Plot Loan", ROI: "Plot Loan" },
    { loanName: "Personal Loan", ROI: "Personal Loan" },
    { loanName: "Business Loan", ROI: "Business Loan" },
    { loanName: "Professional Loan", ROI: "Professional Loan " },
  ];
  export let selectedLoanType = "Personal Loan";
  let selectedLoanROI = "Personal Loan";
  if (selectedLoanType) {
    selectedLoanROI = selectedLoanType;
  }

  function loanTypeFunction() {
    validateInput();
    selectedLoanROI = selectedLoanType;
    if (selectedLoanType == "Business Loan") {
      applicantCustomData[0].occupation = "Self-employed(Businessman)";
    } else if (selectedLoanType == "Professional Loan") {
      selectedLoanROI = "Professional Loan ";
      applicantCustomData[0].occupation = "Self-employed(Professional)";
    }
  }
  let selectedApplicants = 1;

  function monthlyIncomeValidation(income, index) {
    let monthlyIncome = income;
    let minMonthlyIncome = 25_000;
    let maxMonthlyIncome = 10_00_00_000;
    if (monthlyIncome < minMonthlyIncome) {
      applicantCustomError[index].monthlyIncome =
        " Enter minimum amount of ₹25,000";
    } else if (monthlyIncome > maxMonthlyIncome) {
      applicantCustomError[index].monthlyIncome =
        " Enter minimum amount of ₹ 10,00,00,000";
    }
  }

  function otherEmiValidation(income, emi, index) {
    let otherEmi = emi;
    let monthlyIncome = income;
    if (otherEmi < 0) {
      applicantCustomError[index].otherEmi = "Enter a valid EMI";
    } else if (otherEmi > monthlyIncome * 0.5) {
      applicantCustomError[index].otherEmi =
        "Value should not be more than 50% of your monthly income";
    }
  }

  let loanTerms = 4;
  let loanTermsError = "";

  function findMaxAge(occuption, age, index) {
    let ageValue = age;
    let occuptionValue = occuption;
    let maxAge = 65;
    if (occuptionValue === "Employed(Government)") {
      maxAge = 65;
      if (ageValue > maxAge) {
        applicantCustomError[index].age = "Age should not be more than 64 yr.";
      } else if (ageValue < 18) {
        applicantCustomError[index].age = "Age should not be less than 18 yr.";
      }
    } else if (occuptionValue === "Employed(Private)") {
      maxAge = 60;
      if (ageValue > maxAge) {
        applicantCustomError[index].age = "Age should not be more than 59 yr.";
      } else if (ageValue < 18) {
        applicantCustomError[index].age = "Age should not be less than 18 yr.";
      }
    } else if (occuptionValue === "Self-employed(Businessman)") {
      maxAge = 70;
      if (ageValue > maxAge) {
        applicantCustomError[index].age = "Age should not be more than 69 yr.";
      } else if (ageValue < 18) {
        applicantCustomError[index].age = "Age should not be less than 18 yr.";
      }
    }
  }
  let defaultData = {
    fullNameOfApplicant: "mk",
    existingRoleOfPerson:
      "Loan repayment and having name on the property papers",
    title: "Mr.",
    Age: {
      Years: 21,
      Month: 0,
    },
    EmploymentType: "",
    dateOfBirth: "2/2/1999",
    monthlyIncome: 0,

    monthlyOtherIncome: 0,
    ODfacilityBank: "Select bank name",
    ODRunning: "No",
    totalEMIs: 0,
    otherMonthlyEMI: 0,
    CreditCardLimit: 0,
    agreeOfCreditLimit: true,
    creditScore: 2,
  };
  let coApplicant = {
    fullNameOfApplicant: "mk",
    existingRoleOfPerson:
      "Loan repayment and having name on the property papers",
    title: "Mr.",
    Age: {
      Years: 21,
      Month: 0,
    },
    EmploymentType: "",
    dateOfBirth: "2/2/1999",
    monthlyIncome: 0,
    RelationWithPrimary: "",
    monthlyOtherIncome: 0,
    ODfacilityBank: "Select bank name",
    ODRunning: "No",
    totalEMIs: 0,
    otherMonthlyEMI: 0,
    CreditCardLimit: 0,
    agreeOfCreditLimit: true,
    creditScore: 2,
  };
  let allApplicantDetails = [];

  let allBankData = [{}];

  let loadedBankCardData = [];
  function checkEmptyValues(array) {
    return array.every((obj) =>
      Object.values(obj).every((value) => value === "")
    );
  }

  async function calculateEligblity() {
    allBankData = [];
    allApplicantDetails = [];
    for (let i = 0; i < applicantCustomData.length; i++) {
      if (i == 0) {
        allApplicantDetails = [...allApplicantDetails, defaultData];
        allApplicantDetails[i].monthlyIncome =
          applicantCustomData[i].monthlyIncome;
        allApplicantDetails[i].Age = {
          Years: applicantCustomData[i].age,
          Month: 0,
        };
        allApplicantDetails[i].EmploymentType =
          applicantCustomData[i].occupation;
        if(allApplicantDetails[i].EmploymentType == "Employed(Government)" || allApplicantDetails[i].EmploymentType == "Employed(Private)"){
            allApplicantDetails[i].totalGrossIncome =  applicantCustomData[i].monthlyIncome;
        }
        allApplicantDetails[i].totalEMIs = applicantCustomData[i].otherEmi;
        allApplicantDetails[i].creditScore = applicantCustomData[i].creditScore;
      } else if (i > 0) {
        allApplicantDetails = [...allApplicantDetails, coApplicant];
        allApplicantDetails[i].monthlyIncome =
          applicantCustomData[i].monthlyIncome;
        allApplicantDetails[i].Age = {
          Years: applicantCustomData[i].age,
          Month: 0,
        };
        allApplicantDetails[i].EmploymentType =
          applicantCustomData[i].occupation;
        if(allApplicantDetails[i].EmploymentType == "Employed(Government)" || allApplicantDetails[i].EmploymentType == "Employed(Private)"){
            allApplicantDetails[i].totalGrossIncome =  applicantCustomData[i].monthlyIncome;
        }  
        allApplicantDetails[i].totalEMIs = applicantCustomData[i].otherEmi;
        allApplicantDetails[i].creditScore = applicantCustomData[i].creditScore;
        allApplicantDetails[i].RelationWithPrimary =
          applicantCustomData[i].relationShip;
      }
    }

    let applicationData = { allApplicantDetails };
    applicationData.mortgageYear = loanTerms;
    applicationData.propertyIdentified = "No";
    applicationData.LoanType = "New Loan";
    applicationData.sanctionType = "Based On Eligibility";
    applicationData.typeOfROI = selectedLoanROI;
    applicationData.LoanName = selectedLoanType;
    applicationData.calculator = "Calculator";

    try {
      const response = await fetch("/api/offerCalculation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(applicationData),
      });

      if (response.ok) {
        let data = await response.json();
        allBankData = await data.data.BankCardData;
        let index = allBankData.findIndex(
          (bank) => bank.BankName === selectedItem
        );

        if (index >= 0) {
          allBankData.unshift(allBankData[index]);
          allBankData.splice(index + 1, 1);
        }
        loadedBankCardData = allBankData;
      } else {
        ////console.log('Failed to update value');
      }
    } catch (error) {
      ////console.log('Error:');
    }
    clearFilter = [...allBankData];
  }

  let SelectedBankName = "";
  let sortByBank = "";
  let clearFilter;
  function filterBanks() {
    if (sortByBank != "") {
      allBankData = loadedBankCardData;
      if (sortByBank == "Decreasing interest rate") {
        allBankData = allBankData.sort(
          (a, b) => b.InterestRate - a.InterestRate
        );
      } else if (sortByBank == "Increasing interest rate") {
        allBankData = allBankData.sort(
          (a, b) => a.InterestRate - b.InterestRate
        );
      } else if (sortByBank == "Maximum loan amount") {
        allBankData = allBankData.sort(
          (a, b) =>
            (a.SanctionAmount > 0 ? a.SanctionAmount : a.LoanEligibility) -
            (b.SanctionAmount > 0 ? b.SanctionAmount : b.LoanEligibility)
        );
      } else if (sortByBank == "Minimum loan amount") {
        allBankData = allBankData.sort(
          (a, b) =>
            (b.SanctionAmount > 0 ? b.SanctionAmount : b.LoanEligibility) -
            (a.SanctionAmount > 0 ? a.SanctionAmount : a.LoanEligibility)
        );
      } else if (sortByBank == "GOV") {
        allBankData = allBankData.filter(
          (item) => item.Classification == "GOV"
        );
      } else if (sortByBank == "PVT") {
        allBankData = allBankData.filter(
          (item) => item.Classification == "PVT"
        );
      } else if (sortByBank == "NBFC") {
        allBankData = allBankData.filter(
          (item) => item.Classification == "NBFC"
        );
      }
    } else if (sortByBank == "Filter Criteria") {
      allBankData = [...clearFilter];
    } else if (SelectedBankName) {
      allBankData = loadedBankCardData;
      if (
        SelectedBankName.toLowerCase() == "sbi" ||
        SelectedBankName.toLowerCase() == "sb"
      ) {
        allBankData = allBankData.filter(
          (item) => item.BankName == "State Bank of India"
        );
      } else if (
        SelectedBankName.toLowerCase() == "pnb" ||
        SelectedBankName.toLowerCase() == "pn"
      ) {
        allBankData = allBankData.filter(
          (item) =>
            item.BankName == "Punjab National Bank" ||
            item.BankName == "PNB Housing Finance"
        );
      } else {
        allBankData = allBankData.filter((item) =>
          item.BankName.toLowerCase().includes(SelectedBankName.toLowerCase())
        );
      }
    } else {
      allBankData = loadedBankCardData;
    }
  }

  let applicantCustomData = [
    {
      occupation: "Employed(Government)",
      age: "25",
      monthlyIncome: 35000,
      otherEmi: 0,
      creditScore: 3,
      relationShip: "Primary",
    },
  ];
  let applicantCustomError = [
    {
      occupation: "",
      age: "",
      monthlyIncome: "",
      otherEmi: "",
      creditScore: "",
      relationShip: "",
    },
  ];

  let headingError = [{ value: "" }];
  function scrollFunction() {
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
  function validateInput() {
    allBankData = [];
    let maxAvailableTenure = 0;
    for (let i = 0; i < applicantCustomData.length; i++) {
      if (applicantCustomData[i].age == "") {
        applicantCustomError[i].age = "Age is required";

        headingError[i].value = "error";
      } else if (applicantCustomData[i].age) {
        let maxAge = 65;
        if (applicantCustomData[i].occupation === "Employed(Government)") {
          maxAge = 65;
        } else if (applicantCustomData[i].occupation === "Employed(Private)") {
          maxAge = 60;
        } else if (
          applicantCustomData[i].occupation === "Self-employed(Businessman)"
        ) {
          maxAge = 70;
        } else if (
          applicantCustomData[i].occupation === "Self-employed(Professional)"
        ) {
          maxAge = 70;
        }

        if (Number(applicantCustomData[i].age) < 18) {
          applicantCustomError[i].age = "Enter the age greater than 18";
        } else if (Number(applicantCustomData[i].age) > maxAge) {
          applicantCustomError[i].age = `Enter the age less than ${maxAge}`;
        }

        if (maxAvailableTenure < maxAge - Number(applicantCustomData[i].age)) {
          maxAvailableTenure = maxAge - Number(applicantCustomData[i].age);
        }
      }
      if (applicantCustomData[i].monthlyIncome == "") {
        applicantCustomError[i].monthlyIncome = "Monthly Income is required";

        headingError[i].value = "error";
      }
      if (applicantCustomData[i].occupation == "") {
        applicantCustomError[i].occupation = "Occupation is required";
      }
      if (applicantCustomData[i].creditScore == "") {
        applicantCustomError[i].creditScore = "Credit Score is required";

        headingError[i].value = "error";
      }

      if (typeof applicantCustomData[i].otherEmi == "string") {
        applicantCustomError[i].otherEmi = "Other EMI is required";
      }

      applicantCustomError = [...applicantCustomError];
      headingError = [...headingError];
    }
    if (checkEmptyValues(applicantCustomError)) {
      if (maxAvailableTenure > 5) {
        maxAvailableTenure = 5;
        if (loanTerms <= 0) {
          loanTermsError = "Loan tenure is required";
          headingError[0].value = "error";
          headingError = [...headingError];
        } else if (loanTerms > maxAvailableTenure) {
          loanTermsError = `You are eligible for a maximum tenure of ${maxAvailableTenure} years.`;
          headingError[0].value = "error";
          headingError = [...headingError];
        }
      } else {
        if (loanTerms <= 0) {
          loanTermsError = "Loan tenure is required";
          headingError[0].value = "error";
          headingError = [...headingError];
        } else if (loanTerms > maxAvailableTenure) {
          loanTermsError = `You are eligible for a maximum tenure of ${maxAvailableTenure} years.`;
          headingError[0].value = "error";
          headingError = [...headingError];
        }
      }
      if (loanTermsError == "") {
        headingError.forEach((item) => (item.value = ""));
        calculateEligblity();
        if (scrollFunctionCall) {
          scrollFunction();
          scrollFunctionCall = false;
        }
      }
    }
  }

  function toggleDetails(index) {
    headingError[index].value = "";
    headingError = [...headingError];
    applicantCustomData = applicantCustomData.map((item, i) => ({
      ...item,
      showDetails: i === index ? !item.showDetails : false,
    }));
  }
  onMount(() => {
    calculateEligblity();
    loanTypeFunction();
  });
  let showModal = false;

  let calculatorName = "Eligibility Calculator";
  let bankData = [];
  function applyFunction(value) {

    let data = value;

    bankData = [
      {
        BankName: data.BankName,

        LoanEligibility: (
          Math.round(data.LoanEligibility / 1000) * 1000
        ).toLocaleString("en-IN"),
        Emi: Math.round(data.LoanEMI).toLocaleString("en-IN"),
        Tenure: data.LoanTenure / 12,
        InterestRate: data.InterestRate,
      },
    ];

    showModal = true;
  }
  // ///////// compare multiple banks ///////////////

  let comparisonArray = [];
  let compareView = false;

  let selectedIndex = [];
  function comparisonFunction(bankNameData, index) {
    const bankExists = comparisonArray.some((bankGroup) =>
      bankGroup.some((bank) => bank.BankName == bankNameData)
    );

    if (!bankExists && comparisonArray?.length < 3) {
      let tempBank = allBankData.filter(
        (item) => item.BankName == bankNameData
      );
      comparisonArray = [...comparisonArray, tempBank];
      selectedIndex = [...selectedIndex, index];
    } else {
      if (bankExists) {
        let indexTemp = comparisonArray.findIndex(
          (item) => item.BankName == bankNameData
        );

        let deletedIndex = selectedIndex.findIndex((item) => item == index);
        comparisonArray.splice(indexTemp, 1);
        selectedIndex.splice(deletedIndex, 1);
        comparisonArray = [...comparisonArray];
        selectedIndex = [...selectedIndex];
      } else {
        alert(
          "You may include a maximum of three banks and minimum two banks , please."
        );
      }
    }
  }
  $: {
    if (comparisonArray.length == 0) {
      selectedIndex = [];
    }
  }
  function deleteCard(index) {
    comparisonArray.splice(index, 1);
    selectedIndex.splice(index, 1);
    comparisonArray = [...comparisonArray];
    selectedIndex = [...selectedIndex];
  }
  let closeCompareFeild = false;
  let firstApplicantShow = true;
  let maximumAvailableLoanTenure = 0;
  $: {
    if (applicantCustomData.length > 0) {
      let maxEligibleAge = 65;
      let filteredAge = [];

      for (let i = 0; i < applicantCustomData.length; i++) {
        if (applicantCustomData[i].age) {
          maxEligibleAge = 65;
          if (applicantCustomData[i].occupation === "Employed(Government)") {
            maxEligibleAge = 65;
          } else if (
            applicantCustomData[i].occupation === "Employed(Private)"
          ) {
            maxEligibleAge = 60;
          } else if (
            applicantCustomData[i].occupation === "Self-employed(Businessman)"
          ) {
            maxEligibleAge = 70;
          }

          if (maxEligibleAge - applicantCustomData[i].age > 5) {
            filteredAge.push(5);
          } else {
            filteredAge.push(maxEligibleAge - applicantCustomData[i].age);
          }
        }

        maximumAvailableLoanTenure = Math.max(...filteredAge);
      }
    }

    if (
      loanTerms > maximumAvailableLoanTenure &&
      maximumAvailableLoanTenure >= 1
    ) {
      loanTerms = maximumAvailableLoanTenure;
    } else if (maximumAvailableLoanTenure <= 0) {
      loanTerms = 0;
    }
  }
  // $: {
  //   if (selectedLoanType == "Business Loan") {
  //     applicantCustomData[0].occupation = selectBusinessOccupation;
  //     applicantCustomError[0].occupation = "";
  //   } else if (selectedLoanType == "Professional Loan") {
  //     applicantCustomData[0].occupation = selectProfessionalOccupation;
  //     applicantCustomError[0].occupation = "";
  //   }
  // }
  let mobileLoan,
    mobileLoan1,
    mobileLoan2 = false;
  let selectedItem = "No preference";
  function changedata() {
    allBankData = [];
  }
</script>

<section class="">
  {#if showModal}
    <CalculatorModelApply
      bind:open={showModal}
      bind:calculatorName
      bind:bankData
      bind:userData={applicantCustomData}
    />
  {/if}
  <div class="grid justify-center md:gap-[2rem]">
    <div class="flex flex-col lg:grid lg:grid-cols-2 gap-4 lg:gap-[2rem]">
      <div
        class="relative grid  bg-[#f4f4f4] py-6 px-3 pb-[2rem] shadow-md "
      >
        <div class="grid gap-4">
          <div class="hidden md:grid md:grid-cols-2 gap-2">
            <div>
              <p class="font-FourthHead text-minParaFont lg:text-paraFont mb-2">
                Loan type
              </p>

              <Select
                selectId="unsecuredLoan"
                classFont="border border-black font-Paragraph  text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                chevronColor="text-black "
                options={[
                  "Home Loan",
                  "LAP(Loan Against Property)",
                  "Plot Loan",
                  "Personal Loan",
                  "Business Loan",
                  "Professional Loan",
                ]}
                onChange={() => {
                  changedata()
                  loanTypeFunction();
                }}
                bind:selectedValue={selectedLoanType}
              />
            </div>
            <div>
              <p class="font-FourthHead text-minParaFont lg:text-paraFont mb-2">
                This loan is for
              </p>

              <Select
                selectId="loanIsFor"
                classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                chevronColor="text-black"
                nestedOptions={loanIsFor}
                bind:selectedValue={selectedApplicants}
              />
            </div>
          </div>

          <details
            open
            class="md:hidden border-b border-borderColor"
            on:toggle={() => (mobileLoan = !mobileLoan)}
          >
            <summary
              class="flex items-center justify-between p-4 bg-black cursor-pointer"
            >
              <span class="text-white font-SubPara">Loan details</span>
              <i
                class={`fa-solid fa-angle-down text-white text-paraFont transition-transform duration-300 ${mobileLoan ? "rotate-180" : "rotate-0"}`}
              ></i>
            </summary>
            {#if mobileLoan}
              <div
                class="grid grid-cols-2 gap-2 py-5 px-1"
                in:slide={{ duration: 600 }}
                out:slide={{ duration: 400 }}
              >
                <div>
                  <p
                    class="font-FourthHead text-minParaFont lg:text-paraFont mb-2"
                  >
                    Loan type
                  </p>

                  <Select
                    selectId="unsecuredLoan"
                    classFont="border border-black font-Paragraph  text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                    optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                    chevronColor="text-black "
                    options={[
                      "Home Loan",
                      "LAP(Loan Against Property)",
                      "Plot Loan",
                      "Personal Loan",
                      "Business Loan",
                      "Professional Loan",
                    ]}
                    onChange={() => {
                      changedata
                      loanTypeFunction();
                    }}
                    bind:selectedValue={selectedLoanType}
                  />
                </div>
                <div>
                  <p
                    class="font-FourthHead text-minParaFont lg:text-paraFont mb-2"
                  >
                    This loan is for
                  </p>

                  <Select
                    selectId="loanIsFor"
                    classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                    optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                    chevronColor="text-black"
                    nestedOptions={loanIsFor}
                    bind:selectedValue={selectedApplicants}
                  />
                </div>
              </div>
            {/if}
          </details>
        </div>
        <div class="hidden md:block">
        {#each applicantCustomData as item, i}
          <div class=" py-2">
            <div id="details-{i}" class="grid border-b border-gray-500">
              <div
                class="my-4 font-FifthHead text-paraFont flex items-center gap-2"
              >
                <span
                  on:click={() => {
                    firstApplicantShow = !firstApplicantShow;
                  }}
                  class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-darkColor"
                >
                  <i
                    class={`fa-solid ${firstApplicantShow ? "fa-minus" : "fa-plus"} text-center text-white`}
                  ></i>
                </span>
                <span
                  class=" {headingError[i].value == 'error'
                    ? 'text-dangerColor'
                    : ''} ">{loanIsFor[i].name}</span
                >
              </div>
            </div>
            {#if firstApplicantShow}
              <div class="grid my-4 gap-4 grid-cols-2">
                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Occupation
                    </p>

                    {#if selectedLoanType == "Business Loan"}
                      <Select
                        selectId="occupations"
                        classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                        chevronColor="text-black"
                        options={["Self-employed(Businessman)"]}
                        bind:selectedValue={applicantCustomData[i].occupation}
                      />
                    {:else if selectedLoanType == "Professional Loan"}
                      <Select
                        selectId="occupations"
                        classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                        chevronColor="text-black"
                        on:change={() => {
                          applicantCustomError[i].occupation = "";
                        }}
                        options={["Self-employed(Professional)"]}
                        bind:selectedValue={applicantCustomData[i].occupation}
                      />
                    {:else if selectedLoanType == "Personal Loan"}
                      <Select
                        selectId="occupations"
                        classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                        chevronColor="text-black"
                        on:change={() => {
                          changedata();
                          applicantCustomError[i].occupation = "";
                        }}
                        nestedOptions={[
                          { title: "Govt. Job", value: "Employed(Government)" },
                          { title: "Private Job", value: "Employed(Private)" },
                        ]}
                        bind:selectedValue={applicantCustomData[i].occupation}
                      />
                    {/if}
                  </div>
                  {#if applicantCustomError[i].occupation != ""}
                    <p class="text-xs text-dangerColor">
                      {applicantCustomError[i].occupation}
                    </p>
                  {/if}
                </div>
                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Age
                    </p>
                    <div
                      class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont"
                    >
                      <input
                        type="number"
                        on:wheel={(event) => event.currentTarget.blur()}
                        bind:value={applicantCustomData[i].age}
                        on:input={() => {
                          applicantCustomError[i].age = "";
                          changedata();
                        }}
                        on:change={() => {
                          findMaxAge(
                            applicantCustomData[i].occupation,
                            applicantCustomData[i].age,
                            i
                          );
                        }}
                        placeholder="Enter age"
                        class="w-full pt-2 pl-2 pb-2 pr-0 outline-none"
                      />
                      <p class="p-2">years</p>
                    </div>
                  </div>
                  {#if applicantCustomError[i].age != ""}
                    <p class="text-dangerColor text-xs">
                      {applicantCustomError[i].age}
                    </p>
                  {/if}
                </div>

                <div class="relative pb-2">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Monthly Income
                    </p>
                    <CurrencyFormateInput
                        bind:inputsValue={
                          applicantCustomData[i].monthlyIncome
                        }
                        onInput={() => {
                          changedata()
                          applicantCustomError[i].monthlyIncome = "";
                        }}
                        onChange={() => {
                          monthlyIncomeValidation(
                            applicantCustomData[i].monthlyIncome,
                            i
                          );
                        }}
                    />
                  </div>
                  <div class="absolute">
                    {#if applicantCustomError[i].monthlyIncome != ""}
                      <p class="text-dangerColor text-xs">
                        {applicantCustomError[i].monthlyIncome}
                      </p>
                    {:else if applicantCustomData[i].monthlyIncome > 0}
                      <p class=" text-black text-xs px-3">
                        {toWords.convert(applicantCustomData[i].monthlyIncome)}
                      </p>
                    {/if}
                  </div>
                </div>
                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Other EMIs <span
                        class="font-Paragraph text-minParaFont"
                        >(Monthly)</span
                      >
                    </p>
                    <CurrencyFormateInput
                      bind:inputsValue={applicantCustomData[i].otherEmi}
                      onInput={() => {
                        changedata()
                        applicantCustomError[i].otherEmi = "";
                      }}
                      onChange={() => {
                        otherEmiValidation(
                          applicantCustomData[i].monthlyIncome,
                          applicantCustomData[i].otherEmi,
                          i
                        );
                      }}
                    />
                  </div>
                  {#if applicantCustomError[i].otherEmi != ""}
                    <p class="text-dangerColor text-xs">
                      {applicantCustomError[i].otherEmi}
                    </p>
                  {:else if applicantCustomData[i].otherEmi > 0}
                    <p class=" text-black text-xs px-3">
                      {toWords.convert(applicantCustomData[i].otherEmi)}
                    </p>
                  {/if}
                </div>

                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Credit Score
                    </p>

                    <Select
                      selectId="creditScore"
                      classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                      optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                      chevronColor="text-black"
                      nestedOptions={[
                        { title: "NO CIBIL", value: 0 },
                        { title: "650 - 699", value: 1 },
                        { title: "700 - 729", value: 2 },
                        { title: "730 - 749", value: 3 },
                        { title: "750 - 779", value: 4 },
                        { title: "780 - 799", value: 5 },
                        { title: "More than 800", value: 6 },
                      ]}
                      onChange={() => {
                        changedata();
                        applicantCustomError[i].creditScore = "";
                      }}
                      bind:selectedValue={applicantCustomData[i].creditScore}
                      selectedTitle={"730 - 749"}
                    />
                  </div>
                  {#if applicantCustomError[i].creditScore != ""}
                    <p class="text-dangerColor text-xs">
                      {applicantCustomError[i].creditScore}
                    </p>
                  {/if}
                </div>
              </div>
            {/if}
          </div>
        {/each}
        </div>

        <details class="md:hidden border-b border-borderColor"
        on:toggle={() => (mobileLoan1 = !mobileLoan1)}
      >
        <summary
          class="flex items-center justify-between p-4 bg-black cursor-pointer"
        >
          <span class="text-white font-SubPara">Applicant details</span>
          <i
            class={`fa-solid fa-angle-down text-white text-paraFont transition-transform duration-300 ${mobileLoan1 ? "rotate-180" : "rotate-0"}`}
          ></i>
        </summary>
        {#if mobileLoan1}
        <div in:slide={{ duration: 600 }} out:slide={{ duration: 400 }}>
          {#each applicantCustomData as item, i}
          <div class=" py-2">
            <div id="details-{i}" class="grid border-b border-gray-500">
              <div
                class="my-4 font-FifthHead text-paraFont flex items-center gap-2"
              >
                <span
                  on:click={() => {
                    firstApplicantShow = !firstApplicantShow;
                  }}
                  class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-darkColor"
                >
                  <i
                    class={`fa-solid ${firstApplicantShow ? "fa-minus" : "fa-plus"} text-center text-white`}
                  ></i>
                </span>
                <span
                  class=" {headingError[i].value == 'error'
                    ? 'text-dangerColor'
                    : ''} ">{loanIsFor[i].name}</span
                >
              </div>
            </div>
            {#if firstApplicantShow}
              <div class="grid my-4 gap-4 grid-cols-2">
                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Occupation
                    </p>

                    {#if selectedLoanType == "Business Loan"}
                      <Select
                        selectId="occupations"
                        classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                        chevronColor="text-black"
                        options={["Self-employed(Businessman)"]}
                        bind:selectedValue={applicantCustomData[i].occupation}
                      />
                    {:else if selectedLoanType == "Professional Loan"}
                      <Select
                        selectId="occupations"
                        classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                        chevronColor="text-black"
                        on:change={() => {
                          applicantCustomError[i].occupation = "";
                        }}
                        options={["Self-employed(Professional)"]}
                        bind:selectedValue={applicantCustomData[i].occupation}
                      />
                    {:else if selectedLoanType == "Personal Loan"}
                      <Select
                        selectId="occupations"
                        classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                        chevronColor="text-black"
                        on:change={() => {
                          changedata();
                          applicantCustomError[i].occupation = "";
                        }}
                        nestedOptions={[
                          { title: "Govt. Job", value: "Employed(Government)" },
                          { title: "Private Job", value: "Employed(Private)" },
                        ]}
                        bind:selectedValue={applicantCustomData[i].occupation}
                      />
                    {/if}
                  </div>
                  {#if applicantCustomError[i].occupation != ""}
                    <p class="text-xs text-dangerColor">
                      {applicantCustomError[i].occupation}
                    </p>
                  {/if}
                </div>
                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Age
                    </p>
                    <div
                      class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont"
                    >
                      <input
                        type="number"
                        on:wheel={(event) => event.currentTarget.blur()}
                        bind:value={applicantCustomData[i].age}
                        on:input={() => {
                          applicantCustomError[i].age = "";
                          changedata();
                        }}
                        on:change={() => {
                          findMaxAge(
                            applicantCustomData[i].occupation,
                            applicantCustomData[i].age,
                            i
                          );
                        }}
                        placeholder="Enter age"
                        class="w-full pt-2 pl-2 pb-2 pr-0 outline-none"
                      />
                      <p class="p-2">years</p>
                    </div>
                  </div>
                  {#if applicantCustomError[i].age != ""}
                    <p class="text-dangerColor text-xs">
                      {applicantCustomError[i].age}
                    </p>
                  {/if}
                </div>

                <div class="relative pb-2">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Monthly Income
                    </p>
                    <CurrencyFormateInput
                      bind:inputsValue={
                        applicantCustomData[i].monthlyIncome
                      }
                      onInput={() => {
                        changedata()
                        applicantCustomError[i].monthlyIncome = "";
                      }}
                      onChange={() => {
                        monthlyIncomeValidation(
                          applicantCustomData[i].monthlyIncome,
                          i
                        );
                      }}
                    />
                  </div>
                  <div class="absolute">
                    {#if applicantCustomError[i].monthlyIncome != ""}
                      <p class="text-dangerColor text-xs">
                        {applicantCustomError[i].monthlyIncome}
                      </p>
                    {:else if applicantCustomData[i].monthlyIncome > 0}
                      <p class=" text-black text-xs px-3">
                        {toWords.convert(applicantCustomData[i].monthlyIncome)}
                      </p>
                    {/if}
                  </div>
                </div>
                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Other EMIs <span
                        class="font-Paragraph text-minParaFont"
                        >(Monthly)</span
                      >
                    </p>
                     <CurrencyFormateInput
                        bind:inputsValue={applicantCustomData[i].otherEmi}
                        onInput={() => {
                          changedata()
                          applicantCustomError[i].otherEmi = "";
                        }}
                        onChange={() => {
                          otherEmiValidation(
                            applicantCustomData[i].monthlyIncome,
                            applicantCustomData[i].otherEmi,
                            i
                          );
                        }}
                    />
                  </div>
                  {#if applicantCustomError[i].otherEmi != ""}
                    <p class="text-dangerColor text-xs">
                      {applicantCustomError[i].otherEmi}
                    </p>
                  {:else if applicantCustomData[i].otherEmi > 0}
                    <p class=" text-black text-xs px-3">
                      {toWords.convert(applicantCustomData[i].otherEmi)}
                    </p>
                  {/if}
                </div>

                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Credit Score
                    </p>

                    <Select
                      selectId="creditScore"
                      classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                      optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                      chevronColor="text-black"
                      nestedOptions={[
                        { title: "NO CIBIL", value: 0 },
                        { title: "650 - 699", value: 1 },
                        { title: "700 - 729", value: 2 },
                        { title: "730 - 749", value: 3 },
                        { title: "750 - 779", value: 4 },
                        { title: "780 - 799", value: 5 },
                        { title: "More than 800", value: 6 },
                      ]}
                      onChange={() => {
                        changedata();
                        applicantCustomError[i].creditScore = "";
                      }}
                      bind:selectedValue={applicantCustomData[i].creditScore}
                      selectedTitle={"730 - 749"}
                    />
                  </div>
                  {#if applicantCustomError[i].creditScore != ""}
                    <p class="text-dangerColor text-xs">
                      {applicantCustomError[i].creditScore}
                    </p>
                  {/if}
                </div>
              </div>
            {/if}
          </div>
        {/each}
        </div>

        {/if}
        </details>

        {#if maximumAvailableLoanTenure > 1}
          <div class="hidden md:block">
            <div class=" pt-3 grid grid-cols-2 gap-2">
              <div class=" ">
                <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                  Loan Terms <span
                    class="font-Paragraph text-minParaFont"
                    >(in years)</span
                  >
                </p>

                <Select
                  selectId="loanTerm"
                  classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  options={Array.from(
                    { length: maximumAvailableLoanTenure },
                    (_, i) => i + 1
                  )}
                  bind:selectedValue={loanTerms}
                  onChange={() => {
                    changedata();
                    loanTermsError = "";
                  }}
                />
              </div>
              <div>
                <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                  Any preferred bank
                </p>
                <Select
                  selectId="preferredBank"
                  classFont="font-Paragraph border border-black text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  options={Banks}
                  bind:selectedValue={selectedItem}
                  onChange={() => {
                    changedata();
                  }}
                />
              </div>
              {#if loanTermsError}
                <p class=" text-xs text-dangerColor">{loanTermsError}</p>
              {/if}
            </div>
          </div>
          <details
            on:toggle={() => (mobileLoan2 = !mobileLoan2)}
            class="md:hidden border-b border-borderColor"
          >
            <summary
              class="flex items-center justify-between p-4 bg-black cursor-pointer"
            >
              <span class="text-white font-SubPara">Loan terms</span>
              <i
                class={`fa-solid fa-angle-down text-white text-paraFont transition-transform duration-300 ${mobileLoan2 ? "rotate-180" : "rotate-0"}`}
              ></i>
            </summary>
            {#if mobileLoan2}
              
           
            <div
              class=""
              in:slide={{ duration: 600 }}
              out:slide={{ duration: 400 }}
            >
              <div class=" py-5 px-1 grid grid-cols-2 gap-2">
                <div class=" ">
                  <p class="font-FourthHead text-minParaFont py-1">
                    Loan Terms <br> <span
                      class="font-Paragraph text-minParaFont "
                      >(in years)</span
                    >
                  </p>

                  <Select
                    selectId="loanTerm"
                    classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                    optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                    chevronColor="text-black"
                    options={Array.from(
                      { length: maximumAvailableLoanTenure },
                      (_, i) => i + 1
                    )}
                    bind:selectedValue={loanTerms}
                    onChange={() => {
                      changedata();
                      loanTermsError = "";
                    }}
                  />
                </div>
                <div>
                  <p class="font-FourthHead text-minParaFont py-1">
                    Any preferred bank <br />
                    <span class="font-Paragraph text-minParaFont"
                      >(not compulsory)</span
                    >
                  </p>
                  <Select
                    selectId="preferredBank"
                    classFont="font-Paragraph border border-black text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                    optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                    chevronColor="text-black"
                    options={Banks}
                    bind:selectedValue={selectedItem}
                    onChange={() => {
                      changedata();
                    }}
                  />
                </div>
                {#if loanTermsError}
                  <p class=" text-xs text-dangerColor">{loanTermsError}</p>
                {/if}
              </div>
            </div>
            {/if}
          </details>
        {/if}
        <div class="pt-2 flex justify-center">
          <button
            class="h-fit w-full rounded-full border px-6 py-2 font-Paragraph text-minParaFont md:text-paraFont hover:opacity-90 md:w-auto bg-btnBg"
            on:click={() => {
              scrollFunctionCall = true;
              validateInput();
            }}>Calculate</button
          >
        </div>
        <!-- <div
          class="absolute -bottom-5 left-1/2 z-10 block h-10 w-10 -translate-x-1/2 rotate-45 transform bg-[#f4f4f4] md:hidden"
        ></div> -->
      </div>
      
        <div
          id="resultView"
          class="bg-dividerColor p-[1rem] flex flex-col gap-[2rem]"
        >
          <div class="grid grid-cols-2 gap-4 lg:gap-[4rem] justify-between">
            <div class=" flex flex-col gap-2">
              <p
                class="font-Paragraph lg:font-FifthHead text-minParaFont lg:text-subParaFont text-black"
              >
                Filter
              </p>
              <div class="flex items-center bg-underlineBg">
                <div class="flex items-center justify-center px-2">
                  <i class="fa-solid fa-magnifying-glass"></i>
                </div>

                <Select
                  selectId="filter"
                  classFont="font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  placeholder="Filter criteria"
                  nestedOptions={[
                    { value: "Filter Criteria", title: "Clear Filter" },
                    {
                      value: "Decreasing interest rate",
                      title: "Decreasing interest rate",
                    },
                    {
                      value: "Increasing interest rate",
                      title: "Increasing interest rate",
                    },
                    {
                      value: "Minimum loan amount",
                      title: "Decreasing loan amount",
                    },
                    {
                      value: "Maximum loan amount",
                      title: "Increasing loan amount",
                    },
                    { value: "GOV", title: "Filter Government Banks" },
                    { value: "PVT", title: "Filter Private Banks" },
                    { value: "NBFC", title: "Filter NBFC Banks" },
                  ]}
                  onChange={() => {
                    (SelectedBankName = ""), filterBanks();
                  }}
                  bind:selectedValue={sortByBank}
                />
              </div>
            </div>
            <div class="  flex flex-col gap-2">
              <p
                class="font-Paragraph lg:font-FifthHead text-minParaFont lg:text-subParaFont text-black"
              >
                Search Bank Name
              </p>
              <div class="flex items-center bg-underlineBg">
                <div class="flex items-center justify-center px-2">
                  <i class="fa-solid fa-filter"></i>
                </div>
                <input
                  bind:value={SelectedBankName}
                  on:input={() => {
                    (sortByBank = ""), filterBanks();
                  }}
                  class="w-full p-2 font-FifthHead text-minParaFont outline-none"
                  placeholder="Search Bank Name"
                  type="text"
                />
              </div>
            </div>
          </div>

          <div
            class="flex h-[35rem] md:h-[40rem] flex-col items-center gap-4 overflow-y-scroll"
          >
            {#if allBankData.length > 0}
              {#each allBankData as item, i}
                {#if item.LoanEligibility > 1000}
                  <div
                    class="flex w-full flex-col gap-0 bg-white border border-black p-2 text-black backdrop-blur-xl relative"
                  >
                    <div class="w-full flex flex-col gap-4 md:gap-[2rem] p-2">
                      <div
                        class="flex w-full justify-between mx-auto items-center h-full gap-2"
                      >
                        <div
                          class="h-[2.5rem] bg-[#F3F4F6] w-[6rem] flex justify-center items-center p-2"
                        >
                          <img
                            class="h-full"
                            src={item.BankLogo}
                            alt="bank-logo"
                          />
                        </div>
                        <div>
                          <button
                            on:click={() => {
                               goto("/get-started/how-can-we-help")
                            }}
                            class="bg-btnBg px-[1rem] py-2 rounded-full font-Paragraph text-minParaFont"
                            >Go Beyond Estimates <br> Reveal Exact Bank Offers</button
                          >
                        </div>
                      </div>

                      <div
                        class="grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-4 mt-2"
                      >
                        
                        <div   class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md" >
                          <div class="flex flex-col gap-1 md:gap-2">
                            <div class="flex justify-between items-center">
                              <p
                                class="font-Paragraph text-minParaFont"
                              >
                                Sanctioned Amount
                              </p>
                              <img
                                src="/pngs/marketAnalysis.png"
                                alt="market-icon"
                                class="h-[1rem] hidden md:block"
                              />
                            </div>

                            <div class="flex flex-col md:gap-1">
                              <p
                                class="font-FourthHead text-subParaFont lg:text-paraFont text-[#3e61bc] text-wrap"
                              >
                                
                              ₹&nbsp{(
                                Math.round(item.LoanEligibility / 1000) * 1000
                              ).toLocaleString("en-IN")}/-
                               
                              </p>
                             
                            </div>
                          </div>
                        </div>

                       
                        <div
                        class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md"
                      >
                        <div class="flex flex-col gap-1 md:gap-2">
                          <div class="flex justify-between items-center">
                            <p
                              class="font-Paragraph text-minParaFont"
                            >
                              EMI Estimate
                            </p>
                            <img
                              src="/pngs/calendar.png"
                              alt="market-icon"
                              class="h-[1rem] hidden md:block"
                            />
                          </div>
                          <div class="flex flex-col md:gap-1">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont text-wrap"
                            >
                            ₹&nbsp{Math.round(item.LoanEMI).toLocaleString(
                              "en-IN"
                            )}/-
                            </p>
                           
                          </div>
                        </div>
                      </div>

                       
                        <div
                          class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md"
                        >
                          <div class="flex flex-col gap-1 md:gap-2">
                            <div class="flex justify-between items-center">
                              <p
                                class="font-Paragraph text-minParaFont"
                              >
                                Interest Rate
                              </p>
                              <img
                                src="/pngs/percentage.png"
                                alt="market-icon"
                                class="h-[1rem] hidden md:block"
                              />
                            </div>
                            <div class="flex flex-col md:gap-1">
                              <p
                                class="font-FourthHead text-subParaFont lg:text-paraFont text-wrap"
                              >
                              {item.InterestRate} % p.a
                                
                              </p>
                              
                            </div>
                          </div>
                        </div>

                       
                        <div
                          class=" flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md"
                        >
                          <div class="flex flex-col gap-1 md:gap-2">
                            <div class="flex justify-between items-center">
                              <p
                                class="font-Paragraph text-minParaFont"
                              >
                                Tenure
                              </p>
                              <img
                                src="/pngs/calendar.png"
                                alt="market-icon"
                                class="h-[1rem] hidden md:block"
                              />
                            </div>
                            <div class="flex flex-col md:gap-1">
                              <p
                                class="font-FourthHead text-subParaFont lg:text-paraFont text-wrap"
                              >
                              {item.LoanTenure / 12} years
                               
                              </p>
                             
                            </div>
                          </div>
                        </div>
                      </div>

                      <div
                        class="w-full border border-gray-200 border-dashed"
                      ></div>

                      <div class=" grid md:grid-cols-2 gap-1 md:gap-2">
                        <div class="md:order-1 order-2">
                          {#if allBankData.length >= 5 && comparisonArray?.length < 3}
                            <div class="px-2 py-3">
                              {#if selectedIndex.some((item) => item == i)}
                                <div class=" flex gap-1">
                                  <button
                                    type="button"
                                    class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FourthHead md:text-subParaFont"
                                    on:click={() => {
                                      comparisonFunction(item.BankName, i);
                                    }}
                                    ><span>
                                      <i
                                        class="fa-solid fa-check-square text-btnBg"
                                      ></i></span
                                    >
                                    Add to compare
                                  </button>
                                </div>
                              {:else}
                                <div class=" flex gap-1">
                                  <button
                                    type="button"
                                    class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FourthHead md:text-subParaFont"
                                    on:click={() => {
                                      comparisonFunction(item.BankName, i);
                                    }}
                                  >
                                    <span
                                      ><i
                                        class="fa-regular fa-square border-iconColor"
                                      ></i></span
                                    >
                                    Add to compare
                                  </button>
                                </div>
                              {/if}
                            </div>
                          {/if}
                        </div>
                      </div>
                    </div>
                  </div>
                {/if}
              {/each}
            {:else}
              <div
                id="resultView"
                class=" grid items-center justify-center gap-2 h-full bg-darkColor p-[2rem]"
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
            {/if}
          </div>
        </div>
      
    </div>

    <div
      class="flex flex-col md:grid md:grid-cols-2 gap-2 md:gap-[2rem] md:flex-row"
    >
      <div
        class="flex flex-col items-center justify-center gap-4 border border-borderColor p-[2rem]"
      >
        <p class="font-FourthHead text-miniSubHead md:text-minSubHead text-center">
          Help us improve our calculator
        </p>
        <button
          on:click={() => {
            goto("/complaint-compliment#feedback");
          }}
          class=" font-Paragraph text-subParaFont bg-btnBg px-6 py-2 rounded-full"
        >
          Click here</button
        >
      </div>

      <div class="grid gap-[2rem] border border-borderColor p-[2rem]">
        <div class="grid gap-4 md:mt-[1.5rem]">
          <p class="font-ThirdHead text-miniHeadFont">
            Why apply for conditional pre-approval?
          </p>
          <p class="font-FifthHead text-minParaFont md:text-minParaFont">
            Get conditional pre-approval so you can confidently find your
            property. Chat to one of our lenders or start your application
            online in 10 minutes.
          </p>
        </div>
        <div class="grid gap-4">
          <div class="grid gap-2">
            <p class="font-FourthHead text-miniSubHead md:text-minSubHead">
              What you'll get
            </p>
            <ul
              class="ml-[2rem] list-disc font-FifthHead text-minParaFont md:text-minParaFont"
            >
              <li class="">A tailored interest rate when you speak to us</li>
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
          <div class="grid gap-2">
            <div class="xl:2/5 w-full sm:w-4/5 lg:w-3/5">
              <Button btnName="Book an appointment" link="/appointment" />
            </div>
            <div class="xl:w-3/5">
              <Button
                btnName="Check conditional approval"
                link="/get-started/how-can-we-help"
                btnBorder="#E3E3E3"
                btnColor="#ffcc00"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  {#if comparisonArray?.length > 0}
    <div class="w-full left-0 mx-auto fixed bottom-0 z-40">
      <div
        transition:fly={{ y: 200, duration: 1000 }}
        class=" mx-4 px-3 py-2 bg-dividerColor border h-auto"
      >
        <button
          on:click={() => {
            comparisonArray = [];
            selectedIndex = [];
          }}
          class="float-end bg-white text-black md:px-2 px-1 ml-1 rounded"
        >
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="flex justify-center pb-3">
          {#if comparisonArray.length < 2}
            <p class="font-FifthHead md:text-paraFont text-center text-xs">
              You can compare offers from 3 banks; Add more..
            </p>
          {:else if comparisonArray.length < 3 && comparisonArray.length == 2}
            <p class="font-FifthHead md:text-paraFont text-center text-xs">
              You can add one more, if you wish
            </p>
          {/if}
        </div>
        <div class="md:block">
          <div class="flex flex-wrap justify-center xl:px-8 gap-2 md:gap-3">
            {#each comparisonArray as item, itemIndex}
              {#each item as val, index}
                <div
                  class="max-w-sm w-[30%] md:w-1/4 text-xs md:text-lg md:p-3 p-1 bg-white border border-gray-200 rounded shadow dark:border-gray-700"
                >
                  <div class="flex justify-between">
                    <div
                      class="shadow-sm shadow-mainBg/50 bg-mainBg w-full flex justify-center p-1 border-t-0 relative h-full"
                    >
                      <img
                        class="h-[1rem] md:h-[1.5rem]"
                        src={val.BankLogo}
                        alt="bankLogo"
                        loading="lazy"
                      />
                    </div>
                    <button
                      on:click={() => {
                        deleteCard(itemIndex);
                      }}
                      class="float-end bg-btnBg text-black md:px-2 px-1 rounded"
                    >
                      <i class="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                  <p
                    class="font-SubPara text-minParaFont text-gray-500 dark:text-gray-400 text-center md:block hidden"
                  >
                    Bank's Name: <span class="font-FifthHead text-subParaFont"
                      >{val.BankName}</span
                    >
                  </p>
                </div>
              {/each}
            {/each}
          </div>
        </div>
        {#if comparisonArray?.length > 1}
          <div class="md:py-3 py-1 flex justify-center mt-3 md:mt-0">
            <button
              on:click={() => {
                compareView = !compareView;
              }}
              class=" bg-btnBg text-minParaFont text-black py-1 md:py-2 md:px-[2rem] px-4 rounded-full font-Paragraph text-minParaFont md:text-subParaFont"
            >
              Compare
            </button>
          </div>
        {/if}
      </div>
    </div>
  {/if}

  {#if compareView}
    <CompaireCalculatorResult
      CalculatorName="eligibilityCalculator"
      bind:compareBankName={comparisonArray}
      bind:compareView
      bind:closeComponent={closeCompareFeild}
    />
  {/if}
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
    background: #ffcc00;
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

  /* toggle the links */
  .nav-menu {
    position: relative;
    list-style: none;
  }

  .nav-item {
    position: relative;
    cursor: pointer;
    padding-bottom: 5px;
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

  .nav-item-active .underline {
    width: 100%;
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
  canvas {
    margin: auto;
  }
</style>
