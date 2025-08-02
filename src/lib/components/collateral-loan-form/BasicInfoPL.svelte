<script lang="ts">
  import { applicationData } from "$lib/store/stores.js";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { ToWords } from "to-words";
  import Radio from "$lib/components/Radio.svelte";
  import { z } from "zod";
  import {
    schemaOfBasicInformationofapplicant,
    schemaOfBasicInformationOfCompany,
    schemaOfBasicInformationOfdirector,
  } from "$lib/formValidationSchema";
  import LargeScreenDatePicker from "$lib/components/datePickerOfLargeScreen.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import Datepicker from "$lib/components/customDatePicker.svelte";
  import { Banks } from "$lib/data/BankName.js";

  import { onMount } from "svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import FindAgeValue from "$lib/components/FindAgeValue.svelte";

  let professionType = [
    "Select Your Profession",
    "Lawyer",
    "Chartered Accountant",
    "MBBS Doctor",
    "Architect",
  ];
  let titles = ["Mr.", "Mrs.", "Miss", "Dr.", "CA"];

  const toWords = new ToWords();
  let empStatus = [
    "Select Employment Type",
    "Employed(Government)",
    "Employed(Private)",
    "Self-employed(Professional)",
    "Self-employed(Businessman)",
  ];

  onMount(() => {
    if ($applicationData.allApplicantDetails.length < 1) {
      if ($applicationData.tellUsApplying == "Individual") {
        $applicationData.allApplicantDetails = [{}];
      } else if (
        $applicationData.tellUsApplying == "Company (Non-individual entity)"
      ) {
        if (
          $applicationData.allApplicantDetails.length !=
          $applicationData.numberOfDirectorOrApplicant
        ) {
          $applicationData.allApplicantDetails = [];
          for (
            let i = 0;
            i < $applicationData.numberOfDirectorOrApplicant + 1;
            i++
          ) {
            if (i == 0) {
              $applicationData.allApplicantDetails = [
                ...$applicationData.allApplicantDetails,
                { companyName: "" },
              ];
            } else {
              $applicationData.allApplicantDetails = [
                ...$applicationData.allApplicantDetails,
                { fullNameOfApplicant: "" },
              ];
            }
          }
        }
      }
    }
  });

  if (!$applicationData.selectedToRemove) {
    $applicationData.selectedToRemove = [];
  }
  function calculateEMI(principal, interestRate, loanTerm) {
    let monthlyInterestRate = interestRate / 12 / 100;

    let emi =
      (principal *
        monthlyInterestRate *
        Math.pow(1 + monthlyInterestRate, loanTerm)) /
      (Math.pow(1 + monthlyInterestRate, loanTerm) - 1);
    return Math.round(emi);
  }

  $: {
    if ($applicationData.LoanName == "Business Loan") {
      if ($applicationData.allApplicantDetails.length > 0) {
        $applicationData.allApplicantDetails[0].EmploymentType =
          "Self-employed(Businessman)";
        if (!$applicationData.allApplicantDetails[0].depreciationArray) {
          $applicationData.allApplicantDetails[0].depreciationArray = [];
          $applicationData.allApplicantDetails[0].netProfitArray = [];
        }
        $applicationData.allApplicantDetails[0].maxlengthOfTurnOver = 3;
      }
    } else if ($applicationData.LoanName == "Professional Loan") {
      if ($applicationData.allApplicantDetails.length > 0) {
        $applicationData.allApplicantDetails[0].EmploymentType =
          "Self-employed(Professional)";
        if (!$applicationData.allApplicantDetails[0].grossReceiptsArray) {
          $applicationData.allApplicantDetails[0].grossReceiptsArray = [];
          $applicationData.allApplicantDetails[0].netProfit = [];
        }
        $applicationData.allApplicantDetails[0].maxlengthOfTurnOver = 3;
      }
    }
    if (
      $applicationData.allApplicantDetails.length ==
        $applicationData.allApplicantDetails.length &&
      $applicationData.allApplicantDetails.length > 0
    ) {
      for (let i = 0; i < $applicationData.allApplicantDetails.length; i++) {
        if (
          $applicationData.allApplicantDetails[i].existingRoleOfPerson !=
          $applicationData.allApplicantDetails[i].existingRoleOfPerson
        ) {
          $applicationData.allApplicantDetails = JSON.parse(
            JSON.stringify($applicationData.allApplicantDetails)
          );
        }
      }
    }
  }
  onMount(async () => {
    if (
      !$applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany &&
      $applicationData.tellUsApplying == "Company (Non-individual entity)"
    ) {
      $applicationData.allApplicantDetails[0].annualTurnOverOfCompany = [];
      $applicationData.allApplicantDetails[0].annualNetProfit = [];
      $applicationData.allApplicantDetails[0].maxlengthOfTurnOver = 3;
    } else if (
      $applicationData?.tellUsApplying != "Company (Non-individual entity)" &&
      $applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany
    ) {
      delete $applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany;
      delete $applicationData.allApplicantDetails[0].annualNetProfit;
    }
  });

  let id = 0;
  export function getUniqueId(): string {
    return id++ + "";
  }
  let showImage = false;
  let currentDate = new Date();
  let currentMonth = currentDate.getMonth();
  let currentYear = currentDate.getFullYear();
  let startYear = 0;
  let endYear = 0;
  if (currentMonth == 11) {
    endYear = currentYear / 100;
    startYear = currentYear - 3;
  } else {
    endYear = (currentYear - 3) % 100;
    startYear = currentYear - 4;
  }
  function arrayFunction(index) {
    if (
      $applicationData.allApplicantDetails[index].EmploymentType ==
      "Self-employed(Businessman)"
    ) {
      delete $applicationData.allApplicantDetails[index].monthlyOtherIncome;
      if (!$applicationData.allApplicantDetails[index].depreciationArray) {
        $applicationData.allApplicantDetails[index].depreciationArray = [];
        $applicationData.allApplicantDetails[index].netProfitArray = [];

        $applicationData.allApplicantDetails[index].maxlengthOfTurnOver = 3;
      }
      if ($applicationData.allApplicantDetails[index].grossReceiptsArray) {
        delete $applicationData.allApplicantDetails[index].grossReceiptsArray;
        delete $applicationData.allApplicantDetails[index].netProfit;
      }
      if ($applicationData.allApplicantDetails[index].profitArray) {
        delete $applicationData.allApplicantDetails[index].profitArray;
      }

      if ($applicationData.allApplicantDetails[index].netProfitArray) {
        if (
          $applicationData.allApplicantDetails[index].netProfitArray.length ==
          $applicationData.allApplicantDetails[index].maxlengthOfTurnOver
        ) {
          if (
            $applicationData.allApplicantDetails[index].maxlengthOfTurnOver == 3
          ) {
            if (
              $applicationData.allApplicantDetails[index].netProfitArray
                .length == 3 &&
              $applicationData.allApplicantDetails[index].depreciationArray
                .length == 3 &&
              !$applicationData.allApplicantDetails[
                index
              ].netProfitArray.includes(null) &&
              !$applicationData.allApplicantDetails[
                index
              ].depreciationArray.includes(null)
            ) {
              let sumOfAllValueOfBusiness =
                $applicationData.allApplicantDetails[
                  index
                ].netProfitArray.reduce((acc, curr) => acc + curr, 0);
              let sumOfAllturnOver = $applicationData.allApplicantDetails[
                index
              ].depreciationArray.reduce((acc, curr) => acc + curr, 0);
              $applicationData.allApplicantDetails[index].monthlyIncome =
                Math.round((sumOfAllValueOfBusiness + sumOfAllturnOver) / 36);
            } else {
              $applicationData.allApplicantDetails[index].monthlyIncome = "";
            }
          } else if (
            $applicationData.allApplicantDetails[index].maxlengthOfTurnOver ==
              1 &&
            !$applicationData.allApplicantDetails[
              index
            ].netProfitArray.includes(null) &&
            !$applicationData.allApplicantDetails[
              index
            ].depreciationArray.includes(null)
          ) {
            $applicationData.allApplicantDetails[index].monthlyIncome =
              Math.round(
                ($applicationData.allApplicantDetails[index].netProfitArray[0] +
                  $applicationData.allApplicantDetails[index]
                    .depreciationArray[0]) /
                  12
              );
          }

          if ($applicationData.allApplicantDetails[index].ODRunning == "Yes") {
            if (
              ($applicationData.allApplicantDetails[index].ODLimit ||
                $applicationData.allApplicantDetails[index].ODLimit == 0) &&
              $applicationData.allApplicantDetails[index].ODROI &&
              $applicationData.allApplicantDetails[index].OdTenure
            ) {
              $applicationData.allApplicantDetails[index].ODEMIs = calculateEMI(
                $applicationData.allApplicantDetails[index].ODLimit,
                $applicationData.allApplicantDetails[index].ODROI,
                $applicationData.allApplicantDetails[index].OdTenure
              );
              $applicationData.allApplicantDetails[index].totalEMIs =
                $applicationData.allApplicantDetails[index].otherMonthlyEMI +
                $applicationData.allApplicantDetails[index].ODEMIs;
            }
          } else if (
            $applicationData.allApplicantDetails[index].ODRunning == "No"
          ) {
            $applicationData.allApplicantDetails[index].totalEMIs =
              $applicationData.allApplicantDetails[index].otherMonthlyEMI;
            delete $applicationData.allApplicantDetails[index].ODEMIs;
          }
        } else {
          $applicationData.allApplicantDetails[index].monthlyIncome = "";
        }
      }
    } else if (
      $applicationData.allApplicantDetails[index].EmploymentType ==
      "Self-employed(Professional)"
    ) {
      delete $applicationData.allApplicantDetails[index].monthlyOtherIncome;
      if (!$applicationData.allApplicantDetails[index].grossReceiptsArray) {
        $applicationData.allApplicantDetails[index].grossReceiptsArray = [];
        $applicationData.allApplicantDetails[index].netProfit = [];
        $applicationData.allApplicantDetails[index].maxlengthOfTurnOver = 3;
      }
      if ($applicationData.allApplicantDetails[index].profitArray) {
        delete $applicationData.allApplicantDetails[index].profitArray;
      }
      if ($applicationData.allApplicantDetails[index].depreciationArray) {
        delete $applicationData.allApplicantDetails[index].depreciationArray;
        delete $applicationData.allApplicantDetails[index].netProfitArray;
      }

      if ($applicationData.allApplicantDetails[index].grossReceiptsArray) {
        if (
          $applicationData.allApplicantDetails[index].grossReceiptsArray
            .length == 3
        ) {
          if (
            $applicationData.allApplicantDetails[index].maxlengthOfTurnOver == 3
          ) {
            for (let i = 0; i < 3; i++) {
              if (
                $applicationData.allApplicantDetails[index].netProfit[i] >
                $applicationData.allApplicantDetails[index].grossReceiptsArray[
                  i
                ] *
                  0.9
              ) {
                $applicationData.allApplicantDetails[index].netProfit[i] =
                  Math.round(
                    $applicationData.allApplicantDetails[index]
                      .grossReceiptsArray[i] * 0.9
                  );
              }
            }

            if (
              $applicationData.allApplicantDetails[index].netProfit
                .length == 3 &&
              !$applicationData.allApplicantDetails[
                index
              ].grossReceiptsArray.includes(null) &&
              !$applicationData.allApplicantDetails[
                index
              ].netProfit.includes(null)
            ) {
              let sumOfAllValueOfProfessional =
                $applicationData.allApplicantDetails[
                  index
                ].netProfit.reduce((acc, curr) => acc + curr, 0);

              $applicationData.allApplicantDetails[index].monthlyIncome =
                Math.round(sumOfAllValueOfProfessional / 36);
            } else {
              $applicationData.allApplicantDetails[index].monthlyIncome = "";
            }
          } else if (
            ($applicationData.allApplicantDetails[index].maxlengthOfTurnOver =
              1)
          ) {
            if (
              $applicationData.allApplicantDetails[index].netProfit[0] >
              $applicationData.allApplicantDetails[index]
                .grossReceiptsArray[0] *
                0.9
            ) {
              $applicationData.allApplicantDetails[index].netProfit[0] =
                Math.round(
                  $applicationData.allApplicantDetails[index]
                    .grossReceiptsArray[0] * 0.9
                );
            }
            $applicationData.allApplicantDetails[index].monthlyIncome =
              Math.round(
                $applicationData.allApplicantDetails[index].netProfit[0] /
                  12
              );
          }
          if ($applicationData.allApplicantDetails[index].ODRunning == "Yes") {
            if (
              ($applicationData.allApplicantDetails[index].ODLimit ||
                $applicationData.allApplicantDetails[index].ODLimit == 0) &&
              $applicationData.allApplicantDetails[index].ODROI &&
              $applicationData.allApplicantDetails[index].OdTenure
            ) {
              $applicationData.allApplicantDetails[index].ODEMIs = calculateEMI(
                $applicationData.allApplicantDetails[index].ODLimit,
                $applicationData.allApplicantDetails[index].ODROI,
                $applicationData.allApplicantDetails[index].OdTenure
              );
              $applicationData.allApplicantDetails[index].totalEMIs =
                $applicationData.allApplicantDetails[index].otherMonthlyEMI +
                $applicationData.allApplicantDetails[index].ODEMIs;
            }
          } else if (
            $applicationData.allApplicantDetails[index].ODRunning == "No"
          ) {
            $applicationData.allApplicantDetails[index].totalEMIs =
              $applicationData.allApplicantDetails[index].otherMonthlyEMI;
            delete $applicationData.allApplicantDetails[index].ODEMIs;
          }
        } else {
          $applicationData.allApplicantDetails[index].netProfit = [];
          $applicationData.allApplicantDetails[index].monthlyIncome = "";
        }
      }
    } else if (
      $applicationData.allApplicantDetails[index].EmploymentType ==
        "Employed(Government)" ||
      $applicationData.allApplicantDetails[index].EmploymentType ==
        "Employed(Private)"
    ) {
      if ($applicationData.allApplicantDetails[index].grossReceiptsArray) {
        delete $applicationData.allApplicantDetails[index].grossReceiptsArray;
        delete $applicationData.allApplicantDetails[index].netProfit;
      }
      if ($applicationData.allApplicantDetails[index].depreciationArray) {
        delete $applicationData.allApplicantDetails[index].depreciationArray;
        delete $applicationData.allApplicantDetails[index].netProfitArray;
      }
      if ($applicationData.allApplicantDetails[index].profitArray) {
        delete $applicationData.allApplicantDetails[index].profitArray;
      }
      if (
        $applicationData.allApplicantDetails[index]?.monthlyOtherIncome >= 0
      ) {
        $applicationData.allApplicantDetails[index].monthlyIncome = Math.round(
          $applicationData.allApplicantDetails[index].fixedSalary +
            $applicationData.allApplicantDetails[index]?.monthlyOtherIncome *
              0.5
        );

        $applicationData.allApplicantDetails[index].totalGrossIncome =
          Math.round(
            $applicationData.allApplicantDetails[index].grossIncome +
              $applicationData.allApplicantDetails[index]?.monthlyOtherIncome *
                0.5
          );
      } else {
        $applicationData.allApplicantDetails[index].monthlyIncome =
          $applicationData.allApplicantDetails[index].fixedSalary;
        $applicationData.allApplicantDetails[index].totalGrossIncome =
          $applicationData.allApplicantDetails[index].grossIncome;
      }

      if ($applicationData.allApplicantDetails[index].ODRunning == "Yes") {
        if (
          ($applicationData.allApplicantDetails[index].ODLimit ||
            $applicationData.allApplicantDetails[index].ODLimit == 0) &&
          $applicationData.allApplicantDetails[index].ODROI &&
          $applicationData.allApplicantDetails[index].OdTenure
        ) {
          $applicationData.allApplicantDetails[index].ODEMIs = calculateEMI(
            $applicationData.allApplicantDetails[index].ODLimit,
            $applicationData.allApplicantDetails[index].ODROI,
            $applicationData.allApplicantDetails[index].OdTenure
          );
          $applicationData.allApplicantDetails[index].totalEMIs =
            $applicationData.allApplicantDetails[index].otherMonthlyEMI +
            $applicationData.allApplicantDetails[index].ODEMIs;
        }
      } else if (
        $applicationData.allApplicantDetails[index].ODRunning == "No"
      ) {
        $applicationData.allApplicantDetails[index].totalEMIs =
          $applicationData.allApplicantDetails[index].otherMonthlyEMI;
        delete $applicationData.allApplicantDetails[index].ODEMIs;
      }
    } else {
      $applicationData.allApplicantDetails[index].monthlyIncome = 0;
      if ($applicationData.allApplicantDetails[index].grossReceiptsArray) {
        delete $applicationData.allApplicantDetails[index].grossReceiptsArray;
        delete $applicationData.allApplicantDetails[index].netProfit;
      }
      if ($applicationData.allApplicantDetails[index].depreciationArray) {
        delete $applicationData.allApplicantDetails[index].depreciationArray;
        delete $applicationData.allApplicantDetails[index].netProfitArray;
      }
      if ($applicationData.allApplicantDetails[index].profitArray) {
        delete $applicationData.allApplicantDetails[index].profitArray;
      }
    }
  }

  let listSchemaOfCompany: any;
  let listSchemaOfDirector: any;

  let validatedList: any;
  $: {
    if ($applicationData.tellUsApplying != "Company (Non-individual entity)") {
      validatedList = z
        .array(schemaOfBasicInformationofapplicant)
        .safeParse($applicationData.allApplicantDetails);
    } else if (
      $applicationData.tellUsApplying == "Company (Non-individual entity)"
    ) {
      listSchemaOfCompany = schemaOfBasicInformationOfCompany.safeParse(
        $applicationData.allApplicantDetails[0]
      );
      let indexToRemove = 0;
      let newArray = $applicationData.allApplicantDetails.filter(
        (_, index) => index !== indexToRemove
      );
      listSchemaOfDirector = z
        .array(schemaOfBasicInformationOfdirector)
        .safeParse(newArray);
    }
  }

  $: {
    if (
      $applicationData.incomeTaxAvailableOneFinancialYear &&
      $applicationData.tellUsApplying == "Company (Non-individual entity)"
    ) {
      $applicationData.allApplicantDetails[0].maxlengthOfTurnOver = 1;
    }

    if (
      $applicationData.tellUsApplying == "Company (Non-individual entity)" &&
      $applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany
    ) {
      if ($applicationData.allApplicantDetails[0].maxlengthOfTurnOver == 3) {
        if (
          $applicationData.allApplicantDetails[0].annualNetProfit.length == 3 &&
          !$applicationData.allApplicantDetails[0].annualNetProfit.includes(
            null
          ) &&
          !$applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany.includes(
            null
          )
        ) {
          let sumOfCompanyNetProfit =
            $applicationData.allApplicantDetails[0].annualNetProfit.reduce(
              (acc, curr) => acc + curr,
              0
            );
          let sumOfannualTurnOverOfCompany =
            $applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany.reduce(
              (acc, curr) => acc + curr,
              0
            );
          $applicationData.allApplicantDetails[0].monthlyIncome =
            (sumOfCompanyNetProfit + sumOfannualTurnOverOfCompany) / 36;
        } else {
          $applicationData.allApplicantDetails[0].monthlyIncome = "";
        }
      } else if (
        $applicationData.allApplicantDetails[0].maxlengthOfTurnOver == 1 &&
        !$applicationData.allApplicantDetails[0].annualNetProfit.includes(
          null
        ) &&
        !$applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany.includes(
          null
        )
      ) {
        $applicationData.allApplicantDetails[0].monthlyIncome =
          ($applicationData.allApplicantDetails[0].annualNetProfit[0] +
            $applicationData.allApplicantDetails[0]
              ?.annualTurnOverOfCompany[0]) /
          12;
      } else {
        $applicationData.allApplicantDetails[0].monthlyIncome = "";
      }
    }
  }
  $applicationData.selectedduplicaterelationship = false;

  function calculateAge(birthdate) {
    const today = new Date();
    const birthDate = new Date(birthdate);
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();

    if (months < 0) {
      years--;
      months += 12;
    }

    return { years, months };
  }
  ////////////////////////////////////////////show error message///////////////////////////////////

  function handleBlur(i) {
    if (
      $applicationData.allApplicantDetails[i].EmploymentType ==
      "Self-employed(Others)"
    ) {
      if ($applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3) {
        if (
          $applicationData.allApplicantDetails[i].profitArray.length == 3 &&
          !$applicationData.allApplicantDetails[i].profitArray.includes(null)
        ) {
          if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
            $applicationData.allApplicantDetails[i].error =
              "Since your average monthly income is below ₹25,000, lenders are unable to proceed with your application.";
          } else {
            delete $applicationData.allApplicantDetails[i].error;
          }
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      } else {
        if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
          $applicationData.allApplicantDetails[i].error =
            "Since your average monthly income is below ₹25,000, lenders are unable to proceed with your application.";
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      }
    } else if (
      $applicationData.allApplicantDetails[i].EmploymentType ==
      "Self-employed(Professional)"
    ) {
      if ($applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3) {
        if (
          $applicationData.allApplicantDetails[i].netProfit.length == 3 &&
          !$applicationData.allApplicantDetails[i].netProfit.includes(null)
        ) {
          if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
            $applicationData.allApplicantDetails[i].error =
              "Since your average monthly income is below ₹25,000, lenders are unable to proceed with your application.";
          } else {
            delete $applicationData.allApplicantDetails[i].error;
          }
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      } else {
        if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
          $applicationData.allApplicantDetails[i].error =
            "Since your average monthly income is below ₹25,000, lenders are unable to proceed with your application.";
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      }
    } else if (
      $applicationData.allApplicantDetails[i].EmploymentType ==
      "Self-employed(Businessman)"
    ) {
      if ($applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3) {
        if (
          $applicationData.allApplicantDetails[i].netProfitArray.length == 3 &&
          $applicationData.allApplicantDetails[i].depreciationArray.length ==
            3 &&
          !$applicationData.allApplicantDetails[i].netProfitArray.includes(
            null
          ) &&
          !$applicationData.allApplicantDetails[i].depreciationArray.includes(
            null
          )
        ) {
          if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
            $applicationData.allApplicantDetails[i].error =
              "Since your average monthly income is below ₹25,000, lenders are unable to proceed with your application.";
          } else {
            delete $applicationData.allApplicantDetails[i].error;
          }
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      } else {
        if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
          $applicationData.allApplicantDetails[i].error =
            "Since your average monthly income is below ₹25,000, lenders are unable to proceed with your application.";
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      }
    } else {
      if ($applicationData.allApplicantDetails[i].fixedSalary < 25000) {
        $applicationData.allApplicantDetails[i].error =
          "Since your average monthly income is below ₹25,000, lenders are unable to proceed with your application.";
      } else {
        delete $applicationData.allApplicantDetails[i].error;
      }
    }
  }

  onMount(() => {
    if (
      $applicationData.ApplicantIsNRI == "Yes" &&
      $applicationData.tellUsApplying == "Individual"
    ) {
      $applicationData.allApplicantDetails[0].applicantIsNRI = "Yes";
    }
  });

  let loaderValue = false;

  function calculateDOBFromAge(age) {
    const today = new Date();
    const birthYear = today.getFullYear() - age;
    const dob = new Date(birthYear, today.getMonth(), today.getDate());
    const month = dob.getMonth() + 1;
    const day = dob.getDate();
    const year = dob.getFullYear();
    return `${month}/${day}/${year}`;
  }

  $: {
    if ($applicationData.allApplicantDetails) {
      if (
        $applicationData.allApplicantDetails[0]?.EmploymentType ==
        "Employed(Private)"
      ) {
        $applicationData.allApplicantDetails[0].maxAgeRelatedOccupation = 55;

        if ($applicationData.allApplicantDetails[0].Age?.Years > 18) {
          $applicationData.maxEligibilityTenure =
            60 - $applicationData.allApplicantDetails[0].Age?.Years;
          $applicationData.sbiLoanEligibilityTenure =
            70 - $applicationData.allApplicantDetails[0].Age?.Years;
        }
      } else if (
        $applicationData.allApplicantDetails[0]?.EmploymentType ==
        "Employed(Government)"
      ) {
        $applicationData.allApplicantDetails[0].maxAgeRelatedOccupation = 55;

        if ($applicationData.allApplicantDetails[0].Age?.Years > 18) {
          $applicationData.maxEligibilityTenure =
            70 - $applicationData.allApplicantDetails[0].Age?.Years;
          $applicationData.sbiLoanEligibilityTenure =
            70 - $applicationData.allApplicantDetails[0].Age?.Years;
        }
      } else if (
        $applicationData.allApplicantDetails[0]?.EmploymentType ==
          "Self-employed(Businessman)" ||
        $applicationData.allApplicantDetails[0]?.EmploymentType ==
          "Self-employed(Professional)"
      ) {
        $applicationData.allApplicantDetails[0].maxAgeRelatedOccupation = 65;

        if ($applicationData.allApplicantDetails[0].Age?.Years > 18) {
          $applicationData.maxEligibilityTenure =
            70 - $applicationData.allApplicantDetails[0].Age?.Years;
          $applicationData.sbiLoanEligibilityTenure =
            $applicationData.maxEligibilityTenure;
        }
      }
    }
  }

  function grossIncomeValidate(index) {
    let grossIncome = $applicationData.allApplicantDetails[index].grossIncome;
    let fixSalary = $applicationData.allApplicantDetails[index].fixedSalary;
    if (fixSalary >= 25000 && grossIncome >= 0) {
      if (grossIncome < fixSalary) {
        $applicationData.allApplicantDetails[index].grossIncomeError =
          "Gross income should be greater than or equal to fix salary";
      } else {
        $applicationData.allApplicantDetails[index].grossIncomeError = "";
      }
    }
  }

  let checkError = false;

  $: {
    if ($applicationData?.allApplicantDetails) {
      checkError = $applicationData.allApplicantDetails
        .filter(
          (val) =>
            val.EmploymentType == "Employed(Private)" ||
            val.EmploymentType == "Employed(Government)"
        )
        .some((item) => item.grossIncomeError != "");
    }

    if ($applicationData.mortgageYear) {
      $applicationData.mortgageYear = 5;
    }
  }
