<script>
  import "../../app.css";
  import { onMount } from "svelte";
  import Button from "./Button.svelte";
  import CalculatorModelApply from "./CalculatorModelApply.svelte";
  import { applicationData } from "$lib/store/stores";
  import { goto } from "$app/navigation";
  import { fly } from "svelte/transition";
  import CompaireCalculatorResult from "./CompaireCalculatorResult.svelte";
  import { ToWords } from "to-words";
  import Select from "./Select.svelte";
  import { Banks } from "$lib/data/BankName";
  import CurrencyFormateInput from "./CurrencyFormateInput.svelte";
  // remove the first element from banks and add No preference
  Banks.shift();
  Banks.unshift("No preference");

  const toWords = new ToWords();
  let isMobile = false;

  let scrollFunctionCall = false;
  let selectedItem = "No preference";
  let loanIsFor = [
    { value: 1, title: "It's just me", name: "Myself (Primary applicant)" },
    { value: 2, title: "There's two of us", name: "Second Applicant" },
    {
      value: 3,
      title: "There's three of us",
      name: "Third Applicant",
    },
    { value: 4, title: "There's four of us", name: "Fourth Applicant" },
  ];

  const family = ["Spouse", "Father", "Mother", "Brother", "Son", "Daughter"];
  let selectedApplicants = 1;
  $: {
    if (selectedApplicants >= 2) {
      loanIsFor[0].name = "Primary Applicant";
    } else {
      loanIsFor[0].name = "Myself (Primary applicant)";
    }
  }
  let loanTypeValue = "Home Loan";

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

  let loanTerms = 20;
  let loanTermsError = "";
  // Validate if the user's age is appropriate for all types of occupations in our scenario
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

  // function findMaxAge(occupation, age, index) {
  //   const ageLimits = {
  //     "Employed(Government)": 65,
  //     "Employed(Private)": 60,
  //     "Self-employed(Businessman)": 70,
  //   };

  //   const maxAge = ageLimits[occupation];
  //   const minAge = 18;

  // if (!applicantCustomError[index]) applicantCustomError[index] = {};

  // if (maxAge) {
  //   if (age > maxAge) {
  //     applicantCustomError[index].age =
  //       `Age should not be more than ${maxAge-1} yr.`;
  //   } else if (age < minAge) {
  //     applicantCustomError[index].age =
  //       `Age should not be less than ${minAge} yr.`;
  //   }
  // }
  // }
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

  let suggestionsOfPersonalLoan = "No";
  let withPlData = [];

  async function calculateEligblity() {
    allBankData = [];
    withPlData = [];
    allApplicantDetails = [];
    for (let i = 0; i < applicantCustomData.length; i++) {
      if (i == 0) {
        allApplicantDetails = [...allApplicantDetails, defaultData];
        allApplicantDetails[i].monthlyIncome =
          applicantCustomData[i].monthlyIncome +
          Math.round(applicantCustomData[i].otherMonthlyIncome * 0.5);
        allApplicantDetails[i].Age = {
          Years: applicantCustomData[i].age,
          Month: 0,
        };
        allApplicantDetails[i].EmploymentType =
          applicantCustomData[i].occupation;
        if(allApplicantDetails[i].EmploymentType == "Employed(Government)" || allApplicantDetails[i].EmploymentType == "Employed(Private)"){
            allApplicantDetails[i].totalGrossIncome =  applicantCustomData[i].monthlyIncome + Math.round(applicantCustomData[i].otherMonthlyIncome * .5);
        } 
        allApplicantDetails[i].totalEMIs = applicantCustomData[i].otherEmi;
        allApplicantDetails[i].creditScore = applicantCustomData[i].creditScore;
      } else if (i > 0) {
        allApplicantDetails = [...allApplicantDetails, coApplicant];
        allApplicantDetails[i].monthlyIncome =
          applicantCustomData[i].monthlyIncome +
          Math.round(applicantCustomData[i].otherMonthlyIncome * 0.5);
        allApplicantDetails[i].Age = {
          Years: applicantCustomData[i].age,
          Month: 0,
        };
        allApplicantDetails[i].EmploymentType =
          applicantCustomData[i].occupation;

        if(allApplicantDetails[i].EmploymentType == "Employed(Government)" || allApplicantDetails[i].EmploymentType == "Employed(Private)"){
            allApplicantDetails[i].totalGrossIncome =  applicantCustomData[i].monthlyIncome + Math.round(applicantCustomData[i].otherMonthlyIncome * .5);
        } 
        allApplicantDetails[i].totalEMIs = applicantCustomData[i].otherEmi;
        allApplicantDetails[i].creditScore = applicantCustomData[i].creditScore;
        allApplicantDetails[i].RelationWithPrimary =
          applicantCustomData[i].relationShip;
      }
    }
    let applicationData = { allApplicantDetails };
    applicationData.mortgageYear = loanTerms;
    applicationData.deposit = applicantCustomData[0].downPayment;
    applicationData.propertyIdentified = "No";
    applicationData.LoanType = "New Loan";
    applicationData.sanctionType = "Based On Downpayment";
    applicationData.typeOfROI = "(HL/Construction/Plot+Construction/Plot)";
    applicationData.withPersonalLoan = suggestionsOfPersonalLoan;
    applicationData.LoanName = "Home Loan";
    applicationData.calculator = "Calculator";
    let index;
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
        // console.log(allBankData,"allBanksData");

        index = allBankData.findIndex((bank) => bank.BankName === selectedItem);

        if (index >= 0) {
          let selectedBank = allBankData[index];
          allBankData.splice(index, 1);

          allBankData.unshift(selectedBank);
        }
        loadedBankCardData = allBankData;
      } else {
      }
    } catch (error) {}


    applicationData.withPersonalLoan = "Yes";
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
        withPlData = await data.data.BankCardData;
        // console.log(withPlData,"withPlData");

        if (index >= 0) {
          let selectedBank = withPlData[index];
          withPlData.splice(index, 1);

          withPlData.unshift(selectedBank);

        }
      } else {
      }
    } catch (error) {}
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
      monthlyIncome: 75000,
      otherEmi: 0,
      creditScore: 3,
      otherMonthlyIncome: 0,
      relationShip: "Primary",
      downPayment: 20_00_000,
    },
  ];
  let applicantCustomError = [
    {
      occupation: "",
      age: "",
      monthlyIncome: "",
      otherEmi: "",
      creditScore: "",
      otherMonthlyIncome: "",
      relationShip: "",
      downPayment: "",
    },
  ];
  // function addApplicants() {
  //   if (selectedApplicants > applicantCustomData.length) {
  //     for (let i = applicantCustomData.length; i < selectedApplicants; i++) {
  //       applicantCustomError = [
  //         ...applicantCustomError,
  //         {
  //           occupation: "",
  //           age: "",
  //           monthlyIncome: "",
  //           otherEmi: "",
  //           creditScore: "",
  //           otherMonthlyIncome: "",
  //           relationShip: "",
  //         },
  //       ];
  //       applicantCustomData = [
  //         ...applicantCustomData,
  //         {
  //           occupation: "",
  //           age: "",
  //           monthlyIncome: "",
  //           otherEmi: "",
  //           creditScore: "",
  //           otherMonthlyIncome: 0,
  //           relationShip: "",
  //         },
  //       ];
  //       headingError = [...headingError, { value: "" }];
  //     }
  //   } else if (selectedApplicants < applicantCustomData.length) {
  //     for (
  //       let i = applicantCustomData.length - 1;
  //       i >= selectedApplicants;
  //       i--
  //     ) {
  //       applicantCustomData.splice(i, 1);
  //       applicantCustomError.splice(i, 1);
  //       headingError.splice(i, 1);
  //     }

  //     applicantCustomError = [...applicantCustomError];
  //     applicantCustomData = [...applicantCustomData];
  //     headingError = [...headingError];
  //   }
  // }
  function addApplicants() {
    // for add new applicant
    while (applicantCustomData.length < selectedApplicants) {
      applicantCustomData.push({
        occupation: "",
        age: "",
        monthlyIncome: "",
        otherEmi: "",
        creditScore: "",
        otherMonthlyIncome: 0,
        relationShip: "",
      });

      applicantCustomError.push({
        occupation: "",
        age: "",
        monthlyIncome: "",
        otherEmi: "",
        creditScore: "",
        otherMonthlyIncome: "",
        relationShip: "",
      });

      headingError.push({ value: "" });
    }
    // remove applicant except first one
    while (applicantCustomData.length > selectedApplicants) {
      applicantCustomData.pop();
      applicantCustomError.pop();
      headingError.pop();
    }

    // Reactive the object without change the reference or without create a new object Must in svelte
    applicantCustomData = applicantCustomData;
    applicantCustomError = applicantCustomError;
    headingError = headingError;
  }

  let headingError = [{ value: "" }];
  let maxAge = 65;
  function scrollFunction() {
    let index = "resultView";

    const element = document.getElementById(index);
    const isMobile = window.innerWidth <= 768;
    if (element) {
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
        maxAge = 65;
        if (applicantCustomData[i].occupation === "Employed(Government)") {
          maxAge = 65;
        } else if (applicantCustomData[i].occupation === "Employed(Private)") {
          maxAge = 60;
        } else if (
          applicantCustomData[i].occupation === "Self-employed(Businessman)"
        ) {
          maxAge = 70;
        }
        if (
          applicantCustomData[i].relationShip == "Father" ||
          applicantCustomData[i].relationShip == "Mother"
        ) {
          if (
            Number(applicantCustomData[i].age) <
            Number(applicantCustomData[0].age) + 15
          ) {
            applicantCustomError[i].age =
              "Enter age (15 + your son/daughter 's age) ";
          }
          if (Number(applicantCustomData[i].age) > maxAge) {
            applicantCustomError[i].age = `Enter the age less than ${maxAge}`;
          }
        } else if (
          applicantCustomData[i].relationShip == "Son" ||
          applicantCustomData[i].relationShip == "Daughter"
        ) {
          if (Number(applicantCustomData[i].age) < 18) {
            applicantCustomError[i].age = "Enter the age greater than 18";
          }
          if (
            Number(applicantCustomData[i].age) >
            Number(applicantCustomData[0].age) + 15
          ) {
            applicantCustomError[i].age =
              `Enter the age less than ${Number(applicantCustomData[0].age) - 15}`;
          }
        } else {
          // findMaxAge(applicantCustomData[i].occupation,applicantCustomData[i].age,i)
          if (Number(applicantCustomData[i].age) < 18) {
            applicantCustomError[i].age = "Enter the age greater than 18";
          } else if (Number(applicantCustomData[i].age) > maxAge) {
            applicantCustomError[i].age = `Enter the age less than ${maxAge}`;
          }
        }

        if (maxAvailableTenure < maxAge - Number(applicantCustomData[i].age)) {
          maxAvailableTenure = maxAge - Number(applicantCustomData[i].age);
        }
      }
      if (applicantCustomData[i].monthlyIncome == "") {
        applicantCustomError[i].monthlyIncome = "Monthly Income is required";
        applicantCustomError = [...applicantCustomError];
      }

      if (applicantCustomData[i].otherMonthlyIncome < 0) {
        applicantCustomError[i].otherMonthlyIncome = "Enter valid input";
      } else if (applicantCustomData[i].otherMonthlyIncome > 100000000) {
        applicantCustomError[i].otherMonthlyIncome = "Enter valid input";
      }

      if (applicantCustomData[i].occupation == "") {
        applicantCustomError[i].occupation = "Occupation is required";
      }
      if (applicantCustomData[i].creditScore == "") {
        applicantCustomError[i].creditScore = "Credit Score is required";
        applicantCustomError = [...applicantCustomError];
      }
      if (typeof applicantCustomData[i].otherEmi == "string") {
        applicantCustomError[i].otherEmi = "Other EMI is required";
      }
      if (
        applicantCustomData[0].downPayment == "" ||
        applicantCustomData[0].downPayment == 0
      ) {
        applicantCustomError[0].downPayment = "Enter Down Payment";
      }
      if (i > 0) {
        if (applicantCustomData[i].relationShip == "") {
          applicantCustomError[i].relationShip = "Relationship is required.";
        }
      }

      applicantCustomError = [...applicantCustomError];
      headingError = [...headingError];
    }
    if (loanTerms <= 0) {
      loanTermsError = "Loan tenure is required";
    }
    if (checkEmptyValues(applicantCustomError)) {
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
    if (index > 0) {
      applicantCustomData = applicantCustomData.map((item, i) => ({
        ...item,
        showDetails: i === index ? !item.showDetails : false,
      }));
      firstApplicantShow = false;
    } else {
      applicantCustomData = applicantCustomData.map((item, i) => ({
        ...item,
        showDetails: false,
      }));
    }
  }
  onMount(() => {
    calculateEligblity();
    isMobile = window.screen.width <= 768;
  });
  let showModal = false;

  let calculatorName = "Affordability Calculator";
  let bankData = [];

  let comparisonArray = [];
  let compareView = false;

  let selectedIndex = [];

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

  let detailsShow = false;
  let activeIndex = null;
  let detailsRefs = [];

  function detailsToggle(index) {
    activeIndex = activeIndex === index ? null : index;

    // Scroll into view when opening a new section
    if (activeIndex !== null) {
      setTimeout(() => {
        if (detailsRefs[index]) {
          detailsRefs[index].scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 400);
    }
  }
  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }
  let firstApplicantShow = true;
  let maximumAvailableLoanTenure = 0;

  $: {
    if (applicantCustomData.length > 0) {
      let maxEligibleAge = 65;
      let filteredAge = [];
      if (loanTypeValue == "Home Loan") {
        filteredAge = [];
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

            if (maxEligibleAge - applicantCustomData[i].age > 40) {
              filteredAge.push(40);
            } else {
              filteredAge.push(maxEligibleAge - applicantCustomData[i].age);
            }
          }
        }

        maximumAvailableLoanTenure = Math.max(...filteredAge);
      } else if (loanTypeValue == "Plot Loan") {
        filteredAge = [];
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

            if (maxEligibleAge - applicantCustomData[i].age > 20) {
              filteredAge.push(20);
            } else {
              filteredAge.push(maxEligibleAge - applicantCustomData[i].age);
            }
          }
        }

        maximumAvailableLoanTenure = Math.max(...filteredAge);
      }
    }
    if (
      loanTerms > maximumAvailableLoanTenure &&
      maximumAvailableLoanTenure >= 2
    ) {
      loanTerms = maximumAvailableLoanTenure;
    } else if (maximumAvailableLoanTenure <= 0) {
      loanTerms = 0;
    }
  }

  function unlockPotential() {
    $applicationData.mortgageYear = loanTerms;
    $applicationData.deposit = applicantCustomData[0].downPayment;
    $applicationData.propertyIdentified = "No";
    $applicationData.LoanType = "New Loan";
    $applicationData.sanctionType = "Based On Downpayment";
    $applicationData.typeOfROI = "(HL/Construction/Plot+Construction/Plot)";
    $applicationData.withPersonalLoan = suggestionsOfPersonalLoan;
    $applicationData.LoanName = "Home Loan";
    $applicationData.calculator = "Calculator";
    $applicationData.pathLink = "/calculators/affordability-calculator";

    goto("/get-started/home-loans/property-identification");
  }
  function changeData() {
    allBankData = [];
  }
