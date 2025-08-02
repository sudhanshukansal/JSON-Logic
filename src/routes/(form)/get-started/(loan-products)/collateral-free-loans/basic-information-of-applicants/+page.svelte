<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores.js";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { ToWords } from "to-words";
  import Radio from "$lib/components/Radio.svelte";
  import { z } from "zod";
  import {
    schemaOfBasicInformationOfUnsecureLoan,
    schemaOfBasicInformationOfCompanyOfUnsecure,
  } from "$lib/formValidationSchema";
  import LargeScreenDatePicker from "$lib/components/datePickerOfLargeScreen.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import Datepicker from "$lib/components/customDatePicker.svelte";
  import { onMount } from "svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import FindAgeValue from "$lib/components/FindAgeValue.svelte";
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
        } else {
          $applicationData.allApplicantDetails[index].monthlyIncome = "";
        }
      }
      if (!$applicationData.allApplicantDetails[index].totalEMIs) {
        $applicationData.allApplicantDetails[index].totalEMIs = 0;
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
              $applicationData.allApplicantDetails[index].netProfit.length ==
                3 &&
              !$applicationData.allApplicantDetails[
                index
              ].grossReceiptsArray.includes(null) &&
              !$applicationData.allApplicantDetails[index].netProfit.includes(
                null
              )
            ) {
              let sumOfAllValueOfProfessional =
                $applicationData.allApplicantDetails[index].netProfit.reduce(
                  (acc, curr) => acc + curr,
                  0
                );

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
                $applicationData.allApplicantDetails[index].netProfit[0] / 12
              );
          }
        } else {
          $applicationData.allApplicantDetails[index].netProfit = [];
          $applicationData.allApplicantDetails[index].monthlyIncome = "";
        }
      }
      if (!$applicationData.allApplicantDetails[index].totalEMIs) {
        $applicationData.allApplicantDetails[index].totalEMIs = 0;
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

      if (!$applicationData.allApplicantDetails[index].totalEMIs) {
        $applicationData.allApplicantDetails[index].totalEMIs = 0;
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

  let validatedList: any;
  $: {
    if ($applicationData.tellUsApplying != "Company (Non-individual entity)") {
      validatedList = z
        .array(schemaOfBasicInformationOfUnsecureLoan)
        .safeParse($applicationData.allApplicantDetails);
    } else if (
      $applicationData.tellUsApplying == "Company (Non-individual entity)"
    ) {
      listSchemaOfCompany =
        schemaOfBasicInformationOfCompanyOfUnsecure.safeParse(
          $applicationData.allApplicantDetails[0]
        );
      let indexToRemove = 0;
      let newArray = $applicationData.allApplicantDetails.filter(
        (_, index) => index !== indexToRemove
      );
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
      if (!$applicationData.allApplicantDetails[0].totalEMIs) {
        $applicationData.allApplicantDetails[0].totalEMIs = 0;
      }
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
            $applicationData.allApplicantDetails[i].error = $_(
              "basic-information-of-applicants.income_error_low"
            );
          } else {
            delete $applicationData.allApplicantDetails[i].error;
          }
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      } else {
        if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
          $applicationData.allApplicantDetails[i].error = $_(
            "basic-information-of-applicants.income_error_low"
          );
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
            $applicationData.allApplicantDetails[i].error = $_(
              "basic-information-of-applicants.income_error_low"
            );
          } else {
            delete $applicationData.allApplicantDetails[i].error;
          }
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      } else {
        if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
          $applicationData.allApplicantDetails[i].error = $_(
            "basic-information-of-applicants.income_error_low"
          );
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
            $applicationData.allApplicantDetails[i].error = $_(
              "basic-information-of-applicants.income_error_low"
            );
          } else {
            delete $applicationData.allApplicantDetails[i].error;
          }
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      } else {
        if ($applicationData.allApplicantDetails[i].monthlyIncome < 25000) {
          $applicationData.allApplicantDetails[i].error = $_(
            "basic-information-of-applicants.income_error_low"
          );
        } else {
          delete $applicationData.allApplicantDetails[i].error;
        }
      }
    } else {
      if ($applicationData.allApplicantDetails[i].fixedSalary < 25000) {
        $applicationData.allApplicantDetails[i].error = $_(
          "basic-information-of-applicants.income_error_low"
        );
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
        $applicationData.allApplicantDetails[index].grossIncomeError = $_(
          "basic-information-of-applicants.gross_income_error"
        );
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
      <!-- <BasicInfoPl /> -->
      <div class="flex flex-col justify-center w-full relative">
        <div
          class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl"
        >
          <FormLogo />
        </div>
        <div
          class="flex flex-col w-full lg:w-11/12 gap-2 px-4 pt-[1rem] justify-center"
        >
          <div class="flex flex-col flex-start w-full">
            <h2 class="font-FirstHead text-title">
              {$_("basic-information-of-applicants.title")}
            </h2>
          </div>
          <div class="flex flex-col gap-4">
            {#each $applicationData?.allApplicantDetails as applicant, i}
              <div class="w-full mx-auto mt-2 md:mt-[3rem]">
                {#if i == 0}
                  {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                    <details class="group divide-gray-100 divide-y" open>
                      <summary
                        class="flex cursor-pointer list-none items-center justify-between py-2"
                      >
                        <div class="flex gap-4 items-center">
                          <div
                            class="font-FourthHead text-subPara bg-btnBg py-1 px-3 rounded-md"
                          >
                            {$_(
                              "basic-information-of-applicants.applicant_label"
                            )}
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
                        <div class="flex mt-2 md:mt-[3rem] flex-col gap-4">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              {$_(
                                "basic-information-of-applicants.full_name_label"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                {$_(
                                  "basic-information-of-applicants.full_name_description"
                                )}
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
                                class="outline-none absolute top-0 h-full bg-black rounded-bl-md rounded-tl-md text-white border-r border-iconColor font-FourthHead text-leastPara"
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
                          <div
                            class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]"
                          >
                            <label
                              for="TypeOfResidence"
                              class="font-FourthHead text-subPara"
                              >{$_(
                                "basic-information-of-applicants.residence_type_label"
                              )}</label
                            >
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                {@html $_(
                                  "basic-information-of-applicants.residence_type_description"
                                )}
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
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <label
                                for="OfficePremises"
                                class="font-FourthHead text-subPara"
                                >{$_(
                                  "basic-information-of-applicants.office_premises_label"
                                )}</label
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
                        {#if $applicationData.allApplicantDetails[i].OfficePremises == "Rented" && $applicationData.allApplicantDetails[i].TypeOfResidence == "Rented"}
                          <div
                            class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                          >
                            <div
                              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                            ></div>

                            <p class="font-Paragraph text-leastPara italic">
                              {$_(
                                "basic-information-of-applicants.rented_both_warning"
                              )}
                            </p>
                          </div>
                        {/if}

                        {#if $applicationData.LoanName == "Personal Loan"}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <label
                              for="employType"
                              class="font-FourthHead text-subPara"
                              >{$_(
                                "basic-information-of-applicants.employee_status"
                              )}</label
                            >
                            <select
                              name=""
                              id="employType"
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .EmploymentType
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

                        <div class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              {$_("basic-information-of-applicants.age_label")}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                {$_(
                                  "basic-information-of-applicants.age_description"
                                )}
                              </p>
                            </div>
                          </div>

                          <FindAgeValue
                            bind:ageValue={
                              $applicationData.allApplicantDetails[i]
                                .selectedAge
                            }
                            bind:maxAge={
                              $applicationData.allApplicantDetails[i]
                                .maxAgeRelatedOccupation
                            }
                            onChange={() => {
                              const selectedAge =
                                $applicationData.allApplicantDetails[i]
                                  .selectedAge;
                              $applicationData.allApplicantDetails[
                                i
                              ].dateOfBirth = calculateDOBFromAge(selectedAge);
                              $applicationData.allApplicantDetails[i].Age = {
                                Years: selectedAge,
                                Month: 0,
                              };
                            }}
                          />
                        </div>

                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)" && $applicationData.allApplicantDetails[0].depreciationArray}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  {$_(
                                    "basic-information-of-applicants.net_profit_label_single"
                                  )}
                                  <button
                                    class="text-btnBg cursor-pointer"
                                    on:click={() => (showImage = true)}
                                    >{$_(
                                      "basic-information-of-applicants.net_profit_view_button"
                                    )}</button
                                  >
                                {:else}
                                  {$_(
                                    "basic-information-of-applicants.net_profit_label_multiple"
                                  )}
                                  <button
                                    class="text-btnBg cursor-pointer"
                                    on:click={() => (showImage = true)}
                                    >{$_(
                                      "basic-information-of-applicants.net_profit_view_button"
                                    )}</button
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
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    {$_(
                                      "basic-information-of-applicants.net_profit_description_multiple"
                                    )}
                                  </p>
                                  <div class=" absolute -left-[2.2rem]">
                                    <img
                                      src="/gif/imp.gif"
                                      alt=""
                                      class="h-[2rem]"
                                    />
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
                                          $applicationData
                                            .allApplicantDetails[0]
                                            .netProfitArray[j]
                                        }
                                        on:input={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[0]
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
                                          $applicationData
                                            .allApplicantDetails[0]
                                            .netProfitArray[j]
                                        }
                                        on:input={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^-?\d{1,12}$/.test(
                                              $applicationData
                                                .allApplicantDetails[0]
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
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .netProfitArray[j]
                                  )}</span
                                >
                              {/if}
                            {/each}
                          </div>
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                {@html $_(
                                  "basic-information-of-applicants.depreciation_label"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  {$_(
                                    "basic-information-of-applicants.depreciation_description"
                                  )}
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
                                          $applicationData
                                            .allApplicantDetails[0]
                                            .depreciationArray[j]
                                        }
                                        on:input={() => {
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
                                            $applicationData
                                              .allApplicantDetails[0]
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
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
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
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" && $applicationData.allApplicantDetails[0].grossReceiptsArray}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <label
                                for="profType"
                                class="font-FourthHead text-subPara"
                                >{$_(
                                  "basic-information-of-applicants.profession_label"
                                )}
                              </label>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  {$_(
                                    "basic-information-of-applicants.profession_description"
                                  )}
                                </p>
                              </div>
                            </div>
                            <select
                              name=""
                              id="profType"
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .professionType
                              }
                            >
                              {#each professionType as type}
                                <option value={type}>{type}</option>
                              {/each}
                            </select>
                          </div>
                          {#if $applicationData.allApplicantDetails[i].professionType == "Lawyer"}
                            <div
                              class="border border-iconColor rounded-md p-[0.7rem] mt-4 w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-btnBg"
                              ></div>
                              <p class="font-Paragraph text-leastPara italic">
                                {$_(
                                  "basic-information-of-applicants.lawyer_warning"
                                )}
                              </p>
                            </div>
                          {/if}

                          <div
                            class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  {$_(
                                    "basic-information-of-applicants.gross_receipts_label_single"
                                  )}
                                {:else}
                                  {$_(
                                    "basic-information-of-applicants.gross_receipts_label_multiple"
                                  )}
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
                                          $applicationData
                                            .allApplicantDetails[0]
                                            .grossReceiptsArray[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[0]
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
                                          $applicationData
                                            .allApplicantDetails[0]
                                            .grossReceiptsArray[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[0]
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
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .grossReceiptsArray[j]
                                  )}</span
                                >
                              {/if}
                            {/each}
                          </div>
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  {$_(
                                    "basic-information-of-applicants.net_profit_label_single"
                                  )}
                                {:else}
                                  {$_(
                                    "basic-information-of-applicants.net_profit_label_multiple"
                                  )}
                                {/if}
                              </p>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    {$_(
                                      "basic-information-of-applicants.net_profit_description_multiple"
                                    )}
                                  </p>
                                  <div class=" absolute -left-[2.2rem]">
                                    <img
                                      src="/gif/imp.gif"
                                      alt=""
                                      class="h-[2rem]"
                                    />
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
                                          "FY" +
                                            (startYear + 2) +
                                            "-" +
                                            (endYear + 2)
                                        )}
                                        on:keyup={() => arrayFunction(i)}
                                        bind:value={
                                          $applicationData
                                            .allApplicantDetails[0].netProfit[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[0]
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
                                          $applicationData
                                            .allApplicantDetails[0].netProfit[j]
                                        }
                                        on:input={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^-?\d{1,12}$/.test(
                                              $applicationData
                                                .allApplicantDetails[0]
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
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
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
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" || $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)"}
                          {#if $applicationData.allApplicantDetails[i].monthlyIncome}
                            <div
                              class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4"
                            >
                              <p class="font-FourthHead text-subPara">
                                {$_(
                                  "basic-information-of-applicants.credit_score_label"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  {$_(
                                    "basic-information-of-applicants.credit_score_description"
                                  )}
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
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Government)" || $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)"}
                          {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)" && $applicationData.ApplicantIsNRI == "No"}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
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
                                  showValue={$_(
                                    "basic-information-of-applicants.company_type_private_limited"
                                  )}
                                  groupId="TypeOfYourCompanyPVT"
                                  bind:groupVal={
                                    $applicationData.allApplicantDetails[i]
                                      .TypeOfYourCompany
                                  }
                                />
                                <Radio
                                  groupName="TypeOfYourCompany"
                                  groupValue="Limited Company"
                                  showValue={$_(
                                    "basic-information-of-applicants.company_type_limited"
                                  )}
                                  groupId="TypeOfYourCompanyLTD"
                                  bind:groupVal={
                                    $applicationData.allApplicantDetails[i]
                                      .TypeOfYourCompany
                                  }
                                  onClick={() => {
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].PFdeducted;
                                  }}
                                />
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[i].TypeOfYourCompany == "Private Limited Company"}
                              <div
                                class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p class="font-FourthHead text-subPara">
                                    {$_(
                                      "basic-information-of-applicants.employee_count_label"
                                    )}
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
                                    <option value="100 to 250"
                                      >100 to 250</option
                                    >
                                    <option value="251 to 500"
                                      >251 to 500</option
                                    >
                                    <option value="More than 500"
                                      >More than 500</option
                                    >
                                  </select>
                                </div>
                              </div>
                              <div
                                class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p class="font-FourthHead text-subPara">
                                    {$_(
                                      "basic-information-of-applicants.pf_deduction_label"
                                    )}
                                  </p>
                                  <div class="flex gap-2 relative">
                                    <p
                                      class="font-Paragraph text-leastPara italic"
                                    >
                                      {$_(
                                        "basic-information-of-applicants.pf_deduction_description"
                                      )}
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
                                    showValue={$_(
                                      "basic-information-of-applicants.pf_deduction_yes"
                                    )}
                                    bind:groupVal={
                                      $applicationData.allApplicantDetails[i]
                                        .PFdeducted
                                    }
                                  />
                                  <Radio
                                    groupName="PFdeducted"
                                    groupValue="No"
                                    showValue={$_(
                                      "basic-information-of-applicants.pf_deduction_no"
                                    )}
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
                              class="grid md:grid-cols-2 md:gap-3 gap-[3rem] mt-[3rem] md:mt-[5rem]"
                            >
                              <div class=" ">
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara lg:text-paraFont text-black"
                                  >
                                    {@html $_(
                                      "basic-information-of-applicants.gross_income_label"
                                    )}
                                  </p>
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    {@html $_(
                                      "basic-information-of-applicants.gross_income_description"
                                    )}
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
                                      on:wheel={(event) =>
                                        event.currentTarget.blur()}
                                      placeholder="Enter gross income"
                                      bind:value={
                                        $applicationData.allApplicantDetails[i]
                                          .grossIncome
                                      }
                                      on:input={() => {
                                        grossIncomeValidate(i);
                                        if (
                                          !/^(null|[0-9]{1,8}(\.[0-9]+)?)$/.test(
                                            $applicationData
                                              .allApplicantDetails[i]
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
                                <div
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                >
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
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara lg:text-paraFont ml-2 tracking-wide text-black"
                                  >
                                    {@html $_(
                                      "basic-information-of-applicants.net_income_label"
                                    )}
                                  </p>
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    {@html $_(
                                      "basic-information-of-applicants.net_income_description"
                                    )}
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
                                      on:wheel={(event) =>
                                        event.currentTarget.blur()}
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
                                            $applicationData
                                              .allApplicantDetails[i]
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
                                <div
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                >
                                  {#if $applicationData.allApplicantDetails[i].error}
                                    <p class=" text-dangerColor">
                                      {$applicationData.allApplicantDetails[i]
                                        .error}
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
                              <div
                                class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p class="font-FourthHead text-subPara">
                                    {$_(
                                      "basic-information-of-applicants.additional_income_label"
                                    )}
                                  </p>
                                  <div class="flex gap-2 relative">
                                    <p
                                      class="font-Paragraph text-leastPara italic"
                                    >
                                      {@html $_(
                                        "basic-information-of-applicants.additional_income_description"
                                      )}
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
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
                                    name=""
                                    id=""
                                    placeholder="Extra monthly income"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .monthlyOtherIncome
                                    }
                                    on:keyup={() => {
                                      arrayFunction(i);
                                      if (
                                        !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].monthlyOtherIncome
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
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .monthlyOtherIncome
                                  )}</span
                                >
                              {/if}
                            {/if}
                          {/if}

                          {#if $applicationData.allApplicantDetails[i].monthlyOtherIncome >= 0}
                            <div
                              class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4"
                            >
                              <p class="font-FourthHead text-subPara">
                                {$_(
                                  "basic-information-of-applicants.credit_score_label"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  {$_(
                                    "basic-information-of-applicants.credit_score_description"
                                  )}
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
                      </div>
                    </details>
                  {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                    <details class="group divide-gray-100 divide-y" open>
                      <summary
                        class="flex cursor-pointer list-none items-center justify-between py-2"
                      >
                        <div class="flex gap-4 items-center">
                          <div
                            class="font-FourthHead text-subPara lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md"
                          >
                            Company name
                          </div>

                          <div
                            class="px-2 rounded-md font-FourthHead text-subPara md:text-[1rem] leading-[1.5rem]"
                          >
                            {#if $applicationData.allApplicantDetails[0].companyName}
                              - {$applicationData.allApplicantDetails[0]
                                .companyName}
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
                        <div class="flex mt-[1rem] flex-col gap-4">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                                {$_(
                                  "basic-information-of-applicants.full_name_label"
                                )}
                              {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                                {$_(
                                  "basic-information-of-applicants.company_name_full_label"
                                )}
                              {/if}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                                  {$_(
                                    "basic-information-of-applicants.full_name_description"
                                  )}
                                {:else}
                                  {$_(
                                    "basic-information-of-applicants.company_name_description"
                                  )}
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
                                  <option value={title} selected>{title}</option
                                  >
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
                                  $applicationData.allApplicantDetails[0]
                                    .companyName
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

                        <div class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              {$_(
                                "basic-information-of-applicants.company_age_label"
                              )}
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
                            {($applicationData.allApplicantDetails[
                              i
                            ].EmploymentType = "Self-employed(Businessman)")}
                          </p>
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <p class="font-FourthHead text-subPara">
                                  {$_(
                                    "basic-information-of-applicants.company_net_profit_label_single"
                                  )}
                                </p>
                              {:else}
                                <p class="font-FourthHead text-subPara">
                                  {$_(
                                    "basic-information-of-applicants.company_net_profit_label_multiple"
                                  )}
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
                                          $applicationData
                                            .allApplicantDetails[0]
                                            .annualNetProfit[j]
                                        }
                                        on:input={() => {
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[0]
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
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .annualNetProfit[j]
                                  )}</span
                                >
                              {/if}
                            {/each}
                          </div>
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p class="font-FourthHead text-subPara">
                                {@html $_(
                                  "basic-information-of-applicants.depreciation_label"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  {$_(
                                    "basic-information-of-applicants.depreciation_description"
                                  )}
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
                                          $applicationData
                                            .allApplicantDetails[0]
                                            .annualTurnOverOfCompany[j]
                                        }
                                        on:input={() => {
                                          if (
                                            $applicationData
                                              .allApplicantDetails[0]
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
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      ?.annualTurnOverOfCompany[j]
                                  )}</span
                                >
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].monthlyIncome >= 0 && $applicationData.allApplicantDetails[i].monthlyIncome && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                <div
                                  class="text-dangerColor font-Paragraph text-leastPara md:text-subParaFont px-[3rem]"
                                >
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].monthlyIncome}
                          <div
                            class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4"
                          >
                            <p class="font-FourthHead text-subPara">
                              {$_(
                                "basic-information-of-applicants.credit_score_label"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                {$_(
                                  "basic-information-of-applicants.credit_score_description"
                                )}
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
                      </div>
                    </details>
                  {/if}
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
        <div class="flex flex-col flex-start w-full">
          <h2
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("basic-information-of-applicants.title")}
          </h2>

          {#each $applicationData?.allApplicantDetails as applicant, i}
            <div class="w-full mx-auto mt-[2rem]">
              {#if i == 0}
                {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                  <details class="group divide-gray-100 divide-y" open>
                    <summary
                      class="flex cursor-pointer list-none items-center justify-between py-2"
                    >
                      <div class="flex gap-4 items-center">
                        <div
                          class="font-Paragraph text-paraFont bg-btnBg py-1 px-3 rounded-md"
                        >
                          {$_(
                            "basic-information-of-applicants.applicant_label"
                          )}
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
                      <div class="flex md:mt-[2rem] flex-col gap-4">
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {$_(
                              "basic-information-of-applicants.full_name_label"
                            )}
                          </p>
                          <div class="flex gap-2 relative">
                            <p class="font-Paragraph text-minParaFont italic">
                              {$_(
                                "basic-information-of-applicants.full_name_description"
                              )}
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
                              class="outline-none absolute top-0 h-full bg-black text-minParaFont md:text-subParaFont rounded-bl-md rounded-tl-md text-white border-r border-iconColor font-Paragraph"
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
                              class="outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full bg-white p-[0.7rem] rounded-md px-[4rem] focus:ring-2 ring-btnBg"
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

                      {#if $applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Professional Loan"}
                        <div class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]">
                          <label
                            for="TypeOfResidence"
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >{$_(
                              "basic-information-of-applicants.residence_type_label"
                            )}</label
                          >
                          <div class="flex gap-2 relative">
                            <p class="font-Paragraph text-minParaFont italic">
                              {@html $_(
                                "basic-information-of-applicants.residence_type_description"
                              )}
                            </p>
                          </div>

                          <select
                            name=""
                            id="TypeOfResidence"
                            class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <label
                              for="OfficePremises"
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                              >{$_(
                                "basic-information-of-applicants.office_premises_label"
                              )}</label
                            >
                            <select
                              name=""
                              id="OfficePremises"
                              class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                      <!------msg------->
                      {#if $applicationData.allApplicantDetails[i].OfficePremises == "Rented" && $applicationData.allApplicantDetails[i].TypeOfResidence == "Rented"}
                        <div
                          class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                        >
                          <div
                            class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                          ></div>

                          <p class="font-Paragraph text-minParaFont italic">
                            {$_(
                              "basic-information-of-applicants.rented_both_warning"
                            )}
                          </p>
                        </div>
                      {/if}

                      {#if $applicationData.LoanName == "Personal Loan"}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <label
                            for="employType"
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >{$_(
                              "basic-information-of-applicants.employee_status"
                            )}
                          </label>
                          <select
                            name=""
                            id="employType"
                            class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            bind:value={
                              $applicationData.allApplicantDetails[i]
                                .EmploymentType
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
                      <div class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]">
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {$_("basic-information-of-applicants.age_label")}
                          </p>
                          <div class="flex gap-2 relative">
                            <p class="font-Paragraph text-minParaFont italic">
                              {$_(
                                "basic-information-of-applicants.age_description"
                              )}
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
                              $applicationData.allApplicantDetails[i]
                                .selectedAge;
                            $applicationData.allApplicantDetails[
                              i
                            ].dateOfBirth = calculateDOBFromAge(selectedAge);
                            $applicationData.allApplicantDetails[i].Age = {
                              Years: selectedAge,
                              Month: 0,
                            };
                          }}
                        />
                      </div>

                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)" && $applicationData.allApplicantDetails[0].depreciationArray}
                        <div class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                {$_(
                                  "basic-information-of-applicants.net_profit_label_single"
                                )}
                                <button
                                  class="text-btnBg cursor-pointer"
                                  on:click={() => (showImage = true)}
                                  >{$_(
                                    "basic-information-of-applicants.net_profit_view_button"
                                  )}</button
                                >
                              {:else}
                                {$_(
                                  "basic-information-of-applicants.net_profit_label_multiple"
                                )}
                                <button
                                  class="text-btnBg cursor-pointer"
                                  on:click={() => (showImage = true)}
                                  >{$_(
                                    "basic-information-of-applicants.net_profit_view_button"
                                  )}</button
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
                                <p
                                  class="font-Paragraph text-minParaFont italic"
                                >
                                  {$_(
                                    "basic-information-of-applicants.net_profit_description_multiple"
                                  )}
                                </p>
                                <div class=" absolute -left-[2.2rem]">
                                  <img
                                    src="/gif/imp.gif"
                                    alt=""
                                    class="h-[2rem]"
                                  />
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
                              class="py-1 font-FourthHead text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[0].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <p class="text-sm">
                                  {"FY " +
                                    " " +
                                    (startYear + 2) +
                                    "-" +
                                    (endYear + 2)}
                                </p>
                              {:else if $applicationData.allApplicantDetails[0].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class="text-sm">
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
                                            $applicationData
                                              .allApplicantDetails[0]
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
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                            $applicationData
                                              .allApplicantDetails[0]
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
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  {/if}
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].netProfitArray[j]}
                              <span
                                class="font-Paragraph text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .netProfitArray[j]
                                )}</span
                              >
                            {/if}
                          {/each}
                        </div>
                        <div class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                              {@html $_(
                                "basic-information-of-applicants.depreciation_label"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-minParaFont italic">
                                {$_(
                                  "basic-information-of-applicants.depreciation_description"
                                )}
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
                        <div class="flex flex-col gap-2 mt-[1rem] relative">
                          {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                            <div
                              class="absolute h-full bg-btnBg top-0 left-0 w-1"
                            ></div>

                            <div
                              class=" font-FourthHead text-subParaFont lg:text-paraFont ml-2 px-2"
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
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                          $applicationData
                                            .allApplicantDetails[0]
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
                                        class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    </div>
                                  {/if}
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].depreciationArray[j]}
                              <span
                                class="font-Paragraph text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .depreciationArray[j]
                                )}</span
                              >
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].monthlyIncome >= 0 && $applicationData.allApplicantDetails[i].monthlyIncome && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                              <div
                                class="text-dangerColor font-Paragraph text-minParaFont md:text-subParaFont px-[3rem]"
                              >
                                {$applicationData.allApplicantDetails[i].error}
                              </div>
                            {/if}
                          {/each}
                        </div>
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" && $applicationData.allApplicantDetails[0].grossReceiptsArray}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <label
                              for="profType"
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                              >{$_(
                                "basic-information-of-applicants.profession_label"
                              )}
                            </label>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-minParaFont italic">
                                {$_(
                                  "basic-information-of-applicants.profession_description"
                                )}
                              </p>
                            </div>
                          </div>
                          <select
                            name=""
                            id="profType"
                            class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            bind:value={
                              $applicationData.allApplicantDetails[i]
                                .professionType
                            }
                          >
                            {#each professionType as type}
                              <option value={type}>{type}</option>
                            {/each}
                          </select>
                        </div>
                        {#if $applicationData.allApplicantDetails[i].professionType == "Lawyer"}
                          <div
                            class="border border-iconColor rounded-md p-[0.7rem] mt-4 w-full relative"
                          >
                            <div
                              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-btnBg"
                            ></div>
                            <p class="font-Paragraph text-minParaFont italic">
                              {$_(
                                "basic-information-of-applicants.lawyer_warning"
                              )}
                            </p>
                          </div>
                        {/if}

                        <div class="flex flex-col gap-2 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                {$_(
                                  "basic-information-of-applicants.gross_receipts_label_single"
                                )}
                              {:else}
                                {$_(
                                  "basic-information-of-applicants.gross_receipts_label_multiple"
                                )}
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
                              class="py-1 font-FourthHead text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[0].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <p class="  text-sm">
                                  {"FY" +
                                    " " +
                                    (startYear + 2) +
                                    "-" +
                                    (endYear + 2)}
                                </p>
                              {:else if $applicationData.allApplicantDetails[0].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class="  text-sm">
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
                                            $applicationData
                                              .allApplicantDetails[0]
                                              .grossReceiptsArray[j]
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[0].grossReceiptsArray[
                                            j
                                          ] = null;
                                        }
                                      }}
                                      on:change={() => handleBlur(i)}
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                            $applicationData
                                              .allApplicantDetails[0]
                                              .grossReceiptsArray[j]
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[0].grossReceiptsArray[
                                            j
                                          ] = null;
                                        }
                                      }}
                                      on:change={() => handleBlur(i)}
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  {/if}
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].grossReceiptsArray[j]}
                              <span
                                class="font-Paragraph text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .grossReceiptsArray[j]
                                )}</span
                              >
                            {/if}
                          {/each}
                        </div>
                        <div class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                {$_(
                                  "basic-information-of-applicants.net_profit_label_single"
                                )}
                              {:else}
                                {$_(
                                  "basic-information-of-applicants.net_profit_label_multiple"
                                )}
                              {/if}
                            </p>
                            {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-minParaFont italic"
                                >
                                  {$_(
                                    "basic-information-of-applicants.net_profit_description_multiple"
                                  )}
                                </p>
                                <div class=" absolute -left-[2.2rem]">
                                  <img
                                    src="/gif/imp.gif"
                                    alt=""
                                    class="h-[2rem]"
                                  />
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
                              class="py-1 font-FourthHead text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[0].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <p class=" text-sm">
                                  {"FY" +
                                    " " +
                                    (startYear + 2) +
                                    "-" +
                                    (endYear + 2)}
                                </p>
                              {:else if $applicationData.allApplicantDetails[0].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class=" text-sm">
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
                                        "FY" +
                                          (startYear + 2) +
                                          "-" +
                                          (endYear + 2)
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
                                            $applicationData
                                              .allApplicantDetails[0].netProfit[
                                              j
                                            ]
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
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                            $applicationData
                                              .allApplicantDetails[0].netProfit[
                                              j
                                            ]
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
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  {/if}
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].netProfit[j]}
                              <span
                                class="font-Paragraph text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .netProfit[j]
                                )}</span
                              >
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].monthlyIncome >= 0 && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                              <div
                                class="  text-dangerColor font-Paragraph text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                              >
                                {$applicationData.allApplicantDetails[i].error}
                              </div>
                            {/if}
                          {/each}
                        </div>
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" || $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)"}
                        {#if $applicationData.allApplicantDetails[i].monthlyIncome}
                          <div
                            class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                          >
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                              {$_(
                                "basic-information-of-applicants.credit_score_label"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-minParaFont italic">
                                {$_(
                                  "basic-information-of-applicants.credit_score_description"
                                )}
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
                              class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Government)" || $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)"}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)" && $applicationData.ApplicantIsNRI == "No"}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subParaFont lg:text-paraFont"
                              >
                                {$_(
                                  "basic-information-of-applicants.company_type_label"
                                )}
                              </p>
                            </div>
                            <div
                              class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                            >
                              <Radio
                                groupName="TypeOfYourCompany"
                                groupValue="Private Limited Company"
                                showValue={$_(
                                  "basic-information-of-applicants.company_type_private_limited"
                                )}
                                groupId="TypeOfYourCompanyPVT"
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .TypeOfYourCompany
                                }
                              />
                              <Radio
                                groupName="TypeOfYourCompany"
                                groupValue="Limited Company"
                                showValue={$_(
                                  "basic-information-of-applicants.company_type_limited"
                                )}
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
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subParaFont lg:text-paraFont"
                                >
                                  {$_(
                                    "basic-information-of-applicants.employee_count_label"
                                  )}
                                </p>
                              </div>
                              <div
                                class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                              >
                                <select
                                  name=""
                                  id="employType"
                                  class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subParaFont lg:text-paraFont"
                                >
                                  {$_(
                                    "basic-information-of-applicants.pf_deduction_label"
                                  )}
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-minParaFont italic"
                                  >
                                    {$_(
                                      "basic-information-of-applicants.pf_deduction_description"
                                    )}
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
                                  showValue={$_(
                                    "basic-information-of-applicants.pf_deduction_yes"
                                  )}
                                  groupId="PFdeductedY"
                                  bind:groupVal={
                                    $applicationData.allApplicantDetails[i]
                                      .PFdeducted
                                  }
                                />
                                <Radio
                                  groupName="PFdeducted"
                                  groupValue="No"
                                  showValue={$_(
                                    "basic-information-of-applicants.pf_deduction_no"
                                  )}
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
                            class="grid md:grid-cols-2 gap-6 md:mt-[5rem] mt-[3rem] md:h-50"
                          >
                            <div
                              class="flex flex-col justify-between items-center"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subParaFont lg:text-paraFont"
                                >
                                  {@html $_(
                                    "basic-information-of-applicants.gross_income_label"
                                  )}
                                </p>
                                <p
                                  class="font-Paragraph text-minParaFont italic"
                                >
                                  {@html $_(
                                    "basic-information-of-applicants.gross_income_description"
                                  )}
                                </p>
                              </div>

                              <div class="w-full relative mt-4">
                                <div
                                  class="h-full bg-black flex justify-center items-center w-10 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-gray-400"
                                >
                                  ₹
                                </div>
                                
                                <div>
                                  <input
                                    type="number"
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
                                    placeholder="Enter gross income"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .grossIncome
                                    }
                                    on:input={() => {
                                      grossIncomeValidate(i);
                                      if (
                                        !/^(null|[0-9]{1,8}(\.[0-9]+)?)$/.test(
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].grossIncome
                                        )
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].grossIncome = null;
                                      }
                                      arrayFunction(i);
                                    }}
                                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>

                                <div
                                  class="absolute left-[2.4rem] font-Paragraph text-miniParaFont"
                                >
                                  {#if $applicationData.allApplicantDetails[i]?.grossIncomeError}
                                    <span class="text-xs text-dangerColor"
                                      >{$applicationData.allApplicantDetails[i]
                                        ?.grossIncomeError}</span
                                    >
                                  {:else if $applicationData.allApplicantDetails[i].grossIncome}
                                    <span class=""
                                      >{toWords.convert(
                                        $applicationData.allApplicantDetails[i]
                                          .grossIncome
                                      )}</span
                                    >
                                  {/if}
                                </div>
                              </div>
                            </div>

                            <div
                              class="flex flex-col justify-between items-center mt-[3rem] md:mt-0"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subParaFont lg:text-paraFont"
                                >
                                  {@html $_(
                                    "basic-information-of-applicants.net_income_label"
                                  )}
                                </p>
                                <p
                                  class="font-Paragraph text-minParaFont italic"
                                >
                                  {@html $_(
                                    "basic-information-of-applicants.net_income_description"
                                  )}
                                </p>
                              </div>

                              <div class="w-full relative mt-4">
                                <div
                                  class="h-full bg-black flex justify-center items-center w-10 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-gray-400"
                                >
                                  ₹
                                </div>
                                <div>
                                  <input
                                    type="number"
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
                                    placeholder="Enter fixed monthly salary"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .fixedSalary
                                    }
                                    on:input={() => {
                                      grossIncomeValidate(i);
                                      if (
                                        !/^(null|[0-9]{1,8}(\.[0-9]+)?)$/.test(
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].fixedSalary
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
                                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                                <div
                                  class="absolute left-[2.4rem] font-Paragraph text-miniParaFont"
                                >
                                  {#if $applicationData.allApplicantDetails[i].error}
                                    <p class="text-dangerColor">
                                      {$applicationData.allApplicantDetails[i]
                                        .error}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[i].fixedSalary}
                                    <span class=" pl-0"
                                      >{toWords.convert(
                                        $applicationData.allApplicantDetails[i]
                                          .fixedSalary
                                      )}</span
                                    >
                                  {/if}
                                </div>
                              </div>
                            </div>
                          </div>

                          {#if $applicationData.allApplicantDetails[0].monthlyIncome > 0}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subParaFont lg:text-paraFont"
                                >
                                  {$_(
                                    "basic-information-of-applicants.additional_income_label"
                                  )}
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-minParaFont italic"
                                  >
                                    {@html $_(
                                      "basic-information-of-applicants.additional_income_description"
                                    )}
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
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder="Extra monthly income"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .monthlyOtherIncome
                                  }
                                  on:keyup={() => {
                                    arrayFunction(i);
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
                                  class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[i].monthlyOtherIncome}
                              <span
                                class="font-Paragraph text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[i]
                                    .monthlyOtherIncome
                                )}</span
                              >
                            {/if}
                          {/if}
                        {/if}

                        {#if $applicationData.allApplicantDetails[i].monthlyOtherIncome >= 0}
                          <div
                            class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subParaFont lg:text-paraFont"
                              >
                                {$_(
                                  "basic-information-of-applicants.credit_score_label"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-minParaFont italic"
                                >
                                  {$_(
                                    "basic-information-of-applicants.credit_score_description"
                                  )}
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
                              class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                            - {$applicationData.allApplicantDetails[0]
                              .companyName}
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
                      <div class="flex mt-[3rem] flex-col gap-4">
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                              {$_(
                                "basic-information-of-applicants.full_name_label"
                              )}
                            {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                              {$_(
                                "basic-information-of-applicants.company_name_full_label"
                              )}
                            {/if}
                          </p>
                          <div class="flex gap-2 relative">
                            <p class="font-Paragraph text-minParaFont italic">
                              {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                                {$_(
                                  "basic-information-of-applicants.full_name_description"
                                )}
                              {:else}
                                {$_(
                                  "basic-information-of-applicants.company_name_description"
                                )}
                              {/if}
                            </p>
                          </div>
                        </div>

                        <div
                          class="flex w-full font-Paragraph text-minParaFont md:text-subParaFont flex-row justify-between cursor-pointer"
                        >
                          {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                            <select
                              name="title"
                              id=""
                              class="outline-none w-full bg-black text-white border border-iconColor p-[0.7rem] rounded-md font-Paragraph text-minParaFont md:text-subParaFont"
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
                              class="outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full bg-white p-[0.7rem] rounded-md px-[4rem] focus:ring-2 ring-btnBg"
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
                                $applicationData.allApplicantDetails[0]
                                  .companyName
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

                      <div class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]">
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {$_(
                              "basic-information-of-applicants.company_age_label"
                            )}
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
                          {($applicationData.allApplicantDetails[
                            i
                          ].EmploymentType = "Self-employed(Businessman)")}
                        </p>
                        <div class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                              <p
                                class="font-FourthHead text-subParaFont lg:text-paraFont"
                              >
                                {$_(
                                  "basic-information-of-applicants.company_net_profit_label_single"
                                )}
                              </p>
                            {:else}
                              <p
                                class="font-FourthHead text-subParaFont lg:text-paraFont"
                              >
                                {$_(
                                  "basic-information-of-applicants.company_net_profit_label_multiple"
                                )}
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
                              class="py-1 font-FourthHead text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[0].annualNetProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class="  text-sm">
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
                                            $applicationData
                                              .allApplicantDetails[0]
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
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  {/if}
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].annualNetProfit[j]}
                              <span
                                class="font-Paragraph text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .annualNetProfit[j]
                                )}</span
                              >
                            {/if}
                          {/each}
                        </div>
                        <div class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                              {@html $_(
                                "basic-information-of-applicants.depreciation_label"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-minParaFont italic">
                                {$_(
                                  "basic-information-of-applicants.depreciation_description"
                                )}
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
                        <div class="flex flex-col gap-4 mt-[1rem] relative">
                          {#each Array($applicationData.allApplicantDetails[0].maxlengthOfTurnOver) as item, j}
                            <div
                              class="absolute h-full bg-btnBg top-0 left-0 w-1"
                            ></div>
                            <div
                              class="py-1 font-FourthHead text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class="  text-sm">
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
                                          $applicationData
                                            .allApplicantDetails[0]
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
                                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  {/if}
                                </div>
                              </div>
                            </div>

                            {#if $applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany[j]}
                              <span
                                class="font-Paragraph text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    ?.annualTurnOverOfCompany[j]
                                )}</span
                              >
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].monthlyIncome >= 0 && $applicationData.allApplicantDetails[i].monthlyIncome && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                              <div
                                class="  text-dangerColor font-Paragraph text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                              >
                                {$applicationData.allApplicantDetails[i].error}
                              </div>
                            {/if}
                          {/each}
                        </div>
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].monthlyIncome}
                        <div class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4">
                          <p
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                            {$_(
                              "basic-information-of-applicants.credit_score_company_label"
                            )}
                          </p>
                          <select
                            name="title"
                            id=""
                            class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                    </div>
                  </details>
                {/if}
              {/if}
            </div>
          {/each}

          <div>
            {#if $applicationData.tellUsApplying != "Company (Non-individual entity)" && validatedList.success && !checkError}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)" && listSchemaOfCompany.success}
              <NavigationButton bind:loaderValue />
            {:else}
              <div
                class="flex flex-row w-full py-[1rem] xs:py-[1.5rem] justify-between gap-4"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={() => {
                    history.back();
                  }}>{$_("back_btn")}</button
                >
              </div>
            {/if}
          </div>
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