</script>

<!-- <div
    class="w-full bg-white text-black rounded-3xl z-10 shadow-md shadow-spanColor/50 border relative"
  > -->
<div class="flex justify-center w-full px-4">
  <div class="flex flex-col w-full lg:w-11/12 gap-2 pt-[1rem] justify-center">
    <div class="flex flex-col flex-start w-full">
      <h2 class="font-FirstHead text-title">Income and Obligations</h2>
    </div>
    <div class="flex flex-col gap-4">
      {#each $applicationData?.allApplicantDetails as applicant, i}
        <div class="w-full mx-auto mt-2 md:mt-[2rem]">
          {#if i == 0}
            {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
              <details class="group divide-gray-100 divide-y" open>
                <summary
                  class="flex cursor-pointer list-none items-center justify-between py-2"
                >
                  <div class="flex gap-4 items-center">
                    <div
                      class="font-FourthHead text-leastPara bg-btnBg py-1 px-3 rounded-md"
                    >
                      Applicant
                    </div>
                  </div>
                  <div>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke-width="1.5"
                      stroke="currentColor"
                      class="block h-5 w-5 group-open:hidden"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke-width="1.5"
                      stroke="currentColor"
                      class="hidden h-5 w-5 group-open:block text-btnBg"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M19.5 12h-15"
                      />
                    </svg>
                  </div>
                </summary>

                <div>
                  <div class="flex mt-2 md:mt-[2rem] flex-col gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        What's the full name of the Applicant?
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          How it appears on PAN, Passport, Aadhaar or Driving
                          license.
                        </p>
                      </div>
                    </div>
                    <div
                      class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                    >
                      {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                        <select
                          name="title"
                          id=""
                          class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white border-r border-iconColor font-FourthHead text-leastPara"
                          bind:value={
                            $applicationData.allApplicantDetails[0].title
                          }
                        >
                          {#each titles as title}
                            <option value={title}>{title}</option>
                          {/each}
                        </select>
                        <input
                          type="text"
                          name=""
                          id="area"
                          placeholder="Enter full name"
                          class="outline-none font-Paragraph text-leastPara w-full bg-white p-[0.7rem] rounded-md pl-[3.3rem] focus:ring-2 ring-btnBg"
                          bind:value={
                            $applicationData.allApplicantDetails[0]
                              .fullNameOfApplicant
                          }
                          on:keyup={() => {
                            if (
                              !/^[a-zA-Z\s\x00]{0,29}$/.test(
                                $applicationData.allApplicantDetails[0]
                                  .fullNameOfApplicant
                              )
                            ) {
                              $applicationData.allApplicantDetails[0].fullNameOfApplicant =
                                "";
                            }
                          }}
                        />
                      {/if}
                    </div>
                  </div>

                  {#if $applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Profesional Loan"}
                    <div class="flex flex-col gap-2 mt-[2rem] md:mt-[5rem]">
                      <label
                        for="TypeOfResidence"
                        class="font-FourthHead text-subPara"
                        >Please select type of residence.</label
                      >
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          Having your own home or a family-owned residence <span
                            class="underline">strengthens</span
                          > your loan application, making it more attractive to lenders.
                        </p>
                      </div>

                      <select
                        name=""
                        id="TypeOfResidence"
                        class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                        bind:value={
                          $applicationData.allApplicantDetails[i]
                            .TypeOfResidence
                        }
                        on:change={() => arrayFunction(i)}
                      >
                        <option value="Self owned">Self owned</option>
                        <option value="Family owned">Family owned</option>
                        <option value="Rented">Rented</option>
                      </select>
                    </div>
                    {#if $applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Profesional Loan"}
                      <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                        <label
                          for="OfficePremises"
                          class="font-FourthHead text-subPara"
                          >And what about office premises?</label
                        >
                        <select
                          name=""
                          id="OfficePremises"
                          class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          bind:value={
                            $applicationData.allApplicantDetails[i]
                              .OfficePremises
                          }
                          on:change={() => arrayFunction(i)}
                        >
                          <option value="Self owned">Self owned</option>
                          <option value="Rented">Rented</option>
                        </select>
                      </div>
                    {/if}
                  {/if}
                  {#if $applicationData.LoanName == "Personal Loan"}
                    <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                      <label
                        for="employType"
                        class="font-FourthHead text-subPara"
                        >What's your employment status?</label
                      >
                      <select
                        name=""
                        id="employType"
                        class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                        bind:value={
                          $applicationData.allApplicantDetails[i].EmploymentType
                        }
                        on:change={() => arrayFunction(i)}
                      >
                        {#each empStatus as status, i}
                          {#if $applicationData.LoanName == "Personal Loan"}
                            {#if empStatus[i] != "Self-employed(Businessman)" && empStatus[i] != "Self-employed(Professional)"}
                              <option value={status}>{status}</option>
                            {/if}
                          {/if}
                          {#if $applicationData.LoanName == "Business Loan"}
                            {#if empStatus[i] != "Employed(Government)" && empStatus[i] != "Employed(Private)"}
                              <option value={status}>{status}</option>
                            {/if}
                          {/if}
                        {/each}
                      </select>
                    </div>
                  {/if}
                  <!-----age------------>

                  <div class="flex flex-col gap-2 mt-[2rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        What is the current age? <span
                          class="font-FourthHead text-leastPara"
                          >(select completed years only)</span
                        >
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          It is required to assess your loan eligibility and
                          tenure for the loan.
                        </p>
                      </div>
                    </div>

                    <FindAgeValue
                      bind:ageValue={
                        $applicationData.allApplicantDetails[i].selectedAge
                      }
                      bind:maxAge={
                        $applicationData.allApplicantDetails[i]
                          .maxAgeRelatedOccupation
                      }
                      onChange={() => {
                        const selectedAge =
                          $applicationData.allApplicantDetails[i].selectedAge;
                        $applicationData.allApplicantDetails[i].dateOfBirth =
                          calculateDOBFromAge(selectedAge);
                        $applicationData.allApplicantDetails[i].Age = {
                          Years: selectedAge,
                          Month: 0,
                        };
                      }}
                    />
                  </div>

                  {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)" && $applicationData.allApplicantDetails[0].depreciationArray}
                    <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                            What was the Net Profit in the last financial year?
                            <button
                              class="text-btnBg cursor-pointer"
                              on:click={() => (showImage = true)}>View</button
                            >
                          {:else}
                            What were the Net Profits for the last three
                            financial years?
                            <button
                              class="text-btnBg cursor-pointer"
                              on:click={() => (showImage = true)}>View</button
                            >
                          {/if}
                        </p>

                        {#if showImage}
                          <div
                            class="fixed top-0 left-1/2 transform -translate-x-1/2 z-50 bg-white p-4 md:p-6 shadow-lg rounded-lg border w-[90%] md:w-auto max-w-[700px]"
                          >
                            <button
                              class="absolute top-2 right-2 md:px-3 md:py-1 px-2 bg-btnBg rounded text-white"
                              on:click={() => {
                                showImage = false;
                              }}
                            >
                              <i class="fa-solid fa-xmark"></i>
                            </button>
                            <img
                              src="/images/itr_Image.jpg"
                              alt="Financial Report"
                              class="w-full h-auto object-contain rounded"
                            />
                          </div>
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                          <div class="flex gap-2 relative">
                            <p class="font-Paragraph text-leastPara italic">
                              If there is any decrease in profit with respect to
                              it's previous year, bank will require an
                              explanation. Justifiable reasons such as business
                              expansion, increased workforce or machinery, or
                              acquiring new loans may account for lower profit
                              margins (up to 25% of last year's profit). Without
                              adequate explanation, your loan application may
                              face denial.
                            </p>
                            <div class=" absolute -left-[2.2rem]">
                              <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                            </div>
                          </div>
                        {/if}
                      </div>
                    </div>
                    <div class="flex flex-col gap-2 mt-[1rem] relative">
                      {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                        <div
                          class="absolute h-full bg-btnBg top-0 left-0 w-1"
                        ></div>
                        <div
                          class="py-1 font-FourthHead text-subPara ml-2 px-2"
                        >
                          {#if $applicationData.allApplicantDetails[0].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                            <p class="text-leastPara">
                              {"FY " +
                                " " +
                                (startYear + 2) +
                                "-" +
                                (endYear + 2)}
                            </p>
                          {:else if $applicationData.allApplicantDetails[0].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                            <p class="text-leastPara">
                              {"FY " +
                                " " +
                                (startYear + (2 - j)) +
                                "-" +
                                (endYear + (2 - j))}
                            </p>
                          {/if}
                          <div class="w-full relative mt-1">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    "FY " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)
                                  )}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .netProfitArray[j]
                                  }
                                  on:input={() => {
                                    arrayFunction(i);
                                    if (
                                      !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                        $applicationData.allApplicantDetails[0]
                                          .netProfitArray[j]
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[0].netProfitArray[
                                        j
                                      ] = null;
                                    }
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {:else if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    "FY" +
                                      (startYear + (2 - j)) +
                                      "-" +
                                      (endYear + (2 - j))
                                  )}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .netProfitArray[j]
                                  }
                                  on:input={() => {
                                    arrayFunction(i);
                                    if (
                                      !/^-?\d{1,12}$/.test(
                                        $applicationData.allApplicantDetails[0]
                                          .netProfitArray[j]
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[0].netProfitArray[
                                        j
                                      ] = null;
                                    }
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {/if}
                            </div>
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[0].netProfitArray[j]}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[0]
                                .netProfitArray[j]
                            )}</span
                          >
                        {/if}
                      {/each}
                    </div>
                    <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          What's the sum of "Depreciation" and "Interest on
                          Loans" as per <span class=" underline"
                            >profit-loss statement</span
                          >?
                        </p>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-leastPara italic">
                            This sum will be included in your eligibility
                            calculation, as these expenses are regarded as
                            non-cash.
                          </p>
                          <div class=" absolute -left-[2.2rem]">
                            <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="flex flex-col gap-2 mt-[1rem] relative">
                      {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                        <div
                          class="absolute h-full bg-btnBg top-0 left-0 w-1"
                        ></div>

                        <div
                          class="font-FourthHead text-subPara lg:text-paraFont ml-2 px-2"
                        >
                          {#if $applicationData.allApplicantDetails[0].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                            <p class="text-sm">
                              {"FY" +
                                " " +
                                (startYear + 2) +
                                "-" +
                                (endYear + 2)}
                            </p>
                          {:else if $applicationData.allApplicantDetails[0].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                            <p class="text-sm">
                              {"FY" +
                                " " +
                                (startYear + (2 - j)) +
                                "-" +
                                (endYear + (2 - j))}
                            </p>
                          {/if}
                          <div class="w-full relative mt-1">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    " FY" +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)
                                  )}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .depreciationArray[j]
                                  }
                                  on:input={() => {
                                    arrayFunction(i);
                                    if (
                                      !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                        $applicationData.allApplicantDetails[0]
                                          .depreciationArray[j]
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[0].depreciationArray[
                                        j
                                      ] = null;
                                    }
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {:else if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <div>
                                  <input
                                    type="number"
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
                                    name=""
                                    id=""
                                    placeholder={String(
                                      "FY " +
                                        (startYear + (2 - j)) +
                                        "-" +
                                        (endYear + (2 - j))
                                    )}
                                    bind:value={
                                      $applicationData.allApplicantDetails[0]
                                        .depreciationArray[j]
                                    }
                                    on:keyup={() => {
                                      arrayFunction(i);
                                      if (
                                        !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                          $applicationData
                                            .allApplicantDetails[0]
                                            .depreciationArray[j]
                                        )
                                      ) {
                                        $applicationData.allApplicantDetails[0].depreciationArray[
                                          j
                                        ] = null;
                                      }
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].error = "";
                                    }}
                                    on:change={() => handleBlur(i)}
                                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              {/if}
                            </div>
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[0].depreciationArray[j]}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[0]
                                .depreciationArray[j]
                            )}</span
                          >
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].monthlyIncome >= 0 && $applicationData.allApplicantDetails[i].monthlyIncome && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                          <div
                            class="text-dangerColor font-Paragraph text-leastPara md:text-subParaFont px-[3rem]"
                          >
                            {$applicationData.allApplicantDetails[i].error}
                          </div>
                        {/if}
                      {/each}
                    </div>
                  {/if}
                  {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" && $applicationData.allApplicantDetails[0].grossReceiptsArray}
                    <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <label
                          for="profType"
                          class="font-FourthHead text-subPara"
                          >Please select your profession.
                        </label>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-leastPara italic">
                            Banks will require you to provide relevant
                            certificates or degrees during the loan application
                            process.
                          </p>
                        </div>
                      </div>
                      <select
                        name=""
                        id="profType"
                        class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                        bind:value={
                          $applicationData.allApplicantDetails[i].professionType
                        }
                      >
                        {#each professionType as type}
                          <option value={type}>{type}</option>
                        {/each}
                      </select>
                    </div>
                    {#if $applicationData.allApplicantDetails[i].professionType == "Lawyer"}
                      <div
                        class="border border-iconColor rounded-md p-[0.7rem] pb-8 mt-4 w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-btnBg"
                        ></div>
                        <p class="font-Paragraph text-leastPara italic">
                          We currently assist advocates who practice in the High
                          Courts or Supreme Court and have been allotted
                          chambers by their respective Bar Associations. If you
                          meet these criteria and have the necessary documents
                          for verification.
                        </p>
                      </div>
                    {/if}

                    <div class="flex flex-col gap-2 mt-[2rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                            What was the Gross Receipts in the last financial
                            year?
                          {:else}
                            What were the Gross Receipts in the last three
                            financial years?
                          {/if}
                        </p>
                      </div>
                    </div>
                    <div class="flex flex-col gap-4 mt-[1rem] relative">
                      {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                        <div
                          class="absolute h-full bg-btnBg top-0 left-0 w-1"
                        ></div>
                        <div
                          class="py-1 font-FourthHead text-subPara lg:text-paraFont ml-2 px-2"
                        >
                          {#if $applicationData.allApplicantDetails[0].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                            <p class="text-leastPara">
                              {"FY" +
                                " " +
                                (startYear + 2) +
                                "-" +
                                (endYear + 2)}
                            </p>
                          {:else if $applicationData.allApplicantDetails[0].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                            <p class="text-leastPara">
                              {"FY" +
                                " " +
                                (startYear + (2 - j)) +
                                "-" +
                                (endYear + (2 - j))}
                            </p>
                          {/if}
                          <div class="w-full relative mt-1">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    "FY " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)
                                  )}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .grossReceiptsArray[j]
                                  }
                                  on:keyup={() => {
                                    arrayFunction(i);
                                    if (
                                      !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                        $applicationData.allApplicantDetails[0]
                                          .grossReceiptsArray[j]
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[0].grossReceiptsArray[
                                        j
                                      ] = null;
                                    }
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {:else if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    "FY" +
                                      (startYear + (2 - j)) +
                                      "-" +
                                      (endYear + (2 - j))
                                  )}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .grossReceiptsArray[j]
                                  }
                                  on:keyup={() => {
                                    arrayFunction(i);
                                    if (
                                      !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                        $applicationData.allApplicantDetails[0]
                                          .grossReceiptsArray[j]
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[0].grossReceiptsArray[
                                        j
                                      ] = null;
                                    }
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {/if}
                            </div>
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[0].grossReceiptsArray[j]}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[0]
                                .grossReceiptsArray[j]
                            )}</span
                          >
                        {/if}
                      {/each}
                    </div>
                    <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                            What was the Net Profit in the last financial year?
                          {:else}
                            What were the Net Profits for the last three
                            financial years?
                          {/if}
                        </p>
                        {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                          <div class="flex gap-2 relative">
                            <p class="font-Paragraph text-leastPara italic">
                              If there is any decrease in profit with respect to
                              it's previous year, bank will require an
                              explanation. Justifiable reasons such as business
                              expansion, increased workforce or machinery, or
                              acquiring new loans may account for lower profit
                              margins (up to 25% of last year's profit). Without
                              adequate explanation, your loan application may
                              face denial.
                            </p>
                            <div class=" absolute -left-[2.2rem]">
                              <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                            </div>
                          </div>
                        {/if}
                      </div>
                    </div>
                    <div class="flex flex-col gap-2 mt-[1rem] relative">
                      {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                        <div
                          class="absolute h-full bg-btnBg top-0 left-0 w-1"
                        ></div>
                        <div
                          class="py-1 font-FourthHead text-subPara lg:text-paraFont ml-2 px-2"
                        >
                          {#if $applicationData.allApplicantDetails[0].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                            <p class="text-leastPara">
                              {"FY" +
                                " " +
                                (startYear + 2) +
                                "-" +
                                (endYear + 2)}
                            </p>
                          {:else if $applicationData.allApplicantDetails[0].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                            <p class="text-leastPara">
                              {"FY" +
                                " " +
                                (startYear + (2 - j)) +
                                "-" +
                                (endYear + (2 - j))}
                            </p>
                          {/if}
                          <div class="w-full relative mt-1">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    "FY" + (startYear + 2) + "-" + (endYear + 2)
                                  )}
                                  on:keyup={() => arrayFunction(i)}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .netProfit[j]
                                  }
                                  on:keyup={() => {
                                    arrayFunction(i);
                                    if (
                                      !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                        $applicationData.allApplicantDetails[0]
                                          .netProfit[j]
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[0].netProfit[
                                        j
                                      ] = null;
                                    }
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {:else if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    "FY" +
                                      (startYear + (2 - j)) +
                                      "-" +
                                      (endYear + (2 - j))
                                  )}
                                  on:keyup={() => arrayFunction(i)}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .netProfit[j]
                                  }
                                  on:input={() => {
                                    arrayFunction(i);
                                    if (
                                      !/^-?\d{1,12}$/.test(
                                        $applicationData.allApplicantDetails[0]
                                          .netProfit[j]
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[0].netProfit[
                                        j
                                      ] = null;
                                    }
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {/if}
                            </div>
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[0].netProfit[j]}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[0]
                                .netProfit[j]
                            )}</span
                          >
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].monthlyIncome >= 0 && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                          <div
                            class="text-dangerColor font-Paragraph text-leastPara md:text-subParaFont px-[3rem]"
                          >
                            {$applicationData.allApplicantDetails[i].error}
                          </div>
                        {/if}
                      {/each}
                    </div>
                  {/if}
                  {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" || $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)"}
                    {#if $applicationData.allApplicantDetails[i].monthlyIncome}
                      <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                        <div class="flex flex-col gap-2">
                          <p class="font-FourthHead text-subPara">
                            Have you availed any unsecured Over Draft (OD)
                            facility?
                          </p>
                          <div class="flex gap-2 relative">
                            <p class="font-Paragraph text-leastPara italic">
                              When you opt for an unsecured OD facility, you are
                              charged interest solely on the amount utilized.
                              However, this is considered a financial obligation
                              when applying for loans. The rationale behind this
                              classification is that you have the flexibility to
                              use the entire approved amount at any given time,
                              potentially converting it into a personal loan.
                            </p>
                            <div class=" absolute -left-[2.2rem]">
                              <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                            </div>
                          </div>
                        </div>
                        <div
                          class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                        >
                          <Radio
                            groupName="ODRunning"
                            groupValue="Yes"
                            groupId="ODRunningYes"
                            bind:groupVal={
                              $applicationData.allApplicantDetails[i].ODRunning
                            }
                            onClick={() => {
                              delete $applicationData.allApplicantDetails[i]
                                .totalEMIs;
                              delete $applicationData.allApplicantDetails[i]
                                .OdTenure,
                                delete $applicationData.allApplicantDetails[i]
                                  .ODLimit,
                                delete $applicationData.allApplicantDetails[i]
                                  .ODROI;
                            }}
                          />
                          <Radio
                            groupName="ODRunning"
                            groupValue="No"
                            groupId="ODRunningNo"
                            bind:groupVal={
                              $applicationData.allApplicantDetails[i].ODRunning
                            }
                            onClick={() => {
                              $applicationData.allApplicantDetails[
                                i
                              ].totalEMIs = 0;
                              $applicationData.allApplicantDetails[
                                i
                              ].totalEMIs = 0;
                              ($applicationData.allApplicantDetails[
                                i
                              ].ODfacilityBank = "Select bank name"),
                                delete $applicationData.allApplicantDetails[i]
                                  .OdTenure,
                                delete $applicationData.allApplicantDetails[i]
                                  .ODLimit,
                                delete $applicationData.allApplicantDetails[i]
                                  .ODROI;
                            }}
                            on:change={() => arrayFunction(i)}
                          />
                        </div>
                      </div>

                      {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                        <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              Select the lender from where you have availed the
                              OD facility.
                            </p>
                          </div>

                          <div class="flex w-full gap-3 justify-between">
                            <select
                              name="banks"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .ODfacilityBank
                              }
                              id=""
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            >
                              {#each Banks as bank}
                                <option value={bank}>{bank}</option>
                              {/each}
                            </select>
                          </div>
                        </div>

                        {#if $applicationData.allApplicantDetails[i].ODfacilityBank != "Select bank name"}
                          <div class="sm:flex gap-4">
                            <div class="w-full">
                              <div
                                class="flex flex-col mt-[2rem] md:mt-[5rem] gap-4"
                              >
                                <div class="flex flex-col gap-2">
                                  <p class="font-FourthHead text-subPara">
                                    What is the tenure of OD<span
                                      class="font-Paragraph text-leastPara px-2 opacity-70"
                                      >(in Months)</span
                                    >
                                  </p>
                                </div>

                                <div class="w-full relative">
                                  <div
                                    class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                                  >
                                    <i class="fa-solid fa-calendar"></i>
                                  </div>
                                  <div>
                                    <input
                                      type="number"
                                      on:wheel={(event) =>
                                        event.currentTarget.blur()}
                                      name=""
                                      id="area"
                                      placeholder=" Enter the tenure"
                                      class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      bind:value={
                                        $applicationData.allApplicantDetails[i]
                                          .OdTenure
                                      }
                                      on:input={() => {
                                        if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].OdTenure > 120
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].OdTenure = 120;
                                        } else if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].OdTenure < 0
                                        ) {
                                          delete $applicationData
                                            .allApplicantDetails[i].OdTenure;
                                        } else {
                                          arrayFunction(i);
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div class="w-full">
                              <div
                                class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p class="font-FourthHead text-subPara">
                                    Enter your OD rate of Interest (ROI).
                                  </p>
                                </div>
                              </div>

                              <div class="w-full relative mt-4">
                                <div
                                  class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                                >
                                  %
                                </div>
                                <div>
                                  <input
                                    type="number"
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
                                    name=""
                                    id=""
                                    placeholder="Enter rate of interest"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .ODROI
                                    }
                                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    on:input={() => {
                                      if (
                                        $applicationData.allApplicantDetails[i]
                                          .ODROI > 25
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].ODROI = 25;
                                      } else if (
                                        $applicationData.allApplicantDetails[i]
                                          .ODROI < 0
                                      ) {
                                        delete $applicationData
                                          .allApplicantDetails[i].ODROI;
                                      } else {
                                        arrayFunction(i);
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                Enter your OD limit.
                              </p>
                            </div>
                          </div>

                          <div class="w-full relative mt-4">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              <input
                                type="number"
                                on:wheel={(event) => event.currentTarget.blur()}
                                name=""
                                id=""
                                placeholder="Enter your OD limit"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .ODLimit
                                }
                                class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>
                          {#if $applicationData.allApplicantDetails[i].ODLimit}
                            <span
                              class="font-Paragraph text-leastPara pl-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i].ODLimit
                              )}</span
                            >
                          {/if}
                        {/if}
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].ODRunning == "No" || $applicationData.allApplicantDetails[i].ODLimit}
                        <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              What are the monthly EMIs being paid from the
                              account of {$applicationData.allApplicantDetails[
                                i
                              ].title}
                              {$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}?
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                Please enter total amount of EMIs (Home Loan,
                                Auto Loan, Personal Loan, Credit Card Loan etc).
                                Do not include EMI's of the loans where
                                remaining tenure is <span class="underline">
                                  less than 12 months</span
                                >
                                or you can close the loan
                                <span class="underline">
                                  before disbursement</span
                                >
                                of the loan you are going to apply for.
                                <br />

                                {#if ($applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Professional Loan" || $applicationData.LoanName == "Business Loan") && $applicationData.LoanType != "New Loan"}
                                  and <span class=" underline">exclude</span>
                                  the amount currently being paid for the {$applicationData.LoanName}
                                  EMI.
                                {:else}
                                  Enter zero (0) if there is no EMI.
                                {/if}
                              </p>
                              <div class=" absolute -left-[2.2rem]">
                                <img
                                  src="/gif/imp.gif"
                                  alt=""
                                  class="h-[2rem]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div class="w-full relative mt-4">
                          <div
                            class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                          >
                            ₹
                          </div>
                          <div>
                            <input
                              type="number"
                              on:wheel={(event) => event.currentTarget.blur()}
                              name=""
                              id=""
                              placeholder="Enter total EMIs"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .otherMonthlyEMI
                              }
                              on:keyup={() => {
                                if (
                                  !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                    $applicationData.allApplicantDetails[i]
                                      .otherMonthlyEMI
                                  )
                                ) {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].otherMonthlyEMI = null;
                                }

                                arrayFunction(i);
                              }}
                              class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            />
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[0].otherMonthlyEMI}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[0]
                                .otherMonthlyEMI
                            )}</span
                          >
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].totalEMIs >= 0}
                          <div
                            class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                What is the combined limit of all the credit
                                cards issued in the name of {$applicationData
                                  .allApplicantDetails[i].title}
                                {$applicationData.allApplicantDetails[i]
                                  .fullNameOfApplicant}?
                              </p>
                            </div>
                          </div>
                          <div class="w-full relative mt-4">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              <input
                                type="number"
                                on:wheel={(event) => event.currentTarget.blur()}
                                name=""
                                id=""
                                placeholder="Enter credit cards limit"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .CreditCardLimit
                                }
                                on:input={() => {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].agreeOfCreditLimit = false;
                                  delete $applicationData.allApplicantDetails[i]
                                    .creditScore;

                                  if (
                                    !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                      $applicationData.allApplicantDetails[i]
                                        .CreditCardLimit
                                    )
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].CreditCardLimit = null;
                                  }
                                  if (
                                    $applicationData.allApplicantDetails[i]
                                      .CreditCardLimit < 25000 &&
                                    $applicationData.allApplicantDetails[i]
                                      .CreditCardLimit != null &&
                                    $applicationData.allApplicantDetails[i]
                                      .CreditCardLimit >= 0
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].agreeOfCreditLimit = true;
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].creditScore = "2";
                                  }
                                }}
                                class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>

                          {#if $applicationData.allApplicantDetails[i].CreditCardLimit}
                            <span
                              class="font-Paragraph text-leastPara pl-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i]
                                  .CreditCardLimit
                              )}</span
                            >
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].CreditCardLimit >= 25000}
                          {#if $applicationData.allApplicantDetails[i].CreditCardLimitMsg == "Yes"}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                              ></div>

                              <p class="font-Paragraph text-leastPara italic">
                                Please verify the limits of all the active
                                credit cards as the entered value seems wrong.
                              </p>
                            </div>
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].CreditCardLimit >= 25000 && !$applicationData.allApplicantDetails[i].CreditCardLimitMsg}
                            <div
                              class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p class="font-FourthHead text-subPara">
                                  What is the combined outstanding balance on
                                  these cards?
                                </p>
                              </div>
                            </div>
                            <div class="w-full relative mt-4">
                              <div
                                class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                              >
                                ₹
                              </div>
                              <div>
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder="Enter outstanding balance of cards"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .CreditCardUtilization
                                  }
                                  on:input={() => {
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].CreditCardUtilizationMsg;
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].agreeOfCreditLimit = false;
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].creditScore;

                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].agreeOfCreditLimit;
                                    if (
                                      !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                        $applicationData.allApplicantDetails[i]
                                          .CreditCardUtilization
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].CreditCardUtilization = null;
                                    }
                                  }}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  on:input={() => {
                                    if (
                                      $applicationData.allApplicantDetails[i]
                                        .CreditCardUtilization >=
                                      $applicationData.allApplicantDetails[i]
                                        .CreditCardLimit *
                                        0.4
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].CreditCardUtilizationMsg = "Yes";
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].agreeOfCreditLimit = false;
                                      delete $applicationData
                                        .allApplicantDetails[i].creditScore;
                                    } else {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].agreeOfCreditLimit = true;
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].creditScore = "2";
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          {/if}

                          {#if $applicationData.allApplicantDetails[i].CreditCardUtilization}
                            <span
                              class="font-Paragraph text-leastPara pl-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i]
                                  .CreditCardUtilization
                              )}</span
                            >
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].CreditCardUtilizationMsg == "Yes" && $applicationData.allApplicantDetails[i].CreditCardUtilization}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                              ></div>

                              <p class="font-Paragraph text-leastPara italic">
                                Since your "Credit Utilization Ratio" (CUR) over
                                40%, Lenders will request you to pay-off some or
                                all of your outstanding balances or they will
                                reduce your Loan Eligibility.
                                <br />
                                <br />
                                Further, we suggest you to close all the unused credit
                                cards as well as reduce the outstanding balances
                                within 10% of the card limits before submitting you
                                loan application. These credit cards are considered
                                as short term loans and will affect your eligibility
                                severely.
                              </p>
                              <div class=" float-right">
                                <label
                                  for="PropertyApplicantMessageShown"
                                  class="flex items-center gap-2 mt-2"
                                >
                                  <input
                                    id="PropertyApplicantMessageShown"
                                    type="checkbox"
                                    bind:checked={
                                      $applicationData.allApplicantDetails[i]
                                        .agreeOfCreditLimit
                                    }
                                  />
                                  <p class="font-Paragraph text-leastPara">
                                    I agree
                                  </p>
                                </label>
                              </div>

                              <br />
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].agreeOfCreditLimit}
                          <div
                            class="flex mt-[2rem] md:mt-[5rem] flex-col gap-4"
                          >
                            <p class="font-FourthHead text-subPara">
                              What's the Credit Score?
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                The credit score is a crucial factor that
                                lenders consider to determine your
                                creditworthiness. A higher credit score is
                                essential for securing more favorable loan terms
                                and interest rates, directly influencing loan
                                eligibility and approval.
                              </p>
                              <div class=" absolute -left-[2.2rem]">
                                <img
                                  src="/gif/imp.gif"
                                  alt=""
                                  class="h-[2rem]"
                                />
                              </div>
                            </div>

                            <select
                              name="title"
                              id=""
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .creditScore
                              }
                            >
                              <option value="0">No CIBIL</option>
                              <option value="1">650-699</option>
                              <option value="2">700-729</option>
                              <option value="3">730-749</option>
                              <option value="4">750-779</option>
                              <option value="5">780-799</option>
                              <option value="6">more than 800</option>
                            </select>
                          </div>
                        {/if}
                      {/if}
                    {/if}
                  {/if}
                  {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Government)" || $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)"}
                    {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)" && $applicationData.ApplicantIsNRI == "No"}
                      <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                        <div class="flex flex-col gap-2">
                          <p class="font-FourthHead text-subPara">
                            Please specify the type of your company?
                          </p>
                        </div>
                        <div
                          class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                        >
                          <Radio
                            groupName="TypeOfYourCompany"
                            groupValue="Private Limited Company"
                            groupId="TypeOfYourCompanyPVT"
                            bind:groupVal={
                              $applicationData.allApplicantDetails[i]
                                .TypeOfYourCompany
                            }
                          />
                          <Radio
                            groupName="TypeOfYourCompany"
                            groupValue="Limited Company"
                            groupId="TypeOfYourCompanyLTD"
                            bind:groupVal={
                              $applicationData.allApplicantDetails[i]
                                .TypeOfYourCompany
                            }
                            onClick={() => {
                              delete $applicationData.allApplicantDetails[i]
                                .PFdeducted;
                            }}
                          />
                        </div>
                      </div>
                      {#if $applicationData.allApplicantDetails[i].TypeOfYourCompany == "Private Limited Company"}
                        <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              What is the total number of employees in the
                              company?
                            </p>
                          </div>
                          <div
                            class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                          >
                            <select
                              name=""
                              id="employType"
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .NumberOfEmployees
                              }
                            >
                              <option value="Less than 100"
                                >Less than 100</option
                              >
                              <option value="100 to 250">100 to 250</option>
                              <option value="251 to 500">251 to 500</option>
                              <option value="More than 500"
                                >More than 500</option
                              >
                            </select>
                          </div>
                        </div>
                        <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              If the Provident Fund (PF) is being deducted from
                              salary?
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                If PF is not deducted from your salary, your
                                employer might not be registered with certain
                                lenders. This could result in your loan being
                                approved at a higher ROI. Don’t worry; we'll
                                inform you of this before submitting your loan
                                application to your chosen lender.
                              </p>
                              <div class=" absolute -left-[2.2rem]">
                                <img
                                  src="/gif/imp.gif"
                                  alt=""
                                  class="h-[2rem]"
                                />
                              </div>
                            </div>
                          </div>
                          <div
                            class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                          >
                            <Radio
                              groupName="PFdeducted"
                              groupValue="Yes"
                              groupId="PFdeductedY"
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .PFdeducted
                              }
                            />
                            <Radio
                              groupName="PFdeducted"
                              groupValue="No"
                              groupId="PFdeductedN"
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .PFdeducted
                              }
                            />
                          </div>
                        </div>
                      {/if}
                    {/if}

                    {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Government)" || $applicationData.ApplicantIsNRI == "Yes" || ($applicationData.allApplicantDetails[i].TypeOfYourCompany == "Private Limited Company" && $applicationData.allApplicantDetails[i].PFdeducted) || $applicationData.allApplicantDetails[i].TypeOfYourCompany == "Limited Company"}
                      <div
                        class="grid md:grid-cols-2 md:gap-3 gap-[3rem] mt-[2rem] md:mt-[5rem]"
                      >
                        <div class=" ">
                          <!-- <div
                            class="flex flex-col gap-4 "
                          >
                            
                          </div> -->
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara lg:text-paraFont text-black"
                            >
                              What is the gross income of
                              {$applicationData.allApplicantDetails[i]
                                .title}{$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}, every month?
                            </p>
                          </div>

                          <div class="w-full relative mt-4">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              <input
                                type="number"
                                on:wheel={(event) => event.currentTarget.blur()}
                                placeholder="Enter gross income"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .grossIncome
                                }
                                on:input={() => {
                                  grossIncomeValidate(i);
                                  if (
                                    !/^(null|[0-9]{1,8}(\.[0-9]+)?)$/.test(
                                      $applicationData.allApplicantDetails[i]
                                        .grossIncome
                                    )
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].grossIncome = null;
                                  }

                                  arrayFunction(i);
                                }}
                                class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>
                          <div class="font-Paragraph text-leastPara pl-[3rem]">
                            {#if $applicationData.allApplicantDetails[i]?.grossIncomeError}
                              <span class=" text-dangerColor"
                                >{$applicationData.allApplicantDetails[i]
                                  ?.grossIncomeError}</span
                              >
                            {:else if $applicationData.allApplicantDetails[i].grossIncome}
                              <span class=" "
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[i]
                                    .grossIncome
                                )}</span
                              >
                            {/if}
                          </div>
                        </div>
                        <div class=" ">
                          <div
                            class="flex flex-col gap-4"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara lg:text-paraFont ml-2 tracking-wide text-black"
                              >
                                What is the net income of
                                {$applicationData.allApplicantDetails[i]
                                  .title}{$applicationData.allApplicantDetails[
                                  i
                                ].fullNameOfApplicant} , every month?
                              </p>
                            </div>
                          </div>
                          <div class="w-full relative mt-4">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              <input
                                type="number"
                                on:wheel={(event) => event.currentTarget.blur()}
                                name=""
                                id=""
                                placeholder="Enter fixed monthly salary"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .fixedSalary
                                }
                                on:input={() => {
                                  grossIncomeValidate(i);
                                  if (
                                    !/^(null|[0-9]{1,8}(\.[0-9]+)?)$/.test(
                                      $applicationData.allApplicantDetails[i]
                                        .fixedSalary
                                    )
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].fixedSalary = null;
                                  }

                                  arrayFunction(i);
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].error = "";
                                }}
                                on:change={() => handleBlur(i)}
                                class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>
                          <div class="font-Paragraph text-leastPara pl-[3rem]">
                            {#if $applicationData.allApplicantDetails[i].error}
                              <p class=" text-dangerColor">
                                {$applicationData.allApplicantDetails[i].error}
                              </p>
                            {:else if $applicationData.allApplicantDetails[i].fixedSalary}
                              <span class="font-Paragraph text-leastPara"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[i]
                                    .fixedSalary
                                )}</span
                              >
                            {/if}
                          </div>
                        </div>
                      </div>

                      {#if $applicationData.allApplicantDetails[0].monthlyIncome > 0}
                        <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              What's the additional monthly income from bonuses,
                              incentives, and rental earnings?
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                This includes the average monthly bonus received
                                in the latest financial year (total bonus
                                divided by 12) and the average monthly incentive
                                received in the latest 6 months (total incentive
                                divided by 6). <br />
                                You will need to submit a valid rent agreement and
                                the rent amount should be reflected in your bank
                                statement. Enter zero (0) if there is no additional
                                income.
                              </p>
                              <div class=" absolute -left-[2.2rem]">
                                <img
                                  src="/gif/imp.gif"
                                  alt=""
                                  class="h-[2rem]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div class="w-full relative mt-4">
                          <div
                            class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                          >
                            ₹
                          </div>
                          <div>
                            <input
                              type="number"
                              on:wheel={(event) => event.currentTarget.blur()}
                              name=""
                              id=""
                              placeholder="Extra monthly income"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .monthlyOtherIncome
                              }
                              on:keyup={() => {
                                if (
                                  !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                    $applicationData.allApplicantDetails[i]
                                      .monthlyOtherIncome
                                  )
                                ) {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].monthlyOtherIncome = null;
                                }
                              }}
                              class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            />
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[i].monthlyOtherIncome}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[i]
                                .monthlyOtherIncome
                            )}</span
                          >
                        {/if}
                      {/if}
                    {/if}

                    {#if $applicationData.allApplicantDetails[i].monthlyOtherIncome >= 0}
                      <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                        <div class="flex flex-col gap-2">
                          <p class="font-FourthHead text-subPara">
                            Have you availed any unsecured Over Draft (OD)
                            facility?
                          </p>
                          <div class="flex gap-2 relative">
                            <p class="font-Paragraph text-leastPara italic">
                              When you opt for an unsecured OD facility, you are
                              charged interest solely on the amount utilized.
                              However, this is considered a financial obligation
                              when applying for loans. The rationale behind this
                              classification is that you have the flexibility to
                              use the entire approved amount at any given time,
                              potentially converting it into a personal loan.
                            </p>
                            <div class=" absolute -left-[2.2rem]">
                              <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                            </div>
                          </div>
                        </div>
                        <div
                          class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                        >
                          <Radio
                            groupName="ODRunning"
                            groupValue="Yes"
                            groupId="ODRunningYes"
                            bind:groupVal={
                              $applicationData.allApplicantDetails[i].ODRunning
                            }
                            onClick={() => {
                              delete $applicationData.allApplicantDetails[i]
                                .totalEMIs;
                              delete $applicationData.allApplicantDetails[i]
                                .OdTenure,
                                delete $applicationData.allApplicantDetails[i]
                                  .ODLimit,
                                delete $applicationData.allApplicantDetails[i]
                                  .ODROI;
                            }}
                          />
                          <Radio
                            groupName="ODRunning"
                            groupValue="No"
                            groupId="ODRunningNo"
                            bind:groupVal={
                              $applicationData.allApplicantDetails[i].ODRunning
                            }
                            onClick={() => {
                              $applicationData.allApplicantDetails[
                                i
                              ].totalEMIs = 0;
                              ($applicationData.allApplicantDetails[
                                i
                              ].ODfacilityBank = "Select bank name"),
                                delete $applicationData.allApplicantDetails[i]
                                  .OdTenure,
                                delete $applicationData.allApplicantDetails[i]
                                  .ODLimit,
                                delete $applicationData.allApplicantDetails[i]
                                  .ODROI;
                            }}
                            on:change={() => arrayFunction(i)}
                          />
                        </div>
                      </div>

                      {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                        <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              Select the lender from where you have availed the
                              OD facility.
                            </p>
                          </div>

                          <div class="flex w-full gap-3 justify-between">
                            <select
                              name="banks"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .ODfacilityBank
                              }
                              id=""
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            >
                              {#each Banks as bank}
                                <option value={bank}>{bank}</option>
                              {/each}
                            </select>
                          </div>
                        </div>

                        {#if $applicationData.allApplicantDetails[i].ODfacilityBank != "Select bank name"}
                          <div class="sm:flex gap-4">
                            <div class="w-full">
                              <div
                                class="flex flex-col mt-[2rem] md:mt-[5rem] gap-4"
                              >
                                <div class="flex flex-col gap-2">
                                  <p class="font-FourthHead text-subPara">
                                    What is the tenure of OD<span
                                      class="font-Paragraph text-leastPara px-2 opacity-70"
                                      >(in Months)</span
                                    >
                                  </p>
                                </div>

                                <div class="w-full relative">
                                  <div
                                    class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                                  >
                                    <i class="fa-solid fa-calendar"></i>
                                  </div>
                                  <div>
                                    <input
                                      type="number"
                                      on:wheel={(event) =>
                                        event.currentTarget.blur()}
                                      name=""
                                      id="area"
                                      placeholder=" Enter the tenure"
                                      class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      bind:value={
                                        $applicationData.allApplicantDetails[i]
                                          .OdTenure
                                      }
                                      on:input={() => {
                                        if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].OdTenure > 120
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].OdTenure = 120;
                                        } else if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].OdTenure < 0
                                        ) {
                                          delete $applicationData
                                            .allApplicantDetails[i].OdTenure;
                                        } else {
                                          arrayFunction(i);
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div class="w-full">
                              <div
                                class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p class="font-FourthHead text-subPara">
                                    Enter your OD rate of Interest (ROI).
                                  </p>
                                </div>
                              </div>

                              <div class="w-full relative mt-4">
                                <div
                                  class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                                >
                                  %
                                </div>
                                <div>
                                  <input
                                    type="number"
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
                                    name=""
                                    id=""
                                    placeholder="Enter the rate of interest"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .ODROI
                                    }
                                    class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    on:input={() => {
                                      if (
                                        $applicationData.allApplicantDetails[i]
                                          .ODROI > 25
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].ODROI = 25;
                                      } else if (
                                        $applicationData.allApplicantDetails[i]
                                          .ODROI < 0
                                      ) {
                                        delete $applicationData
                                          .allApplicantDetails[i].ODROI;
                                      } else {
                                        arrayFunction(i);
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                Enter your OD limit.
                              </p>
                            </div>
                          </div>

                          <div class="w-full relative mt-4">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              <input
                                type="number"
                                on:wheel={(event) => event.currentTarget.blur()}
                                name=""
                                id=""
                                placeholder="Enter your OD limit"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .ODLimit
                                }
                                class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>
                          {#if $applicationData.allApplicantDetails[i].ODLimit}
                            <span
                              class="font-Paragraph text-leastPara pl-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i].ODLimit
                              )}</span
                            >
                          {/if}
                        {/if}
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].ODLimit || $applicationData.allApplicantDetails[i].ODRunning == "No"}
                        <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              What are the monthly EMIs being paid from the
                              account of {$applicationData.allApplicantDetails[
                                i
                              ].title}
                              {$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}?
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                Please enter total amount of EMIs (Home Loan,
                                Auto Loan, Personal Loan, Credit Card Loan etc).
                                Do not include EMI's of the loans where
                                remaining tenure is <span class="underline">
                                  less than 12 months</span
                                >
                                or you can close the loan
                                <span class="underline">
                                  before disbursement</span
                                >
                                of the loan you are going to apply for.
                                <br />

                                {#if ($applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Professional Loan" || $applicationData.LoanName == "Business Loan") && $applicationData.LoanType != "New Loan"}
                                  and <span class=" underline">exclude</span>
                                  the amount currently being paid for the {$applicationData.LoanName}
                                  EMI.
                                {:else}
                                  Enter zero (0) if there is no EMI.
                                {/if}
                              </p>
                              <div class=" absolute -left-[2.2rem]">
                                <img
                                  src="/gif/imp.gif"
                                  alt=""
                                  class="h-[2rem]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div class="w-full relative mt-4">
                          <div
                            class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                          >
                            ₹
                          </div>
                          <div>
                            <input
                              type="number"
                              on:wheel={(event) => event.currentTarget.blur()}
                              name=""
                              id=""
                              placeholder="Enter total EMIs"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .otherMonthlyEMI
                              }
                              on:keyup={() => {
                                if (
                                  !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                    $applicationData.allApplicantDetails[i]
                                      .otherMonthlyEMI
                                  )
                                ) {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].otherMonthlyEMI = null;
                                }
                                arrayFunction(i);
                              }}
                              class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            />
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[0].otherMonthlyEMI}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[0]
                                .otherMonthlyEMI
                            )}</span
                          >
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].totalEMIs >= 0}
                          <div
                            class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                What is the combined limit of all the credit
                                cards issued in the name of {$applicationData
                                  .allApplicantDetails[i].title}
                                {$applicationData.allApplicantDetails[i]
                                  .fullNameOfApplicant}?
                              </p>
                            </div>
                          </div>
                          <div class="w-full relative mt-4">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              <input
                                type="number"
                                on:wheel={(event) => event.currentTarget.blur()}
                                name=""
                                id=""
                                placeholder="Enter credit cards limit"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .CreditCardLimit
                                }
                                on:input={() => {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].agreeOfCreditLimit = false;
                                  delete $applicationData.allApplicantDetails[i]
                                    .creditScore;

                                  if (
                                    !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                      $applicationData.allApplicantDetails[i]
                                        .CreditCardLimit
                                    )
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].CreditCardLimit = null;
                                  }
                                  if (
                                    $applicationData.allApplicantDetails[i]
                                      .CreditCardLimit < 25000 &&
                                    $applicationData.allApplicantDetails[i]
                                      .CreditCardLimit != null &&
                                    $applicationData.allApplicantDetails[i]
                                      .CreditCardLimit >= 0
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].agreeOfCreditLimit = true;
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].creditScore = "2";
                                  }
                                }}
                                class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>

                          {#if $applicationData.allApplicantDetails[i].CreditCardLimit}
                            <span
                              class="font-Paragraph text-leastPara pl-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i]
                                  .CreditCardLimit
                              )}</span
                            >
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].CreditCardLimit >= 25000}
                          {#if $applicationData.allApplicantDetails[i].CreditCardLimitMsg == "Yes"}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                              ></div>

                              <p class="font-Paragraph text-leastPara italic">
                                Please verify the limits of all the active
                                credit cards as the entered value seems wrong.
                              </p>
                            </div>
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].CreditCardLimit >= 25000 && !$applicationData.allApplicantDetails[i].CreditCardLimitMsg}
                            <div
                              class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p class="font-FourthHead text-subPara">
                                  What is the combined outstanding balance on
                                  these cards?
                                </p>
                              </div>
                            </div>
                            <div class="w-full relative mt-4">
                              <div
                                class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                              >
                                ₹
                              </div>
                              <div>
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder="Enter outstanding balance cards"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .CreditCardUtilization
                                  }
                                  on:input={() => {
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].CreditCardUtilizationMsg;
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].agreeOfCreditLimit = false;
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].creditScore;

                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].agreeOfCreditLimit;
                                    if (
                                      !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                        $applicationData.allApplicantDetails[i]
                                          .CreditCardUtilization
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].CreditCardUtilization = null;
                                    }
                                  }}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  on:input={() => {
                                    if (
                                      $applicationData.allApplicantDetails[i]
                                        .CreditCardUtilization >=
                                      $applicationData.allApplicantDetails[i]
                                        .CreditCardLimit *
                                        0.4
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].CreditCardUtilizationMsg = "Yes";
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].agreeOfCreditLimit = false;
                                      delete $applicationData
                                        .allApplicantDetails[i].creditScore;
                                    } else {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].agreeOfCreditLimit = true;
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].creditScore = "2";
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          {/if}

                          {#if $applicationData.allApplicantDetails[i].CreditCardUtilization}
                            <span
                              class="font-Paragraph text-leastPara pl-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i]
                                  .CreditCardUtilization
                              )}</span
                            >
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].CreditCardUtilizationMsg == "Yes" && $applicationData.allApplicantDetails[i].CreditCardUtilization}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                              ></div>

                              <p class="font-Paragraph text-leastPara italic">
                                Since your "Credit Utilization Ratio" (CUR) over
                                40%, Lenders will request you to pay-off some or
                                all of your outstanding balances or they will
                                reduce your Loan Eligibility.
                                <br />
                                <br />
                                Further, we suggest you to close all the unused credit
                                cards as well as reduce the outstanding balances
                                within 10% of the card limits before submitting you
                                loan application. These credit cards are considered
                                as short term loans and will affect your eligibility
                                severely.
                              </p>
                              <div class=" float-right">
                                <label
                                  for="PropertyApplicantMessageShown"
                                  class="flex items-center gap-2 mt-2"
                                >
                                  <input
                                    id="PropertyApplicantMessageShown"
                                    type="checkbox"
                                    bind:checked={
                                      $applicationData.allApplicantDetails[i]
                                        .agreeOfCreditLimit
                                    }
                                  />
                                  <p class="font-Paragraph text-leastPara">
                                    I agree
                                  </p>
                                </label>
                              </div>

                              <br />
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].agreeOfCreditLimit}
                          <div
                            class="flex mt-[2rem] md:mt-[5rem] flex-col gap-4"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                What's the Credit Score?
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  The credit score is a crucial factor that
                                  lenders consider to determine your
                                  creditworthiness. A higher credit score is
                                  essential for securing more favorable loan
                                  terms and interest rates, directly influencing
                                  loan eligibility and approval.
                                </p>
                                <div class=" absolute -left-[2.2rem]">
                                  <img
                                    src="/gif/imp.gif"
                                    alt=""
                                    class="h-[2rem]"
                                  />
                                </div>
                              </div>
                            </div>

                            <select
                              name="title"
                              id=""
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .creditScore
                              }
                            >
                              <option value="0">No CIBIL</option>
                              <option value="1">650-699</option>
                              <option value="2">700-729</option>
                              <option value="3">730-749</option>
                              <option value="4">750-779</option>
                              <option value="5">780-799</option>
                              <option value="6">more than 800</option>
                            </select>
                          </div>
                        {/if}
                      {/if}
                    {/if}
                  {/if}
                </div>
              </details>
            {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
              <details class="group divide-gray-100 divide-y" open>
                <summary
                  class="flex cursor-pointer list-none items-center justify-between py-2"
                >
                  <div class="flex gap-4 items-center">
                    <div
                      class="font-HeadingBold text-subHeadingForm lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md"
                    >
                      Company name
                    </div>

                    <div
                      class="px-2 rounded-md font-HeadingBold text-mbSubHead md:text-[1rem] leading-[1.5rem]"
                    >
                      {#if $applicationData.allApplicantDetails[0].companyName}
                        - {$applicationData.allApplicantDetails[0].companyName}
                      {/if}
                    </div>
                  </div>
                  <div>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke-width="1.5"
                      stroke="currentColor"
                      class="block h-5 w-5 group-open:hidden"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke-width="1.5"
                      stroke="currentColor"
                      class="hidden h-5 w-5 group-open:block text-btnBg"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M19.5 12h-15"
                      />
                    </svg>
                  </div>
                </summary>

                <div>
                  <div class="flex mt-[2rem] flex-col gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                          What's the full name of the applicant ?
                        {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                          What's the company name ?
                        {/if}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                            How it appears on PAN, Passport, Aadhaar or Driving
                            license.
                          {:else}
                            How it appears on company PAN.
                          {/if}
                        </p>
                      </div>
                    </div>

                    <div
                      class="flex w-full font-Paragraph text-leastPara md:text-subParaFont flex-row justify-between cursor-pointer"
                    >
                      {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                        <select
                          name="title"
                          id=""
                          class="outline-none w-full bg-black text-white border border-iconColor p-[0.7rem] rounded-md font-Paragraph text-leastPara md:text-subParaFont"
                          bind:value={
                            $applicationData.allApplicantDetails[0].title
                          }
                        >
                          {#each titles as title}
                            <option value={title} selected>{title}</option>
                          {/each}
                        </select>
                        <input
                          type="text"
                          name=""
                          id="area"
                          placeholder="Enter the full name "
                          class="outline-none font-Paragraph text-leastPara md:text-subParaFont w-full bg-white p-[0.7rem] rounded-md px-[4rem] focus:ring-2 ring-btnBg"
                          bind:value={
                            $applicationData.allApplicantDetails[0]
                              .fullNameOfApplicant
                          }
                          on:keyup={() => {
                            if (
                              !/^[a-zA-Z\s\x00]{0,29}$/.test(
                                $applicationData.allApplicantDetails[0]
                                  .fullNameOfApplicant
                              )
                            ) {
                              $applicationData.allApplicantDetails[0].fullNameOfApplicant =
                                "";
                            }
                          }}
                        />
                      {:else}
                        <input
                          type="text"
                          name=""
                          id="area"
                          placeholder="Enter company name"
                          class="border outline-none bg-white focus:bg-white w-full border-iconColor p-[0.7rem] rounded-md"
                          bind:value={
                            $applicationData.allApplicantDetails[0].companyName
                          }
                          on:input={() => {
                            if (
                              !/^[a-zA-Z\s\x00]{0,29}$/.test(
                                $applicationData.allApplicantDetails[0]
                                  .companyName
                              )
                            ) {
                              $applicationData.allApplicantDetails[0].companyName =
                                "";
                            }
                          }}
                        />
                      {/if}
                    </div>
                  </div>

                  <div class="flex flex-col gap-2 mt-[2rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        How many years has your company been in business?
                      </p>
                    </div>

                    <div class=" block md:hidden">
                      <Datepicker
                        bind:selectedFullDate={
                          $applicationData.allApplicantDetails[i]
                            .dateOfIncorporation
                        }
                        endYear={currentYear}
                      />
                    </div>

                    <div class="hidden md:block">
                      <LargeScreenDatePicker
                        bind:selectedFullDate={
                          $applicationData.allApplicantDetails[i]
                            .dateOfIncorporation
                        }
                        endYear={currentYear}
                      />
                    </div>

                    <p class="hidden">
                      {($applicationData.allApplicantDetails[i].Age = {
                        Years: calculateAge(
                          $applicationData.allApplicantDetails[i]
                            .dateOfIncorporation
                        ).years,
                        Month: calculateAge(
                          $applicationData.allApplicantDetails[i]
                            .dateOfIncorporation
                        ).months,
                      })}
                    </p>
                  </div>
                  {#if $applicationData.allApplicantDetails[i].dateOfIncorporation}
                    <p class=" hidden">
                      {($applicationData.allApplicantDetails[i].EmploymentType =
                        "Self-employed(Businessman)")}
                    </p>
                    <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                          <p class="font-FourthHead text-subPara">
                            Could you share the net profit of this company for
                            the previous financial year?
                          </p>
                        {:else}
                          <p class="font-FourthHead text-subPara">
                            What are the net profits of this company over the
                            past three financial years?
                          </p>
                        {/if}
                      </div>
                    </div>
                    <div class="flex flex-col gap-4 mt-[1rem] relative">
                      {#each Array($applicationData.allApplicantDetails[0].maxlengthOfTurnOver) as item, j}
                        <div
                          class="absolute h-full bg-btnBg top-0 left-0 w-1"
                        ></div>
                        <div
                          class="py-1 font-FourthHead text-subPara lg:text-paraFont ml-2 px-2"
                        >
                          {#if $applicationData.allApplicantDetails[0].annualNetProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                            <p class="text-leastPara">
                              {"FY" +
                                " " +
                                (startYear + (2 - j)) +
                                "-" +
                                (endYear + (2 - j))}
                            </p>
                          {/if}
                          <div class="w-full relative mt-1">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    "FY" +
                                      (startYear + (2 - j)) +
                                      "-" +
                                      (endYear + (2 - j))
                                  )}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .annualNetProfit[j]
                                  }
                                  on:input={() => {
                                    if (
                                      !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                        $applicationData.allApplicantDetails[0]
                                          .annualNetProfit[j]
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[0].annualNetProfit[
                                        j
                                      ] = null;
                                    }

                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {/if}
                            </div>
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[0].annualNetProfit[j]}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[0]
                                .annualNetProfit[j]
                            )}</span
                          >
                        {/if}
                      {/each}
                    </div>
                    <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          What's the sum of "Depreciation" and "Interest on
                          Loans" as per <span class=" underline"
                            >profit-loss statement</span
                          >?
                        </p>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-leastPara italic">
                            This sum will be included in your eligibility
                            calculation, as these expenses are regarded as
                            non-cash.
                          </p>
                          <div class=" absolute -left-[2.2rem]">
                            <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="flex flex-col gap-4 mt-[1rem] relative">
                      {#each Array($applicationData.allApplicantDetails[0].maxlengthOfTurnOver) as item, j}
                        <div
                          class="absolute h-full bg-btnBg top-0 left-0 w-1"
                        ></div>
                        <div
                          class="py-1 font-FourthHead text-subPara lg:text-paraFont ml-2 px-2"
                        >
                          {#if $applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                            <p class="text-leastPara">
                              {"FY" +
                                " " +
                                (startYear + (2 - j)) +
                                "-" +
                                (endYear + (2 - j))}
                            </p>
                          {/if}
                          <div class="w-full relative mt-1">
                            <div
                              class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                            >
                              ₹
                            </div>
                            <div>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder={String(
                                    "FY" +
                                      (startYear + (2 - j)) +
                                      "-" +
                                      (endYear + (2 - j))
                                  )}
                                  bind:value={
                                    $applicationData.allApplicantDetails[0]
                                      .annualTurnOverOfCompany[j]
                                  }
                                  on:input={() => {
                                    if (
                                      $applicationData.allApplicantDetails[0]
                                        .annualTurnOverOfCompany[j] < 0
                                    ) {
                                      $applicationData.allApplicantDetails[0].annualTurnOverOfCompany[
                                        j
                                      ] = 0;
                                    }
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              {/if}
                            </div>
                          </div>
                        </div>

                        {#if $applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany[j]}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[0]
                                ?.annualTurnOverOfCompany[j]
                            )}</span
                          >
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].monthlyIncome >= 0 && $applicationData.allApplicantDetails[i].monthlyIncome && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                          <div
                            class="  text-dangerColor font-Paragraph text-leastPara md:text-subParaFont px-[3rem]"
                          >
                            {$applicationData.allApplicantDetails[i].error}
                          </div>
                        {/if}
                      {/each}
                    </div>
                  {/if}
                  {#if $applicationData.allApplicantDetails[i].monthlyIncome}
                    <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          Have you availed any unsecured Over Draft (OD)
                          facility?
                        </p>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-leastPara italic">
                            When you opt for an unsecured OD facility, you are
                            charged interest solely on the amount utilized.
                            However, this is considered a financial obligation
                            when applying for loans. The rationale behind this
                            classification is that you have the flexibility to
                            use the entire approved amount at any given time,
                            potentially converting it into a personal loan.
                          </p>
                          <div class=" absolute -left-[2.2rem]">
                            <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                          </div>
                        </div>
                      </div>
                      <div
                        class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                      >
                        <Radio
                          groupName="ODRunning"
                          groupValue="Yes"
                          groupId="ODRunningYes"
                          bind:groupVal={
                            $applicationData.allApplicantDetails[i].ODRunning
                          }
                          onClick={() => {
                            delete $applicationData.allApplicantDetails[i]
                              .totalEMIs;
                            delete $applicationData.allApplicantDetails[i]
                              .OdTenure,
                              delete $applicationData.allApplicantDetails[i]
                                .ODLimit,
                              delete $applicationData.allApplicantDetails[i]
                                .ODROI;
                          }}
                        />
                        <Radio
                          groupName="ODRunning"
                          groupValue="No"
                          groupId="ODRunningNo"
                          bind:groupVal={
                            $applicationData.allApplicantDetails[i].ODRunning
                          }
                          onClick={() => {
                            ($applicationData.allApplicantDetails[
                              i
                            ].ODfacilityBank = "Select bank name"),
                              delete $applicationData.allApplicantDetails[i]
                                .OdTenure,
                              delete $applicationData.allApplicantDetails[i]
                                .ODLimit,
                              delete $applicationData.allApplicantDetails[i]
                                .ODROI;
                          }}
                          on:change={() => arrayFunction(i)}
                        />
                      </div>
                    </div>

                    {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                      <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                        <div class="flex flex-col gap-2">
                          <p class="font-FourthHead text-subPara">
                            Select the lender from where you have availed the OD
                            facility.
                          </p>
                        </div>

                        <div class="flex w-full gap-3 justify-between">
                          <select
                            name="banks"
                            bind:value={
                              $applicationData.allApplicantDetails[i]
                                .ODfacilityBank
                            }
                            id=""
                            class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          >
                            {#each Banks as bank}
                              <option value={bank}>{bank}</option>
                            {/each}
                          </select>
                        </div>
                      </div>

                      {#if $applicationData.allApplicantDetails[i].ODfacilityBank != "Select bank name"}
                        <div class="sm:flex gap-4">
                          <div class="w-full">
                            <div
                              class="flex flex-col mt-[2rem] md:mt-[5rem] gap-4"
                            >
                              <div class="flex flex-col gap-2">
                                <p class="font-FourthHead text-subPara">
                                  What is the tenure of OD<span
                                    class="font-Paragraph text-leastPara md:text-subParaFont leading-[1.2rem] text-mbSubHead md:text-[1rem] px-2 opacity-70"
                                    >(in Months)</span
                                  >
                                </p>
                              </div>

                              <div class="w-full relative">
                                <div
                                  class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                                >
                                  <i class="fa-solid fa-calendar"></i>
                                </div>
                                <div>
                                  <input
                                    type="number"
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
                                    name=""
                                    id="area"
                                    placeholder=" Enter remaining tenure"
                                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .OdTenure
                                    }
                                    on:input={() => {
                                      if (
                                        $applicationData.allApplicantDetails[i]
                                          .OdTenure > 120
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].OdTenure = 120;
                                      } else if (
                                        $applicationData.allApplicantDetails[i]
                                          .OdTenure < 0
                                      ) {
                                        delete $applicationData
                                          .allApplicantDetails[i].OdTenure;
                                      } else {
                                        arrayFunction(i);
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div class="w-full">
                            <div
                              class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p class="font-FourthHead text-subPara">
                                  Enter your OD rate of Interest (ROI).
                                </p>
                              </div>
                            </div>

                            <div class="w-full relative mt-4">
                              <div
                                class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                              >
                                %
                              </div>
                              <div>
                                <input
                                  type="number"
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder="Enter average monthly salary"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .ODROI
                                  }
                                  class="border outline-none font-HeadingRegular w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  on:input={() => {
                                    if (
                                      $applicationData.allApplicantDetails[i]
                                        .ODROI > 25
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].ODROI = 25;
                                    } else if (
                                      $applicationData.allApplicantDetails[i]
                                        .ODROI < 0
                                    ) {
                                      delete $applicationData
                                        .allApplicantDetails[i].ODROI;
                                    } else {
                                      arrayFunction(i);
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              Enter your OD limit.
                            </p>
                          </div>
                        </div>

                        <div class="w-full relative mt-4">
                          <div
                            class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                          >
                            ₹
                          </div>
                          <div>
                            <input
                              type="number"
                              on:wheel={(event) => event.currentTarget.blur()}
                              name=""
                              id=""
                              placeholder="Enter your OD limit"
                              bind:value={
                                $applicationData.allApplicantDetails[i].ODLimit
                              }
                              class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            />
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[i].ODLimit}
                          <span class="font-Paragraph text-leastPara pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[i].ODLimit
                            )}</span
                          >
                        {/if}
                      {/if}
                    {/if}
                    {#if $applicationData.allApplicantDetails[i].ODLimit || $applicationData.allApplicantDetails[i].ODRunning == "No"}
                      <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                        <div class="flex flex-col gap-2">
                          <p class="font-FourthHead text-subPara">
                            What is the total EMIs for all of the loans on the
                            company ?
                          </p>
                        </div>
                      </div>
                      <div class="w-full relative mt-4">
                        <div
                          class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                        >
                          ₹
                        </div>
                        <div>
                          <input
                            type="number"
                            on:wheel={(event) => event.currentTarget.blur()}
                            name=""
                            id=""
                            on:keyup={() => {
                              if (
                                $applicationData.allApplicantDetails[0]
                                  .totalEMIs < 0
                              ) {
                                $applicationData.allApplicantDetails[0].totalEMIs = 0;
                              }
                            }}
                            placeholder="Enter total EMIs"
                            bind:value={
                              $applicationData.allApplicantDetails[0].totalEMIs
                            }
                            class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>
                      {#if $applicationData.allApplicantDetails[0].totalEMIs}
                        <span class="font-Paragraph text-leastPara pl-[3rem]"
                          >{toWords.convert(
                            $applicationData.allApplicantDetails[0].totalEMIs
                          )}</span
                        >
                      {/if}

                      {#if $applicationData.allApplicantDetails[0].totalEMIs >= 0}
                        <div class="flex mt-[2rem] md:mt-[5rem] flex-col gap-4">
                          <p class="font-FourthHead text-subPara">
                            What is the company's credit score
                          </p>
                          <select
                            name="title"
                            id=""
                            class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            bind:value={
                              $applicationData.allApplicantDetails[0]
                                .creditScore
                            }
                          >
                            <option value="0">No CIBIL</option>
                            <option value="1">650-699</option>
                            <option value="2">700-729</option>
                            <option value="3">730-749</option>
                            <option value="4">750-779</option>
                            <option value="5">780-799</option>
                            <option value="6">more than 800</option>
                          </select>
                        </div>
                      {/if}
                    {/if}
                  {/if}
                </div>
              </details>
            {/if}
            <!-- <hr /> -->
          {/if}
        </div>
      {/each}
    </div>
    <div>
      {#if $applicationData.tellUsApplying != "Company (Non-individual entity)" && validatedList.success && !checkError}
        <NavigationButton bind:loaderValue />
      {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)" && listSchemaOfCompany.success}
        <NavigationButton bind:loaderValue />
      {:else}
        <div
          class="flex flex-row pt-[2rem] w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
        >
          <!-- <div
            class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
          > -->
            <button
              type="button"
              id="backBtn"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
              on:click={() => {
                history.back();
              }}>Back</button
            >
          <!-- </div> -->
        </div>
      {/if}
    </div>
  </div>
</div>

<!-- </div> -->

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