</script>

<section>
  {#if showModal}
    <CalculatorModelApply
      bind:open={showModal}
      bind:calculatorName
      bind:bankData
      bind:userData={applicantCustomData}
    />
  {/if}

  <div class="grid justify-center gap-4 md:gap-[2rem] w-full">
    <div class="flex flex-col lg:grid lg:grid-cols-2 gap-4 lg:gap-[2rem]">
      <div class="relative grid bg-mainBg py-6 px-3 pb-[2rem] shadow-md">
        <div class="grid gap-3 sm:grid-cols-2 w-full md:w-full">
          <div>
            <p class="font-FourthHead text-minParaFont lg:text-paraFont mb-1">
              Loan type
            </p>

            <Select
              selectId="loanType"
              classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
              optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
              chevronColor="text-black "
              options={["Home Loan", "Plot Loan"]}
              onChange={() => {
                changeData();
                validateInput();
              }}
              bind:selectedValue={loanTypeValue}
            />
          </div>
          <div>
            <p class="font-FourthHead text-minParaFont lg:text-paraFont mb-2">
              This loan is for
            </p>

            <Select
              selectId="loanIsFor"
              classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
              optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
              chevronColor="text-black"
              nestedOptions={loanIsFor}
              onChange={() => {
                changeData();
                addApplicants();
              }}
              bind:selectedValue={selectedApplicants}
            />
          </div>
          <div>
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                Own Contribution <span class="font-Paragraph text-minParaFont"
                  >(Down Payment)</span
                >
              </p>

              <CurrencyFormateInput
                bind:inputsValue={applicantCustomData[0].downPayment}
                onInput={() => {
                  changeData();
                  applicantCustomError[0].downPayment = "";
                }}
                onChange={() => {
                  if (applicantCustomData[0].downPayment < 100000) {
                    applicantCustomError[0].downPayment =
                      "Down payment should be more than ₹ 99999";
                  } else if (applicantCustomData[0].downPayment > 9000000000) {
                    applicantCustomError[0].downPayment =
                      "Down payment should be less than ₹ 900 crore";
                  }
                }}
              />
            </div>
            {#if applicantCustomError[0].downPayment != ""}
              <p class="text-dangerColor text-xs">
                {applicantCustomError[0].downPayment}
              </p>
            {:else if applicantCustomData[0].downPayment > 0}
              <p class=" text-xs text-black pl-2">
                {toWords.convert(applicantCustomData[0].downPayment)}
              </p>
            {/if}
          </div>
        </div>

        {#each applicantCustomData as item, i}
          {#if i == 0}
            <div class=" py-2">
              <div id="details-{i}" class="grid border-b border-gray-500">
                <div
                  class="my-4 font-FourthHead text-minParaFont lg:text-paraFont flex items-center gap-2"
                >
                  <button
                    on:click={() => {
                      firstApplicantShow = !firstApplicantShow;
                      toggleDetails(i);
                    }}
                    class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-darkColor"
                  >
                    <i
                      class={`fa-solid ${firstApplicantShow ? "fa-minus" : "fa-plus"} text-center text-white`}
                    ></i>
                  </button>
                  <button
                    on:click={() => {
                      firstApplicantShow = !firstApplicantShow;
                      toggleDetails(i);
                    }}
                    class=" {headingError[i].value == 'error'
                      ? 'text-dangerColor'
                      : ''} ">{loanIsFor[i].name}</button
                  >
                </div>
              </div>
              {#if firstApplicantShow}
                <div class="grid gap-3 pt-2">
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                          Occupation
                        </p>

                        <Select
                          selectId="occupations"
                          classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
                          optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                          chevronColor="text-black"
                          nestedOptions={[
                            {
                              title: "Govt. Job",
                              value: "Employed(Government)",
                            },
                            {
                              title: "Private Job",
                              value: "Employed(Private)",
                            },
                            {
                              title: "Business",
                              value: "Self-employed(Businessman)",
                            },
                          ]}
                          onChange={() => {
                            changeData();
                            applicantCustomError[0].occupation = "";
                            applicantCustomData[0].age = 0;
                            applicantCustomError[0].age = "Enter Valid Age";
                          }}
                          bind:selectedValue={applicantCustomData[0].occupation}
                        />
                      </div>
                      {#if applicantCustomError[0].occupation != ""}
                        <p class="text-xs text-dangerColor">
                          {applicantCustomError[0].occupation}
                        </p>
                      {/if}
                    </div>
                    <div>
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                          Current age
                        </p>
                        <div
                          class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont"
                        >
                          <input
                            type="number"
                            bind:value={applicantCustomData[0].age}
                            on:wheel={(event) => event.currentTarget.blur()}
                            on:input={() => {
                              changeData();
                              applicantCustomError[0].age = "";
                            }}
                            on:change={() => {
                              findMaxAge(
                                applicantCustomData[0].occupation,
                                applicantCustomData[0].age,
                                i
                              );
                            }}
                            placeholder="Enter age"
                            class="w-full p-2 outline-none"
                          />
                          <p class="p-2">years</p>
                        </div>
                      </div>
                      {#if applicantCustomError[0].age != ""}
                        <p class="text-dangerColor text-xs">
                          {applicantCustomError[0].age}
                        </p>
                      {/if}
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                          Monthly Income
                        </p>
                        <CurrencyFormateInput
                          bind:inputsValue={
                            applicantCustomData[0].monthlyIncome
                          }
                          onInput={() => {
                            changeData();
                            applicantCustomError[0].monthlyIncome = "";
                          }}
                          onChange={() => {
                            monthlyIncomeValidation(
                              applicantCustomData[0].monthlyIncome,
                              i
                            );
                          }}
                        />
                      </div>
                      {#if applicantCustomError[0].monthlyIncome != ""}
                        <p class="text-dangerColor text-xs">
                          {applicantCustomError[0].monthlyIncome}
                        </p>
                      {:else if applicantCustomData[0].monthlyIncome > 0}
                        <p class=" text-xs text-black pl-2">
                          {toWords.convert(
                            applicantCustomData[0].monthlyIncome
                          )}
                        </p>
                      {/if}
                    </div>
                    <div>
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                          Other Monthly Income
                        </p>
                        <CurrencyFormateInput
                          bind:inputsValue={
                            applicantCustomData[0].otherMonthlyIncome
                          }
                          onInput={() => {
                            changeData();
                            applicantCustomError[0].otherMonthlyIncome = "";
                          }}
                        />
                      </div>
                      {#if applicantCustomError[0].otherMonthlyIncome != ""}
                        <p class="text-dangerColor text-xs">
                          {applicantCustomError[0].otherMonthlyIncome}
                        </p>
                      {:else if applicantCustomData[0].otherMonthlyIncome > 0}
                        <p class=" text-xs text-black pl-2">
                          {toWords.convert(
                            applicantCustomData[0].otherMonthlyIncome
                          )}
                        </p>
                      {/if}
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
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
                          bind:inputsValue={applicantCustomData[0].otherEmi}
                          onInput={() => {
                            changeData();
                            applicantCustomError[0].otherEmi = "";
                          }}
                          onChange={() => {
                            otherEmiValidation(
                              applicantCustomData[0].monthlyIncome,
                              applicantCustomData[0].otherEmi,
                              i
                            );
                          }}
                        />
                      </div>
                      {#if applicantCustomError[0].otherEmi != ""}
                        <p class="text-dangerColor text-xs">
                          {applicantCustomError[0].otherEmi}
                        </p>
                      {:else if applicantCustomData[0].otherEmi > 0}
                        <p class=" text-xs text-black pl-2">
                          {toWords.convert(applicantCustomData[0].otherEmi)}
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
                          classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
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
                            changeData();
                            applicantCustomError[0].creditScore = "";
                          }}
                          bind:selectedValue={
                            applicantCustomData[0].creditScore
                          }
                        />
                      </div>
                      {#if applicantCustomError[0].creditScore != ""}
                        <p class="text-dangerColor text-xs">
                          {applicantCustomError[0].creditScore}
                        </p>
                      {/if}
                    </div>
                  </div>
                </div>
              {/if}
            </div>
          {:else}
            <div class=" py-2">
              <div
                id="details-{i}"
                class="grid cursor-pointer border-b border-gray-500"
              >
                <div
                  class="my-4 font-FourthHead text-minParaFont lg:text-paraFont flex items-center gap-2"
                >
                  <button
                    on:click={() => {
                      firstApplicantShow = !firstApplicantShow;
                      toggleDetails(i);
                    }}
                    class="flex h-8 w-8 items-center justify-center rounded-full bg-darkColor"
                  >
                    <i
                      class={`fa-solid ${item.showDetails ? "fa-minus" : "fa-plus"} text-center text-white`}
                    ></i>
                  </button>

                  <span
                    class={headingError[i].value == "error"
                      ? "text-dangerColor"
                      : ""}>{loanIsFor[i].name}</span
                  >
                </div>
              </div>
              {#if item.showDetails}
                <div class="grid gap-4 md:grid-cols-2 py-2">
                  <div>
                    <div class="flex flex-col gap-2">
                      <p class="font-FifthHead text-top text-paraFont">
                        Relation with primary applicant
                      </p>

                      <Select
                        placeholder="Select a relation"
                        selectId="relationShip"
                        classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                        chevronColor="text-black"
                        options={family}
                        onChange={() => {
                          changeData();
                          applicantCustomError[i].relationShip = "";
                        }}
                        bind:selectedValue={applicantCustomData[i].relationShip}
                      />
                    </div>
                    {#if applicantCustomData[i].relationShip == applicantCustomData.find((item) => item.relationShip == "Mother")?.relationShip && i != applicantCustomData.findIndex((item) => item.relationShip == "Mother")}
                      <p class="text-dangerColor text-xs">
                        Mother has already been selected.
                      </p>
                      <p class="hidden">
                        {(applicantCustomError[i].relationShip =
                          "Mother has already been selected")}
                      </p>
                    {:else if applicantCustomData[i].relationShip == applicantCustomData.find((item) => item.relationShip == "Father")?.relationShip && i != applicantCustomData.findIndex((item) => item.relationShip == "Father")}
                      <p class="text-dangerColor text-xs">
                        Father has already been selected.
                      </p>
                      <p class="hidden">
                        {(applicantCustomError[i].relationShip =
                          "Father has already been selected")}
                      </p>
                    {:else if applicantCustomData[i].relationShip == applicantCustomData.find((item) => item.relationShip == "Spouse")?.relationShip && i != applicantCustomData.findIndex((item) => item.relationShip == "Spouse")}
                      <p class="text-dangerColor text-xs">
                        Spouse has already been selected.
                      </p>
                      <p class="hidden">
                        {(applicantCustomError[i].relationShip =
                          "Spouse has already been selected")}
                      </p>
                    {/if}
                    {#if applicantCustomError[i].relationShip}
                      <p class=" text-xs text-dangerColor">
                        {applicantCustomError[i].relationShip}
                      </p>
                    {/if}
                  </div>

                  <div>
                    <div class="flex flex-col gap-2">
                      <p class="font-FifthHead text-paraFont">Occupation</p>

                      <Select
                        selectId="occupations"
                        classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                        chevronColor="text-black"
                        nestedOptions={[
                          { title: "Govt. Job", value: "Employed(Government)" },
                          { title: "Private Job", value: "Employed(Private)" },
                          {
                            title: "Business",
                            value: "Self-employed(Businessman)",
                          },
                        ]}
                        onChange={() => {
                          changeData();
                          applicantCustomError[i].occupation = "";
                          applicantCustomData[i].age = 0;
                          applicantCustomError[i].age = "Enter Valid Age";
                        }}
                        bind:selectedValue={applicantCustomData[i].occupation}
                      />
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
                        class="font-FifthHead text-minParaFont md:text-paraFont"
                      >
                        Age
                      </p>
                      <div
                        class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont"
                      >
                        <input
                          type="number"
                          bind:value={applicantCustomData[i].age}
                          on:wheel={(event) => event.currentTarget.blur()}
                          on:input={() => {
                            changeData();
                            applicantCustomError[i].age = "";
                          }}
                          on:change={() => {
                            findMaxAge(
                              applicantCustomData[i].occupation,
                              applicantCustomData[i].age,
                              i
                            );
                          }}
                          placeholder="Enter age"
                          class="w-full p-2 outline-none"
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
                  <div>
                    <div class="flex flex-col gap-2">
                      <p class="font-FifthHead text-paraFont">Monthly Income</p>
                      <CurrencyFormateInput
                        bind:inputsValue={applicantCustomData[i].monthlyIncome}
                        onInput={() => {
                          changeData();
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
                    {#if applicantCustomError[i].monthlyIncome != ""}
                      <p class="text-dangerColor text-xs">
                        {applicantCustomError[i].monthlyIncome}
                      </p>
                    {:else if applicantCustomData[i].monthlyIncome > 0}
                      <p class=" text-xs text-black pl-2">
                        {toWords.convert(applicantCustomData[i].monthlyIncome)}
                      </p>
                    {/if}
                  </div>

                  <div>
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                      >
                        Other Monthly Income
                      </p>
                      <CurrencyFormateInput
                        bind:inputsValue={
                          applicantCustomData[i].otherMonthlyIncome
                        }
                        onInput={() => {
                          changeData();
                          applicantCustomError[i].otherMonthlyIncome = "";
                        }}
                      />
                    </div>
                    {#if applicantCustomError[i].otherMonthlyIncome != ""}
                      <p class="text-dangerColor text-xs">
                        {applicantCustomError[i].otherMonthlyIncome}
                      </p>
                    {:else if applicantCustomData[i].otherMonthlyIncome > 0}
                      <p class=" text-xs text-black pl-2">
                        {toWords.convert(
                          applicantCustomData[i].otherMonthlyIncome
                        )}
                      </p>
                    {/if}
                  </div>

                  <div>
                    <div class="flex flex-col gap-2">
                      <p class="font-FifthHead text-paraFont">
                        Other EMIs <span class="font-Paragraph text-minParaFont"
                          >(Monthly)</span
                        >
                      </p>
                      <CurrencyFormateInput
                        bind:inputsValue={applicantCustomData[i].otherEmi}
                        onInput={() => {
                          changeData();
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
                      <p class=" text-xs text-black pl-2">
                        {toWords.convert(applicantCustomData[i].otherEmi)}
                      </p>
                    {/if}
                  </div>
                  <div>
                    <div class="flex flex-col gap-2">
                      <p class="font-FifthHead text-paraFont">Credit Score</p>

                      <Select
                        selectId="creditScore"
                        classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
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
                          changeData();
                          applicantCustomError[i].creditScore = "";
                        }}
                        bind:selectedValue={applicantCustomData[i].creditScore}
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
          {/if}
        {/each}

        <div>
          <div class=" pt-3 grid grid-cols-2 gap-2">
            <div>
              <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                Loan Terms <span class="font-Paragraph text-minParaFont"
                  >(in years)</span
                >
              </p>

              {#if loanTypeValue == "Home Loan"}
                <Select
                  selectId="loanTerm"
                  classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  options={Array.from(
                    { length: maximumAvailableLoanTenure },
                    (_, i) => i + 1
                  )}
                  bind:selectedValue={loanTerms}
                  onChange={() => {
                    changeData();
                    loanTermsError = "";
                  }}
                />
              {:else}
                <Select
                  selectId="loanTerm"
                  classFont="font-Paragraph text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  options={Array.from(
                    { length: maximumAvailableLoanTenure },
                    (_, i) => i + 1
                  )}
                  bind:selectedValue={loanTerms}
                  onChange={() => {
                    loanTermsError = "";
                  }}
                />
              {/if}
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
                  // moveToTop();
                }}
              />
            </div>
          </div>
          {#if loanTermsError}
            <p class=" text-xs text-dangerColor">
              {loanTermsError}
            </p>
          {/if}
        </div>

        <div class=" pt-2 flex justify-center">
          <button
            class="h-fit w-full rounded-full border px-6 py-2 font-Paragraph text-minParaFont md:text-paraFont hover:opacity-90 md:w-auto bg-btnBg"
            on:click={() => {
              scrollFunctionCall = true;
              validateInput();
            }}
            >Calculate
          </button>
        </div>
      </div>
     
        <div
          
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
           {#if allBankData.length > 0}
            <div  class="flex h-[35rem] flex-col items-center gap-4 overflow-y-scroll">
              {#each allBankData as item, i}
                <div
                  class="flex w-full flex-col gap-0 bg-white border border-black p-2 text-black backdrop-blur-xl relative"
                >
                  <div class="w-full flex flex-col gap-4 md:gap-[2rem] p-2">
                    <div class="flex w-full justify-between mx-auto items-center">
                      <div
                        class="h-[2.5rem] bg-[#F3F4F6] w-[6rem] flex justify-center items-center p-2"
                      >
                        <img class="h-full" src={item.BankLogo} alt="bank-logo" />
                      </div>
                      <div>
                        <p class="font-Paragraph text-minParaFont">
                          Applicable interest rate
                        </p>
                        <p
                          class=" font-Paragraph flex justify-center text-minParaFont lg:text-subParaFont text-black font-bold"
                        >
                          {item.InterestRate} %
                        </p>
                      </div>
                    </div>

                    <div
                      class="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-[2rem] items-center"
                    >
                      {#if Math.round(withPlData[i]?.PropertyValue) > Math.round(item.PropertyValue) + 10000}
                        <div class=" ">
                          <div class=" flex justify-between">
                            <p class="font-FourthHead text-minParaFont">
                              🤔 The Generic Affordability
                            </p>
                            <p
                              class="font-Paragraph flex justify-center text-minParaFont lg:text-subParaFont text-black font-bold"
                            >
                              ₹&nbsp{roundnum(
                                item.PropertyValue,
                                100
                              ).toLocaleString("en-IN")}/-
                            </p>
                          </div>
                          <div class=" ">
                            <p class="font-Paragraph text-minParaFont italic">
                              Many others will show you.
                            </p>
                          </div>
                        </div>
                        <hr class="" />
                      {/if}

                      <div class=" ">
                        <div class=" flex justify-between">
                          <p class="font-FourthHead text-minParaFont">
                            🎁 What We Can Offer:
                          </p>

                          <p
                            class=" font-Paragraph pl-8 text-minParaFont lg:text-subParaFont text-black font-bold"
                          >
                            ₹&nbsp{roundnum(
                              withPlData[i]?.PropertyValue,
                              100
                            ).toLocaleString("en-IN")}/-
                          </p>
                        </div>
                        <div class=" ">
                          <p
                            class="font-Paragraph text-minParaFont italic -pt-[2px]"
                          >
                            Based on <span class="font-bold"> you </span> , not averages.
                          </p>
                        </div>
                      </div>

                      <!-- {#if item.PersonalLoanDetails?.possiblePL > 0}
                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Required Downpayment
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(
                              item.PersonalLoanDetails.possiblePL + item.Deposit,
                              100,
                            ).toLocaleString("en-IN")}/-
                          </p>
                        </div>

                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Your Deposit
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(item.Deposit, 100).toLocaleString(
                              "en-IN",
                            )}/-
                          </p>
                        </div>
                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Deposit Short By
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(
                              item.PersonalLoanDetails.RequiredPersoanlLoan,
                              100,
                            ).toLocaleString("en-IN")}/-
                          </p>
                        </div>

                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">PL Amount</p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(
                              item.PersonalLoanDetails.possiblePL,
                              100,
                            ).toLocaleString("en-IN")}/-
                          </p>
                        </div>
                      {:else}
                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Downpayment
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(item.Downpayment, 100).toLocaleString(
                              "en-IN",
                            )}/-
                          </p>
                        </div>
                      {/if}

                      {#if item.PersonalLoanDetails?.RequiredPersoanlLoan > 0}
                        <div class="  mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Total EMI
                            {#if loanTypeValue == "Home Loan"}
                            <sup class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont">(HL+PL)</sup>
                            {:else}
                            <sup class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont">(Plot+PL)</sup>
                            {/if}
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(
                              item.LoanEMI +
                                item.PersonalLoanDetails.EmiOfPossiblePL,
                              100,
                            ).toLocaleString("en-IN")}/-
                          </p>
                        </div>
                        <div class=" mb-2">
                          
                          <p class="font-Paragraph text-minParaFont">
                            EMI 
                            {#if loanTypeValue == "Home Loan"}
                            <sup class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont">(HL)</sup>
                            {:else}
                            <sup class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont">(Plot)</sup>
                            {/if}
                          </p>


                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(item.LoanEMI, 100).toLocaleString(
                              "en-IN",
                            )}/-
                          </p>
                        </div>

                        <div class="  mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            EMI 
                            
                            
                            <sup
                              class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont"
                              >(PL)</sup
                            >
                          </p>

                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(
                              item.PersonalLoanDetails.EmiOfPossiblePL,
                              100,
                            ).toLocaleString("en-IN")}/-
                          </p>
                        </div>
                      {:else}
                        <div class="  mb-2">
                          <p class="font-Paragraph text-minParaFont">Total EMI</p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            ₹ {roundnum(item.LoanEMI, 100).toLocaleString(
                              "en-IN",
                            )}/-
                          </p>
                        </div>
                      {/if}

                      {#if item.PersonalLoanDetails?.RequiredPersoanlLoan > 0}
                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Interest Rate 
                            {#if loanTypeValue == "Home Loan"}
                            <sup class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont">(HL)</sup>
                            {:else}
                            <sup class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont">(Plot)</sup>
                            {/if}
                            
                            
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {item.InterestRate} %
                          </p>
                        </div>

                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Interest Rate <sup
                              class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont"
                              >(PL)</sup
                            >
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {item.PersonalLoanDetails.PersonalLoanInterest} %
                          </p>
                        </div>
                      {:else}
                        <div>

                      
                          <p class="font-Paragraph text-minParaFont">
                            Interest Rate
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {item.InterestRate} %
                          </p>
                        </div>
                      {/if}

                      {#if item.PersonalLoanDetails?.RequiredPersoanlLoan > 0}
                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Tenure 
                            {#if loanTypeValue == "Home Loan"}
                            <sup class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont">(HL)</sup>
                            {:else}
                            <sup class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont">(Plot)</sup>
                            {/if}
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {item.LoanTenure / 12} Years
                          </p>
                        </div>

                        <div class=" mb-2">
                          <p class="font-Paragraph text-minParaFont">
                            Tenure <sup
                              class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont"
                              >(PL)</sup
                            >
                          </p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {item.PersonalLoanDetails.PersonalLoanTenure} Years
                          </p>
                        </div>
                      {:else}
                        <div>
                          <p class="font-Paragraph text-minParaFont">Tenure</p>
                          <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {item.LoanTenure / 12} Years
                          </p>
                        </div>
                      {/if} -->
                    </div>
                    <div class="mx-auto">
                      <!-- <p class=" font-Paragraph text-minParaFont md:text-paraFont">Would you like more details? </p> -->

                      <!-- <button  class="bg-btnBg px-[3rem] py-2 rounded-full md:font-FifthHead md:text-subParaFont font-Paragraph text-minParaFont"
                      on:click={()=> {unlockPotential()}}
                      ><span class=" my-auto bg-slate-500 ">🔑 </span> Unlock Full Potential-Go Through The Form</button> -->
                      <button
                        class="bg-btnBg px-12 py-2 rounded-full md:text-subParaFont font-FifthHead text-minParaFont flex items-center"
                        on:click={unlockPotential}
                      >
                        {#if isMobile}
                          Estimate is a teaser. <br /> Get the "Real offer" 🎯
                        {:else}
                          Estimate is a teaser. Get the "Real offer" 🎯
                        {/if}
                      </button>
                    </div>
                    <div
                      class="w-full border border-gray-200 border-dashed"
                    ></div>

                    <!-- <div class="{detailsShow
                        ? 'pb-0'
                        : 'pb-[2rem]'} flex md:w-full justify-between"
                    >
                      {#if allBankData.length >= 5 && comparisonArray.length < 3}
                        {#if selectedIndex.includes(i)}
                          <button
                            type="button"
                            class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FourthHead md:text-subParaFont"
                            on:click={() => {
                              comparisonFunction(item.BankName, i);
                            }}
                            ><span>
                              <i class="fa-solid fa-check-square text-btnBg"
                              ></i></span
                            >
                            Add to compare
                          </button>
                        {:else}
                          <button
                            type="button"
                            class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FourthHead md:text-subParaFont"
                            on:click={() => {
                              comparisonFunction(item.BankName, i);
                            }}
                          >
                            <span
                              ><i class="fa-regular fa-square border-iconColor"
                              ></i></span
                            >
                            Add to compare
                          </button>
                        {/if}
                      {/if}
                    </div> -->
                  </div>
                </div>
              {/each}
            </div>
          {:else}
            <div
              id="resultView"
              class=" grid items-center justify-center gap-2 bg-darkColor h-full p-[2rem]"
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

    <div
      class="flex flex-col md:grid md:grid-cols-2 gap-2 md:gap-[2rem] md:flex-row"
    >
      <div
        class="flex flex-col items-center justify-center gap-4 border border-borderColor p-[2rem]"
      >
        <p
          class="font-FourthHead text-miniSubHead md:text-minSubHead text-center"
        >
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
      CalculatorName="affordabilityCalculator"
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

  .hidden {
    display: none;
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
