<script>
  
  import "../../app.css";
  import { onMount } from "svelte";
  import Button from "./Button.svelte";
  import CalculatorModelApply from "./CalculatorModelApply.svelte";
  import { goto } from "$app/navigation";
  import { fly } from "svelte/transition";
  import CompaireCalculatorResult from "./CompaireCalculatorResult.svelte";
  import { applicationData } from "$lib/store/stores";

  import { ToWords } from "to-words";
  import Select from "./Select.svelte";
    import CurrencyFormateInput from "./CurrencyFormateInput.svelte";
  const toWords = new ToWords();
  
  export let loanType = "Home Loan";
  let scrollFunctionCall = false;

  const creditScoreRanges = [
    { min: 0, max: 600, value: 0 },
    { min: 650, max: 699, value: 1 },
    { min: 700, max: 729, value: 2 },
    { min: 730, max: 749, value: 3 },
    { min: 750, max: 779, value: 4 },
    { min: 780, max: 799, value: 5 },
    { min: 800, max: 900, value: 6 },
  ];

  //// function for calculate eligibility with respect to property value

  function calculateLoanEligibility(PropertyValue) {
    if (PropertyValue <= 0) {
      return 0;
    } else if (PropertyValue <= 3333333.33) {
      return PropertyValue * 0.9;
    } else if (PropertyValue <= 9375000) {
      return PropertyValue * 0.8;
    } else {
      return PropertyValue * 0.75;
    }
  }
  ///////////////////// function to calculate emi
  function calculateEMI(principal, annualRate, tenureYears) {
    let tenureMonths = tenureYears * 12; // Convert years to months
    let monthlyRate = annualRate / (12 * 100); // Convert annual interest rate to monthly
    let emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
      (Math.pow(1 + monthlyRate, tenureMonths) - 1);
    return emi;
  }
  let existingEmi = 0;
  let totalPayment = 0;

  let typeOfLoan = [
    { value: "Home Loan", title: "Home Loan" },
    { value: "Plot Loan", title: "Plot Loan" },
    {
      value: "LAP(Loan Against Property)",
      title: "LAP(Loan Against Property)",
    },
    { value: "Personal Loan", title: "Personal Loan" },
    { value: "Business Loan", title: "Business Loan" },
    { value: "Professional Loan", title: "Professional Loan" },
  ];
  let constructionAmount = 500000;
  let constructionAmountError = "";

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

  let showFinancialInformation = true;
  let showLoanInformation = true;
  let registryOptions = "Yes";

  function monthlyIncomeValidation(income, index) {
    let monthlyIncome = income;
    let minMonthlyIncome = 25000;
    let maxMonthlyIncome = 100000000;
    if (monthlyIncome < minMonthlyIncome) {
      applicantCustomError[index].monthlyIncome = " Enter minimum amount of ₹25,000";

    } else if (monthlyIncome > maxMonthlyIncome) {
      applicantCustomError[index].monthlyIncome = " Enter minimum amount of ₹ 10,00,00,000";
    }
   
  }

  function otherEmiValidation(income, emi, index) {
    let otherEmi = emi;
    let monthlyIncome = income;
    if (otherEmi < 0) {
      applicantCustomError[index].otherEmi = "Enter a valid EMI";
     
    } else if (otherEmi > monthlyIncome * 0.5) {
      applicantCustomError[index].otherEmi = "Value should not be more than 50% of your monthly income";
      
    }
   
  }


  let loanTerms = 20;
  let loanTermsError = "";

  function findMaxAge(occuption, age, index) {
    let ageValue = age;
    let occuptionValue = occuption;
    let maxAge = 65;
    if (occuptionValue === "Employed(Government)") {
      maxAge = 65;
      if (ageValue > (maxAge- 5)) {
        applicantCustomError[index].age =  `Age should not be more than ${maxAge- 5} yr.`;
      } else if (ageValue < 18) {
        applicantCustomError[index].age = "Age should not be less than 18 yr.";
      }
     
    } else if (occuptionValue === "Employed(Private)") {
      maxAge = 60;
      if (ageValue > (maxAge - 5)) {
        applicantCustomError[index].age = `Age should not be more than ${maxAge- 5} yr.`;
      } else if (ageValue < 18) {
        applicantCustomError[index].age = "Age should not be less than 18 yr.";
      }
     
    } else if (occuptionValue === "Self-employed(Businessman)") {
      maxAge = 70;
      if (ageValue > (maxAge - 5)) {
        applicantCustomError[index].age =`Age should not be more than ${maxAge- 5} yr.`;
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

  let allBankData = [];

  let loadedBankCardData = [];
  function checkEmptyValues(array) {
    return array.every((obj) =>
      Object.values(obj).every((value) => value === "")
    );
  }
  let lowIncomeValue = false;
  async function calculateEligblity() {
    allBankData = [];
    allApplicantDetails = [];
    for (let i = 0; i < applicantCustomData.length; i++) {
      if (i == 0) {
        allApplicantDetails = [...allApplicantDetails, defaultData];
        allApplicantDetails[i].monthlyIncome = applicantCustomData[i].monthlyIncome + Math.round(applicantCustomData[i].otherMonthlyIncome * .5);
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
          applicantCustomData[i].monthlyIncome + Math.round(applicantCustomData[i].otherMonthlyIncome * .5);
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
    if (loanType == "Home Loan") {
      applicationData.propCost = loanInformation[0].propertyValue;
      applicationData.principalOutstanding =
        loanInformation[0].principalOutstanding;

      applicationData.LoanType = "Balance Transfer Only";

      applicationData.typeOfROI = "(HL/Construction/Plot+Construction/Plot)";
      applicationData.LoanName = "Home Loan";

      if (loanInformation[0].btPurpose == "Top Up Requirement") {
        if (registryOptions == "Yes") {
          applicationData.topupRequired = "Yes";
          applicationData.topUpTenure = loanInformation[0].topUpTenure;
          applicationData.topUpAmount = loanInformation[0].topUpAmount;
        } else if (registryOptions == "No") {
          applicationData.topupRequired = "No";
        }
      } else {
        applicationData.topupRequired = "No";
      }
    } else if (loanType == "Plot Loan") {
      applicationData.propCost = loanInformation[0].propertyValue;
      applicationData.principalOutstanding =
        loanInformation[0].principalOutstanding;
      applicationData.LoanName = "Plot Loan";
      applicationData.LoanType = "Plot Loan Only";
      applicationData.PlotLoanActivity = "Balance Transfer";
      applicationData.typeOfROI = "(HL/Construction/Plot+Construction/Plot)";
      applicationData.takeExtraLoanAmount = "Yes";
      applicationData.typeOfExtraLoanAmount = "Construction Loan";
      applicationData.requiredExtraAmount = constructionAmount;
    } else if (loanType == "LAP(Loan Against Property)") {
      applicationData.remainingTenure = loanInformation[0].existingTenure * 12;
      applicationData.propCost = loanInformation[0].propertyValue;
      applicationData.principalOutstanding =
        loanInformation[0].principalOutstanding;
      applicationData.ProductType = "LAP";
      applicationData.LAPLTV = 0.7;
      applicationData.LoanName = "Loan Against Property";
      applicationData.LoanType = "Balance Transfer Only";
      applicationData.typeOfROI = "LAP ";
      if (loanInformation[0].btPurpose == "Top Up Requirement") {
        if (registryOptions == "Yes") {
          applicationData.topupRequired = "Yes";
          applicationData.topUpTenure = loanInformation[0].topUpTenure;
          applicationData.topUpAmount = loanInformation[0].topUpAmount;
        } else if (registryOptions == "No") {
          applicationData.topupRequired = "No";
        }
      } else {
        applicationData.topupRequired = "No";
      }
    }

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
        // //console.log("alldata", allBankData)
        if (allBankData.length > 0) {
          lowIncomeValue = false;
          allBankData = allBankData.filter(
            (item) =>
              item.LoanEligibility >= loanInformation[0].principalOutstanding
          );
          if (allBankData.length == 0) {
            lowIncomeValue = true;
          }
        }

        loadedBankCardData = allBankData;
        if (loanInformation[0].btPurpose == "Reduction in EMI") {
          allBankData = allBankData.sort((a, b) => a.TotalEMI - b.TotalEMI);
        } else if (loanInformation[0].btPurpose == "") {
          allBankData = allBankData.sort(
            (a, b) => a.InterestRate - b.InterestRate
          );
        }

        // //console.log(allBankData,"hjhj")
      } else {
        ////console.log('Failed to update value');
      }
    } catch (error) {
      ////console.log('Error:');
    }
     if(allBankData?.length > 0){
      clearFilter = [...allBankData];
    }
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
      creditScore: 4,
      otherMonthlyIncome:0,
      relationShip: "",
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
    },
  ];
  function addApplicants() {
    if (selectedApplicants > applicantCustomData.length) {
      for (let i = applicantCustomData.length; i < selectedApplicants; i++) {
        applicantCustomError = [
          ...applicantCustomError,
          {
            occupation: "",
            age: "",
            monthlyIncome: "",
            otherEmi: "",
            creditScore: "",
            otherMonthlyIncome: "",
            relationShip: "",
          },
        ];
        applicantCustomData = [
          ...applicantCustomData,
          {
            occupation: "",
            age: "",
            monthlyIncome: "",
            otherEmi: 0,
            creditScore: "",
            otherMonthlyIncome:0,
            relationShip: "",
          },
        ];
        headingError = [...headingError, { value: "" }];
      }
    } else if (selectedApplicants < applicantCustomData.length) {
      for (
        let i = applicantCustomData.length - 1;
        i >= selectedApplicants;
        i--
      ) {
        applicantCustomData.splice(i, 1);
        applicantCustomError.splice(i, 1);
        headingError.splice(i, 1);
      }

      applicantCustomError = [...applicantCustomError];
      applicantCustomData = [...applicantCustomData];
      headingError = [...headingError];
    }
    if (checkEmptyValues(applicantCustomError)) {
      calculateEligblity();
    }
  }

  function loanTypeFunction() {
    if ( loanType == "Personal Loan" || loanType == "Business Loan" || loanType == "Professional Loan") {
      selectedApplicants = 1;

      if (loanInformation[0].existingTenure > 5) {
        loanTerms = 5;
        loanInformationError[0].existingTenure =
          "Existing Tenure is between 1 to 5 years";
          allBankData=[]
      }else{
         addApplicants();
      }

     

    } else if (loanType == "Plot Loan") {
      loanInformationError[0].existingTenure = "";

      if (loanInformation[0].existingTenure > 20) {
        loanTerms = 20;
        loanInformationError[0].existingTenure =
          "Existing Tenure is between 1 to 20 years";
          allBankData=[]
      }else{
         addApplicants();
      }
     
    } else if (loanType == "LAP(Loan Against Property)") {
      if (loanInformation[0].existingTenure > 15) {
        loanTerms = 15;
        loanInformationError[0].existingTenure =
          "Existing Tenure is between 1 to 15 years";
          allBankData=[]
      }else{
        addApplicants();
      }
      
    } else {
      addApplicants();
      loanInformationError[0].existingTenure = "";
    }
  }
  let headingError = [{ value: "" }];
  let basicInformationError = "";
  let loanInformationHeadingError = "";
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
    loanTypeFunction();
    allBankData = [];
    let maxAvailableTenure = 0;
    for (let i = 0; i < applicantCustomData.length; i++) {
      if (
        applicantCustomData[i].age == "" ||
        applicantCustomData[i].age == null
      ) {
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
      if (applicantCustomData[i].occupation == "") {
        applicantCustomError[i].occupation = "Occupation is required";
      }
      if (applicantCustomData[i].monthlyIncome == "") {
        applicantCustomError[i].monthlyIncome = "Monthly Income is required";
        applicantCustomError = [...applicantCustomError];
      }
      if(applicantCustomData[i].otherMonthlyIncome < 0){
        applicantCustomError[i].otherMonthlyIncome = "Enter valid input";
      }else if (applicantCustomData[i].otherMonthlyIncome > 100000000){
        applicantCustomError[i].otherMonthlyIncome = "Enter valid input";
      }
     
      if (
        applicantCustomData[i].creditScore == "" ||
        applicantCustomData[i].creditScore == null
      ) {
        applicantCustomError[i].creditScore = "Credit Score is required";
        applicantCustomError = [...applicantCustomError];
      }
      if (
        typeof applicantCustomData[i].otherEmi == "string" ||
        applicantCustomData[i].otherEmi == null
      ) {
        applicantCustomError[i].otherEmi = "Other EMI is required";
      }
      if (i > 0) {
        if (applicantCustomData[i].relationShip == "") {
          applicantCustomError[i].relationShip = "Relationship is required.";
        }
      }

      applicantCustomError = [...applicantCustomError];
      headingError = [...headingError];
    }
    if (
      loanInformation[0].existingInterestRate == "" ||
      loanInformation[0].existingInterestRate == 0
    ) {
      loanInformationError[0].existingInterestRate =
        " Interest Rate is required";
    } else if (loanInformation[0].existingInterestRate < 3) {
      loanInformationError[0].existingInterestRate =
        "Enter the value greater than or equal to 3%.";
    } else if (loanInformation[0].existingInterestRate > 30) {
      loanInformationError[0].existingInterestRate =
        "Enter the value less than or equal to 30%.";
    }

    if (
      loanInformation[0].propertyValue == "" ||
      loanInformation[0].propertyValue == 0
    ) {
      loanInformationError[0].propertyValue = "Property Value is required";
    } else if (
      loanInformation[0].propertyValue < loanInformation[0].principalOutstanding
    ) {
      loanInformationError[0].propertyValue =
        "Enter the value greater than principal outstanding.";
    } else if (loanInformation[0].propertyValue < 1000000) {
      loanInformationError[0].propertyValue =
        "Enter the value greater than or equal to ₹: 10 lakh.";
    } else if (loanInformation[0].propertyValue > 2000000000) {
      loanInformationError[0].propertyValue =
        "Enter the value less than or equal to ₹: 200 crore.";
    }

    if (
      loanInformation[0].existingTenure == "" ||
      loanInformation[0].existingTenure == 0
    ) {
      loanInformationError[0].existingTenure = "Existing Tenure is required";
    } else if (loanInformation[0].existingTenure < 2) {
      loanInformationError[0].existingTenure =
        "Enter the value greater than or equal to 2Yr.";
    } else if (loanInformation[0].existingTenure > 30) {
      loanInformationError[0].existingTenure =
        "Enter the value less than or equal to 30Yr.";
    }

    if (
      loanInformation[0].principalOutstanding == "" ||
      loanInformation[0].principalOutstanding == 0
    ) {
      loanInformationError[0].principalOutstanding =
        "Principal Outstanding is required";
    } else if (loanInformation[0].principalOutstanding < 500000) {
      loanInformationError[0].principalOutstanding =
        "Enter the value greater than or equal to ₹: 5 lakh.";
    } else if (loanInformation[0].principalOutstanding > 1500000000) {
      loanInformationError[0].principalOutstanding =
        "Enter the value less than or equal to ₹: 150 crore.";
    }

    if (loanInformation[0].btPurpose == "Top Up Requirement") {
      let eligibilityWithPropertyValue = calculateLoanEligibility(
        loanInformation[0].propertyValue
      );
      let maximumTopUpAmount =
        eligibilityWithPropertyValue - loanInformation[0].principalOutstanding;
      if (maximumTopUpAmount < 100000) {
        loanInformationError[0].topUpAmount =
          "Your top-up amount is less than ₹1 lakh based on your property value, so you can't get a top-up loan.";
      } else {
        if (
          loanInformation[0].topUpAmount == "" ||
          loanInformation[0].topUpAmount == 0
        ) {
          loanInformationError[0].topUpAmount = "Top Up Amount is required";
        } else if (loanInformation[0].topUpAmount < 100000) {
          loanInformationError[0].topUpAmount =
            "Enter the value greater than or equal to ₹: 1,00,000.";
        } else if (loanInformation[0].topUpAmount > maximumTopUpAmount) {
          loanInformationError[0].topUpAmount = `Enter the value less than or equal to ₹: ${Math.round(maximumTopUpAmount).toLocaleString("en-IN")}`;
        }
        if (loanType != "Home Loan") {
          loanInformation[0].topUpTenure = loanTerms;
        }
        if (
          loanInformation[0].topUpTenure == "" ||
          loanInformation[0].topUpTenure == 0
        ) {
          loanInformationError[0].topUpTenure = "Top Up Tenure is required";
        } else if (loanInformation[0].topUpTenure < 1) {
          loanInformationError[0].topUpTenure =
            "Enter the value greater than or equal to 1yr.";
        } else if (loanInformation[0].topUpTenure > 15) {
          loanInformationError[0].topUpTenure =
            "Enter the value less than or equal to 15Yr.";
        }
      }
    }

    if (
      checkEmptyValues(loanInformationError) &&
      checkEmptyValues(applicantCustomError)
    ) {
      if (
        loanType == "Personal Loan" ||
        loanType == "Business Loan" ||
        loanType == "Professional Loan"
      ) {
        if (maxAvailableTenure > 5) {
          maxAvailableTenure = 5;
        }
      } else if (loanType == "Plot Loan") {
        if (maxAvailableTenure > 20) {
          maxAvailableTenure = 20;
        }
        if (constructionAmount < 500000) {
          constructionAmountError =
            "Construction amount should be greater than or equal to 5 lakh";
        } else if (constructionAmount > 50000000000) {
          constructionAmountError =
            "Amount should be less than or equal to 500 crore";
        }
      } else if (loanType == "Home Loan") {
        if (maxAvailableTenure > 40) {
          maxAvailableTenure = 40;
        }
      } else if (loanType == "LAP(Loan Against Property)") {
        if (maxAvailableTenure > 15) {
          maxAvailableTenure = 15;
        }
      }

      if (loanTerms <= 0) {
        loanTermsError = "Loan tenure is required";
        // headingError[0].value = "error";
        // headingError = [...headingError];
      } else if (loanTerms > maxAvailableTenure) {
        loanTermsError = `You are eligible for a maximum tenure of ${maxAvailableTenure} years.`;
        // headingError[0].value = "error";
        // headingError = [...headingError];
      }
      if (loanTermsError == "") {
        headingError.forEach((item) => (item.value = ""));
        existingEmi = calculateEMI(
          loanInformation[0].principalOutstanding,
          loanInformation[0].existingInterestRate,
          loanInformation[0].existingTenure
        );
        totalPayment = Math.round(
          existingEmi * loanInformation[0].existingTenure * 12
        );
        calculateEligblity();
        if(scrollFunctionCall){
          scrollFunction();
          scrollFunctionCall= false;
        }
        
      } else {
        existingEmi = 0;
        totalPayment = 0;
      }
    }
    if (!checkEmptyValues(applicantCustomError)) {
      basicInformationError = "Error";
    } else {
      basicInformationError = "";
    }
    if (!checkEmptyValues(loanInformationError)) {
      loanInformationHeadingError = "Error";
    } else if (loanTermsError != "") {
      loanInformationHeadingError = "Error";
    } else {
      loanInformationHeadingError = " ";
    }
  }

  function toggleDetails(index) {
    applicantCustomData = applicantCustomData.map((item, i) => ({
      ...item,
      showDetails: i === index ? !item.showDetails : false,
    }));
  }
  onMount(() => {
    validateInput();
    // calculateEligblity();
  });
  let showModal = false;

  let calculatorName = "Balance Transfer";
  let bankData = [];
  function applyFunction(value) {
    let data = value;
    // console.log(data,"kkkk")

    // bankData = [
    //   {
    //     BankName: data.BankName,
    //     PropertyValue: data.PropertyValue,
    //     SanctionAmount: (Math.round(data.LoanEligibility / 1000) * 1000).toLocaleString(
    //       "en-IN"
    //     ),
    //     Emi: Math.round(data.TotalEMI).toLocaleString("en-IN"),
    //     Tenure: data.LoanTenure / 12,
    //     InterestRate: data.InterestRate,
        
    //   },
    // ];

    if(data.TopUpDetails?.TopUpAmount > 0){
      bankData = [
      {
        BankName: data.BankName,
        PropertyValue: data.PropertyValue,
        TotalSanctionAmount: (Math.round(data.LoanEligibility / 1000) * 1000).toLocaleString(
          "en-IN"
        ),
        TotalEmi: Math.round(data.EmiOfPrincipalOutstanding +
        data.TopUpDetails?.TopUpEmi).toLocaleString("en-IN"),
        HomeLoanTenure: data.LoanTenure / 12,
        HomeLoanInterest: data.InterestRate,
        TopUpTenure: data.TopUpDetails?.TopUpTenure ,
        TopUPInterestRate: data.TopUpDetails?.TopUpInterst,
       
        
      },]

    }else{
      bankData = [
      {
        BankName: data.BankName,
        PropertyValue: data.PropertyValue,
        SanctionAmount: (Math.round(data.SanctionAmount / 1000) * 1000).toLocaleString(
          "en-IN"
        ),
        Emi: Math.round(data.LoanEMI).toLocaleString("en-IN"),
        Tenure: data.LoanTenure / 12,
        InterestRate: data.InterestRate,
        
      },
    ];
      
    }

    showModal = true;
  }
  let loanInformation = [
    {
      btPurpose: "Reduction in EMI",
      principalOutstanding: 2500000,
      existingTenure: 20,
      existingInterestRate: 9.5,
      propertyValue: 7500000,
      topUpAmount: "",
      topUpTenure: "",
    },
  ];
  let loanInformationError = [
    {
      btPurpose: "",
      principalOutstanding: "",
      existingTenure: "",
      existingInterestRate: "",
      propertyValue: "",
      topUpAmount: "",
      topUpTenure: "",
    },
  ];
  let maxLoanEligibility = 0;
  let minLoanEligibility = 0;

  $: {
    if (allBankData?.length > 1) {
      maxLoanEligibility = allBankData.reduce((max, bank) => {
        return bank.LoanEligibility > max ? bank.LoanEligibility : max;
      }, 0);

      minLoanEligibility = allBankData.reduce((min, bank) => {
        // Check if LoanEligibility is not zero and less than the current minimum
        if (bank.LoanEligibility !== 0 && bank.LoanEligibility < min) {
          return bank.LoanEligibility;
        } else {
          return min;
        }
      }, Number.MAX_SAFE_INTEGER);
    }
  }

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

  function valuefill() {
    ($applicationData.LoanName =
      loanType !== "LAP(Loan Against Property)"
        ? loanType
        : "Loan Against Property"),
      ($applicationData.typeOfROI =
        loanType !== "Loan Against Property"
          ? "(HL/Construction/Plot+Construction/Plot)"
          : "LAP ");

    $applicationData.LoanType =
      loanType !== "Plot Loan"
        ? "Balance Transfer Only"
        : "Plot + Construction Loan";
    $applicationData.pathLink = "/balanceTransferCalculator-unsecuredLoan";
    if (loanType == "Plot Loan") {
      $applicationData.PlotLoanActivity = "Balance Transfer";
    } else if (loanType == "LAP(Loan Against Property)") {
      $applicationData.ProductType = "LAP";

      $applicationData.LAPType = "LAP";
    }
  }
  function changedata() {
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

  <div
    class="grid justify-center gap-4 md:gap-[2rem] divide-y-[1px] divide-dividerColor"
  >
    <div class="flex flex-col md:flex-row gap-4 md:gap-0">
      <div
        class="relative grid gap-[1rem] bg-[#f4f4f4] py-6 px-3 pb-[2rem] shadow-md md:w-[60%] md:overflow-y-scroll md:h-[48.2rem]"
      >
        <div>
          <div class="grid gap-8 md:grid-cols-2 mt-2 w-full pb-1">
            <div>
              <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                Loan type
              </p>
              
              <Select
                selectId="securedLoan"
                classFont="font-Paragraph  text-minParaFont md:text-paraFont border border-black  pl-2 bg-white text-black rounded-none py-2"
                optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                chevronColor="text-black "
                nestedOptions={typeOfLoan}
                onChange={() => {
                  loanTypeFunction();
                }}
                bind:selectedValue={loanType}
              />
            </div>
            <div>
              {#if loanType != "Plot Loan"}
                <div>
                  <div class="flex flex-col">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      BT Purpose
                    </p>
                   
                    <Select
                      selectId="btPurpose"
                      classFont="font-Paragraph text-minParaFont md:text-paraFont pl-2 b border border-black g-white text-black rounded-none py-2"
                      optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                      chevronColor="text-black "
                      nestedOptions={[
                        {
                          title: "Reduction in EMI",
                          value: "Reduction in EMI",
                        },
                        {
                          title: "Top-Up Requirement",
                          value: "Top Up Requirement",
                        },
                      ]}
                      onChange={() => {
                        loanInformationError[0].topUpTenure = "";
                        loanInformationError[0].topUpAmount = "";
                        loanInformation[0].topUpAmount = "";
                        loanInformation[0].topUpTenure = "";
                        loanInformationError[0].btPurpose = "";
                      }}
                      bind:selectedValue={loanInformation[0].btPurpose}
                    />
                  </div>
                  {#if loanInformationError[0].btPurpose}
                    <p class="text-xs text-dangerColor">
                      {loanInformationError[0].btPurpose}
                    </p>
                  {/if}
                </div>
              {:else}
                <div>
                  <div class="flex flex-col ">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Construction Amount
                    </p>
                    <CurrencyFormateInput
                      bind:inputsValue ={constructionAmount}
                      onInput={() => { constructionAmountError = "";}}
                    
                    />
                    
                  </div>
                  {#if constructionAmountError != ""}
                    <p class="text-dangerColor text-xs">
                      {constructionAmountError}
                    </p>
                  {:else if constructionAmount > 0}
                    <p class=" text-xs text-black px-2">
                      {toWords.convert(constructionAmount)}
                    </p>
                  {/if}
                </div>
              {/if}
            </div>
          </div>
          {#if loanType == "Plot Loan"}
            <div
              class=" border border-black px-3 py-2 shadow-md shadow-gray-200 bg-btnBg"
            >
              <p class="font-Paragraph text-subParaFont text-red-700">
                ⚠️ Important Information
              </p>
              <p class=" font-Paragraph text-minParaFont lg:text-paraFont">
                Balance transfer is not allowed for plot loans. However, if you
                want to proceed, you can opt for a balance transfer with
                construction, and specifying the construction amount is
                mandatory.
              </p>
            </div>
          {/if}
          {#if showLoanInformation}
            {#each loanInformation as item, i}
              <div class="grid gap-8 md:grid-cols-2 pt-[1rem]">
                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Current Property Value
                    </p>

                    <CurrencyFormateInput
                      bind:inputsValue ={loanInformation[i].propertyValue}
                      onInput={() => {loanInformationError[i].propertyValue = "";}}
                    
                    />
                   
                  </div>
                  {#if loanInformationError[i].propertyValue}
                    <p class=" text-xs text-dangerColor">
                      {loanInformationError[i].propertyValue}
                    </p>
                  {:else if loanInformation[i].propertyValue > 0}
                    <p class=" text-xs text-black px-2">
                      {toWords.convert(loanInformation[i].propertyValue)}
                    </p>
                  {/if}
                </div>

                <div>
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Principal Outstanding
                    </p>
                    <CurrencyFormateInput
                      bind:inputsValue ={loanInformation[i].principalOutstanding}
                      onInput={() => {loanInformationError[i].principalOutstanding = "";}}
                    
                    />
                   
                  </div>
                  {#if loanInformationError[i].principalOutstanding != ""}
                    <p class="text-dangerColor text-xs">
                      {loanInformationError[i].principalOutstanding}
                    </p>
                  {:else if loanInformation[i].principalOutstanding > 0}
                    <p class=" text-xs text-black px-2">
                      {toWords.convert(loanInformation[i].principalOutstanding)}
                    </p>
                  {/if}
                </div>
                <div>
                  <div class="flex flex-col gap-2">
                    <div>
                      <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                      >
                        Remaining Loan Tenure
                      </p>
                      <p
                        class=" font-Paragraph text-minParaFont lg:text-paraFont"
                      >
                        (At current lender)
                      </p>
                    </div>
                    <div
                      class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                    >
                      <input
                        type="number"
                        on:wheel={(event) => event.currentTarget.blur()}
                        bind:value={loanInformation[i].existingTenure}
                        on:input={() => {
                          loanInformationError[i].existingTenure = "";
                        }}
                        placeholder="Enter loan terms"
                        class="w-full p-2 outline-none"
                      />
                      <p class="p-2">Years</p>
                    </div>
                  </div>
                  {#if loanInformationError[i].existingTenure != ""}
                    <p class="text-dangerColor text-xs">
                      {loanInformationError[i].existingTenure}
                    </p>
                  {/if}
                </div>
                <div>
                  <div class="flex flex-col gap-2">
                    <div>
                      <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                      >
                        Interest Rate
                      </p>
                      <p
                        class=" font-Paragraph text-minParaFont lg:text-paraFont"
                      >
                        (At current lender)
                      </p>
                    </div>

                    <div
                      class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                    >
                      <p class="p-2">%</p>
                      <input
                        type="number"
                        on:wheel={(event) => event.currentTarget.blur()}
                        bind:value={loanInformation[i].existingInterestRate}
                        on:input={() => {
                          loanInformationError[i].existingInterestRate = "";
                        }}
                        placeholder="Enter Current Interest Rate"
                        class="w-full p-2 outline-none"
                      />
                    </div>
                  </div>
                  {#if loanInformationError[i].existingInterestRate != ""}
                    <p class="text-dangerColor text-xs">
                      {loanInformationError[i].existingInterestRate}
                    </p>
                  {/if}
                </div>

                {#if loanInformation[i].btPurpose == "Top Up Requirement"}
                 

                  {#if registryOptions == "Yes"}
                    <div>
                      <div class="flex flex-col gap-2">
                        <div>
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Top-Up Amount
                          </p>
                          <p
                            class=" font-Paragraph text-minParaFont lg:text-paraFont"
                          >
                            (Additional amount )
                          </p>
                        </div>
                        <CurrencyFormateInput
                            bind:inputsValue ={loanInformation[i].topUpAmount}
                            onInput={() => {loanInformationError[i].topUpAmount = "";}}
                          
                          />

                        
                      </div>
                      {#if loanInformationError[i].topUpAmount}
                        <p class="text-dangerColor text-xs">
                          {loanInformationError[i].topUpAmount}
                        </p>
                      {:else if loanInformation[i].topUpAmount > 0}
                        <p class=" text-xs text-black px-2">
                          {toWords.convert(loanInformation[i].topUpAmount)}
                        </p>
                      {/if}
                    </div>
                    {#if loanType == "Home Loan"}
                      <div>
                        <div class="flex flex-col gap-2">
                          <div>
                            <p
                              class="font-FourthHead text-minParaFont lg:text-paraFont"
                            >
                              Top Up Tenure
                            </p>
                            <p class=" font-Paragraph text-minParaFont">
                              (Maximum 15 years allowed)
                            </p>
                          </div>

                          <div
                            class="flex items-center border border-black bg-white font-Paragraph text-paraFont"
                          >
                            <input
                              type="number"
                              on:wheel={(event) => event.currentTarget.blur()}
                              bind:value={loanInformation[i].topUpTenure}
                              on:input={() => {
                                loanInformationError[i].topUpTenure = "";
                              }}
                              placeholder=""
                              class="w-full p-2 outline-none"
                            />
                            <p class=" font-FifthHead px-1">Years</p>
                          </div>
                        </div>
                        {#if loanInformationError[i].topUpTenure}
                          <p class="text-dangerColor text-xs">
                            {loanInformationError[i].topUpTenure}
                          </p>
                        {/if}
                      </div>
                    {/if}
                  {/if}
                {/if}

                <div>
                  <div class="flex flex-col gap-2">
                    <div>
                      <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                      >
                        New Loan Tenure
                      </p>
                      <p
                        class=" font-Paragraph text-minParaFont lg:text-paraFont"
                      >
                        (Looking from new lender)
                      </p>
                    </div>

                    <div
                      class="flex items-center border border-black bg-white font-Paragraph text-paraFont"
                    >
                      <input
                        type="number"
                        on:wheel={(event) => event.currentTarget.blur()}
                        bind:value={loanTerms}
                        on:input={() => {
                          loanTermsError = "";
                        }}
                        placeholder="Enter loan terms"
                        class="w-full p-2 outline-none"
                      />
                      <p class="  p-2">Years</p>
                    </div>
                  </div>
                  {#if loanTermsError}
                    <p class="text-dangerColor text-xs">
                      {loanTermsError}
                    </p>
                  {/if}
                </div>
                <div class=" flex flex-col gap-2">
                  <div>
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      Existing borrower(s)
                    </p>
                    <p
                      class=" font-Paragraph text-minParaFont lg:text-paraFont"
                    >
                      ( Repaying the loan)
                    </p>
                  </div>

                  
                  <Select
                    selectId="loanIsFor"
                    classFont="font-Paragraph border border-black text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                    optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                    chevronColor="text-black"
                    nestedOptions={loanIsFor}
                    onChange={() => {
                      addApplicants();
                    }}
                    bind:selectedValue={selectedApplicants}
                  />
                </div>
              </div>
            {/each}
          {/if}
        </div>

        <div class=" ">
          {#if showFinancialInformation}
            {#each applicantCustomData as item, i}
              {#if i == 0}
                <div class=" py-2">
                  <div
                    id="details-{i}"
                    class="grid cursor-pointer border-b border-gray-500"
                    on:click={() => {
                      firstApplicantShow = !firstApplicantShow;
                    }}
                  >
                    <div
                      class="p-2 font-FourthHead text-minParaFont lg:text-paraFont flex gap-2"
                    >
                      <span
                        class="flex h-5 w-5 items-center justify-center rounded-full bg-darkColor"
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
                    <div class="grid gap-8 md:grid-cols-2 py-2">
                      <div>
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Occupation
                          </p>
                          
                          <Select
                            selectId="occupations"
                            classFont="font-Paragraph border border-black text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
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
                            applicantCustomError[i].occupation = "";
                            changedata();
                          }}
                            bind:selectedValue={
                              applicantCustomData[i].occupation
                            }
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
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Age
                          </p>
                          <div
                            class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                          >
                            <input
                              type="number"
                              on:wheel={(event) => event.currentTarget.blur()}
                              bind:value={applicantCustomData[i].age}
                              on:input={() =>
                                (applicantCustomError[i].age = "")}

                              on:change={()=> { findMaxAge(
                                applicantCustomData[i].occupation,
                                applicantCustomData[i].age,
                                i
                              )}}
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
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Monthly Income
                          </p>
                          <CurrencyFormateInput
                            bind:inputsValue ={applicantCustomData[i].monthlyIncome}
                            onInput={() => {applicantCustomError[i].monthlyIncome  = "";}}
                            onChange={() => {monthlyIncomeValidation(applicantCustomData[i].monthlyIncome , i)}}
                          />
                          
                        </div>
                        {#if applicantCustomError[i].monthlyIncome != ""}
                          <p class="text-dangerColor text-xs">
                            {applicantCustomError[i].monthlyIncome}
                          </p>
                        {:else if applicantCustomData[i].monthlyIncome > 0}
                          <p class=" text-xs text-black px-2">
                            {toWords.convert(
                              applicantCustomData[i].monthlyIncome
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
                            bind:inputsValue ={applicantCustomData[i].otherMonthlyIncome}
                            onInput={() => {applicantCustomError[i].otherMonthlyIncome  = "";}}
                            
                          />
                          
                        </div>
                        {#if applicantCustomError[i].otherMonthlyIncome != ""}
                          <p class="text-dangerColor text-xs">
                            {applicantCustomError[i].otherMonthlyIncome}
                          </p>
                        {:else if applicantCustomData[i].otherMonthlyIncome > 0}
                          <p class=" text-xs text-black px-2">
                            {toWords.convert(
                              applicantCustomData[i].otherMonthlyIncome
                            )}
                          </p>
                        {/if}
                      </div>
                      <div>
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Other EMIs <span
                              class="font-Paragraph text-minParaFont lg:text-paraFont"
                              >(Monthly)</span
                            >
                          </p>
                          <CurrencyFormateInput
                            bind:inputsValue ={applicantCustomData[i].otherEmi}
                            onInput={() => {applicantCustomError[i].otherEmi = ""}}
                            onChange={() => {otherEmiValidation(applicantCustomData[i].monthlyIncome ,applicantCustomData[i].otherEmi, i)}}
                          />
                          
                          
                        </div>
                        {#if applicantCustomError[i].otherEmi != ""}
                          <p class="text-dangerColor text-xs">
                            {applicantCustomError[i].otherEmi}
                          </p>
                        {:else if applicantCustomData[i].otherEmi > 0}
                          <p class=" text-xs text-black px-2">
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
                            classFont="font-Paragraph border border-black text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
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
                              applicantCustomError[i].creditScore = "";
                            }}
                            bind:selectedValue={
                              applicantCustomData[i].creditScore
                            }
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
              {:else}
                <div class=" py-2">
                  <div
                    id="details-{i}"
                    class="grid cursor-pointer border-b border-gray-500"
                    on:click={() => toggleDetails(i)}
                  >
                    <div
                      class="p-2 font-FourthHead text-minParaFont lg:text-paraFont flex gap-2"
                    >
                      <span
                        class="flex h-5 w-5 items-center justify-center rounded-full bg-darkColor"
                      >
                        <i
                          class={`fa-solid ${item.showDetails ? "fa-minus" : "fa-plus"} text-center text-white`}
                        ></i>
                      </span>
                      <span
                        class=" {headingError[i].value == 'error'
                          ? 'text-dangerColor'
                          : ''} ">{loanIsFor[i].name}</span
                      >
                    </div>
                  </div>
                  {#if item.showDetails}
                    <div class="grid gap-4 md:grid-cols-2 py-2">
                      <div>
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Relation with primary applicant
                          </p>
                          
                          <Select
                            selectId="relation"
                            classFont="font-Paragraph border border-black text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                            optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                            chevronColor="text-black "
                            options={family}
                            on:change={() => {
                              applicantCustomError[i].relationShip = "";
                              applicantCustomError[i].age = "";
                            }}
                            bind:selectedValue={
                              applicantCustomData[i].relationShip
                            }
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
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Occupation
                          </p>
                          
                          <Select
                            selectId="occupations"
                            classFont="font-Paragraph border border-black text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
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
                              applicantCustomError[i].occupation = "";
                              applicantCustomError[i].age = "";
                            }}
                            bind:selectedValue={
                              applicantCustomData[i].occupation
                            }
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
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Age
                          </p>
                          <div
                            class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                          >
                            <input
                              type="number"
                              on:wheel={(event) => event.currentTarget.blur()}
                              bind:value={applicantCustomData[i].age}
                              on:input={() =>
                                (applicantCustomError[i].age = "")}

                              on:change={()=> { findMaxAge(
                                applicantCustomData[i].occupation,
                                applicantCustomData[i].age,
                                i
                              )}}  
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
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Monthly Income
                          </p>
                          <CurrencyFormateInput
                              bind:inputsValue ={applicantCustomData[i].monthlyIncome}
                              onInput={() => {applicantCustomError[i].monthlyIncome  = "";}}
                              onChange={() => {monthlyIncomeValidation(applicantCustomData[i].monthlyIncome , i)}}
                          />
                          
                        </div>
                        {#if applicantCustomError[i].monthlyIncome != ""}
                          <p class="text-dangerColor text-xs">
                            {applicantCustomError[i].monthlyIncome}
                          </p>
                        {:else if applicantCustomData[i].monthlyIncome > 0}
                          <p class=" text-xs text-black px-2">
                            {toWords.convert(
                              applicantCustomData[i].monthlyIncome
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
                            bind:inputsValue ={applicantCustomData[i].otherMonthlyIncome}
                            onInput={() => {applicantCustomError[i].otherMonthlyIncome  = "";}}
                            
                          />
                          
                        </div>
                        {#if applicantCustomError[i].otherMonthlyIncome != ""}
                          <p class="text-dangerColor text-xs">
                            {applicantCustomError[i].otherMonthlyIncome}
                          </p>
                        {:else if applicantCustomData[i].otherMonthlyIncome > 0}
                          <p class=" text-xs text-black px-2">
                            {toWords.convert(
                              applicantCustomData[i].otherMonthlyIncome
                            )}
                          </p>
                        {/if}
                      </div>

                      <div>
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            Other EMIs <span
                              class="font-Paragraph text-minParaFont lg:text-paraFont"
                              >(Monthly)</span
                            >
                          </p>
                          <CurrencyFormateInput
                              bind:inputsValue ={applicantCustomData[i].otherEmi}
                              onInput={() => {applicantCustomError[i].otherEmi = ""}}
                              onChange={() => {otherEmiValidation(applicantCustomData[i].monthlyIncome ,applicantCustomData[i].otherEmi, i)}}
                          />

                        </div>
                        {#if applicantCustomError[i].otherEmi != ""}
                          <p class="text-dangerColor text-xs">
                            {applicantCustomError[i].otherEmi}
                          </p>
                        {:else if applicantCustomData[i].otherEmi > 0}
                          <p class=" text-xs text-black px-2">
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
                            classFont="font-Paragraph border border-black text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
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
                              applicantCustomError[i].creditScore = "";
                            }}
                            bind:selectedValue={
                              applicantCustomData[i].creditScore
                            }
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
          {/if}
        </div>
        {#if loanInformation[0].btPurpose == "Top Up Requirement"}
          <div class=" flex justify-center">
            <p
              class=" font-Paragraph text-minParaFont lg:text-paraFont text-black"
            >
              Top-up is only possible if the property is <span
                class=" font-FifthHead">registered</span
              > in the owner's name.
            </p>
          </div>
        {/if}

        <div class=" flex justify-center">
          <button
            class=" h-fit rounded-full bg-btnBg px-6 py-2 text-center font-Paragraph text-minParaFont lg:text-paraFont"
            on:click={()=> {scrollFunctionCall = false ; validateInput()}}>Calculate</button
          >
        </div>
      </div>

      <div
        id="resultView"
        class="bg-dividerColor col-span-12 lg:col-span-6 2xl:col-span-5 p-[1rem] flex flex-col gap-[2rem]"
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
          {#if allBankData?.length > 0 && !lowIncomeValue}
            {#each allBankData as item, i}
              <div
                class="flex w-full flex-col gap-0 bg-white border border-black p-2 text-black backdrop-blur-xl relative"
              >
                <div class="w-full flex flex-col gap-4 md:gap-[2rem] p-2">
                  <div class="flex w-full justify-between mx-auto items-center">
                    <div
                      class="h-[2.5rem] bg-[#F3F4F6] w-[6rem] flex justify-center items-center p-1"
                    >
                      <img
                        class="h-full w-full object-fill"
                        src={item.BankLogo}
                        alt="bank-logo"
                      />
                    </div>

                    <div>
                      <button
                        on:click={() => {
                          applyFunction(item);
                        }}
                        class="bg-btnBg px-[3rem] py-2 rounded-full font-Paragraph text-minParaFont"
                        >Check offer</button
                      >
                    </div>
                  </div>
                  {#if loanInformation[0].btPurpose == "" || loanInformation[0].btPurpose == "Reduction in EMI"}
                    {#if item.InterestRate > loanInformation[0].existingInterestRate}
                      <p class=" font-Paragraph text-minParaFont text-btnBg">
                        ⚠️ The new loan carries a higher interest rate, which
                        may
                        <br />
                        increase the total interest burden over time, reducing the
                        <br />
                        financial advantage of the transfer.
                      </p>
                    {:else if item.InterestRate < loanInformation[0].existingInterestRate}
                      <p class=" font-Paragraph text-minParaFont text-black">
                        ✅ Good news! The balance transfer offers a lower
                        interest
                        <br />
                        rate, helping you pay less in total interest over time. 🏦"
                      </p>
                      {#if totalPayment - Math.round(item.TotalEMI) * item.LoanTenure > 100}
                        <div
                          class=" w-60 p-2 flex gap-3 border-b border-btnBg font-Paragraph text-minParaFont lg:text-paraFont"
                        >
                          <p
                            class="font-Paragraph text-minParaFont lg:text-paraFont text-btnBg"
                          >
                            Total Saving
                          </p>
                          <p>
                            ₹ {Math.round(
                              totalPayment -
                                Math.round(item.TotalEMI) * item.LoanTenure
                            ).toLocaleString("en-IN")}
                          </p>
                        </div>
                      {/if}
                    {/if}
                  {/if}

                  <div
                    class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 gap-4 items-center"
                  >
                    <div class="text-center py-2">
                      <div class="">
                        <p
                          class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                          {#if item.TopUpDetails?.TopUpAmount > 0}
                            {#if loanType == "Plot Loan"}
                              Sanction Amount
                            {:else}
                              Sanction Amount with top-Up
                            {/if}
                          {:else}
                            Sanction Amount
                          {/if}
                        </p>
                        <p
                          class="font-Paragraph text-minParaFont lg:text-paraFont text-black"
                        >
                          ₹&nbsp{(
                            Math.round(item.LoanEligibility / 1000) * 1000
                          ).toLocaleString("en-IN")}/-
                        </p>
                      </div>
                    </div>

                    <div class=" text-center py-2">
                      <div class="">
                        <p
                          class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                          {#if item.TopUpDetails?.TopUpAmount > 0}
                            Total EMI
                          {:else}
                            EMI
                          {/if}
                        </p>
                        <p
                          class="font-Paragraph text-minParaFont lg:text-paraFont text-black"
                        >
                          {#if loanType == "Personal Loan"}
                            ₹&nbsp {Math.round(item.LoanEMI).toLocaleString(
                              "en-IN"
                            )}/-
                          {:else}
                            ₹&nbsp {Math.round(item.TotalEMI).toLocaleString(
                              "en-IN"
                            )}/-
                          {/if}
                        </p>
                      </div>
                    </div>

                    <div class=" text-center py-2">
                      <div class="">
                        <p
                          class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                          Interest
                        </p>
                        <p
                          class="font-Paragraph text-minParaFont lg:text-paraFont text-black"
                        >
                          {item.InterestRate} %
                        </p>
                      </div>
                    </div>
                    {#if item.TopUpDetails?.TopUpAmount > 0}
                      <div class=" text-center py-2">
                        <div class="">
                          <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                          >
                            {#if loanType == "Plot Loan"}
                              Interest Rate <sup
                                class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont"
                                >(construction)</sup
                              >
                            {:else}
                              Top-Up interest
                            {/if}
                          </p>
                          <p
                            class="font-Paragraph text-minParaFont lg:text-paraFont text-black"
                          >
                            {item.TopUpDetails?.TopUpInterst} %
                          </p>
                        </div>
                      </div>
                    {/if}

                    <div class=" text-center py-2">
                      <div class="">
                        <p
                          class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                          Tenure
                        </p>
                        <p
                          class="font-Paragraph text-minParaFont lg:text-paraFont text-black"
                        >
                          {item.LoanTenure / 12} years
                        </p>
                      </div>
                    </div>
                    {#if loanType == "Home Loan"}
                      {#if item.TopUpDetails?.TopUpAmount > 0}
                        <div class=" text-center py-2">
                          <div class="">
                            <p class="font-Paragraph text-minParaFont">
                              Top-Up tenure
                            </p>
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont text-black"
                            >
                              {item.TopUpDetails?.TopUpTenure}
                              years.
                            </p>
                          </div>
                        </div>
                      {/if}
                    {/if}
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
                                  <i class="fa-solid fa-check-square text-btnBg"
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
            {/each}
          {:else if lowIncomeValue}
            <p class=" font-Paragraph text-paraFont text-black">
              Balance transfer is not possible due <br />
              to a high outstanding loan and low income.
              <br />
              Increase your income to become eligible.
            </p>
          {/if}
        </div>
      </div>
    </div>

    <div class="flex flex-col md:flex-row gap-4 md:gap-0">
      <div
        class="flex flex-col items-center justify-center text-center gap-4 border border-borderColor p-[2rem] md:w-1/2"
      >
        <p class="font-FourthHead text-miniSubHead md:text-minSubHead">
          Found some problem?
        </p>

        <button
          on:click={() => {
            goto("/complaint-compliment#feedback");
          }}
          class=" font-Paragraph text-subParaFont bg-btnBg px-6 py-2 rounded-full"
        >
          Help us improve this calculator</button
        >
      </div>

      <div class="grid gap-[2rem] border border-borderColor p-[2rem] md:w-1/2">
        <div class="grid gap-4 md:mt-[1.5rem]">
          <p class="font-FourthHead text-miniSubHead md:text-minSubHead">
            Get personalized offer for your <span
              class="border-b-2 border-btnBg"
              >{loanType}
            </span> Balance Trasnfer
          </p>
          <!-- <p class="font-FifthHead text-minParaFont md:text-minParaFont">
            Get conditional pre-approval so you can confidently find your
            property. Chat to one of our lenders or start your application
            online in 10 minutes.
          </p> -->
        </div>
        <div class="grid gap-4">
          <!-- <div class="grid gap-2">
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
          </div> -->
          <div class="grid md:flex gap-2">
            <!-- <div class="xl:w-3/5">
              <Button
                btnName="Check full Offer"
                link="/get-started/how-can-we-help"
                btnBorder="#E3E3E3"
                btnColor="#ffcc00"
                onClick={valuefill}
              />
            </div> -->
            <div class="xl:2/5 w-full sm:w-4/5 lg:w-3/5">
              <Button btnName="Book an appointment" link="/appointment" />
            </div>
          </div>
        </div>
      </div>
    </div>
    <div
      class="px-[0.5rem] py-[1rem] md:p-[4rem] flex flex-col lg:flex-row justify-center items-center gap-[3rem]"
    >
      <div class="">
        <h2
          class="text-center font-ThirdHead text-mobSubHead md:text-start md:text-miniHeadFont lg:text-minHeadFont"
        >
          Balance Transfer : When and Why
        </h2>
      </div>

      <div class="w-full md:w-auto">
        <Button
          link="/home-loan/balance-transfer"
          btnBorder="#4F4C4D"
          btnName="Read in detail"
          btnColor="#ffCC00"
        />
      </div>
    </div>

    {#if comparisonArray?.length > 0}
      <div class="w-full left-0 mx-auto fixed bottom-0 z-40">
        <div
          transition:fly={{ y: 200, duration: 1000 }}
          class=" mx-4 px-3 py-2 bg-dividerColor  border h-auto"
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
        CalculatorName="BalanceTransfer"
        bind:compareBankName={comparisonArray}
        bind:compareView
        bind:closeComponent={closeCompareFeild}
      />
    {/if}
  </div>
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
