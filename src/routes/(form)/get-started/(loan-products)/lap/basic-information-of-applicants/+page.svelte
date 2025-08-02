<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores.js";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { ToWords } from "to-words";
  import { z } from "zod";
  import {
    schemaOfBasicInformationofapplicant,
    schemaOfBasicInformationOfCompany,
    schemaOfBasicInformationOfdirector,
  } from "$lib/formValidationSchema";
  import { extractMinCreditScoreRange } from "$lib/data/offersFunction";
  import Loader from "$lib/components/Loader.svelte";
  import { Banks } from "$lib/data/BankName.js";
  import { onMount } from "svelte";
  import Radio from "$lib/components/Radio.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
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
    }, 6000);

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

  let relations = [
    "Select Your Relationship With Primary Applicant",
    "Spouse",
    "Father",
    "Mother",
    "Brother",
    "Sister",
    "Son",
    "Daughter",
    "Other, in blood relation",
    "Other, not in blood relation",
  ];

  const toWords = new ToWords();

  let showNextButton = false;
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
      delete $applicationData.allApplicantDetails[0].annualTurnOverOfCompany;
      delete $applicationData.allApplicantDetails[0].annualNetProfit;
    }
  });

  let allApplicant = $applicationData.allApplicantDetails?.length;

  if (allApplicant?.length) {
    for (let i = 0; i < allApplicant.length; i++) {
      $applicationData.allApplicantDetails.push(["dependents"]);
    }
  }

  let id = 0;
  export function getUniqueId(): string {
    return id++ + "";
  }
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
  function calculateEMI(principal, interestRate, loanTerm) {
    let monthlyInterestRate = interestRate / 12 / 100;

    let emi =
      (principal *
        monthlyInterestRate *
        Math.pow(1 + monthlyInterestRate, loanTerm)) /
      (Math.pow(1 + monthlyInterestRate, loanTerm) - 1);
    return Math.round(emi);
  }
  $applicationData.allApplicantDetails.map((item, i) => {
    arrayFunction(i);
  });
  function arrayFunction(index) {
    if ($applicationData?.tellUsApplying != "Company (Non-individual entity)") {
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
        if (
          $applicationData.allApplicantDetails[index].existingRoleOfPerson ==
          "Having name on the property papers"
        ) {
          $applicationData.allApplicantDetails[index].maxlengthOfTurnOver = 1;
        }

        if ($applicationData.allApplicantDetails[index].netProfitArray) {
          if (
            $applicationData.allApplicantDetails[index].netProfitArray
              ?.length ==
            $applicationData.allApplicantDetails[index].maxlengthOfTurnOver
          ) {
            if (
              $applicationData.allApplicantDetails[index].maxlengthOfTurnOver ==
              3
            ) {
              if (
                $applicationData.allApplicantDetails[index].netProfitArray
                  ?.length == 3 &&
                $applicationData.allApplicantDetails[index].depreciationArray
                  ?.length == 3 &&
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
                $applicationData.allApplicantDetails[index].fixedSalary =
                  Math.round((sumOfAllValueOfBusiness + sumOfAllturnOver) / 36);
                $applicationData.allApplicantDetails[index].monthlyIncome =
                  $applicationData.allApplicantDetails[index].fixedSalary;
                if (
                  $applicationData.allApplicantDetails[index].ODRunning == "Yes"
                ) {
                  if (
                    ($applicationData.allApplicantDetails[index].ODLimit ||
                      $applicationData.allApplicantDetails[index].ODLimit ==
                        0) &&
                    $applicationData.allApplicantDetails[index].ODROI &&
                    $applicationData.allApplicantDetails[index].OdTenure
                  ) {
                    $applicationData.allApplicantDetails[index].ODEMIs =
                      calculateEMI(
                        $applicationData.allApplicantDetails[index].ODLimit,
                        $applicationData.allApplicantDetails[index].ODROI,
                        $applicationData.allApplicantDetails[index].OdTenure
                      );
                    $applicationData.allApplicantDetails[index].totalEMIs =
                      $applicationData.allApplicantDetails[index]
                        .otherMonthlyEMI +
                      $applicationData.allApplicantDetails[index].ODEMIs;
                  }
                } else {
                  $applicationData.allApplicantDetails[index].totalEMIs =
                    $applicationData.allApplicantDetails[index].otherMonthlyEMI;
                  delete $applicationData.allApplicantDetails[index].ODEMIs;
                }
              } else {
                $applicationData.allApplicantDetails[index].fixedSalary = "";
                $applicationData.allApplicantDetails[index].monthlyIncome = "";
                delete $applicationData.allApplicantDetails[index].ODEMIs;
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
              $applicationData.allApplicantDetails[index].fixedSalary =
                Math.round(
                  ($applicationData.allApplicantDetails[index]
                    .netProfitArray[0] +
                    $applicationData.allApplicantDetails[index]
                      .depreciationArray[0]) /
                    12
                );
              $applicationData.allApplicantDetails[index].monthlyIncome =
                $applicationData.allApplicantDetails[index].fixedSalary;
              if (
                $applicationData.allApplicantDetails[index].ODRunning == "Yes"
              ) {
                if (
                  ($applicationData.allApplicantDetails[index].ODLimit ||
                    $applicationData.allApplicantDetails[index].ODLimit == 0) &&
                  $applicationData.allApplicantDetails[index].ODROI &&
                  $applicationData.allApplicantDetails[index].OdTenure
                ) {
                  $applicationData.allApplicantDetails[index].ODEMIs =
                    calculateEMI(
                      $applicationData.allApplicantDetails[index].ODLimit,
                      $applicationData.allApplicantDetails[index].ODROI,
                      $applicationData.allApplicantDetails[index].OdTenure
                    );
                  $applicationData.allApplicantDetails[index].totalEMIs =
                    $applicationData.allApplicantDetails[index]
                      .otherMonthlyEMI +
                    $applicationData.allApplicantDetails[index].ODEMIs;
                }
              } else {
                $applicationData.allApplicantDetails[index].totalEMIs =
                  $applicationData.allApplicantDetails[index].otherMonthlyEMI;
                delete $applicationData.allApplicantDetails[index].ODEMIs;
              }
            }
          } else {
            $applicationData.allApplicantDetails[index].fixedSalary = "";
            $applicationData.allApplicantDetails[index].monthlyIncome = "";
            delete $applicationData.allApplicantDetails[index].ODEMIs;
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
        if (
          $applicationData.allApplicantDetails[index].existingRoleOfPerson ==
          "Having name on the property papers"
        ) {
          $applicationData.allApplicantDetails[index].maxlengthOfTurnOver = 1;
        }

        if ($applicationData.allApplicantDetails[index].grossReceiptsArray) {
          if (
            $applicationData.allApplicantDetails[index].grossReceiptsArray
              ?.length ==
            $applicationData.allApplicantDetails[index].maxlengthOfTurnOver
          ) {
            if (
              $applicationData.allApplicantDetails[index].maxlengthOfTurnOver ==
              3
            ) {
              for (let i = 0; i < 3; i++) {
                if (
                  $applicationData.allApplicantDetails[index].netProfit[i] >
                  $applicationData.allApplicantDetails[index]
                    .grossReceiptsArray[i] *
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
                $applicationData.allApplicantDetails[index].netProfit?.length ==
                  3 &&
                !$applicationData.allApplicantDetails[index].netProfit.includes(
                  null
                )
              ) {
                let sumOfAllValueOfProfessional =
                  $applicationData.allApplicantDetails[index].netProfit.reduce(
                    (acc, curr) => acc + curr,
                    0
                  );

                $applicationData.allApplicantDetails[index].fixedSalary =
                  Math.round(sumOfAllValueOfProfessional / 36);
                $applicationData.allApplicantDetails[index].monthlyIncome =
                  $applicationData.allApplicantDetails[index].fixedSalary;
                if (
                  $applicationData.allApplicantDetails[index].ODRunning == "Yes"
                ) {
                  if (
                    ($applicationData.allApplicantDetails[index].ODLimit ||
                      $applicationData.allApplicantDetails[index].ODLimit ==
                        0) &&
                    $applicationData.allApplicantDetails[index].ODROI &&
                    $applicationData.allApplicantDetails[index].OdTenure
                  ) {
                    $applicationData.allApplicantDetails[index].totalEMIs =
                      $applicationData.allApplicantDetails[index]
                        .otherMonthlyEMI +
                      calculateEMI(
                        $applicationData.allApplicantDetails[index].ODLimit,
                        $applicationData.allApplicantDetails[index].ODROI,
                        $applicationData.allApplicantDetails[index].OdTenure
                      );
                  }
                } else {
                  $applicationData.allApplicantDetails[index].totalEMIs =
                    $applicationData.allApplicantDetails[index].otherMonthlyEMI;
                }
              } else {
                $applicationData.allApplicantDetails[index].fixedSalary = "";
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
              $applicationData.allApplicantDetails[index].fixedSalary =
                Math.round(
                  $applicationData.allApplicantDetails[index].netProfit[0] / 12
                );
              $applicationData.allApplicantDetails[index].monthlyIncome =
                $applicationData.allApplicantDetails[index].fixedSalary;
              if (
                $applicationData.allApplicantDetails[index].ODRunning == "Yes"
              ) {
                if (
                  ($applicationData.allApplicantDetails[index].ODLimit ||
                    $applicationData.allApplicantDetails[index].ODLimit == 0) &&
                  $applicationData.allApplicantDetails[index].ODROI &&
                  $applicationData.allApplicantDetails[index].OdTenure
                ) {
                  $applicationData.allApplicantDetails[index].ODEMIs =
                    calculateEMI(
                      $applicationData.allApplicantDetails[index].ODLimit,
                      $applicationData.allApplicantDetails[index].ODROI,
                      $applicationData.allApplicantDetails[index].OdTenure
                    );
                  $applicationData.allApplicantDetails[index].totalEMIs =
                    $applicationData.allApplicantDetails[index]
                      .otherMonthlyEMI +
                    $applicationData.allApplicantDetails[index].ODEMIs;
                }
              } else {
                $applicationData.allApplicantDetails[index].totalEMIs =
                  $applicationData.allApplicantDetails[index].otherMonthlyEMI;
                delete $applicationData.allApplicantDetails[index].ODEMIs;
              }
            }
          } else {
            $applicationData.allApplicantDetails[index].netProfit = [];
            $applicationData.allApplicantDetails[index].fixedSalary = "";
            $applicationData.allApplicantDetails[index].monthlyIncome = "";
            delete $applicationData.allApplicantDetails[index].ODEMIs;
          }
        }
      } else if (
        $applicationData.allApplicantDetails[index].EmploymentType ==
        "Self-employed(Others)"
      ) {
        delete $applicationData.allApplicantDetails[index].monthlyOtherIncome;
        $applicationData.allApplicantDetails[index].fixedSalary = "";
        if (!$applicationData.allApplicantDetails[index].profitArray) {
          $applicationData.allApplicantDetails[index].profitArray = [];
          $applicationData.allApplicantDetails[index].maxlengthOfTurnOver = 3;
        }
        if ($applicationData.allApplicantDetails[index].grossReceiptsArray) {
          delete $applicationData.allApplicantDetails[index].grossReceiptsArray;
          delete $applicationData.allApplicantDetails[index].netProfit;
        }
        if ($applicationData.allApplicantDetails[index].depreciationArray) {
          delete $applicationData.allApplicantDetails[index].depreciationArray;
          delete $applicationData.allApplicantDetails[index].netProfitArray;
        }

        if ($applicationData.allApplicantDetails[index].profitArray) {
          let maxValueOfprofit = [];
          maxValueOfprofit[0] =
            $applicationData.allApplicantDetails[index].profitArray[0];

          if (
            $applicationData.allApplicantDetails[index].profitArray?.length == 3
          ) {
            for (
              let i = 1;
              i <
              $applicationData.allApplicantDetails[index].profitArray?.length;
              i++
            ) {
              if (
                $applicationData.allApplicantDetails[index].profitArray[i] >
                $applicationData.allApplicantDetails[index].profitArray[i - 1] *
                  1.5
              ) {
                maxValueOfprofit[i] = maxValueOfprofit[i - 1] * 1.5;
              } else {
                maxValueOfprofit[i] =
                  $applicationData.allApplicantDetails[index].profitArray[i];
              }
            }
          }
          if (
            $applicationData.allApplicantDetails[index].profitArray?.length ==
              3 &&
            !$applicationData.allApplicantDetails[index].profitArray.includes(
              null
            )
          ) {
            let sumValueOfOtherBusiness = maxValueOfprofit.reduce(
              (acc, curr) => acc + curr,
              0
            );
            $applicationData.allApplicantDetails[index].fixedSalary =
              Math.round(sumValueOfOtherBusiness / 36);
            $applicationData.allApplicantDetails[index].monthlyIncome =
              $applicationData.allApplicantDetails[index].fixedSalary;
            if (
              $applicationData.allApplicantDetails[index].ODRunning == "Yes"
            ) {
              if (
                ($applicationData.allApplicantDetails[index].ODLimit ||
                  $applicationData.allApplicantDetails[index].ODLimit == 0) &&
                $applicationData.allApplicantDetails[index].ODROI &&
                $applicationData.allApplicantDetails[index].OdTenure
              ) {
                $applicationData.allApplicantDetails[index].ODEMIs =
                  calculateEMI(
                    $applicationData.allApplicantDetails[index].ODLimit,
                    $applicationData.allApplicantDetails[index].ODROI,
                    $applicationData.allApplicantDetails[index].OdTenure
                  );
                $applicationData.allApplicantDetails[index].totalEMIs =
                  $applicationData.allApplicantDetails[index].otherMonthlyEMI +
                  $applicationData.allApplicantDetails[index].ODEMIs;
              }
            } else {
              $applicationData.allApplicantDetails[index].totalEMIs =
                $applicationData.allApplicantDetails[index].otherMonthlyEMI;
              delete $applicationData.allApplicantDetails[index].ODEMIs;
            }
          } else {
            $applicationData.allApplicantDetails[index].fixedSalary = "";
            $applicationData.allApplicantDetails[index].monthlyIncome = "";
          }
        }
      } else if (
        $applicationData.allApplicantDetails[index].EmploymentType ==
          "Employed(Government)" ||
        $applicationData.allApplicantDetails[index].EmploymentType ==
          "Employed(Private)" ||
        $applicationData.allApplicantDetails[index].EmploymentType ==
          "Pensioner"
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
        $applicationData.allApplicantDetails[index].monthlyIncome = Math.round(
          $applicationData.allApplicantDetails[index].fixedSalary +
            $applicationData.allApplicantDetails[index].monthlyOtherIncome * 0.5
        );
        $applicationData.allApplicantDetails[index].totalGrossIncome =
          Math.round(
            $applicationData.allApplicantDetails[index].grossIncome +
              $applicationData.allApplicantDetails[index].monthlyOtherIncome *
                0.5
          );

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
      }
    } else if (
      $applicationData.tellUsApplying == "Company (Non-individual entity)"
    ) {
      if (!$applicationData.allApplicantDetails[0]?.annualTurnOverOfCompany) {
        $applicationData.allApplicantDetails[0].annualTurnOverOfCompany = [];
        $applicationData.allApplicantDetails[0].annualNetProfit = [];
        $applicationData.allApplicantDetails[0].maxlengthOfTurnOver = 3;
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
      $applicationData.allApplicantDetails[0].companyName =
        $applicationData.allExistingApplicantDetails[0].companyName;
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
    $applicationData.LoanCibil = extractMinCreditScoreRange(
      $applicationData.allApplicantDetails
    );

    if (
      $applicationData.tellUsApplying == "Company (Non-individual entity)" &&
      $applicationData.allApplicantDetails[0].annualTurnOverOfCompany
    ) {
      if ($applicationData.allApplicantDetails[0].maxlengthOfTurnOver == 3) {
        if (
          $applicationData.allApplicantDetails[0].annualNetProfit?.length ==
            3 &&
          !$applicationData.allApplicantDetails[0].annualNetProfit.includes(
            null
          ) &&
          !$applicationData.allApplicantDetails[0].annualTurnOverOfCompany.includes(
            null
          )
        ) {
          let sumOfCompanyNetProfit =
            $applicationData.allApplicantDetails[0].annualNetProfit.reduce(
              (acc, curr) => acc + curr,
              0
            );
          let sumOfannualTurnOverOfCompany =
            $applicationData.allApplicantDetails[0].annualTurnOverOfCompany.reduce(
              (acc, curr) => acc + curr,
              0
            );
          $applicationData.allApplicantDetails[0].fixedSalary =
            (sumOfCompanyNetProfit + sumOfannualTurnOverOfCompany) / 36;
          $applicationData.allApplicantDetails[0].monthlyIncome =
            $applicationData.allApplicantDetails[0].fixedSalary;
          if ($applicationData.allApplicantDetails[0].ODRunning == "Yes") {
            if (
              ($applicationData.allApplicantDetails[0].ODLimit ||
                $applicationData.allApplicantDetails[0].ODLimit == 0) &&
              $applicationData.allApplicantDetails[0].ODROI &&
              $applicationData.allApplicantDetails[0].OdTenure
            ) {
              $applicationData.allApplicantDetails[0].ODEMIs = calculateEMI(
                $applicationData.allApplicantDetails[0].ODLimit,
                $applicationData.allApplicantDetails[0].ODROI,
                $applicationData.allApplicantDetails[0].OdTenure
              );
              $applicationData.allApplicantDetails[0].totalEMIs =
                $applicationData.allApplicantDetails[0].otherMonthlyEMI +
                $applicationData.allApplicantDetails[0].ODEMIs;
            }
          } else if (
            $applicationData.allApplicantDetails[0].ODRunning == "No"
          ) {
            $applicationData.allApplicantDetails[0].totalEMIs =
              $applicationData.allApplicantDetails[0].otherMonthlyEMI;
            delete $applicationData.allApplicantDetails[0].ODEMIs;
          }
        } else {
          $applicationData.allApplicantDetails[0].fixedSalary = "";
          delete $applicationData.allApplicantDetails[0].ODEMIs;
        }
      } else if (
        $applicationData.allApplicantDetails[0].maxlengthOfTurnOver == 1 &&
        !$applicationData.allApplicantDetails[0].annualNetProfit.includes(
          null
        ) &&
        !$applicationData.allApplicantDetails[0].annualTurnOverOfCompany.includes(
          null
        )
      ) {
        $applicationData.allApplicantDetails[0].fixedSalary =
          ($applicationData.allApplicantDetails[0].annualNetProfit[0] +
            $applicationData.allApplicantDetails[0]
              .annualTurnOverOfCompany[0]) /
          12;
        $applicationData.allApplicantDetails[0].monthlyIncome =
          $applicationData.allApplicantDetails[0].fixedSalary;
        if ($applicationData.allApplicantDetails[0].ODRunning == "Yes") {
          if (
            ($applicationData.allApplicantDetails[index].ODLimit ||
              $applicationData.allApplicantDetails[index].ODLimit == 0) &&
            $applicationData.allApplicantDetails[0].ODROI &&
            $applicationData.allApplicantDetails[0].OdTenure
          ) {
            $applicationData.allApplicantDetails[0].ODEMIs = calculateEMI(
              $applicationData.allApplicantDetails[0].ODLimit,
              $applicationData.allApplicantDetails[0].ODROI,
              $applicationData.allApplicantDetails[0].OdTenure
            );
            $applicationData.allApplicantDetails[0].totalEMIs =
              $applicationData.allApplicantDetails[0].otherMonthlyEMI +
              $applicationData.allApplicantDetails[0].ODEMIs;
          }
        } else if ($applicationData.allApplicantDetails[0].ODRunning == "No") {
          $applicationData.allApplicantDetails[0].totalEMIs =
            $applicationData.allApplicantDetails[0].otherMonthlyEMI;
          delete $applicationData.allApplicantDetails[0].ODEMIs;
        }
      } else {
        $applicationData.allApplicantDetails[0].monthlyIncome = "";
        $applicationData.allApplicantDetails[0].fixedSalary = "";
        delete $applicationData.allApplicantDetails[0].ODEMIs;
      }
    }
  }
  $applicationData.selectedDuplicateRelationship = false;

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
          $applicationData.allApplicantDetails[i].profitArray?.length == 3 &&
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
          $applicationData.allApplicantDetails[i].netProfit?.length == 3 &&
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
      if (
        $applicationData.tellUsApplying != "Company (Non-individual entity)"
      ) {
        if ($applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3) {
          if (
            $applicationData.allApplicantDetails[i].netProfitArray?.length ==
              3 &&
            $applicationData.allApplicantDetails[i].depreciationArray?.length ==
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
      } else if (
        $applicationData.tellUsApplying == "Company (Non-individual entity)"
      ) {
        if ($applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3) {
          if (
            $applicationData.allApplicantDetails[i].annualNetProfit?.length ==
              3 &&
            $applicationData.allApplicantDetails[i].annualTurnOverOfCompany
              ?.length == 3 &&
            !$applicationData.allApplicantDetails[i].annualNetProfit.includes(
              null
            ) &&
            !$applicationData.allApplicantDetails[
              i
            ].annualTurnOverOfCompany.includes(null)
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
    const allDetails = document.querySelectorAll("details");

    allDetails.forEach((details) => {
      const summary = details.querySelector("summary");
      const content = details.querySelector(":scope > *:not(summary)");

      // Ensure content is hidden initially
      if (!details.open) {
        content.style.height = "0";
        content.style.overflow = "hidden";
      }

      summary.addEventListener("click", (event) => {
        event.preventDefault(); // prevent default toggle

        const isOpening = !details.open;

        // Close all other details
        allDetails.forEach((el) => {
          if (el !== details) {
            el.removeAttribute("open");
            const elContent = el.querySelector(":scope > *:not(summary)");
            if (elContent) {
              elContent.style.height = "0";
              elContent.style.overflow = "hidden";
            }
          }
        });

        if (isOpening) {
          details.setAttribute("open", "");
          const scrollHeight = content.scrollHeight;
          content.style.height = scrollHeight + "px";
          content.style.overflow = "hidden";
          content.style.transition = "height 300ms ease";

          setTimeout(() => {
            content.style.height = "auto";
          }, 300);
        } else {
          const currentHeight = content.scrollHeight;
          content.style.height = currentHeight + "px";
          requestAnimationFrame(() => {
            content.style.transition = "height 300ms ease";
            content.style.height = "0";
          });

          setTimeout(() => {
            details.removeAttribute("open");
          }, 300);
        }
      });
    });
  });

  let inputErrorValue = [];

  function findInvalidValues(arr) {
    return arr
      .map((obj) => {
        let invalidFields = {};
        let tempObj = { ...obj }; // Create a shallow copy to prevent mutation
        let employmentType = "";
        let odValue = "";
        let incomeArrayLength = 0;

        Object.entries(tempObj).forEach(([key, value]) => {
          if (key == "EmploymentType") {
            employmentType = value;
          } else if (key == "ODRunning") {
            if (value == "Yes") {
              odValue = "odIsYes";
            } else {
              odValue = "";
            }
          }
          if (key == "maxlengthOfTurnOver") {
            incomeArrayLength = value;
          }
        });

        if (
          employmentType == "Employed(Government)" ||
          employmentType == "Employed(Private)"
        ) {
          if (!("monthlyOtherIncome" in tempObj)) {
            invalidFields["monthlyOtherIncome"] = "Enter the value"; // Mark it as missing
          }
          if (!("ODRunning" in tempObj)) {
            // tempObj["ODRunning"] = "Enter the value";
            invalidFields["ODRunning"] = "Enter the value"; // Mark it as missing
          }
          if (!("fixedSalary" in tempObj)) {
            // tempObj["fixedSalary"] = "Enter the value";
            invalidFields["fixedSalary"] = "Enter the value"; // Mark it as missing
          }
          if (!("grossIncome" in tempObj)) {
            // tempObj["fixedSalary"] = "Enter the value";
            invalidFields["grossIncome"] = "Enter the value"; // Mark it as missing
          }

          if (!("otherMonthlyEMI" in tempObj)) {
            // tempObj["otherMonthlyEMI"] = "Enter the value";
            invalidFields["otherMonthlyEMI"] = "Enter the value"; // Mark it as missing
          }
          if (!("CreditCardLimit" in tempObj)) {
            // tempObj["CreditCardLimit"] = "Enter the value";
            invalidFields["CreditCardLimit"] = "Enter the value"; // Mark it as missing
          }

          if (odValue == "odIsYes") {
            if (!("OdTenure" in tempObj)) {
              invalidFields["OdTenure"] = "Enter the value"; // Mark it as missing
            }
            if (!("ODROI" in tempObj)) {
              invalidFields["ODROI"] = "Enter the value"; // Mark it as missing
            }
            if (!("ODLimit" in tempObj)) {
              invalidFields["ODLimit"] = "Enter the value"; // Mark it as missing
            }
          }
        } else if (
          employmentType == "Home-maker" ||
          employmentType == "Retired" ||
          employmentType == "Unemployed"
        ) {
          if (!("ODRunning" in tempObj)) {
            invalidFields["ODRunning"] = "Enter the value"; // Mark it as missing
          }
          if (!("otherMonthlyEMI" in tempObj)) {
            invalidFields["otherMonthlyEMI"] = "Enter the value"; // Mark it as missing
          }
          if (!("CreditCardLimit" in tempObj)) {
            invalidFields["CreditCardLimit"] = "Enter the value"; // Mark it as missing
          }
        } else if (employmentType == "Self-employed(Professional)") {
          if (!("professionType" in tempObj)) {
            invalidFields["professionType"] = "Enter the value"; // Mark it as missing
          }

          if (!("incomeTaxAvailableThreeFinancialYear" in tempObj)) {
            invalidFields["incomeTaxAvailableThreeFinancialYear"] =
              "Enter the value"; // Mark it as missing
          }
          if (!("grossReceiptsArray" in tempObj)) {
            invalidFields["grossReceiptsArray"] = "Enter the value"; // Mark it as missing
          }
          if (!("netProfit" in tempObj)) {
            invalidFields["netProfit"] = "Enter the value"; // Mark it as missing
          }
        } else if (employmentType == "Self-employed(Businessman)") {
          if (!("incomeTaxAvailableThreeFinancialYear" in tempObj)) {
            invalidFields["incomeTaxAvailableThreeFinancialYear"] =
              "Enter the value"; // Mark it as missing
          }
          if (!("netProfitArray" in tempObj)) {
            invalidFields["netProfitArray"] = "Enter the value"; // Mark it as missing
          }
          if (!("depreciationArray" in tempObj)) {
            invalidFields["depreciationArray"] = "Enter the value"; // Mark it as missing
          }
        } else if (employmentType == "Self-employed(Others)") {
          if (!("profitArray" in tempObj)) {
            invalidFields["profitArray"] = "Enter the value"; // Mark it as missing
          }
        }

        if (!("ODRunning" in tempObj)) {
          invalidFields["ODRunning"] = "Enter the value"; // Mark it as missing
        }
        if (!("otherMonthlyEMI" in tempObj)) {
          invalidFields["otherMonthlyEMI"] = "Enter the value"; // Mark it as missing
        }
        if (!("CreditCardLimit" in tempObj)) {
          invalidFields["CreditCardLimit"] = "Enter the value"; // Mark it as missing
        }

        if (odValue == "odIsYes") {
          if (!("OdTenure" in tempObj)) {
            invalidFields["OdTenure"] = "Enter the value"; // Mark it as missing
          }
          if (!("ODROI" in tempObj)) {
            invalidFields["ODROI"] = "Enter the value"; // Mark it as missing
          }
          if (!("ODLimit" in tempObj)) {
            invalidFields["ODLimit"] = "Enter the value"; // Mark it as missing
          }
        }

        Object.entries(tempObj).forEach(([key, value]) => {
          if (key != "numberOfDirectorOrApplicant") {
            if (
              value === undefined ||
              value === null ||
              value === "" ||
              Number.isNaN(value) ||
              value === "Select bank name" ||
              value === "Select Your Profession"
            ) {
              invalidFields[key] = "Enter the value";
            }
            if (typeof value == "object" && value?.length < incomeArrayLength) {
              invalidFields[key] = "Enter the value";
            }
            if (odValue == "odIsYes") {
              if (key == "ODfacilityBank") {
                if (value == "Select bank name") {
                  invalidFields["ODfacilityBank"] = "Enter the value";
                }
              }
            }
          }
        });

        return Object.keys(invalidFields)?.length > 0 ? invalidFields : {};
      })
      .filter((obj) => obj !== null); // Remove empty objects (valid entries)
  }

  function findInvalidValuesOfCompany(arr) {
    return arr
      .map((obj) => {
        let invalidFields = {};
        let tempObj = { ...obj }; // Create a shallow copy to prevent mutation
        let employmentType = "";
        let odValue = "";
        let incomeArrayLength = 3;

        Object.entries(tempObj).forEach(([key, value]) => {
          if (key == "EmploymentType") {
            employmentType = value;
          }
          if (key == "ODRunning") {
            if (value == "Yes") {
              odValue = "odIsYes";
            } else {
              odValue = "";
            }
          }
        });

        if (employmentType == "Self-employed(Businessman)") {
          if (!("annualNetProfit" in tempObj)) {
            invalidFields["annualNetProfit"] = "Enter the value"; // Mark it as missing
          }
          if (!("annualTurnOverOfCompany" in tempObj)) {
            invalidFields["annualTurnOverOfCompany"] = "Enter the value"; // Mark it as missing
          }
          if (!("otherMonthlyEMI" in tempObj)) {
            invalidFields["otherMonthlyEMI"] = "Enter the value"; // Mark it as missing
          }

          if (!("ODRunning" in tempObj)) {
            invalidFields["ODRunning"] = "Enter the value"; // Mark it as missing
          }

          if (odValue == "odIsYes") {
            if (!("OdTenure" in tempObj)) {
              invalidFields["OdTenure"] = "Enter the value"; // Mark it as missing
            }
            if (!("ODROI" in tempObj)) {
              invalidFields["ODROI"] = "Enter the value"; // Mark it as missing
            }
            if (!("ODLimit" in tempObj)) {
              invalidFields["ODLimit"] = "Enter the value"; // Mark it as missing
            }
          }
        } else {
          if (!("monthlyIncome" in tempObj)) {
            invalidFields["monthlyIncome"] = "Enter the value"; // Mark it as missing
          }
          if (!("totalEMIs" in tempObj)) {
            invalidFields["totalEMIs"] = "Enter the value"; // Mark it as missing
          }
        }

        Object.entries(tempObj).forEach(([key, value]) => {
          if (key == "existingRoleOfPerson") {
            if (value != undefined) {
              if (
                value === undefined ||
                value === null ||
                value === "" ||
                Number.isNaN(value) ||
                value === "Select bank name"
              ) {
                invalidFields[key] = "Enter the value";
              }
            }
          } else {
            if (
              value === undefined ||
              value === null ||
              value === "" ||
              Number.isNaN(value) ||
              value === "Select bank name"
            ) {
              invalidFields[key] = "Enter the value";
            }
          }

          if (typeof value == "object" && value?.length < incomeArrayLength) {
            invalidFields[key] = "Enter the value";
          }
          if (odValue == "odIsYes") {
            if (key == "ODfacilityBank") {
              if (value == "Select bank name") {
                invalidFields["ODfacilityBank"] = "Enter the value";
              }
            }
          }
        });

        return Object.keys(invalidFields)?.length > 0 ? invalidFields : {};
      })
      .filter((obj) => obj !== null);
  }

  function findErrorsByIndex(errorsArray, index) {
    const errorObject = errorsArray[index];
    return Object.values(errorObject).some((val) => val !== "");
  }

  function checkInputValue() {
    inputErrorValue = [];
    if ($applicationData.tellUsApplying == "Company (Non-individual entity)") {
      inputErrorValue = findInvalidValuesOfCompany(
        $applicationData.allApplicantDetails
      );
      inputErrorValue = [...inputErrorValue];
    } else {
      inputErrorValue = findInvalidValues($applicationData.allApplicantDetails);
      inputErrorValue = [...inputErrorValue];
    }

    document.querySelectorAll("details").forEach((el) => {
      el.removeAttribute("open");
    });

    // Add event listener to toggle behavior
    document.querySelectorAll("details").forEach((details) => {
      details.addEventListener("toggle", () => {
        document.querySelectorAll("details").forEach((el) => {
          if (el !== details) {
            el.removeAttribute("open");
          }
        });
      });
    });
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
  }

  $: {
    if ($applicationData?.tellUsApplying === "Couple") {
      if (
        $applicationData.allApplicantDetails[1].EmploymentType ==
          "Home-maker" ||
        $applicationData.allApplicantDetails[1].EmploymentType == "Unemployed"
      ) {
        const primary = $applicationData.allApplicantDetails?.[0];
        const coapp = $applicationData.allApplicantDetails?.[1];

        if (primary && coapp) {
          // Always compute totalEMIs from scratch
          const ownEMIs =
            (primary.otherMonthlyEMI ?? 0) + (primary.ODEMIs ?? 0);
          const coappEMIs = coapp.totalEMIs ?? 0;

          primary.totalEMIs = ownEMIs + coappEMIs;
        }
      }
    } else if ($applicationData?.tellUsApplying === "Family") {
      let indexValue = $applicationData.allApplicantDetails.findIndex(
        (item) => item.RelationWithPrimary === "Spouse"
      );
      if (indexValue > 0) {
        if (
          $applicationData.allApplicantDetails[1].EmploymentType ==
            "Home-maker" ||
          $applicationData.allApplicantDetails[1].EmploymentType == "Unemployed"
        ) {
          const primary = $applicationData.allApplicantDetails?.[0];
          const coapp = $applicationData.allApplicantDetails?.[indexValue];

          if (primary && coapp) {
            // Always compute totalEMIs from scratch
            const ownEMIs =
              (primary.otherMonthlyEMI ?? 0) + (primary.ODEMIs ?? 0);
            const coappEMIs = coapp.totalEMIs ?? 0;

            primary.totalEMIs = ownEMIs + coappEMIs;
          }
        }
      }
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
              {$_("lap.basic_information_of_applicants.title")}
            </h2>
          </div>
          <div class="flex flex-col gap-4">
            {#each $applicationData.allApplicantDetails as applicant, i}
              <div class="w-full mx-auto mt-2">
                {#if i == 0}
                  {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                    <details class="group divide-gray-100 divide-y" open>
                      <summary
                        class="flex cursor-pointer list-none items-center justify-between py-4"
                      >
                        {#if inputErrorValue?.length > 0}
                          <div class="flex gap-4">
                            <div
                              class="font-FourthHead text-leastPara xs:text-subParaFont bg-btnBg py-1 px-3 rounded-md {findErrorsByIndex(
                                inputErrorValue,
                                i
                              )
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              {#if $applicationData.allApplicantDetails[i].fullNameOfApplicant}
                                <!-- Primary Applicant -  -->
                                {$_(
                                  "lap.basic_information_of_applicants.primary"
                                )}
                                {$applicationData.allApplicantDetails[i].title}
                                {$applicationData.allApplicantDetails[i]
                                  .fullNameOfApplicant}
                                {findErrorsByIndex(inputErrorValue, i)
                                  ? "Incomplete"
                                  : ""}
                              {/if}
                            </div>
                          </div>
                        {:else}
                          <div class="flex gap-4">
                            <div
                              class="font-HeadingBold text-subHeadingForm lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md"
                            >
                              {#if $applicationData.allApplicantDetails[i].fullNameOfApplicant}
                                - {$applicationData.allApplicantDetails[i]
                                  .title}
                                {$applicationData.allApplicantDetails[i]
                                  .fullNameOfApplicant}
                              {/if}
                            </div>
                          </div>
                        {/if}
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
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)" && $applicationData.allApplicantDetails[0].depreciationArray}
                          {#if $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
                            <div class="flex mt-[3rem] md:mt-[5rem] flex-col">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.incomeTaxAvailableThreeFinancialYear
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- If Income Tax Returns are available for last
                                three consecutive financial years? -->
                                {$_(
                                  "lap.basic_information_of_applicants.ITR_available"
                                )}
                              </p>
                            </div>

                            <div
                              class="flex md:w-full py-3 mt-2 flex-col md:flex-row justify-between gap-2 cursor-pointer"
                            >
                              <Radio
                                groupName={String(i) +
                                  "incomeTaxAvailableThreeFinancialYear"}
                                showValue={$_(
                                  "lap.basic_information_of_applicants.yes_ITR_available"
                                )}
                                groupValue="Yes"
                                groupId={String(i) +
                                  "incomeTaxAvailableThreeFinancialYearYes"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .incomeTaxAvailableThreeFinancialYear
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].incomeTaxAvailableOneFinancialYear = false),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].maxlengthOfTurnOver = 3),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].netProfitArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].error = ""),
                                    ($applicationData.allApplicantDetails[0].depreciationArray =
                                      []);

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .incomeTaxAvailableThreeFinancialYear;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                              />
                              <Radio
                                groupName={String(i) +
                                  "incomeTaxAvailableThreeFinancialYear"}
                                showValue={$_(
                                  "lap.basic_information_of_applicants.no_ITR_available"
                                )}
                                groupValue="No"
                                groupId={String(i) +
                                  "incomeTaxAvailableThreeFinancialYearNo"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .incomeTaxAvailableThreeFinancialYear
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].numberOfDirectorOrApplicant = ""),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].incomeTaxAvailableOneFinancialYear =
                                      false),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].depreciationArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].netProfitArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].error = ""),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].maxlengthOfTurnOver = 1);
                                }}
                              />
                            </div>
                            {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "No"}
                              <div
                                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                              >
                                <div
                                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                                ></div>

                                <p class="font-Paragraph text-leastPara">
                                  <!-- We regret to inform you that we are currently
                                  unable to proceed with your request due to our
                                  service constraints. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.regret_msg"
                                  )}
                                </p>
                              </div>
                            {/if}
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableOneFinancialYear || $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Having name on the property papers"}
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.netProfitArray
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <!-- What was the Net Profit in the last
                                    financial year? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.net_profit"
                                    )}
                                  {:else}
                                    <!-- What were the Net Profits for the last three
                                    financial years? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.net_profit_last_years"
                                    )}
                                  {/if}
                                </p>
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.if_decr_in_profit"
                                    )}
                                  </p>
                                {/if}
                              </div>
                            </div>
                            <div class="flex flex-col gap-4 mt-[3rem] relative">
                              {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                                <div
                                  class="absolute h-full bg-btnBg top-0 left-0 w-1"
                                ></div>
                                <div
                                  class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                                >
                                  {#if $applicationData.allApplicantDetails[0].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <p class=" px-2 md:px-8 text-sm">
                                      {"FY " +
                                        " " +
                                        (startYear + 2) +
                                        "-" +
                                        (endYear + 2)}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[0].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                    <p class=" px-2 md:px-8 text-sm">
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
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .netProfitArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .netProfitArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;

                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      {/if}
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[0].netProfitArray[j]}
                                  <span
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[0]
                                        .netProfitArray[j]
                                    )}</span
                                  >
                                {/if}
                              {/each}
                            </div>
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.depreciationArray
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- What's the sum of "Depreciation" and "Interest
                                  on Loans" as per <span class=" underline"
                                    >profit-loss statement</span
                                  >? -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.sum_of_interest"
                                  )}
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- This sum will be included in your
                                    eligibility calculation, as these expenses
                                    are regarded as non-cash. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.sum_incl_eligibility"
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
                            <div class="flex flex-col gap-2 mt-[3rem] relative">
                              {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                                <div
                                  class="absolute h-full bg-btnBg top-0 left-0 w-1"
                                ></div>

                                <div
                                  class=" font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                                >
                                  {#if $applicationData.allApplicantDetails[0].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <p class=" px-2 md:px-8 text-sm">
                                      {"FY" +
                                        " " +
                                        (startYear + 2) +
                                        "-" +
                                        (endYear + 2)}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[0].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                    <p class=" px-2 md:px-8 text-sm">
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
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .depreciationArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                            on:input={() => {
                                              if (inputErrorValue[i]) {
                                                delete inputErrorValue[i]
                                                  .depreciationArray;
                                                delete inputErrorValue[i]
                                                  .monthlyIncome;
                                                delete inputErrorValue[i]
                                                  .fixedSalary;
                                                inputErrorValue = [
                                                  ...inputErrorValue,
                                                ];
                                              }
                                            }}
                                            on:change={() => handleBlur(i)}
                                            class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                          />
                                        </div>
                                      {/if}
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[0].depreciationArray[j]}
                                  <span
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[0]
                                        .depreciationArray[j]
                                    )}</span
                                  >
                                {/if}
                                {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                  <div
                                    class="text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont px-[3rem]"
                                  >
                                    {$applicationData.allApplicantDetails[i]
                                      .error}
                                  </div>
                                {/if}
                              {/each}
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" && $applicationData.allApplicantDetails[0].grossReceiptsArray}
                          {#if $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <label
                                  for="profType"
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.professionType
                                    ? 'text-dangerColor'
                                    : 'text-black'} "
                                >
                                  <!-- Please select your profession. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.select_profession"
                                  )}
                                </label>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- Banks will require you to provide relevant
                                    certificates or degrees during the loan
                                    application process. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.bank_needs_certificate"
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
                                name=""
                                id="profType"
                                class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .professionType
                                }
                                on:change={() => {
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].professionType;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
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
                                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                                ></div>
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- We currently assist advocates practicing in the
                                High Courts or Supreme Court who have been
                                allotted chambers by their respective Bar
                                Associations. If you meet these criteria and
                                have the necessary documents for verification,
                                we would be glad to support you. -->

                                  {$_(
                                    "lap.basic_information_of_applicants.assist_advocates"
                                  )}
                                </p>
                              </div>
                            {/if}
                            <div
                              class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2"
                            >
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.incomeTaxAvailableThreeFinancialYear
                                  ? 'text-dangerColor'
                                  : 'text-black'} "
                              >
                                <!-- If Income Tax Returns are available for last
                                three consecutive financial years? -->
                                {$_(
                                  "lap.basic_information_of_applicants.ITR_available"
                                )}
                              </p>
                            </div>

                            <div
                              class="flex md:w-full mt-2 flex-col md:flex-row justify-between gap-2 cursor-pointer"
                            >
                              <Radio
                                groupName={String(i) +
                                  "incomeTaxAvailableThreeFinancialYear"}
                                showValue={$_(
                                  "lap.basic_information_of_applicants.yes_ITR_available"
                                )}
                                groupValue="Yes"
                                groupId={String(i) +
                                  "incomeTaxAvailableThreeFinancialYearYes"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .incomeTaxAvailableThreeFinancialYear
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].incomeTaxAvailableOneFinancialYear = false),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].grossReceiptsArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].netProfit = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].maxlengthOfTurnOver = 3);

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .incomeTaxAvailableThreeFinancialYear;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                              />
                              <Radio
                                groupName={String(i) +
                                  "incomeTaxAvailableThreeFinancialYear"}
                                showValue={$_(
                                  "lap.basic_information_of_applicants.no_ITR_available"
                                )}
                                groupValue="No"
                                groupId={String(i) +
                                  "incomeTaxAvailableThreeFinancialYearNo"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .incomeTaxAvailableThreeFinancialYear
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].numberOfDirectorOrApplicant = ""),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].incomeTaxAvailableOneFinancialYear =
                                      false),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].grossReceiptsArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].netProfit = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].maxlengthOfTurnOver = 1);

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .incomeTaxAvailableThreeFinancialYear;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                              />
                            </div>
                            {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "No"}
                              <div
                                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                              >
                                <div
                                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                                ></div>

                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- We regret to inform you that we are currently
                                  unable to proceed with your request due to our
                                  service constraints. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.regret_msg"
                                  )}
                                </p>

                                <br />
                              </div>
                            {/if}
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableOneFinancialYear || $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Having name on the property papers"}
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.grossReceiptsArray
                                    ? 'text-dangerColor'
                                    : 'text-black'} "
                                >
                                  {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <!-- What was the Gross Receipts in the last
                                    financial year? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.gross_receipt"
                                    )}
                                  {:else}
                                    <!-- What were the Gross Receipts in the last
                                    three financial years? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.gross_receipt_last_years"
                                    )}
                                  {/if}
                                </p>
                              </div>
                            </div>
                            <div class="flex flex-col gap-4 mt-[2rem] relative">
                              {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                                <div
                                  class="absolute h-full bg-btnBg top-0 left-0 w-1"
                                ></div>
                                <div
                                  class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                                >
                                  {#if $applicationData.allApplicantDetails[0].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <p class=" px-2 md:px-8 text-sm">
                                      {"FY" +
                                        " " +
                                        (startYear + 2) +
                                        "-" +
                                        (endYear + 2)}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[0].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                    <p class=" px-2 md:px-8 text-sm">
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
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .grossReceiptsArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;

                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          class="border outline-none font-HeadingMedium w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .grossReceiptsArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          class="border outline-none font-HeadingMedium w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      {/if}
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[0].grossReceiptsArray[j]}
                                  <span
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[0]
                                        .grossReceiptsArray[j]
                                    )}</span
                                  >
                                {/if}
                              {/each}
                            </div>
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.netProfit
                                    ? 'text-dangerColor'
                                    : 'text-black'}  "
                                >
                                  {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <!-- What was the Net Profit in the last
                                    financial year? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.net_profit"
                                    )}
                                  {:else}
                                    <!-- What were the Net Profits for the last three
                                    financial years? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.net_profit_last_years"
                                    )}
                                  {/if}
                                </p>
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <div class="flex gap-2 relative">
                                    <p
                                      class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                    >
                                      <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.if_decr_in_profit"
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

                            <div class="flex flex-col gap-4 mt-[2rem] relative">
                              {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                                <div
                                  class="absolute h-full bg-btnBg top-0 left-0 w-1"
                                ></div>
                                <div
                                  class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                                >
                                  {#if $applicationData.allApplicantDetails[0].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <p class=" px-2 md:px-8 text-sm">
                                      {"FY" +
                                        " " +
                                        (startYear + 2) +
                                        "-" +
                                        (endYear + 2)}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[0].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                    <p class=" px-2 md:px-8 text-sm">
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
                                              .allApplicantDetails[0].netProfit[
                                              j
                                            ]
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
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .netProfit;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                              .allApplicantDetails[0].netProfit[
                                              j
                                            ]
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
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .netProfit;

                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      {/if}
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[0].netProfit[j]}
                                  <span
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[0]
                                        .netProfit[j]
                                    )}</span
                                  >
                                {/if}
                                {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                  <div
                                    class="text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont px-[3rem]"
                                  >
                                    {$applicationData.allApplicantDetails[i]
                                      .error}
                                  </div>
                                {/if}
                              {/each}
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Others)" && $applicationData.allApplicantDetails[0].profitArray}
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.profitArray
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What is the net profit in last three financial
                                years? -->
                                {$_(
                                  "lap.basic_information_of_applicants.what_is_net_profit"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.if_decr_in_profit"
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
                          <div class="flex flex-col gap-4 mt-[2rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[0].profitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                          .profitArray[j]
                                      }
                                      on:keyup={() => {
                                        arrayFunction(i);
                                        if (
                                          !/^-?\d{1,12}$/.test(
                                            $applicationData
                                              .allApplicantDetails[0]
                                              .profitArray[j]
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[0].profitArray[
                                            j
                                          ] = null;
                                        }
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].error = "";
                                      }}
                                      on:input={() => {
                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i].profitArray;
                                          delete inputErrorValue[i]
                                            .monthlyIncome;
                                          delete inputErrorValue[i].fixedSalary;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                      }}
                                      on:change={() => handleBlur(i)}
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[0].profitArray[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .profitArray[j]
                                  )}</span
                                >
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                <div
                                  class="  text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                                >
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}

                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Government)" || $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)" || $applicationData.allApplicantDetails[i].EmploymentType == "Pensioner"}
                          <div
                            class=" grid md:grid-cols-2 md:gap-3 gap-[3rem] mt-4"
                          >
                            <div class=" ">
                              <div class="flex flex-col gap-4">
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                      i
                                    ]?.grossIncome
                                      ? 'text-dangerColor'
                                      : 'text-black'} "
                                  >
                                    <!-- What is the monthly <span
                                      class="text-gray-400"
                                      >gross
                                    </span> income? -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.what_is_monthly_gross"
                                    )}
                                  </p>

                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- Gross income is your total monthly earnings <span
                                      class="font-FourthHead"
                                    >
                                      before deductions</span
                                    > (tax, PF, NPS etc). A few banks use it to assess
                                    your loan eligibility. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.gross_is_before_tax"
                                    )}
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
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i].grossIncome;
                                        delete inputErrorValue[i]
                                          .totalGrossIncome;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                      arrayFunction(i);
                                    }}
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>
                              <div
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                              >
                                {#if $applicationData.allApplicantDetails[i]?.grossIncomeError}
                                  <span class=" text-dangerColor text-xs"
                                    >{$applicationData.allApplicantDetails[i]
                                      ?.grossIncomeError}</span
                                  >
                                {:else if $applicationData.allApplicantDetails[0].grossIncome}
                                  <span class=" "
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[0]
                                        .grossIncome
                                    )}</span
                                  >
                                {/if}
                              </div>
                            </div>
                            <div class=" ">
                              <div class="flex flex-col gap-4">
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 tracking-wide {inputErrorValue[
                                      i
                                    ]?.fixedSalary
                                      ? 'text-dangerColor'
                                      : 'text-black'} "
                                  >
                                    <!-- What is the monthly <span class="text-gray-400">net </span> income? -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.monthly_net"
                                    )}
                                  </p>
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- Net income is your monthly earnings <span
                                    class="font-FourthHead"
                                  >
                                    after deductions</span
                                  >(tax, PF, NPS etc). It is the amount you
                                  receive in your bank account as salary. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.what_is_monthly_net"
                                    )}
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
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i].fixedSalary;
                                        delete inputErrorValue[i].monthlyIncome;

                                        inputErrorValue = [...inputErrorValue];
                                      }
                                      arrayFunction(i);
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].error = "";
                                    }}
                                    on:change={() => handleBlur(i)}
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>
                              <div
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                              >
                                {#if $applicationData.allApplicantDetails[i].error}
                                  <p class=" text-dangerColor text-xs">
                                    {$applicationData.allApplicantDetails[i]
                                      .error}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[0].fixedSalary}
                                  <span class=""
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[0]
                                        .fixedSalary
                                    )}</span
                                  >
                                {/if}
                              </div>
                            </div>
                          </div>
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.monthlyOtherIncome
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What's the additional monthly income from
                                bonuses, incentives, and rental earnings? -->
                                {$_(
                                  "lap.basic_information_of_applicants.additional_monthly_income"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- This includes the average monthly bonus
                                  received in the latest financial year (total
                                  bonus divided by 12) and the average monthly
                                  incentive received in the latest 6 months
                                  (total incentive divided by 6). <br />
                                  You will need to submit a valid rent agreement
                                  and the rent amount should be reflected in your
                                  bank statement. Enter zero (0) if there is no additional
                                  income. -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.monthly_avg_bonus"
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
                                on:wheel={(event) => event.currentTarget.blur()}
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
                                on:input={() => {
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .monthlyOtherIncome;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>
                          <div
                            class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                          >
                            {#if $applicationData.allApplicantDetails[i].monthlyOtherIncome}
                              <span class=""
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[i]
                                    .monthlyOtherIncome
                                )}</span
                              >
                            {/if}
                          </div>
                        {/if}

                        {#if ($applicationData.allApplicantDetails[i].fixedSalary || $applicationData.allApplicantDetails[i].depreciationArray || $applicationData.allApplicantDetails[i].grossReceiptsArray || $applicationData.allApplicantDetails[i].profitArray) && $applicationData.allApplicantDetails[i].EmploymentType != "Select Employment Type"}
                          {#if $applicationData.allApplicantDetails[i].fixedSalary}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.ODRunning
                                    ? 'text-dangerColor'
                                    : 'text-black'} "
                                >
                                  <!-- Have you availed any unsecured Over Draft (OD)
                                  facility? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.any_od"
                                  )}
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- When you opt for an unsecured OD facility, you
                                are charged interest solely on the amount
                                utilized. However, this is considered a
                                financial obligation when applying for loans.
                                The rationale behind this classification is that
                                you have the flexibility to use the entire
                                approved amount at any given time, potentially
                                converting it into a personal loan. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.od_desc"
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
                                class="grid md:grid-cols-2 gap-2 cursor-pointer"
                              >
                                <Radio
                                  groupName="ODRunning"
                                  showValue={$_(
                                    "lap.basic_information_of_applicants.yes_od_running"
                                  )}
                                  groupValue="Yes"
                                  groupId="ODRunningYes"
                                  bind:groupVal={
                                    $applicationData.allApplicantDetails[i]
                                      .ODRunning
                                  }
                                  onClick={() => {
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].ODfacilityBank = "Select bank name"),
                                      delete $applicationData
                                        .allApplicantDetails[i].otherMonthlyEMI;
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].OdTenure,
                                      delete $applicationData
                                        .allApplicantDetails[i].ODLimit,
                                      delete $applicationData
                                        .allApplicantDetails[i].ODROI;

                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].ODRunning;
                                      inputErrorValue = [...inputErrorValue];
                                    }

                                    arrayFunction(i);
                                  }}
                                />
                                <Radio
                                  groupName="ODRunning"
                                  showValue={$_(
                                    "lap.basic_information_of_applicants.no_od_running"
                                  )}
                                  groupValue="No"
                                  groupId="ODRunningNo"
                                  bind:groupVal={
                                    $applicationData.allApplicantDetails[i]
                                      .ODRunning
                                  }
                                  onClick={() => {
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODfacilityBank,
                                      delete $applicationData
                                        .allApplicantDetails[i].OdTenure,
                                      delete $applicationData
                                        .allApplicantDetails[i].ODLimit,
                                      delete $applicationData
                                        .allApplicantDetails[i].ODROI;
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].ODRunning;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
                                  onChange={() => arrayFunction(i)}
                                />
                              </div>
                            </div>

                            {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                              <div
                                class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                      i
                                    ]?.ODfacilityBank
                                      ? 'text-dangerColor'
                                      : 'text-black'}"
                                  >
                                    <!-- Select the lender from where you have
                                    availed the OD facility. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.select_lender"
                                    )}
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
                                    on:change={() => {
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i]
                                          .ODfacilityBank;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                    }}
                                    class="w-full font-Paragraph text-leastPara xs:text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                  >
                                    <option
                                      value="Select bank name"
                                      selected
                                      disabled>Select bank name</option
                                    >
                                    {#each Banks as bank}
                                      <option value={bank}>{bank}</option>
                                    {/each}
                                  </select>
                                </div>
                              </div>

                              {#if $applicationData.allApplicantDetails[i]?.ODfacilityBank != "Select bank name"}
                                <div class="sm:flex gap-4">
                                  <div class="w-full">
                                    <div
                                      class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4"
                                    >
                                      <div class="flex flex-col gap-2">
                                        <p
                                          class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                            i
                                          ]?.OdTenure
                                            ? 'text-dangerColor'
                                            : 'text-black'}"
                                        >
                                          <!-- What is the tenure of OD<span
                                            class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont px-2 opacity-70"
                                            >(in Months)</span
                                          > -->
                                          {@html $_(
                                            "lap.basic_information_of_applicants.od_tenure"
                                          )}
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
                                            class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                            bind:value={
                                              $applicationData
                                                .allApplicantDetails[i].OdTenure
                                            }
                                            on:input={() => {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].ODLimit = undefined;
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].CreditCardLimit = undefined;
                                              delete $applicationData
                                                .allApplicantDetails[i]
                                                ?.creditScore;
                                              if (
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .OdTenure > 120
                                              ) {
                                                $applicationData.allApplicantDetails[
                                                  i
                                                ].OdTenure = 120;
                                              } else if (
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .OdTenure < 0
                                              ) {
                                                $applicationData.allApplicantDetails[
                                                  i
                                                ].OdTenure = undefined;
                                              } else {
                                                arrayFunction(i);
                                              }
                                              if (inputErrorValue[i]) {
                                                delete inputErrorValue[i]
                                                  .OdTenure;
                                                inputErrorValue = [
                                                  ...inputErrorValue,
                                                ];
                                              }
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div class="w-full">
                                    <div
                                      class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                    >
                                      <div class="flex flex-col gap-2">
                                        <p
                                          class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                            i
                                          ]?.ODROI
                                            ? 'text-dangerColor'
                                            : 'text-black'}"
                                        >
                                          <!-- Enter your OD rate of Interest (ROI). -->
                                          {$_(
                                            "lap.basic_information_of_applicants.enter_od_rate"
                                          )}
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
                                            $applicationData
                                              .allApplicantDetails[i].ODROI
                                          }
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                          on:input={() => {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODLimit = undefined;
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].CreditCardLimit = undefined;
                                            delete $applicationData
                                              .allApplicantDetails[i]
                                              ?.creditScore;
                                            if (
                                              $applicationData
                                                .allApplicantDetails[i].ODROI >
                                              25
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].ODROI = 25;
                                            } else if (
                                              $applicationData
                                                .allApplicantDetails[i].ODROI <
                                              0
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].ODROI = undefined;
                                            } else {
                                              arrayFunction(i);
                                            }
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i].ODROI;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[i].ODROI && $applicationData.allApplicantDetails[i].OdTenure}
                                  <div
                                    class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                          i
                                        ]?.ODLimit
                                          ? 'text-dangerColor'
                                          : 'text-black'}"
                                      >
                                        <!-- Enter your OD limit. -->
                                        {$_(
                                          "lap.basic_information_of_applicants.enter_od_limit"
                                        )}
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
                                        placeholder="Enter your OD limit"
                                        bind:value={
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit
                                        }
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        on:input={() => {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit = undefined;
                                          delete $applicationData
                                            .allApplicantDetails[i]
                                            ?.creditScore;
                                          delete $applicationData
                                            .allApplicantDetails[i]
                                            .errorOfODlimit;
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].ODLimit;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i].ODLimit
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODLimit = null;
                                          }
                                        }}
                                      />
                                    </div>
                                  </div>
                                {/if}
                                {#if $applicationData.allApplicantDetails[i].ODLimit}
                                  <span
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[i]
                                        .ODLimit
                                    )}</span
                                  >
                                {/if}
                              {/if}
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].ODRunning == "No" || $applicationData.allApplicantDetails[i].ODLimit >= 0}
                              <div
                                class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                      i
                                    ]?.otherMonthlyEMI
                                      ? 'text-dangerColor'
                                      : 'text-black'}"
                                  >
                                    <!-- What are the monthly EMIs being paid from
                                    the account of -->
                                    {$_(
                                      "lap.basic_information_of_applicants.monthly_emi"
                                    )}
                                    {$applicationData.allApplicantDetails[i]
                                      .title}
                                    {$applicationData.allApplicantDetails[i]
                                      .fullNameOfApplicant}?
                                  </p>
                                  <div class="flex gap-2 relative">
                                    <p
                                      class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                    >
                                      <!-- Please enter total amount of EMIs (Home
                                      Loan, Auto Loan, Personal Loan, Credit
                                      Card Loan etc). Do not include EMI's of
                                      the loans where remaining tenure is <span
                                        class="underline"
                                      >
                                        less than 12 months</span
                                      >
                                      or you can close the loan
                                      <span class="underline">
                                        before disbursement</span
                                      >
                                      of the loan you are going to apply for. -->
                                      {@html $_(
                                        "lap.basic_information_of_applicants.total_sum_emi"
                                      )}
                                      <br />
                                      {#if $applicationData.LoanType != "New Loan"}
                                        <!-- and <span class=" underline"
                                          >exclude</span
                                        >
                                        the amount currently being paid for the  -->
                                        {@html $_(
                                          "lap.basic_information_of_applicants.exclude_curr_emi"
                                        )}
                                        {$applicationData.LoanName}
                                        EMI.
                                      {:else}
                                        <!-- Enter zero (0) if there is no EMI. -->
                                        {$_(
                                          "lap.basic_information_of_applicants.enter_zero"
                                        )}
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
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
                                    name=""
                                    id=""
                                    placeholder="Enter total EMIs"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .otherMonthlyEMI
                                    }
                                    on:input={() => {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].CreditCardLimit = undefined;
                                      delete $applicationData
                                        .allApplicantDetails[i]?.creditScore;
                                      delete $applicationData
                                        .allApplicantDetails[i]
                                        .IsCurrentEMIIncluded;
                                      if (
                                        $applicationData.allApplicantDetails[i]
                                          .otherMonthlyEMI >
                                        $applicationData.allApplicantDetails[i]
                                          .fixedSalary *
                                          0.9
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].otherMonthlyEMI =
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].fixedSalary * 0.9;
                                      } else if (
                                        $applicationData.allApplicantDetails[i]
                                          .otherMonthlyEMI < 0
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].otherMonthlyEMI = 0;
                                      }
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i]
                                          .otherMonthlyEMI,
                                          delete inputErrorValue[i]?.totalEMIs;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                      arrayFunction(i);
                                    }}
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[0].otherMonthlyEMI}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .otherMonthlyEMI
                                  )}</span
                                >
                              {/if}

                              {#if $applicationData.allApplicantDetails[i].otherMonthlyEMI >= 0}
                                <div
                                  class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p
                                      class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                        i
                                      ]?.CreditCardLimit
                                        ? 'text-dangerColor'
                                        : 'text-black'}"
                                    >
                                      <!-- What is the combined limit of all the
                                      credit cards issued in the name of  -->
                                      {$_(
                                        "lap.basic_information_of_applicants.what_is_combined_limit"
                                      )}
                                      {$applicationData.allApplicantDetails[i]
                                        .title}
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
                                      on:wheel={(event) =>
                                        event.currentTarget.blur()}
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
                                        delete $applicationData
                                          .allApplicantDetails[i].creditScore;

                                        if (
                                          !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .CreditCardLimit
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit = null;
                                        }
                                        if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit < 25000 &&
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit != null &&
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit >= 0
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].agreeOfCreditLimit = true;
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].creditScore = "2";
                                        }
                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i]
                                            .CreditCardLimit;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                      }}
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  </div>
                                </div>

                                {#if $applicationData.allApplicantDetails[i].CreditCardLimit}
                                  <span
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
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

                                    <p
                                      class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                    >
                                      <!-- Please verify the limits of all the active
                                      credit cards as the entered value seems
                                      wrong. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.verify_limits"
                                      )}
                                    </p>
                                  </div>
                                {/if}
                                {#if $applicationData.allApplicantDetails[i].CreditCardLimit >= 25000 && !$applicationData.allApplicantDetails[i].CreditCardLimitMsg}
                                  <div
                                    class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                                      >
                                        <!-- What is the combined outstanding balance
                                        on these cards? -->
                                        {$_(
                                          "lap.basic_information_of_applicants.combined_balance"
                                        )}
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardUtilization
                                        }
                                        on:input={() => {
                                          delete $applicationData
                                            .allApplicantDetails[i]
                                            .CreditCardUtilizationMsg;
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].agreeOfCreditLimit = false;
                                          delete $applicationData
                                            .allApplicantDetails[i].creditScore;

                                          delete $applicationData
                                            .allApplicantDetails[i]
                                            .agreeOfCreditLimit;
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .CreditCardUtilization
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].CreditCardUtilization = null;
                                          }
                                        }}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        on:change={() => {
                                          if (
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .CreditCardUtilization >=
                                            $applicationData
                                              .allApplicantDetails[i]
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
                                              .allApplicantDetails[i]
                                              .creditScore;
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
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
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

                                    <p
                                      class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                    >
                                      <!-- Since your "Credit Utilization Ratio"
                                      (CUR) over 40%, Lenders will request you
                                      to pay-off some or all of your outstanding
                                      balances or they will reduce your Loan
                                      Eligibility.
                                      <br />
                                      <br />
                                      Further, we suggest you to close all the unused
                                      credit cards as well as reduce the outstanding
                                      balances within 10% of the card limits before
                                      submitting you loan application. These credit
                                      cards are considered as short term loans and
                                      will affect your eligibility severly. -->
                                      {@html $_(
                                        "lap.basic_information_of_applicants.credit_utilization_ratio"
                                      )}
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
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .agreeOfCreditLimit
                                          }
                                        />
                                        <p class="font-Paragraph text-paraFont">
                                          I agree
                                        </p>
                                      </label>
                                    </div>

                                    <br />
                                  </div>
                                {/if}
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].agreeOfCreditLimit && $applicationData.allApplicantDetails[i].CreditCardLimit >= 0}
                                <div
                                  class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p
                                      class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                                    >
                                      <!-- What's the Credit Score? -->
                                      {$_(
                                        "lap.basic_information_of_applicants.credit_score"
                                      )}
                                    </p>
                                    <div class="flex gap-2 relative">
                                      <p
                                        class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                      >
                                        <!-- The credit score is a crucial factor that
                                    lenders consider to determine your
                                    creditworthiness. A higher credit score is
                                    essential for securing more favorable loan
                                    terms and interest rates, directly
                                    influencing loan eligibility and approval. -->
                                        {$_(
                                          "lap.basic_information_of_applicants.desc_credit_score"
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
                                    class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                        class="flex cursor-pointer list-none items-center justify-between py-4"
                      >
                        <div class="flex gap-4">
                          {#if inputErrorValue?.length > 0}
                            <div
                              class="font-FourthHead text-leastPara bg-btnBg py-1 px-3 rounded-md {findErrorsByIndex(
                                inputErrorValue,
                                i
                              )
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              <!-- Company name  -->
                              {$_(
                                "lap.basic_information_of_applicants.company_name"
                              )}
                              <span>
                                {#if $applicationData.allApplicantDetails[0].companyName}
                                  - {$applicationData.allApplicantDetails[0]
                                    .companyName}
                                  {findErrorsByIndex(inputErrorValue, i)
                                    ? "Incomplete"
                                    : ""}
                                {/if}
                              </span>
                            </div>
                          {:else}
                            <div
                              class="font-FourthHead text-leastPara bg-btnBg py-1 px-3 rounded-md"
                            >
                              <!-- Company name  -->
                              {$_(
                                "lap.basic_information_of_applicants.company_name"
                              )}
                              <span>
                                {#if $applicationData.allApplicantDetails[0].companyName}
                                  - {$applicationData.allApplicantDetails[0]
                                    .companyName}
                                {/if}
                              </span>
                            </div>
                          {/if}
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
                        {#if $applicationData.allApplicantDetails[0]}
                          <p class="hidden">
                            {($applicationData.allApplicantDetails[
                              i
                            ].EmploymentType = "Self-employed(Businessman)")}
                          </p>
                          <div
                            class="flex flex-col gap-4 mt-2 {inputErrorValue[i]
                              ?.annualNetProfit
                              ? 'text-dangerColor'
                              : 'text-black'}"
                          >
                            <div class="flex flex-col gap-2">
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <p class="font-FourthHead text-subPara">
                                  <!-- Could you share the net profit of this company
                                  for the previous financial year? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.profit_of_company"
                                  )}
                                </p>
                              {:else}
                                <p class="font-FourthHead text-subPara">
                                  <!-- What are the net profits of this company over
                                  the past three financial years? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.profit_of_company_last_years"
                                  )}
                                </p>
                              {/if}
                            </div>
                          </div>
                          <div class="flex flex-col gap-2 mt-2 relative">
                            {#each Array($applicationData.allApplicantDetails[0].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[0].annualNetProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[0].annualNetProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                    {#if $applicationData.allApplicantDetails[0].maxlengthOfTurnOver == 1}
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

                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .annualNetProfit;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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

                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .annualNetProfit;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara {inputErrorValue[
                                  i
                                ]?.annualTurnOverOfCompany
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What's the sum of "Depreciation" and "Interest
                                  on Loans" as per <span class=" underline"
                                    >profit-loss statement</span
                                  >? -->
                                {@html $_(
                                  "lap.basic_information_of_applicants.sum_of_interest"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- This sum will be included in your
                                    eligibility calculation, as these expenses
                                    are regarded as non-cash. -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.sum_incl_eligibility"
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
                          <div class="flex flex-col gap-2 mt-2 relative">
                            {#each Array($applicationData.allApplicantDetails[0].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[0].annualTurnOverOfCompany[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[0].annualTurnOverOfCompany[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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

                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .annualTurnOverOfCompany;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .annualTurnOverOfCompany;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {/if}
                                  </div>
                                </div>
                              </div>

                              {#if $applicationData.allApplicantDetails[0].annualTurnOverOfCompany[j]}
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .annualTurnOverOfCompany[j]
                                  )}</span
                                >
                              {/if}

                              {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                <div
                                  class="  text-dangerColor font-Paragraph text-leastPara px-[3rem]"
                                >
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                        {#if $applicationData.allApplicantDetails[0].annualNetProfit && $applicationData.allApplicantDetails[i].dateOfIncorporation}
                          {#if $applicationData.allApplicantDetails[i].fixedSalary}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.ODRunning
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- Have you availed any unsecured Over Draft (OD)
                                  facility? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.any_od"
                                  )}
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- When you opt for an unsecured OD facility, you
                                are charged interest solely on the amount
                                utilized. However, this is considered a
                                financial obligation when applying for loans.
                                The rationale behind this classification is that
                                you have the flexibility to use the entire
                                approved amount at any given time, potentially
                                converting it into a personal loan. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.od_desc"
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
                                class="flex md:w-full flex-col xl:flex-row justify-between gap-2 cursor-pointer"
                              >
                                <Radio
                                  groupName="ODRunning"
                                  showValue={$_(
                                    "lap.basic_information_of_applicants.yes_od_running"
                                  )}
                                  groupValue="Yes"
                                  groupId="ODRunningYes"
                                  bind:groupVal={
                                    $applicationData.allApplicantDetails[i]
                                      .ODRunning
                                  }
                                  onClick={() => {
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].ODfacilityBank = "Select bank name"),
                                      delete $applicationData
                                        .allApplicantDetails[i].otherMonthlyEMI;
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].OdTenure,
                                      delete $applicationData
                                        .allApplicantDetails[i].ODLimit,
                                      delete $applicationData
                                        .allApplicantDetails[i].ODROI;

                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].ODRunning;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                    arrayFunction(i);
                                  }}
                                />
                                <Radio
                                  groupName="ODRunning"
                                  showValue={$_(
                                    "lap.basic_information_of_applicants.no_od_running"
                                  )}
                                  groupValue="No"
                                  groupId="ODRunningNo"
                                  bind:groupVal={
                                    $applicationData.allApplicantDetails[i]
                                      .ODRunning
                                  }
                                  onClick={() => {
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODfacilityBank,
                                      delete $applicationData
                                        .allApplicantDetails[i].OdTenure,
                                      delete $applicationData
                                        .allApplicantDetails[i].ODLimit,
                                      delete $applicationData
                                        .allApplicantDetails[i].ODROI;

                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].ODRunning;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
                                  on:change={() => arrayFunction(i)}
                                />
                              </div>
                            </div>

                            {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                              <div
                                class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara {inputErrorValue[
                                      i
                                    ]?.ODfacilityBank
                                      ? 'text-dangerColor'
                                      : 'text-black'}"
                                  >
                                    <!-- Select the lender from where you have
                                    availed the OD facility. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.select_lender"
                                    )}
                                  </p>
                                </div>

                                <div class="flex w-full gap-3 justify-between">
                                  <select
                                    name="banks"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .ODfacilityBank
                                    }
                                    on:change={() => {
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i]
                                          .ODfacilityBank;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                    }}
                                    id=""
                                    class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                  >
                                    <option
                                      value="Select bank name"
                                      selected
                                      disabled>Select bank name</option
                                    >
                                    {#each Banks as bank}
                                      <option value={bank}>{bank}</option>
                                    {/each}
                                  </select>
                                </div>
                              </div>

                              {#if $applicationData.allApplicantDetails[i]?.ODfacilityBank != "Select bank name"}
                                <div class="sm:flex gap-4">
                                  <div class="w-full">
                                    <div
                                      class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4"
                                    >
                                      <div class="flex flex-col gap-2">
                                        <p
                                          class="font-FourthHead text-subPara {inputErrorValue[
                                            i
                                          ]?.OdTenure
                                            ? 'text-dangerColor'
                                            : 'text-black'}"
                                        >
                                          <!-- What is the tenure of OD<span
                                            class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont px-2 opacity-70"
                                            >(in Months)</span
                                          > -->
                                          {@html $_(
                                            "lap.basic_information_of_applicants.od_tenure"
                                          )}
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
                                            class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                            bind:value={
                                              $applicationData
                                                .allApplicantDetails[i].OdTenure
                                            }
                                            on:input={() => {
                                              if (
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .OdTenure > 120
                                              ) {
                                                $applicationData.allApplicantDetails[
                                                  i
                                                ].OdTenure = 120;
                                              } else if (
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .OdTenure < 0
                                              ) {
                                                $applicationData.allApplicantDetails[
                                                  i
                                                ].OdTenure = undefined;
                                              }

                                              if (inputErrorValue[i]) {
                                                delete inputErrorValue[i]
                                                  .OdTenure;
                                                inputErrorValue = [
                                                  ...inputErrorValue,
                                                ];
                                              }
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div class="w-full">
                                    <div
                                      class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                    >
                                      <div class="flex flex-col gap-2">
                                        <p
                                          class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                            i
                                          ]?.ODROI
                                            ? 'text-dangerColor'
                                            : 'text-black'}"
                                        >
                                          <!-- Enter your OD rate of Interest (ROI). -->
                                          {$_(
                                            "lap.basic_information_of_applicants.enter_od_rate"
                                          )}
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
                                            $applicationData
                                              .allApplicantDetails[i].ODROI
                                          }
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                          on:input={() => {
                                            if (
                                              $applicationData
                                                .allApplicantDetails[i].ODROI >
                                              25
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].ODROI = 25;
                                            } else if (
                                              $applicationData
                                                .allApplicantDetails[i].ODROI <
                                              0
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].ODROI = undefined;
                                            }

                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i].ODROI;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[i].ODROI && $applicationData.allApplicantDetails[i].OdTenure}
                                  <div
                                    class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                          i
                                        ]?.ODLimit
                                          ? 'text-dangerColor'
                                          : 'text-black'}"
                                      >
                                        <!-- Enter your OD limit. -->
                                        {$_(
                                          "lap.basic_information_of_applicants.enter_od_limit"
                                        )}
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
                                        placeholder="Enter your OD limit"
                                        bind:value={
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit
                                        }
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        on:input={() => {
                                          delete $applicationData
                                            .allApplicantDetails[i]
                                            .errorOfODlimit;

                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i].ODLimit
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODLimit = null;
                                          }

                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].ODLimit;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                      />
                                    </div>
                                  </div>
                                {/if}
                                {#if $applicationData.allApplicantDetails[i].ODLimit}
                                  <span
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[i]
                                        .ODLimit
                                    )}</span
                                  >
                                {/if}
                              {/if}
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].ODRunning == "No" || $applicationData.allApplicantDetails[i].ODLimit >= 0}
                              <div
                                class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                      i
                                    ]?.otherMonthlyEMI
                                      ? 'text-dangerColor'
                                      : 'text-black'}"
                                  >
                                    <!-- What is the total EMIs for all of the loans
                                    on the company ? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.total_emi_of_company"
                                    )}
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
                                    placeholder="Enter total EMIs"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .otherMonthlyEMI
                                    }
                                    on:input={() => {
                                      if (
                                        $applicationData.allApplicantDetails[i]
                                          .otherMonthlyEMI >
                                        $applicationData.allApplicantDetails[i]
                                          .fixedSalary *
                                          0.9
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].otherMonthlyEMI =
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].fixedSalary * 0.9;
                                      } else if (
                                        $applicationData.allApplicantDetails[i]
                                          .otherMonthlyEMI < 0
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].otherMonthlyEMI = 0;
                                      }
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i]
                                          .otherMonthlyEMI;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                    }}
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[0].otherMonthlyEMI}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .otherMonthlyEMI
                                  )}</span
                                >
                              {/if}

                              {#if $applicationData.allApplicantDetails[0].otherMonthlyEMI >= 0}
                                <div
                                  class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                                >
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                      i
                                    ]?.creditScore
                                      ? 'text-dangerColor'
                                      : 'text-black'}"
                                  >
                                    <!-- What is the company's credit score -->
                                    {$_(
                                      "lap.basic_information_of_applicants.company_credit_score"
                                    )}
                                  </p>
                                  <select
                                    name="title"
                                    id=""
                                    class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .creditScore
                                    }
                                    on:change={() => {
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i].creditScore;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                    }}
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
                  {/if}
                  <hr />
                {:else}
                  <details class="group divide-gray-100 divide-y">
                    <summary
                      class="flex cursor-pointer list-none items-center justify-between py-4"
                    >
                      <div class="flex gap-4">
                        {#if inputErrorValue?.length > 0}
                          <div
                            class="px-2 rounded-md bg-gray-300 py-2 font-FourthHead text-leastPara {findErrorsByIndex(
                              inputErrorValue,
                              i
                            )
                              ? 'text-dangerColor'
                              : 'text-black'}"
                          >
                            <span class="">
                              <!-- Co-Applicant -->
                              {$_(
                                "lap.basic_information_of_applicants.co_applicant"
                              )}
                            </span>
                            <span class="px-3">
                              {#if $applicationData.allApplicantDetails[i].fullNameOfApplicant}
                                - {$applicationData.allApplicantDetails[i]
                                  .title}
                                {$applicationData.allApplicantDetails[i]
                                  .fullNameOfApplicant}
                                {findErrorsByIndex(inputErrorValue, i)
                                  ? "Incomplete"
                                  : ""}
                              {/if}
                            </span>
                          </div>
                        {:else}
                          <div
                            class="px-2 rounded-md bg-gray-300 py-2 font-FourthHead text-leastPara"
                          >
                            <span class="">
                              <!-- Co-Applicant -->
                              {$_(
                                "lap.basic_information_of_applicants.co_applicant"
                              )}</span
                            >
                            <span class="px-3">
                              {#if $applicationData.allApplicantDetails[i].fullNameOfApplicant}
                                - {$applicationData.allApplicantDetails[i]
                                  .title}
                                {$applicationData.allApplicantDetails[i]
                                  .fullNameOfApplicant}
                              {/if}
                            </span>
                          </div>
                        {/if}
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
                      {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                        {#if $applicationData.tellUsApplying != "Couple"}
                          <div class="flex mt-2 flex-col gap-4">
                            <p class="font-FourthHead text-subPara">
                              <!-- Please choose the relationship of  -->
                              {$_(
                                "lap.basic_information_of_applicants.choose_rel"
                              )}
                              {$applicationData.allApplicantDetails[i]
                                .title}{$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}
                              <!-- with Primary
                            Applicant  -->
                              {$_(
                                "lap.basic_information_of_applicants.with_primary"
                              )}
                              {$applicationData.allApplicantDetails[0]
                                .title}{$applicationData.allApplicantDetails[0]
                                .fullNameOfApplicant}
                            </p>

                            <select
                              name="RelationWithPrimary"
                              id=""
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .RelationWithPrimary
                              }
                            >
                              {#each relations as option}
                                <option value={option}>{option}</option>
                              {/each}
                            </select>

                            {#if $applicationData.allApplicantDetails[i].RelationWithPrimary == $applicationData.allApplicantDetails.find((item) => item.RelationWithPrimary == "Mother")?.RelationWithPrimary && i != $applicationData.allApplicantDetails.findIndex((item) => item.RelationWithPrimary == "Mother")}
                              <p
                                class="font-Paragraph text-leastPara text-dangerColor"
                              >
                                <!-- You have already selected this relationship by -->
                                {$_(
                                  "lap.basic_information_of_applicants.already_selected_rel"
                                )}
                                <span class=" underline">
                                  {$applicationData.allApplicantDetails.find(
                                    (item) =>
                                      item.RelationWithPrimary == "Mother"
                                  )?.title} -{$applicationData.allApplicantDetails.find(
                                    (item) =>
                                      item.RelationWithPrimary == "Mother"
                                  )?.fullNameOfApplicant}
                                </span>
                              </p>
                              <p class="hidden">
                                {($applicationData.selectedDuplicateRelationship = true)}
                              </p>
                            {:else if $applicationData.allApplicantDetails[i].RelationWithPrimary == $applicationData.allApplicantDetails.find((item) => item.RelationWithPrimary == "Father")?.RelationWithPrimary && i != $applicationData.allApplicantDetails.findIndex((item) => item.RelationWithPrimary == "Father")}
                              <p
                                class="font-Paragraph text-leastPara text-dangerColor"
                              >
                                <!-- You have already selected this relationship by -->
                                {$_(
                                  "lap.basic_information_of_applicants.already_selected_rel"
                                )}
                                <span class=" underline">
                                  {$applicationData.allApplicantDetails.find(
                                    (item) =>
                                      item.RelationWithPrimary == "Father"
                                  )?.title} -{$applicationData.allApplicantDetails.find(
                                    (item) =>
                                      item.RelationWithPrimary == "Father"
                                  )?.fullNameOfApplicant}
                                </span>
                              </p>
                              <p class="hidden">
                                {($applicationData.selectedDuplicateRelationship = true)}
                              </p>
                            {:else if $applicationData.allApplicantDetails[i].RelationWithPrimary == $applicationData.allApplicantDetails.find((item) => item.RelationWithPrimary == "Spouse")?.RelationWithPrimary && i != $applicationData.allApplicantDetails.findIndex((item) => item.RelationWithPrimary == "Spouse")}
                              <p
                                class="font-Paragraph text-leastPara text-dangerColor"
                              >
                                <!-- You have already selected this relationship by -->
                                {$_(
                                  "lap.basic_information_of_applicants.already_selected_rel"
                                )}
                                <span class=" underline">
                                  {$applicationData.allApplicantDetails.find(
                                    (item) =>
                                      item.RelationWithPrimary == "Spouse"
                                  )?.title} -{$applicationData.allApplicantDetails.find(
                                    (item) =>
                                      item.RelationWithPrimary == "Spouse"
                                  )?.fullNameOfApplicant}
                                </span>
                              </p>
                              <p class="hidden">
                                {($applicationData.selectedDuplicateRelationship = true)}
                              </p>
                            {:else}
                              <p class="hidden">
                                {($applicationData.selectedDuplicateRelationship = false)}
                              </p>
                            {/if}
                          </div>
                        {:else if $applicationData.tellUsApplying == "Couple"}
                          <p class=" py-1 px-2 bg-black text-white hidden">
                            {($applicationData.allApplicantDetails[
                              i
                            ].RelationWithPrimary = "Couple")}
                          </p>
                        {/if}
                      {/if}

                      {#if $applicationData.tellUsApplying != "Company (Non-individual entity)" && $applicationData.allApplicantDetails[i].RelationWithPrimary != "Select Your Relationship With Primary Applicant"}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)" && $applicationData.allApplicantDetails[i].depreciationArray}
                          {#if $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
                            <div
                              class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2"
                            >
                              <p
                                class="font-FourthHead text-subPara {inputErrorValue[
                                  i
                                ]?.incomeTaxAvailableThreeFinancialYear
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- If Income Tax Returns are available for last
                                three consecutive financial years? -->
                                {$_(
                                  "lap.basic_information_of_applicants.ITR_available"
                                )}
                              </p>
                            </div>

                            <div
                              class="grid md:grid-cols-2 gap-2 cursor-pointer"
                            >
                              <Radio
                                groupName={String(i) +
                                  "incomeTaxAvailableThreeFinancialYear"}
                                showValue={$_(
                                  "lap.basic_information_of_applicants.yes_ITR_available"
                                )}
                                groupValue="Yes"
                                groupId={String(i) +
                                  "incomeTaxAvailableThreeFinancialYearYes"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .incomeTaxAvailableThreeFinancialYear
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].incomeTaxAvailableOneFinancialYear = false),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].depreciationArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].netProfitArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].maxlengthOfTurnOver = 3);

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .incomeTaxAvailableThreeFinancialYear;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                              />
                              <Radio
                                groupName={String(i) +
                                  "incomeTaxAvailableThreeFinancialYear"}
                                showValue={$_(
                                  "lap.basic_information_of_applicants.no_ITR_available"
                                )}
                                groupValue="No"
                                groupId={String(i) +
                                  "incomeTaxAvailableThreeFinancialYearNo"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .incomeTaxAvailableThreeFinancialYear
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].numberOfDirectorOrApplicant = ""),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].incomeTaxAvailableOneFinancialYear =
                                      false),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].depreciationArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].netProfitArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].maxlengthOfTurnOver = 1);
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .incomeTaxAvailableThreeFinancialYear;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                              />
                            </div>
                            {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "No"}
                              <div
                                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                              >
                                <div
                                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                                ></div>

                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- We regret to inform you that we are currently
                                  unable to proceed with your request due to our
                                  service constraints. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.regret_msg"
                                  )}
                                </p>

                                <br />
                              </div>
                            {/if}
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableOneFinancialYear || $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Having name on the property papers"}
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.netProfitArray
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <!-- What was the Net Profit in the last
                                    financial year? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.net_profit"
                                    )}
                                  {:else}
                                    <!-- What were the Net Profits for the last three
                                    financial years? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.net_profit_last_years"
                                    )}
                                  {/if}
                                </p>
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.if_decr_in_profit"
                                    )}
                                  </p>
                                {/if}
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
                                  {#if $applicationData.allApplicantDetails[i].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <p class=" px-2 md:px-8 text-leastPara">
                                      {"FY" +
                                        " " +
                                        (startYear + 2) +
                                        "-" +
                                        (endYear + 2)}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[i].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                    <p class=" px-2 md:px-8 text-leastPara">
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
                                          bind:value={
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .netProfitArray[j]
                                          }
                                          on:keyup={() => {
                                            arrayFunction(i);
                                            if (
                                              !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .netProfitArray[j]
                                              )
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].netProfitArray[j] = null;
                                            }
                                          }}
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .netProfitArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                              .allApplicantDetails[i]
                                              .netProfitArray[j]
                                          }
                                          on:keyup={() => {
                                            arrayFunction(i);
                                            if (
                                              !/^-?\d{1,12}$/.test(
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .netProfitArray[j]
                                              )
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].netProfitArray[j] = null;
                                            }
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].error = "";
                                          }}
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .netProfitArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;

                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      {/if}
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[i].netProfitArray[j]}
                                  <span
                                    class="font-Paragraph text-leastPara pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[i]
                                        .netProfitArray[j]
                                    )}</span
                                  >
                                {/if}
                              {/each}
                            </div>
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.depreciationArray
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- What's the sum of "Depreciation" and "Interest
                                  on Loans" as per <span class=" underline"
                                    >profit-loss statement</span
                                  >? -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.sum_of_interest"
                                  )}
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- This sum will be included in your
                                    eligibility calculation, as these expenses
                                    are regarded as non-cash. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.sum_incl_eligibility"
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
                                  class="py-1 font-FourthHead text-subPara lg:text-paraFont ml-2 px-2"
                                >
                                  {#if $applicationData.allApplicantDetails[i].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <p class=" px-2 md:px-8 text-leastPara">
                                      {"FY" +
                                        " " +
                                        (startYear + 2) +
                                        "-" +
                                        (endYear + 2)}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[i].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                    <p class=" px-2 md:px-8 text-leastPara">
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
                                          bind:value={
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .depreciationArray[j]
                                          }
                                          on:keyup={() => {
                                            arrayFunction(i);
                                            if (
                                              !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .depreciationArray[j]
                                              )
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].depreciationArray[j] = null;
                                            }
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].error = "";
                                          }}
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .depreciationArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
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
                                              .allApplicantDetails[i]
                                              .depreciationArray[j]
                                          }
                                          on:keyup={() => {
                                            arrayFunction(i);
                                            if (
                                              !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .depreciationArray[j]
                                              )
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].depreciationArray[j] = null;
                                            }
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].error = "";
                                          }}
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .depreciationArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      {/if}
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[i].depreciationArray[j]}
                                  <span
                                    class="font-Paragraph text-leastPara pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[i]
                                        .depreciationArray[j]
                                    )}</span
                                  >
                                {/if}

                                {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                  <div
                                    class="  text-dangerColor font-Paragraph text-leastPara md:text-subParaFont px-[3rem]"
                                  >
                                    {$applicationData.allApplicantDetails[i]
                                      .error}
                                  </div>
                                {/if}
                              {/each}
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" && $applicationData.allApplicantDetails[i].grossReceiptsArray}
                          {#if $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <label
                                  for="profType"
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.professionType
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- Please select your profession. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.select_profession"
                                  )}
                                </label>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- Banks will require you to provide relevant
                                    certificates or degrees during the loan
                                    application process. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.bank_needs_certificate"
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
                                name=""
                                id="profType"
                                class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .professionType
                                }
                                on:change={() => {
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].professionType;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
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
                                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                                ></div>
                                <p class="font-Paragraph text-leastPara">
                                  <!-- We currently assist advocates practicing in the
                                High Courts or Supreme Court who have been
                                allotted chambers by their respective Bar
                                Associations. If you meet these criteria and
                                have the necessary documents for verification,
                                we would be glad to support you. -->

                                  {$_(
                                    "lap.basic_information_of_applicants.assist_advocates"
                                  )}
                                </p>
                              </div>
                            {/if}
                            <div
                              class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2"
                            >
                              <p
                                class="font-FourthHead text-subPara {inputErrorValue[
                                  i
                                ]?.incomeTaxAvailableThreeFinancialYear
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- If Income Tax Returns are available for last
                                three consecutive financial years? -->
                                {$_(
                                  "lap.basic_information_of_applicants.ITR_available"
                                )}
                              </p>
                            </div>

                            <div
                              class="grid md:grid-cols-2 gap-2 cursor-pointer"
                            >
                              <Radio
                                groupName={String(i) +
                                  "incomeTaxAvailableThreeFinancialYear"}
                                showValue={$_(
                                  "lap.basic_information_of_applicants.yes_ITR_available"
                                )}
                                groupValue="Yes"
                                groupId={String(i) +
                                  "incomeTaxAvailableThreeFinancialYearYes"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .incomeTaxAvailableThreeFinancialYear
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].incomeTaxAvailableOneFinancialYear = false),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].grossReceiptsArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].netProfit = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].maxlengthOfTurnOver = 3);

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .incomeTaxAvailableThreeFinancialYear;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                              />
                              <Radio
                                groupName={String(i) +
                                  "incomeTaxAvailableThreeFinancialYear"}
                                showValue={$_(
                                  "lap.basic_information_of_applicants.no_ITR_available"
                                )}
                                groupValue="No"
                                groupId={String(i) +
                                  "incomeTaxAvailableThreeFinancialYearNo"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .incomeTaxAvailableThreeFinancialYear
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].numberOfDirectorOrApplicant = ""),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].incomeTaxAvailableOneFinancialYear =
                                      false),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].grossReceiptsArray = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].netProfit = []),
                                    ($applicationData.allApplicantDetails[
                                      i
                                    ].maxlengthOfTurnOver = 1);

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .incomeTaxAvailableThreeFinancialYear;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                              />
                            </div>
                            {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "No"}
                              <div
                                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                              >
                                <div
                                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                                ></div>

                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- We regret to inform you that we are currently
                                  unable to proceed with your request due to our
                                  service constraints. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.regret_msg"
                                  )}
                                </p>

                                <br />
                              </div>
                            {/if}
                          {:else}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <label
                                  for="profType"
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.professionType
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- Please select your profession. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.select_profession"
                                  )}
                                </label>
                                <span class="font-FourthHead text-leastPara">
                                  <!-- Banks will require you to provide relevant
                                  certificates or degrees during the loan
                                  application process. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.bank_needs_certificate"
                                  )}</span
                                >
                              </div>
                              <select
                                name=""
                                id="profType"
                                class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .professionType
                                }
                                on:change={() => {
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].professionType;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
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
                                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                                ></div>
                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- We currently assist advocates practicing in the
                                High Courts or Supreme Court who have been
                                allotted chambers by their respective Bar
                                Associations. If you meet these criteria and
                                have the necessary documents for verification,
                                we would be glad to support you. -->

                                  {$_(
                                    "lap.basic_information_of_applicants.assist_advocates"
                                  )}
                                </p>
                              </div>
                            {/if}
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableOneFinancialYear || $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Having name on the property papers"}
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.grossReceiptsArray
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <!-- What was the Gross Receipts in the last
                                    financial year? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.gross_receipt"
                                    )}
                                  {:else}
                                    <!-- What were the Gross Receipts in the last
                                    three financial years? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.gross_receipt_last_years"
                                    )}
                                  {/if}
                                </p>
                              </div>
                            </div>
                            <div class="flex flex-col gap-4 mt-[2rem] relative">
                              {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                                <div
                                  class="absolute h-full bg-btnBg top-0 left-0 w-1"
                                ></div>
                                <div
                                  class="py-1 font-FourthHead text-subPara ml-2 px-2"
                                >
                                  {#if $applicationData.allApplicantDetails[i].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <p class=" px-2">
                                      {"FY" +
                                        " " +
                                        (startYear + 2) +
                                        "-" +
                                        (endYear + 2)}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[i].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                    <p class=" px-2">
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
                                          bind:value={
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .grossReceiptsArray[j]
                                          }
                                          on:keyup={() => {
                                            arrayFunction(i);
                                            if (
                                              !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .grossReceiptsArray[j]
                                              )
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].grossReceiptsArray[j] = null;
                                            }
                                          }}
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .grossReceiptsArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      {:else if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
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
                                              .allApplicantDetails[i]
                                              .grossReceiptsArray[j]
                                          }
                                          on:keyup={() => {
                                            arrayFunction(i);
                                            if (
                                              !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .grossReceiptsArray[j]
                                              )
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].grossReceiptsArray[j] = null;
                                            }
                                          }}
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .grossReceiptsArray;

                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      {/if}
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[i].grossReceiptsArray[j]}
                                  <span
                                    class="font-Paragraph text-leastPara pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[i]
                                        .grossReceiptsArray[j]
                                    )}</span
                                  >
                                {/if}
                              {/each}
                            </div>
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.netProfit
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <!-- What was the Net Profit in the last
                                    financial year? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.net_profit"
                                    )}
                                  {:else}
                                    <!-- What were the Net Profits for the last three
                                    financial years? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.net_profit_last_years"
                                    )}
                                  {/if}
                                </p>
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.if_decr_in_profit"
                                    )}
                                  </p>
                                {/if}
                              </div>
                            </div>
                            <div class="flex flex-col gap-4 mt-[2rem] relative">
                              {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                                <div
                                  class="absolute h-full bg-btnBg top-0 left-0 w-1"
                                ></div>
                                <div
                                  class="py-1 font-FourthHead text-subPara ml-2 px-2"
                                >
                                  {#if $applicationData.allApplicantDetails[i].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                    <p class=" px-2 md:px-8 text-sm">
                                      {"FY" +
                                        " " +
                                        (startYear + 2) +
                                        "-" +
                                        (endYear + 2)}
                                    </p>
                                  {:else if $applicationData.allApplicantDetails[i].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                    <p class=" px-2 md:px-8 text-sm">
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
                                          on:keyup={() => arrayFunction(i)}
                                          bind:value={
                                            $applicationData
                                              .allApplicantDetails[i].netProfit[
                                              j
                                            ]
                                          }
                                          on:keyup={() => {
                                            arrayFunction(i);
                                            if (
                                              !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .netProfit[j]
                                              )
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].netProfit[j] = null;
                                            }
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].error = "";
                                          }}
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .netProfit;

                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                              .allApplicantDetails[i].netProfit[
                                              j
                                            ]
                                          }
                                          on:keyup={() => {
                                            arrayFunction(i);
                                            if (
                                              !/^-?\d{1,12}$/.test(
                                                $applicationData
                                                  .allApplicantDetails[i]
                                                  .netProfit[j]
                                              )
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].netProfit[j] = null;
                                            }
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].error = "";
                                          }}
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .netProfit;

                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      {/if}
                                    </div>
                                  </div>
                                </div>
                                {#if $applicationData.allApplicantDetails[i].netProfit[j]}
                                  <span
                                    class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[i]
                                        .netProfit[j]
                                    )}</span
                                  >
                                {/if}
                                {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                  <div
                                    class="text-dangerColor font-Paragraph text-leastPara px-[3rem]"
                                  >
                                    {$applicationData.allApplicantDetails[i]
                                      .error}
                                  </div>
                                {/if}
                              {/each}
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Others)" && $applicationData.allApplicantDetails[i].profitArray}
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara {inputErrorValue[
                                  i
                                ]?.profitArray
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What were the Net Profits for the last three
                                    financial years? -->
                                {$_(
                                  "lap.basic_information_of_applicants.net_profit_last_years"
                                )}
                              </p>
                              <p class="font-Paragraph text-leastPara italic">
                                <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                {$_(
                                  "lap.basic_information_of_applicants.if_decr_in_profit"
                                )}
                              </p>
                            </div>
                          </div>
                          <div class="flex flex-col gap-4 mt-[2rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1font-FourthHead text-subPara ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[i].profitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                        $applicationData.allApplicantDetails[i]
                                          .profitArray[j]
                                      }
                                      on:keyup={() => {
                                        arrayFunction(i);
                                        if (
                                          !/^-?\d{1,12}$/.test(
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .profitArray[j]
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].profitArray[j] = null;
                                        }
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].error = "";
                                      }}
                                      on:input={() => {
                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i].profitArray;
                                          delete inputErrorValue[i]
                                            .monthlyIncome;
                                          delete inputErrorValue[i].fixedSalary;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                      }}
                                      on:change={() => handleBlur(i)}
                                      class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[i].profitArray[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .profitArray[j]
                                  )}</span
                                >
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                <div
                                  class="text-dangerColor font-Paragraph text-leastPara px-[3rem]"
                                >
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Government)" || $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)" || $applicationData.allApplicantDetails[i].EmploymentType == "Pensioner"}
                          <div
                            class="grid md:grid-cols-2 md:gap-3 gap-[3rem] md:mt-[5rem] mt-[3rem]"
                          >
                            <div>
                              <div class="flex flex-col gap-4">
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara {inputErrorValue[
                                      i
                                    ]?.grossIncome
                                      ? 'text-dangerColor'
                                      : 'text-black'} "
                                  >
                                    <!-- What is the monthly <span
                                      class="text-gray-400"
                                      >gross
                                    </span> income? -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.what_is_monthly_gross"
                                    )}
                                  </p>

                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- Gross income is your total monthly earnings <span
                                      class="font-FourthHead"
                                    >
                                      before deductions</span
                                    > (tax, PF, NPS etc). A few banks use it to assess
                                    your loan eligibility. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.gross_is_before_tax"
                                    )}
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
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i].grossIncome;
                                        delete inputErrorValue[i]
                                          .totalGrossIncome;
                                        inputErrorValue = [...inputErrorValue];
                                      }

                                      arrayFunction(i);
                                    }}
                                    class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>
                              <div
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                              >
                                {#if $applicationData.allApplicantDetails[i]?.grossIncomeError}
                                  <span class=" text-dangerColor text-xs"
                                    >{$applicationData.allApplicantDetails[i]
                                      ?.grossIncomeError}</span
                                  >
                                {:else if $applicationData.allApplicantDetails[i].grossIncome}
                                  <span class="font-Paragraph text-leastPara"
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[i]
                                        .grossIncome
                                    )}</span
                                  >
                                {/if}
                              </div>
                            </div>
                            <div>
                              <div class="flex flex-col gap-4">
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara ml-2 {inputErrorValue[
                                      i
                                    ]?.fixedSalary
                                      ? 'text-dangerColor'
                                      : 'text-black'} "
                                  >
                                    <!-- What is the monthly <span class=\"text-gray-400\">net </span> income? -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.monthly_net"
                                    )}
                                  </p>
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- Net income is your monthly earnings <span
                                    class="font-FourthHead"
                                  >
                                    after deductions</span
                                  >(tax, PF, NPS etc). It is the amount you
                                  receive in your bank account as salary. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.what_is_monthly_net"
                                    )}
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
                                    placeholder="Enter fixed monthly salary"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .fixedSalary
                                    }
                                    on:input={() => {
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
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i].fixedSalary;
                                        delete inputErrorValue[i].monthlyIncome;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                      arrayFunction(i);
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].error = "";
                                      grossIncomeValidate(i);
                                    }}
                                    on:change={() => handleBlur(i)}
                                    class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>
                              <div
                                class="font-Paragraph text-leastPara pl-[3rem]"
                              >
                                {#if $applicationData.allApplicantDetails[i].error}
                                  <p class=" text-dangerColor text-leastPara">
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

                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara {inputErrorValue[
                                  i
                                ]?.monthlyOtherIncome
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What's the additional monthly income from
                                bonuses, incentives, and rental earnings? -->
                                {$_(
                                  "lap.basic_information_of_applicants.additional_monthly_income"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- This includes the average monthly bonus
                                  received in the latest financial year (total
                                  bonus divided by 12) and the average monthly
                                  incentive received in the latest 6 months
                                  (total incentive divided by 6). <br />
                                  You will need to submit a valid rent agreement
                                  and the rent amount should be reflected in your
                                  bank statement. Enter zero (0) if there is no additional
                                  income. -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.monthly_avg_bonus"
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
                                on:wheel={(event) => event.currentTarget.blur()}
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
                                on:input={() => {
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i]
                                      .monthlyOtherIncome;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                      {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                        <div class="flex mt-[2rem] flex-col gap-4">
                          <p
                            class="font-FourthHead text-subPara {inputErrorValue[
                              i
                            ]?.monthlyIncome
                              ? 'text-dangerColor'
                              : 'text-black'}"
                          >
                            What's the monthly income ?
                          </p>

                          <div class="w-full relative">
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
                                placeholder="Enter average monthly income"
                                bind:value={
                                  $applicationData.allApplicantDetails[i]
                                    .monthlyIncome
                                }
                                on:input={() => {
                                  delete $applicationData.allApplicantDetails[i]
                                    .incomeError;
                                  if (
                                    !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                      $applicationData.allApplicantDetails[i]
                                        .monthlyIncome
                                    )
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].monthlyIncome = null;
                                  }
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].monthlyIncome;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                on:change={() => {
                                  if (
                                    $applicationData.allApplicantDetails[i]
                                      .monthlyIncome < 35000
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].incomeError =
                                      "Please enter the monthly income more than equal to 35,000";
                                  }
                                }}
                                class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>
                          {#if $applicationData.allApplicantDetails[i].monthlyIncome && (!$applicationData.allApplicantDetails[i].incomeError || $applicationData.allApplicantDetails[i].incomeError == "")}
                            <span
                              class="font-Paragraph text-leastPara px-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i]
                                  .monthlyIncome
                              )}</span
                            >
                          {:else if $applicationData.allApplicantDetails[i].incomeError}
                            <div
                              class="text-dangerColor font-Paragraph text-leastPara px-[3rem]"
                            >
                              {$applicationData.allApplicantDetails[i]
                                .incomeError}
                            </div>
                          {/if}
                        </div>
                        {#if $applicationData.allApplicantDetails[i].monthlyIncome >= 35000}
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara {inputErrorValue[
                                  i
                                ]?.totalEMIs
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What are the monthly EMIs being paid from
                                    the account of -->
                                {$_(
                                  "lap.basic_information_of_applicants.monthly_emi"
                                )}
                                {$applicationData.allApplicantDetails[i].title}
                                {$applicationData.allApplicantDetails[i]
                                  .fullNameOfApplicant}?
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- Please enter total amount of EMIs (Home
                                      Loan, Auto Loan, Personal Loan, Credit
                                      Card Loan etc). Do not include EMI's of
                                      the loans where remaining tenure is <span
                                        class="underline"
                                      >
                                        less than 12 months</span
                                      >
                                      or you can close the loan
                                      <span class="underline">
                                        before disbursement</span
                                      >
                                      of the loan you are going to apply for. -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.total_sum_emi"
                                  )}
                                  <br />
                                  {#if $applicationData.LoanType != "New Loan"}
                                    <!-- and <span class=" underline"
                                          >exclude</span
                                        >
                                        the amount currently being paid for the  -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.exclude_curr_emi"
                                    )}
                                    {$applicationData.LoanName}
                                    EMI.
                                  {:else}
                                    <!-- Enter zero (0) if there is no EMI. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.enter_zero"
                                    )}
                                  {/if}
                                  hello Income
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
                                    .totalEMIs
                                }
                                on:input={() => {
                                  if (
                                    $applicationData.allApplicantDetails[i]
                                      .totalEMIs >
                                    $applicationData.allApplicantDetails[i]
                                      .monthlyIncome *
                                      0.9
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].totalEMIs = Math.round(
                                      $applicationData.allApplicantDetails[i]
                                        .monthlyIncome * 0.9
                                    );
                                  } else if (
                                    $applicationData.allApplicantDetails[i]
                                      .totalEMIs < 0
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].totalEMIs = 0;
                                  }
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].totalEMIs;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>
                          {#if $applicationData.allApplicantDetails[i].totalEMIs}
                            <span
                              class="font-Paragraph text-leastPara px-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i]
                                  .totalEMIs
                              )}</span
                            >
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].totalEMIs >= 0}
                          <div
                            class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara {inputErrorValue[
                                  i
                                ]?.creditScore
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What's the Credit Score? -->
                                {$_(
                                  "lap.basic_information_of_applicants.credit_score"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- The credit score is a crucial factor that
                                    lenders consider to determine your
                                    creditworthiness. A higher credit score is
                                    essential for securing more favorable loan
                                    terms and interest rates, directly
                                    influencing loan eligibility and approval. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.desc_credit_score"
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
                              class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .creditScore
                              }
                              on:change={() => {
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].creditScore;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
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
                      {#if $applicationData.allApplicantDetails[i].EmploymentType != "Select Employment Type" && $applicationData.allApplicantDetails[i].RelationWithPrimary != "Select Your Relationship With Primary Applicant" && $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                        {#if $applicationData.allApplicantDetails[i].fixedSalary || $applicationData.allApplicantDetails[i].EmploymentType == "Unemployed" || $applicationData.allApplicantDetails[i].EmploymentType == "Home-maker"}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara {inputErrorValue[
                                  i
                                ]?.ODRunning
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- Have you availed any unsecured Over Draft (OD)
                                  facility? -->
                                {$_(
                                  "lap.basic_information_of_applicants.any_od"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- When you opt for an unsecured OD facility, you
                                are charged interest solely on the amount
                                utilized. However, this is considered a
                                financial obligation when applying for loans.
                                The rationale behind this classification is that
                                you have the flexibility to use the entire
                                approved amount at any given time, potentially
                                converting it into a personal loan. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.od_desc"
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
                              class="grid md:grid-cols-2 gap-2 cursor-pointer"
                            >
                              <Radio
                                groupName={String(i) + "ODRunning"}
                                groupValue="Yes"
                                groupId={String(i) + "ODRunningYes"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .ODRunning
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].ODfacilityBank = "Select bank name"),
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].otherMonthlyEMI;
                                  delete $applicationData.allApplicantDetails[i]
                                    .OdTenure,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODLimit,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODROI;

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].ODRunning;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                  arrayFunction(i);
                                }}
                              />
                              <Radio
                                groupName={String(i) + "ODRunning"}
                                groupValue="No"
                                groupId={String(i) + "ODRunningNo"}
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .ODRunning
                                }
                                onClick={() => {
                                  delete $applicationData.allApplicantDetails[i]
                                    .ODfacilityBank,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].OdTenure,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODLimit,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODROI;
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].ODRunning;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                onChange={() => arrayFunction(i)}
                              />
                            </div>
                          </div>

                          {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.ODfacilityBank
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- Select the lender from where you have
                                    availed the OD facility. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.select_lender"
                                  )}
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
                                  on:change={() => {
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].ODfacilityBank;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
                                  class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                >
                                  <option
                                    value="Select bank name"
                                    selected
                                    disabled>Select bank name</option
                                  >
                                  {#each Banks as bank}
                                    <option value={bank}>{bank}</option>
                                  {/each}
                                </select>
                              </div>
                            </div>

                            {#if $applicationData.allApplicantDetails[i]?.ODfacilityBank != "Select bank name"}
                              <div class="sm:flex gap-4">
                                <div class="w-full">
                                  <div
                                    class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara
                                    {inputErrorValue[i]?.OdTenure
                                          ? 'text-dangerColor'
                                          : 'text-black'}
                                    "
                                      >
                                        <!-- What is the tenure of OD<span
                                            class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont px-2 opacity-70"
                                            >(in Months)</span
                                          > -->
                                        {@html $_(
                                          "lap.basic_information_of_applicants.od_tenure"
                                        )}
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
                                          class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                          bind:value={
                                            $applicationData
                                              .allApplicantDetails[i].OdTenure
                                          }
                                          on:input={() => {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODLimit = undefined;
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].CreditCardLimit = undefined;
                                            delete $applicationData
                                              .allApplicantDetails[i]
                                              ?.creditScore;
                                            if (
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .OdTenure > 120
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].OdTenure = 120;
                                            } else if (
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .OdTenure < 0
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].OdTenure = undefined;
                                            }
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .OdTenure;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                            arrayFunction(i);
                                          }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div class="w-full">
                                  <div
                                    class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara
                                    {inputErrorValue[i]?.ODROI
                                          ? 'text-dangerColor'
                                          : 'text-black'}
                                    "
                                      >
                                        <!-- Enter your OD rate of Interest (ROI). -->
                                        {$_(
                                          "lap.basic_information_of_applicants.enter_od_rate"
                                        )}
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODROI
                                        }
                                        class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        on:input={() => {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit = undefined;
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit = undefined;
                                          delete $applicationData
                                            .allApplicantDetails[i]
                                            ?.creditScore;
                                          if (
                                            $applicationData
                                              .allApplicantDetails[i].ODROI > 25
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODROI = 25;
                                          } else if (
                                            $applicationData
                                              .allApplicantDetails[i].ODROI < 0
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODROI = undefined;
                                          }
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].ODROI;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                          arrayFunction(i);
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[i].ODROI && $applicationData.allApplicantDetails[i].OdTenure}
                                <div
                                  class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p
                                      class="font-FourthHead text-subPara
                                  {inputErrorValue[i]?.ODLimit
                                        ? 'text-dangerColor'
                                        : 'text-black'}
                                  "
                                    >
                                      <!-- Enter your OD limit. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.enter_od_limit"
                                      )}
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
                                      placeholder="Enter your OD limit"
                                      bind:value={
                                        $applicationData.allApplicantDetails[i]
                                          .ODLimit
                                      }
                                      class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      on:input={() => {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].CreditCardLimit = undefined;
                                        delete $applicationData
                                          .allApplicantDetails[i]?.creditScore;
                                        delete $applicationData
                                          .allApplicantDetails[i]
                                          .errorOfODlimit;
                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i].ODLimit;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                        arrayFunction(i);

                                        if (
                                          !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                            $applicationData
                                              .allApplicantDetails[i].ODLimit
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit = null;
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].ODLimit}
                                <span
                                  class="font-Paragraph text-leastPara pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .ODLimit
                                  )}</span
                                >
                              {/if}
                            {/if}
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].ODLimit > 0 && $applicationData.allApplicantDetails[i].RelationWithPrimary != "Spouse" && ($applicationData.allApplicantDetails[i].EmploymentType == "Unemployed" || $applicationData.allApplicantDetails[i].EmploymentType == "Home-maker")}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                              ></div>

                              <p class="font-Paragraph text-leastPara">
                                <!-- <span class="font-HeadingBold text-yellow-500"
                                  >Important!</span
                                >
                                <br />Please be informed that the OD of
                                "Unemployed" or "Home Maker" profiles, will be
                                considered as the EMIs of Primary Applicant.
                                <br />
                                Thus, Eligibility and Affordability will be considered
                                accordingly. -->
                                {@html $_(
                                  "lap.basic_information_of_applicants.important_msg"
                                )}
                              </p>
                            </div>
                          {/if}

                          {#if $applicationData.allApplicantDetails[i].ODRunning == "No" || $applicationData.allApplicantDetails[i].ODLimit >= 0}
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara {inputErrorValue[
                                    i
                                  ]?.otherMonthlyEMI
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- What are the monthly EMIs being paid from
                                    the account of -->
                                  {$_(
                                    "lap.basic_information_of_applicants.monthly_emi"
                                  )}
                                  {$applicationData.allApplicantDetails[i]
                                    .title}
                                  {$applicationData.allApplicantDetails[i]
                                    .fullNameOfApplicant}?
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- Please enter total amount of EMIs (Home
                                      Loan, Auto Loan, Personal Loan, Credit
                                      Card Loan etc). Do not include EMI's of
                                      the loans where remaining tenure is <span
                                        class="underline"
                                      >
                                        less than 12 months</span
                                      >
                                      or you can close the loan
                                      <span class="underline">
                                        before disbursement</span
                                      >
                                      of the loan you are going to apply for. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.total_sum_emi"
                                    )}
                                    <br />
                                    {#if $applicationData.LoanType != "New Loan"}
                                      <!-- and <span class=" underline"
                                          >exclude</span
                                        >
                                        the amount currently being paid for the  -->
                                      {@html $_(
                                        "lap.basic_information_of_applicants.exclude_curr_emi"
                                      )}
                                      {$applicationData.LoanName}
                                      EMI.
                                    {:else}
                                      <!-- Enter zero (0) if there is no EMI. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.enter_zero"
                                      )}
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
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder="Enter total EMIs"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .otherMonthlyEMI
                                  }
                                  on:input={() => {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].CreditCardLimit = undefined;
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ]?.creditScore;
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].IsCurrentEMIIncluded;

                                    if (
                                      $applicationData.allApplicantDetails[i]
                                        .otherMonthlyEMI >
                                      $applicationData.allApplicantDetails[i]
                                        .fixedSalary *
                                        0.9
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].otherMonthlyEMI =
                                        $applicationData.allApplicantDetails[i]
                                          .fixedSalary * 0.9;
                                    } else if (
                                      $applicationData.allApplicantDetails[i]
                                        .otherMonthlyEMI < 0
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].otherMonthlyEMI = 0;
                                    }
                                    arrayFunction(i);

                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].otherMonthlyEMI,
                                        delete inputErrorValue[i].totalEMIs;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
                                  class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[i].otherMonthlyEMI}
                              <span
                                class="font-Paragraph text-leastPara pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[i]
                                    .otherMonthlyEMI
                                )}</span
                              >
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].otherMonthlyEMI > 0 && $applicationData.allApplicantDetails[i].RelationWithPrimary != "Spouse" && ($applicationData.allApplicantDetails[i].EmploymentType == "Unemployed" || $applicationData.allApplicantDetails[i].EmploymentType == "Home-maker") && $applicationData.tellUsApplying != "Couple"}
                              <div
                                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                              >
                                <div
                                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                                ></div>

                                <p class="font-Paragraph text-leastPara italic">
                                  <!-- <span class="font-HeadingBold text-yellow-500"
                                  >Important!</span
                                >
                                <br />Please be informed that the OD of
                                "Unemployed" or "Home Maker" profiles, will be
                                considered as the EMIs of Primary Applicant.
                                <br />
                                Thus, Eligibility and Affordability will be considered
                                accordingly. -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.important_msg"
                                  )}
                                </p>
                              </div>
                            {/if}
                            <!-- <div></div> -->
                            {#if $applicationData.allApplicantDetails[i].otherMonthlyEMI >= 0}
                              <div
                                class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subParat {inputErrorValue[
                                      i
                                    ]?.CreditCardLimit
                                      ? 'text-dangerColor'
                                      : 'text-black'}"
                                  >
                                    <!-- What is the combined limit of all the credit
                                    cards issued in the name of  -->
                                    {$_(
                                      "lap.basic_information_of_applicants.what_is_combined_limit"
                                    )}
                                    {$applicationData.allApplicantDetails[i]
                                      .title}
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
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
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
                                      delete $applicationData
                                        .allApplicantDetails[i].creditScore;

                                      if (
                                        !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit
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
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i]
                                          .CreditCardLimit;
                                        inputErrorValue = [...inputErrorValue];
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

                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- Please verify the limits of all the active
                                      credit cards as the entered value seems
                                      wrong. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.verify_limits"
                                    )}
                                  </p>
                                </div>
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].CreditCardLimit >= 25000 && !$applicationData.allApplicantDetails[i].CreditCardLimitMsg}
                                <div
                                  class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p class="font-FourthHead text-subPara">
                                      <!-- What is the combined outstanding balance
                                      on these cards? -->
                                      {$_(
                                        "lap.basic_information_of_applicants.combined_balance"
                                      )}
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
                                        delete $applicationData
                                          .allApplicantDetails[i]
                                          .CreditCardUtilizationMsg;
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].agreeOfCreditLimit = false;
                                        delete $applicationData
                                          .allApplicantDetails[i].creditScore;

                                        delete $applicationData
                                          .allApplicantDetails[i]
                                          .agreeOfCreditLimit;
                                        if (
                                          !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .CreditCardUtilization
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardUtilization = null;
                                        }
                                      }}
                                      class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      on:change={() => {
                                        if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardUtilization >=
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit *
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

                                  <p
                                    class="font-Paragraph text-leastPara italic"
                                  >
                                    <!-- Since your "Credit Utilization Ratio"
                                      (CUR) over 40%, Lenders will request you
                                      to pay-off some or all of your outstanding
                                      balances or they will reduce your Loan
                                      Eligibility.
                                      <br />
                                      <br />
                                      Further, we suggest you to close all the unused
                                      credit cards as well as reduce the outstanding
                                      balances within 10% of the card limits before
                                      submitting you loan application. These credit
                                      cards are considered as short term loans and
                                      will affect your eligibility severly. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.credit_utilization_ratio"
                                    )}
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].agreeOfCreditLimit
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
                            {#if $applicationData.allApplicantDetails[i].agreeOfCreditLimit && $applicationData.allApplicantDetails[i].CreditCardLimit >= 0}
                              <div
                                class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                              >
                                <div class="flex flex-col gap-2">
                                  <p class="font-FourthHead text-subPara">
                                    <!-- What's the Credit Score? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.credit_score"
                                    )}
                                  </p>
                                  <div class="flex gap-2 relative">
                                    <p
                                      class="font-Paragraph text-leastPara italic"
                                    >
                                      <!-- The credit score is a crucial factor that
                                    lenders consider to determine your
                                    creditworthiness. A higher credit score is
                                    essential for securing more favorable loan
                                    terms and interest rates, directly
                                    influencing loan eligibility and approval. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.desc_credit_score"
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
                  <hr />
                {/if}
              </div>
            {/each}
          </div>
          <div>
            {#if $applicationData.tellUsApplying != "Company (Non-individual entity)" && validatedList.success && $applicationData.selectedDuplicateRelationship == false && !checkError}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)" && listSchemaOfCompany.success && listSchemaOfDirector.success}
              <NavigationButton bind:loaderValue />
            {:else}
              <div
                class="flex flex-row w-full py-[1.5rem] justify-between gap-4"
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
                  }}>{$_("back_btn")}</button
                >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={checkInputValue}>{$_("next_btn")}</button
                >
                <!-- </div> -->
              </div>
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 pt-[2rem] justify-center mx-auto">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col flex-start w-full">
          <h2
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("lap.basic_information_of_applicants.title")}
          </h2>

          {#each $applicationData.allApplicantDetails as applicant, i}
            <div class="w-full mx-auto mt-[2rem]">
              {#if i == 0}
                {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                  <details class="group divide-gray-100 divide-y" open>
                    <summary
                      class="flex cursor-pointer list-none items-center justify-between py-4"
                    >
                      {#if inputErrorValue?.length > 0}
                        <div class="flex gap-4">
                          <div
                            class="font-HeadingBold text-subHeadingForm lg:text-subHeading Form-md bg-btnBg py-1 px-3 rounded-md {findErrorsByIndex(
                              inputErrorValue,
                              i
                            )
                              ? 'text-dangerColor'
                              : 'text-black'}"
                          >
                            {#if $applicationData.allApplicantDetails[i].fullNameOfApplicant}
                              <!-- Primary Applicant -  -->
                              {$_(
                                "lap.basic_information_of_applicants.primary"
                              )}
                              {$applicationData.allApplicantDetails[i].title}
                              {$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}
                              {findErrorsByIndex(inputErrorValue, i)
                                ? "Incomplete"
                                : ""}
                            {/if}
                          </div>
                        </div>
                      {:else}
                        <div class="flex gap-4">
                          <div
                            class="font-HeadingBold text-subHeadingForm lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md"
                          >
                            {#if $applicationData.allApplicantDetails[i].fullNameOfApplicant}
                              - {$applicationData.allApplicantDetails[i].title}
                              {$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}
                            {/if}
                          </div>
                        </div>
                      {/if}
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
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)" && $applicationData.allApplicantDetails[0].depreciationArray}
                        {#if $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
                          <div class="flex mt-[3rem] md:mt-[5rem] flex-col">
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.incomeTaxAvailableThreeFinancialYear
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.ITR_available"
                              )}
                            </p>
                          </div>

                          <div
                            class="flex md:w-full py-3 mt-2 flex-col md:flex-row justify-between gap-2 cursor-pointer"
                          >
                            <Radio
                              groupName={String(i) +
                                "incomeTaxAvailableThreeFinancialYear"}
                              showValue={$_(
                                "lap.basic_information_of_applicants.yes_ITR_available"
                              )}
                              groupValue="Yes"
                              groupId={String(i) +
                                "incomeTaxAvailableThreeFinancialYearYes"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .incomeTaxAvailableThreeFinancialYear
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].incomeTaxAvailableOneFinancialYear = false),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].maxlengthOfTurnOver = 3),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].netProfitArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].error = ""),
                                  ($applicationData.allApplicantDetails[0].depreciationArray =
                                    []);

                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i]
                                    .incomeTaxAvailableThreeFinancialYear;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                            />
                            <Radio
                              groupName={String(i) +
                                "incomeTaxAvailableThreeFinancialYear"}
                              showValue={$_(
                                "lap.basic_information_of_applicants.no_ITR_available"
                              )}
                              groupValue="No"
                              groupId={String(i) +
                                "incomeTaxAvailableThreeFinancialYearNo"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .incomeTaxAvailableThreeFinancialYear
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].numberOfDirectorOrApplicant = ""),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].incomeTaxAvailableOneFinancialYear = false),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].depreciationArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].netProfitArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].error = ""),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].maxlengthOfTurnOver = 1);
                              }}
                            />
                          </div>
                          {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "No"}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                              ></div>

                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- We regret to inform you that we are currently
                                  unable to proceed with your request due to our
                                  service constraints. -->
                                {$_(
                                  "lap.basic_information_of_applicants.regret_msg"
                                )}
                              </p>

                              <br />
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableOneFinancialYear || $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Having name on the property papers"}
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.netProfitArray
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <!-- What was the Net Profit in the last
                                    financial year? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.net_profit"
                                  )}
                                {:else}
                                  <!-- What were the Net Profits for the last three
                                    financial years? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.net_profit_last_years"
                                  )}
                                {/if}
                              </p>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.if_decr_in_profit"
                                  )}
                                </p>
                              {/if}
                            </div>
                          </div>
                          <div class="flex flex-col gap-4 mt-[2rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[0].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY " +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[0].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .netProfitArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .netProfitArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;

                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {/if}
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[0].netProfitArray[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .netProfitArray[j]
                                  )}</span
                                >
                              {/if}
                            {/each}
                          </div>
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.depreciationArray
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What's the sum of "Depreciation" and "Interest
                                  on Loans" as per <span class=" underline"
                                    >profit-loss statement</span
                                  >? -->
                                {@html $_(
                                  "lap.basic_information_of_applicants.sum_of_interest"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- This sum will be included in your
                                    eligibility calculation, as these expenses
                                    are regarded as non-cash. -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.sum_incl_eligibility"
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
                          <div class="flex flex-col gap-2 mt-[2rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>

                              <div
                                class=" font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[0].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[0].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .depreciationArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                          on:input={() => {
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .depreciationArray;
                                              delete inputErrorValue[i]
                                                .monthlyIncome;
                                              delete inputErrorValue[i]
                                                .fixedSalary;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                          on:change={() => handleBlur(i)}
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        />
                                      </div>
                                    {/if}
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[0].depreciationArray[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .depreciationArray[j]
                                  )}</span
                                >
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                <div
                                  class="  text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                                >
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" && $applicationData.allApplicantDetails[0].grossReceiptsArray}
                        {#if $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
                          <div
                            class="flex flex-col gap-4 {$applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" ? 'mt-4':'mt-[3rem] md:mt-[5rem]'}"
                          >
                            <div class="flex flex-col gap-2">
                              <label
                                for="profType"
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.professionType
                                  ? 'text-dangerColor'
                                  : 'text-black'} "
                              >
                                <!-- Please select your profession. -->
                                {$_(
                                  "lap.basic_information_of_applicants.select_profession"
                                )}
                              </label>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- Banks will require you to provide relevant
                                    certificates or degrees during the loan
                                    application process. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.bank_needs_certificate"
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
                              name=""
                              id="profType"
                              class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .professionType
                              }
                              on:change={() => {
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].professionType;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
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
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                              ></div>
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- We currently assist advocates practicing in the
                                High Courts or Supreme Court who have been
                                allotted chambers by their respective Bar
                                Associations. If you meet these criteria and
                                have the necessary documents for verification,
                                we would be glad to support you. -->

                                {$_(
                                  "lap.basic_information_of_applicants.assist_advocates"
                                )}
                              </p>
                            </div>
                          {/if}
                          <div
                            class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2"
                          >
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.incomeTaxAvailableThreeFinancialYear
                                ? 'text-dangerColor'
                                : 'text-black'} "
                            >
                              <!-- If Income Tax Returns are available for last three
                              consecutive financial years? -->
                              {$_(
                                "lap.basic_information_of_applicants.ITR_available"
                              )}
                            </p>
                          </div>

                          <div
                            class="flex md:w-full mt-2 flex-col md:flex-row justify-between gap-2 cursor-pointer"
                          >
                            <Radio
                              groupName={String(i) +
                                "incomeTaxAvailableThreeFinancialYear"}
                              showValue={$_(
                                "lap.basic_information_of_applicants.yes_ITR_available"
                              )}
                              groupValue="Yes"
                              groupId={String(i) +
                                "incomeTaxAvailableThreeFinancialYearYes"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .incomeTaxAvailableThreeFinancialYear
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].incomeTaxAvailableOneFinancialYear = false),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].grossReceiptsArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].netProfit = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].maxlengthOfTurnOver = 3);

                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i]
                                    .incomeTaxAvailableThreeFinancialYear;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                            />
                            <Radio
                              groupName={String(i) +
                                "incomeTaxAvailableThreeFinancialYear"}
                              showValue={$_(
                                "lap.basic_information_of_applicants.no_ITR_available"
                              )}
                              groupValue="No"
                              groupId={String(i) +
                                "incomeTaxAvailableThreeFinancialYearNo"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .incomeTaxAvailableThreeFinancialYear
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].numberOfDirectorOrApplicant = ""),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].incomeTaxAvailableOneFinancialYear = false),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].grossReceiptsArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].netProfit = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].maxlengthOfTurnOver = 1);

                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i]
                                    .incomeTaxAvailableThreeFinancialYear;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                            />
                          </div>
                          {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "No"}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                              ></div>

                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- We regret to inform you that we are currently
                                  unable to proceed with your request due to our
                                  service constraints. -->
                                {$_(
                                  "lap.basic_information_of_applicants.regret_msg"
                                )}
                              </p>

                              <br />
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableOneFinancialYear || $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Having name on the property papers"}
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.grossReceiptsArray
                                  ? 'text-dangerColor'
                                  : 'text-black'} "
                              >
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <!-- What was the Gross Receipts in the last
                                  financial year? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.gross_receipt"
                                  )}
                                {:else}
                                  <!-- What were the Gross Receipts in the last three
                                  financial years? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.gross_receipt_last_years"
                                  )}
                                {/if}
                              </p>
                            </div>
                          </div>
                          <div class="flex flex-col gap-4 mt-[2rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[0].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[0].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .grossReceiptsArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;

                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        class="border outline-none font-HeadingMedium w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .grossReceiptsArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        class="border outline-none font-HeadingMedium w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {/if}
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[0].grossReceiptsArray[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .grossReceiptsArray[j]
                                  )}</span
                                >
                              {/if}
                            {/each}
                          </div>
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.netProfit
                                  ? 'text-dangerColor'
                                  : 'text-black'}  "
                              >
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <!-- What was the Net Profit in the last
                                    financial year? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.net_profit"
                                  )}
                                {:else}
                                  <!-- What were the Net Profits for the last three
                                    financial years? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.net_profit_last_years"
                                  )}
                                {/if}
                              </p>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.if_decr_in_profit"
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

                          <div class="flex flex-col gap-4 mt-[2rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[0].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[0].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].netProfit;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].netProfit;

                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {/if}
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[0].netProfit[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[0]
                                      .netProfit[j]
                                  )}</span
                                >
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                <div
                                  class="  text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                                >
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Others)" && $applicationData.allApplicantDetails[0].profitArray}
                        <div class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.profitArray
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              <!-- What is the net profit in last three financial
                                years? -->
                              {$_(
                                "lap.basic_information_of_applicants.what_is_net_profit"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- If there is any decrease in profit with
                                    respect to it's previous year, bank will
                                    require an explanation. Justifiable reasons
                                    such as business expansion, increased
                                    workforce or machinery, or acquiring new
                                    loans may account for lower profit margins
                                    (up to 25% of last year's profit). Without
                                    adequate explanation, your loan application
                                    may face denial. -->
                                {$_(
                                  "lap.basic_information_of_applicants.if_decr_in_profit"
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
                        <div class="flex flex-col gap-4 mt-[2rem] relative">
                          {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                            <div
                              class="absolute h-full bg-btnBg top-0 left-0 w-1"
                            ></div>
                            <div
                              class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[0].profitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class=" px-2 md:px-8 text-sm">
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
                                        .profitArray[j]
                                    }
                                    on:keyup={() => {
                                      arrayFunction(i);
                                      if (
                                        !/^-?\d{1,12}$/.test(
                                          $applicationData
                                            .allApplicantDetails[0].profitArray[
                                            j
                                          ]
                                        )
                                      ) {
                                        $applicationData.allApplicantDetails[0].profitArray[
                                          j
                                        ] = null;
                                      }
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].error = "";
                                    }}
                                    on:input={() => {
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i].profitArray;
                                        delete inputErrorValue[i].monthlyIncome;
                                        delete inputErrorValue[i].fixedSalary;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                    }}
                                    on:change={() => handleBlur(i)}
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].profitArray[j]}
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .profitArray[j]
                                )}</span
                              >
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                              <div
                                class="  text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                              >
                                {$applicationData.allApplicantDetails[i].error}
                              </div>
                            {/if}
                          {/each}
                        </div>
                      {/if}

                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Government)" || $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)" || $applicationData.allApplicantDetails[i].EmploymentType == "Pensioner"}
                        <div class="grid md:grid-cols-2 gap-6 mt-4 md:h-50">
                          <div
                            class="flex flex-col justify-between items-center"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.grossIncome
                                  ? 'text-dangerColor'
                                  : 'text-black'} "
                              >
                                {@html $_(
                                  "lap.basic_information_of_applicants.what_is_monthly_gross"
                                )}
                              </p>

                              <p class="font-Paragraph text-minParaFont italic">
                                {@html $_(
                                  "lap.basic_information_of_applicants.gross_is_before_tax"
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
                                        $applicationData.allApplicantDetails[i]
                                          .grossIncome
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].grossIncome = null;
                                    }
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].grossIncome;
                                      delete inputErrorValue[i]
                                        .totalGrossIncome;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                    arrayFunction(i);
                                  }}
                                  class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                              <div
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem] absolute"
                              >
                                {#if $applicationData.allApplicantDetails[i]?.grossIncomeError}
                                  <span class="text-xs text-dangerColor"
                                    >{$applicationData.allApplicantDetails[i]
                                      ?.grossIncomeError}</span
                                  >
                                {:else if $applicationData.allApplicantDetails[0].grossIncome}
                                  <span class=" "
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[0]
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
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont tracking-wide {inputErrorValue[
                                  i
                                ]?.fixedSalary
                                  ? 'text-dangerColor'
                                  : 'text-black'} "
                              >
                                {@html $_(
                                  "lap.basic_information_of_applicants.monthly_net"
                                )}
                              </p>
                              <p class="font-Paragraph text-minParaFont italic">
                                {@html $_(
                                  "lap.basic_information_of_applicants.what_is_monthly_net"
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
                                        $applicationData.allApplicantDetails[i]
                                          .fixedSalary
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].fixedSalary = null;
                                    }
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].fixedSalary;
                                      delete inputErrorValue[i].monthlyIncome;

                                      inputErrorValue = [...inputErrorValue];
                                    }
                                    arrayFunction(i);
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                              <div
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem] absolute"
                              >
                                {#if $applicationData.allApplicantDetails[i].error}
                                  <p class="text-dangerColor text-xs">
                                    {$applicationData.allApplicantDetails[i]
                                      .error}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[0].fixedSalary}
                                  <span class=""
                                    >{toWords.convert(
                                      $applicationData.allApplicantDetails[0]
                                        .fixedSalary
                                    )}</span
                                  >
                                {/if}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.monthlyOtherIncome
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.additional_monthly_income"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                {@html $_(
                                  "lap.basic_information_of_applicants.monthly_avg_bonus"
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
                              on:wheel={(event) => event.currentTarget.blur()}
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
                              on:input={() => {
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].monthlyOtherIncome;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                              class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            />
                          </div>
                          <div
                            class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem] absolute"
                          >
                            {#if $applicationData.allApplicantDetails[i].monthlyOtherIncome}
                              <span class=""
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[i]
                                    .monthlyOtherIncome
                                )}</span
                              >
                            {/if}
                          </div>
                        </div>
                      {/if}

                      {#if ($applicationData.allApplicantDetails[i].fixedSalary || $applicationData.allApplicantDetails[i].depreciationArray || $applicationData.allApplicantDetails[i].grossReceiptsArray || $applicationData.allApplicantDetails[i].profitArray) && $applicationData.allApplicantDetails[i].EmploymentType != "Select Employment Type"}
                        {#if $applicationData.allApplicantDetails[i].fixedSalary}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.ODRunning
                                  ? 'text-dangerColor'
                                  : 'text-black'} "
                              >
                                {$_(
                                  "lap.basic_information_of_applicants.any_od"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  {$_(
                                    "lap.basic_information_of_applicants.od_desc"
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
                              class="grid md:grid-cols-2 gap-2 cursor-pointer"
                            >
                              <Radio
                                groupName="ODRunning"
                                showValue={$_(
                                  "lap.basic_information_of_applicants.yes_od_running"
                                )}
                                groupValue="Yes"
                                groupId="ODRunningYes"
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .ODRunning
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].ODfacilityBank = "Select bank name"),
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].otherMonthlyEMI;
                                  delete $applicationData.allApplicantDetails[i]
                                    .OdTenure,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODLimit,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODROI;

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].ODRunning;
                                    inputErrorValue = [...inputErrorValue];
                                  }

                                  arrayFunction(i);
                                }}
                              />
                              <Radio
                                groupName="ODRunning"
                                showValue={$_(
                                  "lap.basic_information_of_applicants.no_od_running"
                                )}
                                groupValue="No"
                                groupId="ODRunningNo"
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .ODRunning
                                }
                                onClick={() => {
                                  delete $applicationData.allApplicantDetails[i]
                                    .ODfacilityBank,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].OdTenure,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODLimit,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODROI;
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].ODRunning;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                onChange={() => arrayFunction(i)}
                              />
                            </div>
                          </div>

                          {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.ODfacilityBank
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- Select the lender from where you have
                                    availed the OD facility. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.select_lender"
                                  )}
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
                                  on:change={() => {
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].ODfacilityBank;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
                                  class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                >
                                  <option
                                    value="Select bank name"
                                    selected
                                    disabled>Select bank name</option
                                  >
                                  {#each Banks as bank}
                                    <option value={bank}>{bank}</option>
                                  {/each}
                                </select>
                              </div>
                            </div>

                            {#if $applicationData.allApplicantDetails[i]?.ODfacilityBank != "Select bank name"}
                              <div class="sm:flex gap-4">
                                <div class="w-full">
                                  <div
                                    class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                          i
                                        ]?.OdTenure
                                          ? 'text-dangerColor'
                                          : 'text-black'}"
                                      >
                                        <!-- What is the tenure of OD<span
                                            class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont px-2 opacity-70"
                                            >(in Months)</span
                                          > -->
                                        {@html $_(
                                          "lap.basic_information_of_applicants.od_tenure"
                                        )}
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
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                          bind:value={
                                            $applicationData
                                              .allApplicantDetails[i].OdTenure
                                          }
                                          on:input={() => {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODLimit = undefined;
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].CreditCardLimit = undefined;
                                            delete $applicationData
                                              .allApplicantDetails[i]
                                              ?.creditScore;
                                            if (
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .OdTenure > 120
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].OdTenure = 120;
                                            } else if (
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .OdTenure < 0
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].OdTenure = undefined;
                                            } else {
                                              arrayFunction(i);
                                            }
                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .OdTenure;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div class="w-full">
                                  <div
                                    class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                          i
                                        ]?.ODROI
                                          ? 'text-dangerColor'
                                          : 'text-black'}"
                                      >
                                        <!-- Enter your OD rate of Interest (ROI). -->
                                        {$_(
                                          "lap.basic_information_of_applicants.enter_od_rate"
                                        )}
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODROI
                                        }
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        on:input={() => {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit = undefined;
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit = undefined;
                                          delete $applicationData
                                            .allApplicantDetails[i]
                                            ?.creditScore;
                                          if (
                                            $applicationData
                                              .allApplicantDetails[i].ODROI > 25
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODROI = 25;
                                          } else if (
                                            $applicationData
                                              .allApplicantDetails[i].ODROI < 0
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODROI = undefined;
                                          } else {
                                            arrayFunction(i);
                                          }
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].ODROI;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[i].ODROI && $applicationData.allApplicantDetails[i].OdTenure}
                                <div
                                  class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p
                                      class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                        i
                                      ]?.ODLimit
                                        ? 'text-dangerColor'
                                        : 'text-black'}"
                                    >
                                      <!-- Enter your OD limit. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.enter_od_limit"
                                      )}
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
                                      placeholder="Enter your OD limit"
                                      bind:value={
                                        $applicationData.allApplicantDetails[i]
                                          .ODLimit
                                      }
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      on:input={() => {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].CreditCardLimit = undefined;
                                        delete $applicationData
                                          .allApplicantDetails[i]?.creditScore;
                                        delete $applicationData
                                          .allApplicantDetails[i]
                                          .errorOfODlimit;
                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i].ODLimit;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                        arrayFunction(i);
                                        if (
                                          !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                            $applicationData
                                              .allApplicantDetails[i].ODLimit
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit = null;
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].ODLimit}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .ODLimit
                                  )}</span
                                >
                              {/if}
                            {/if}
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].ODRunning == "No" || $applicationData.allApplicantDetails[i].ODLimit >= 0}
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.otherMonthlyEMI
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- What are the monthly EMIs being paid from
                                    the account of -->
                                  {$_(
                                    "lap.basic_information_of_applicants.monthly_emi"
                                  )}
                                  {$applicationData.allApplicantDetails[i]
                                    .title}
                                  {$applicationData.allApplicantDetails[i]
                                    .fullNameOfApplicant}?
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- Please enter total amount of EMIs (Home
                                      Loan, Auto Loan, Personal Loan, Credit
                                      Card Loan etc). Do not include EMI's of
                                      the loans where remaining tenure is <span
                                        class="underline"
                                      >
                                        less than 12 months</span
                                      >
                                      or you can close the loan
                                      <span class="underline">
                                        before disbursement</span
                                      >
                                      of the loan you are going to apply for. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.total_sum_emi"
                                    )}
                                    <br />
                                    {#if $applicationData.LoanType != "New Loan"}
                                      <!-- and <span class=" underline"
                                          >exclude</span
                                        >
                                        the amount currently being paid for the  -->
                                      {@html $_(
                                        "lap.basic_information_of_applicants.exclude_curr_emi"
                                      )}
                                      {$applicationData.LoanName}
                                      EMI.
                                    {:else}
                                      <!-- Enter zero (0) if there is no EMI. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.enter_zero"
                                      )}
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
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
                                  name=""
                                  id=""
                                  placeholder="Enter total EMIs"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .otherMonthlyEMI
                                  }
                                  on:input={() => {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].CreditCardLimit = undefined;
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ]?.creditScore;
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].IsCurrentEMIIncluded;
                                    if (
                                      $applicationData.allApplicantDetails[i]
                                        .otherMonthlyEMI >
                                      $applicationData.allApplicantDetails[i]
                                        .fixedSalary *
                                        0.9
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].otherMonthlyEMI =
                                        $applicationData.allApplicantDetails[i]
                                          .fixedSalary * 0.9;
                                    } else if (
                                      $applicationData.allApplicantDetails[i]
                                        .otherMonthlyEMI < 0
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].otherMonthlyEMI = 0;
                                    }
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].otherMonthlyEMI,
                                        delete inputErrorValue[i]?.totalEMIs;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                    arrayFunction(i);
                                  }}
                                  class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].otherMonthlyEMI}
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .otherMonthlyEMI
                                )}</span
                              >
                            {/if}

                            {#if $applicationData.allApplicantDetails[i].otherMonthlyEMI >= 0}
                              <div
                                class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                      i
                                    ]?.CreditCardLimit
                                      ? 'text-dangerColor'
                                      : 'text-black'}"
                                  >
                                    <!-- What is the combined limit of all the credit
                                    cards issued in the name of -->
                                    {$_(
                                      "lap.basic_information_of_applicants.what_is_combined_limit"
                                    )}
                                    {$applicationData.allApplicantDetails[i]
                                      .title}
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
                                    on:wheel={(event) =>
                                      event.currentTarget.blur()}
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
                                      delete $applicationData
                                        .allApplicantDetails[i].creditScore;

                                      if (
                                        !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit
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
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i]
                                          .CreditCardLimit;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                    }}
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>

                              {#if $applicationData.allApplicantDetails[i].CreditCardLimit}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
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

                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- Please verify the limits of all the active
                                      credit cards as the entered value seems
                                      wrong. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.verify_limits"
                                    )}
                                  </p>
                                </div>
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].CreditCardLimit >= 25000 && !$applicationData.allApplicantDetails[i].CreditCardLimitMsg}
                                <div
                                  class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p
                                      class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                                    >
                                      <!-- What is the combined outstanding balance
                                      on these cards? -->
                                      {$_(
                                        "lap.basic_information_of_applicants.combined_balance"
                                      )}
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
                                        delete $applicationData
                                          .allApplicantDetails[i]
                                          .CreditCardUtilizationMsg;
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].agreeOfCreditLimit = false;
                                        delete $applicationData
                                          .allApplicantDetails[i].creditScore;

                                        delete $applicationData
                                          .allApplicantDetails[i]
                                          .agreeOfCreditLimit;
                                        if (
                                          !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                            $applicationData
                                              .allApplicantDetails[i]
                                              .CreditCardUtilization
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardUtilization = null;
                                        }
                                      }}
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      on:change={() => {
                                        if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardUtilization >=
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit *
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
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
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

                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- Since your "Credit Utilization Ratio"
                                      (CUR) over 40%, Lenders will request you
                                      to pay-off some or all of your outstanding
                                      balances or they will reduce your Loan
                                      Eligibility.
                                      <br />
                                      <br />
                                      Further, we suggest you to close all the unused
                                      credit cards as well as reduce the outstanding
                                      balances within 10% of the card limits before
                                      submitting you loan application. These credit
                                      cards are considered as short term loans and
                                      will affect your eligibility severly. -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.credit_utilization_ratio"
                                    )}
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].agreeOfCreditLimit
                                        }
                                      />
                                      <p class="font-Paragraph text-paraFont">
                                        I agree
                                      </p>
                                    </label>
                                  </div>

                                  <br />
                                </div>
                              {/if}
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].agreeOfCreditLimit && $applicationData.allApplicantDetails[i].CreditCardLimit >= 0}
                              <div
                                class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                                  >
                                    <!-- What's the Credit Score? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.credit_score"
                                    )}
                                  </p>
                                  <div class="flex gap-2 relative">
                                    <p
                                      class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                    >
                                      <!-- The credit score is a crucial factor that
                                    lenders consider to determine your
                                    creditworthiness. A higher credit score is
                                    essential for securing more favorable loan
                                    terms and interest rates, directly
                                    influencing loan eligibility and approval. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.desc_credit_score"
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
                                  class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                      class="flex cursor-pointer list-none items-center justify-between py-4"
                    >
                      <div class="flex gap-4">
                        {#if inputErrorValue?.length > 0}
                          <div
                            class="font-HeadingBold text-subHeadingForm lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md {findErrorsByIndex(
                              inputErrorValue,
                              i
                            )
                              ? 'text-dangerColor'
                              : 'text-black'}"
                          >
                            <!-- Company name  -->
                            {$_(
                              "lap.basic_information_of_applicants.company_name"
                            )}
                            <span>
                              {#if $applicationData.allApplicantDetails[0].companyName}
                                - {$applicationData.allApplicantDetails[0]
                                  .companyName}
                                {findErrorsByIndex(inputErrorValue, i)
                                  ? "Incomplete"
                                  : ""}
                              {/if}
                            </span>
                          </div>
                        {:else}
                          <div
                            class="font-HeadingBold text-subHeadingForm lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md"
                          >
                            <!-- Company name  -->
                            {$_(
                              "lap.basic_information_of_applicants.company_name"
                            )}
                            <span>
                              {#if $applicationData.allApplicantDetails[0].companyName}
                                - {$applicationData.allApplicantDetails[0]
                                  .companyName}
                              {/if}
                            </span>
                          </div>
                        {/if}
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
                      {#if $applicationData.allApplicantDetails[0]}
                        <p class=" hidden">
                          {($applicationData.allApplicantDetails[
                            i
                          ].EmploymentType = "Self-employed(Businessman)")}
                        </p>
                        <div
                          class="flex flex-col gap-4 mt-[2rem] {inputErrorValue[
                            i
                          ]?.annualNetProfit
                            ? 'text-dangerColor'
                            : 'text-black'}"
                        >
                          <div class="flex flex-col gap-2">
                            {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                              >
                                <!-- Could you share the net profit of this company
                                  for the previous financial year? -->
                                {$_(
                                  "lap.basic_information_of_applicants.profit_of_company"
                                )}
                              </p>
                            {:else}
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                              >
                                <!-- What are the net profits of this company over
                                  the past three financial years? -->
                                {$_(
                                  "lap.basic_information_of_applicants.profit_of_company_last_years"
                                )}
                              </p>
                            {/if}
                          </div>
                        </div>
                        <div class="flex flex-col gap-2 md:gap-4 mt-4 relative">
                          {#each Array($applicationData.allApplicantDetails[0].maxlengthOfTurnOver) as item, j}
                            <div
                              class="absolute h-full bg-btnBg top-0 left-0 w-1"
                            ></div>
                            <div
                              class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[0].annualNetProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <p class=" px-2 md:px-8 text-sm">
                                  {"FY" +
                                    " " +
                                    (startYear + 2) +
                                    "-" +
                                    (endYear + 2)}
                                </p>
                              {:else if $applicationData.allApplicantDetails[0].annualNetProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class=" px-2 md:px-8 text-sm">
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
                                  {#if $applicationData.allApplicantDetails[0].maxlengthOfTurnOver == 1}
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

                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i]
                                            .annualNetProfit;
                                          delete inputErrorValue[i].fixedSalary;
                                          delete inputErrorValue[i]
                                            .monthlyIncome;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                      }}
                                      on:change={() => handleBlur(i)}
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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

                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i]
                                            .annualNetProfit;
                                          delete inputErrorValue[i].fixedSalary;
                                          delete inputErrorValue[i]
                                            .monthlyIncome;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                      }}
                                      on:change={() => handleBlur(i)}
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  {/if}
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].annualNetProfit[j]}
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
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
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.annualTurnOverOfCompany
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              <!-- What's the sum of "Depreciation" and "Interest
                                  on Loans" as per <span class=" underline"
                                    >profit-loss statement</span
                                  >? -->
                              {@html $_(
                                "lap.basic_information_of_applicants.sum_of_interest"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- This sum will be included in your
                                    eligibility calculation, as these expenses
                                    are regarded as non-cash. -->
                                {@html $_(
                                  "lap.basic_information_of_applicants.sum_incl_eligibility"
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
                        <div class="flex flex-col gap-4 mt-[2rem] relative">
                          {#each Array($applicationData.allApplicantDetails[0].maxlengthOfTurnOver) as item, j}
                            <div
                              class="absolute h-full bg-btnBg top-0 left-0 w-1"
                            ></div>
                            <div
                              class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[0].annualTurnOverOfCompany[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                <p class=" px-2 md:px-8 text-sm">
                                  {"FY" +
                                    " " +
                                    (startYear + 2) +
                                    "-" +
                                    (endYear + 2)}
                                </p>
                              {:else if $applicationData.allApplicantDetails[0].annualTurnOverOfCompany[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class=" px-2 md:px-8 text-sm">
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

                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i]
                                            .annualTurnOverOfCompany;
                                          delete inputErrorValue[i].fixedSalary;
                                          delete inputErrorValue[i]
                                            .monthlyIncome;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                      }}
                                      on:change={() => handleBlur(i)}
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i]
                                            .annualTurnOverOfCompany;
                                          delete inputErrorValue[i].fixedSalary;
                                          delete inputErrorValue[i]
                                            .monthlyIncome;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                      }}
                                      on:change={() => handleBlur(i)}
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    />
                                  {/if}
                                </div>
                              </div>
                            </div>

                            {#if $applicationData.allApplicantDetails[0].annualTurnOverOfCompany[j]}
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .annualTurnOverOfCompany[j]
                                )}</span
                              >
                            {/if}

                            {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                              <div
                                class="  text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                              >
                                {$applicationData.allApplicantDetails[i].error}
                              </div>
                            {/if}
                          {/each}
                        </div>
                      {/if}
                      {#if $applicationData.allApplicantDetails[0].annualNetProfit && $applicationData.allApplicantDetails[i].dateOfIncorporation}
                        {#if $applicationData.allApplicantDetails[i].fixedSalary}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.ODRunning
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- Have you availed any unsecured Over Draft (OD)
                                  facility? -->
                                {$_(
                                  "lap.basic_information_of_applicants.any_od"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- When you opt for an unsecured OD facility, you
                                are charged interest solely on the amount
                                utilized. However, this is considered a
                                financial obligation when applying for loans.
                                The rationale behind this classification is that
                                you have the flexibility to use the entire
                                approved amount at any given time, potentially
                                converting it into a personal loan. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.od_desc"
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
                              class="grid md:grid-cols-2 gap-2 cursor-pointer"
                            >
                              <Radio
                                groupName="ODRunning"
                                showValue={$_(
                                  "lap.basic_information_of_applicants.yes_od_running"
                                )}
                                groupValue="Yes"
                                groupId="ODRunningYes"
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .ODRunning
                                }
                                onClick={() => {
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].ODfacilityBank = "Select bank name"),
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].otherMonthlyEMI;
                                  delete $applicationData.allApplicantDetails[i]
                                    .OdTenure,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODLimit,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODROI;

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].ODRunning;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                  arrayFunction(i);
                                }}
                              />
                              <Radio
                                groupName="ODRunning"
                                showValue={$_(
                                  "lap.basic_information_of_applicants.no_od_running"
                                )}
                                groupValue="No"
                                groupId="ODRunningNo"
                                bind:groupVal={
                                  $applicationData.allApplicantDetails[i]
                                    .ODRunning
                                }
                                onClick={() => {
                                  delete $applicationData.allApplicantDetails[i]
                                    .ODfacilityBank,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].OdTenure,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODLimit,
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].ODROI;

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].ODRunning;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                on:change={() => arrayFunction(i)}
                              />
                            </div>
                          </div>

                          {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                            <div
                              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.ODfacilityBank
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- Select the lender from where you have
                                    availed the OD facility. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.select_lender"
                                  )}
                                </p>
                              </div>

                              <div class="flex w-full gap-3 justify-between">
                                <select
                                  name="banks"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .ODfacilityBank
                                  }
                                  on:change={() => {
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].ODfacilityBank;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
                                  id=""
                                  class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                >
                                  <option
                                    value="Select bank name"
                                    selected
                                    disabled>Select bank name</option
                                  >
                                  {#each Banks as bank}
                                    <option value={bank}>{bank}</option>
                                  {/each}
                                </select>
                              </div>
                            </div>

                            {#if $applicationData.allApplicantDetails[i]?.ODfacilityBank != "Select bank name"}
                              <div class="sm:flex gap-4">
                                <div class="w-full">
                                  <div
                                    class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                          i
                                        ]?.OdTenure
                                          ? 'text-dangerColor'
                                          : 'text-black'}"
                                      >
                                        <!-- What is the tenure of OD<span
                                            class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont px-2 opacity-70"
                                            >(in Months)</span
                                          > -->
                                        {@html $_(
                                          "lap.basic_information_of_applicants.od_tenure"
                                        )}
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
                                          class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                          bind:value={
                                            $applicationData
                                              .allApplicantDetails[i].OdTenure
                                          }
                                          on:input={() => {
                                            if (
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .OdTenure > 120
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].OdTenure = 120;
                                            } else if (
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .OdTenure < 0
                                            ) {
                                              $applicationData.allApplicantDetails[
                                                i
                                              ].OdTenure = undefined;
                                            }

                                            if (inputErrorValue[i]) {
                                              delete inputErrorValue[i]
                                                .OdTenure;
                                              inputErrorValue = [
                                                ...inputErrorValue,
                                              ];
                                            }
                                          }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div class="w-full">
                                  <div
                                    class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                  >
                                    <div class="flex flex-col gap-2">
                                      <p
                                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                          i
                                        ]?.ODROI
                                          ? 'text-dangerColor'
                                          : 'text-black'}"
                                      >
                                        <!-- Enter your OD rate of Interest (ROI). -->
                                        {$_(
                                          "lap.basic_information_of_applicants.enter_od_rate"
                                        )}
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODROI
                                        }
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        on:input={() => {
                                          if (
                                            $applicationData
                                              .allApplicantDetails[i].ODROI > 25
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODROI = 25;
                                          } else if (
                                            $applicationData
                                              .allApplicantDetails[i].ODROI < 0
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].ODROI = undefined;
                                          }

                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].ODROI;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[i].ODROI && $applicationData.allApplicantDetails[i].OdTenure}
                                <div
                                  class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p
                                      class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                        i
                                      ]?.ODLimit
                                        ? 'text-dangerColor'
                                        : 'text-black'}"
                                    >
                                      <!-- Enter your OD limit. -->
                                      {$_(
                                        "lap.basic_information_of_applicants.enter_od_limit"
                                      )}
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
                                      placeholder="Enter your OD limit"
                                      bind:value={
                                        $applicationData.allApplicantDetails[i]
                                          .ODLimit
                                      }
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      on:input={() => {
                                        delete $applicationData
                                          .allApplicantDetails[i]
                                          .errorOfODlimit;

                                        if (
                                          !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                            $applicationData
                                              .allApplicantDetails[i].ODLimit
                                          )
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit = null;
                                        }

                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i].ODLimit;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].ODLimit}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .ODLimit
                                  )}</span
                                >
                              {/if}
                            {/if}
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].ODRunning == "No" || $applicationData.allApplicantDetails[i].ODLimit >= 0}
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.otherMonthlyEMI
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- What is the total EMIs for all of the loans
                                    on the company ? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.total_emi_of_company"
                                  )}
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
                                  placeholder="Enter total EMIs"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .otherMonthlyEMI
                                  }
                                  on:input={() => {
                                    if (
                                      $applicationData.allApplicantDetails[i]
                                        .otherMonthlyEMI >
                                      $applicationData.allApplicantDetails[i]
                                        .fixedSalary *
                                        0.9
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].otherMonthlyEMI =
                                        $applicationData.allApplicantDetails[i]
                                          .fixedSalary * 0.9;
                                    } else if (
                                      $applicationData.allApplicantDetails[i]
                                        .otherMonthlyEMI < 0
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].otherMonthlyEMI = 0;
                                    }
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].otherMonthlyEMI;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
                                  class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[0].otherMonthlyEMI}
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[0]
                                    .otherMonthlyEMI
                                )}</span
                              >
                            {/if}

                            {#if $applicationData.allApplicantDetails[0].otherMonthlyEMI >= 0}
                              <div
                                class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                              >
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.creditScore
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- What is the company's credit score -->
                                  {$_(
                                    "lap.basic_information_of_applicants.company_credit_score"
                                  )}
                                </p>
                                <select
                                  name="title"
                                  id=""
                                  class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                                  bind:value={
                                    $applicationData.allApplicantDetails[i]
                                      .creditScore
                                  }
                                  on:change={() => {
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].creditScore;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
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
                {/if}
                <hr />
              {:else}
                <details class="group divide-gray-100 divide-y">
                  <summary
                    class="flex cursor-pointer list-none items-center justify-between py-4"
                  >
                    <div class="flex gap-4">
                      {#if inputErrorValue?.length > 0}
                        <div
                          class="px-2 rounded-md bg-gray-300 py-2 font-HeadingBold text-mbSubHead md:text-[1rem] leading-[1rem] {findErrorsByIndex(
                            inputErrorValue,
                            i
                          )
                            ? 'text-dangerColor'
                            : 'text-black'}"
                        >
                          <span class="">
                            {$_(
                              "lap.basic_information_of_applicants.co_applicant"
                            )}</span
                          >
                          <span class="px-3">
                            {#if $applicationData.allApplicantDetails[i].fullNameOfApplicant}
                              - {$applicationData.allApplicantDetails[i].title}
                              {$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}
                              {findErrorsByIndex(inputErrorValue, i)
                                ? "Incomplete"
                                : ""}
                            {/if}
                          </span>
                        </div>
                      {:else}
                        <div
                          class="px-2 rounded-md bg-gray-300 py-2 font-HeadingBold text-mbSubHead md:text-[1rem] leading-[1rem]"
                        >
                          <span class="">
                            {$_(
                              "lap.basic_information_of_applicants.co_applicant"
                            )}</span
                          >
                          <span class="px-3">
                            {#if $applicationData.allApplicantDetails[i].fullNameOfApplicant}
                              - {$applicationData.allApplicantDetails[i].title}
                              {$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}
                            {/if}
                          </span>
                        </div>
                      {/if}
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
                    {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                      {#if $applicationData.tellUsApplying != "Couple"}
                        <div class="flex mt-[2rem] flex-col gap-4">
                          <p
                            class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                          >
                            {$_(
                              "lap.basic_information_of_applicants.choose_rel"
                            )}
                            {$applicationData.allApplicantDetails[i]
                              .title}{$applicationData.allApplicantDetails[i]
                              .fullNameOfApplicant}

                            {$_(
                              "lap.basic_information_of_applicants.with_primary"
                            )}
                            {$applicationData.allApplicantDetails[0]
                              .title}{$applicationData.allApplicantDetails[0]
                              .fullNameOfApplicant}
                          </p>

                          <select
                            name="RelationWithPrimary"
                            id=""
                            class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            bind:value={
                              $applicationData.allApplicantDetails[i]
                                .RelationWithPrimary
                            }
                          >
                            {#each relations as option}
                              <option value={option}>{option}</option>
                            {/each}
                          </select>

                          {#if $applicationData.allApplicantDetails[i].RelationWithPrimary == $applicationData.allApplicantDetails.find((item) => item.RelationWithPrimary == "Mother")?.RelationWithPrimary && i != $applicationData.allApplicantDetails.findIndex((item) => item.RelationWithPrimary == "Mother")}
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont text-dangerColor"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.already_selected_rel"
                              )}
                              <span class=" underline">
                                {$applicationData.allApplicantDetails.find(
                                  (item) => item.RelationWithPrimary == "Mother"
                                )?.title} -{$applicationData.allApplicantDetails.find(
                                  (item) => item.RelationWithPrimary == "Mother"
                                )?.fullNameOfApplicant}
                              </span>
                            </p>
                            <p class="hidden">
                              {($applicationData.selectedDuplicateRelationship = true)}
                            </p>
                          {:else if $applicationData.allApplicantDetails[i].RelationWithPrimary == $applicationData.allApplicantDetails.find((item) => item.RelationWithPrimary == "Father")?.RelationWithPrimary && i != $applicationData.allApplicantDetails.findIndex((item) => item.RelationWithPrimary == "Father")}
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont text-dangerColor"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.already_selected_rel"
                              )}
                              <span class=" underline">
                                {$applicationData.allApplicantDetails.find(
                                  (item) => item.RelationWithPrimary == "Father"
                                )?.title} -{$applicationData.allApplicantDetails.find(
                                  (item) => item.RelationWithPrimary == "Father"
                                )?.fullNameOfApplicant}
                              </span>
                            </p>
                            <p class="hidden">
                              {($applicationData.selectedDuplicateRelationship = true)}
                            </p>
                          {:else if $applicationData.allApplicantDetails[i].RelationWithPrimary == $applicationData.allApplicantDetails.find((item) => item.RelationWithPrimary == "Spouse")?.RelationWithPrimary && i != $applicationData.allApplicantDetails.findIndex((item) => item.RelationWithPrimary == "Spouse")}
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont text-dangerColor"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.already_selected_rel"
                              )}
                              <span class=" underline">
                                {$applicationData.allApplicantDetails.find(
                                  (item) => item.RelationWithPrimary == "Spouse"
                                )?.title} -{$applicationData.allApplicantDetails.find(
                                  (item) => item.RelationWithPrimary == "Spouse"
                                )?.fullNameOfApplicant}
                              </span>
                            </p>
                            <p class="hidden">
                              {($applicationData.selectedDuplicateRelationship = true)}
                            </p>
                          {:else}
                            <p class="hidden">
                              {($applicationData.selectedDuplicateRelationship = false)}
                            </p>
                          {/if}
                        </div>
                      {:else if $applicationData.tellUsApplying == "Couple"}
                        <p class=" py-1 px-2 bg-black text-white hidden">
                          {($applicationData.allApplicantDetails[
                            i
                          ].RelationWithPrimary = "Couple")}
                        </p>
                      {/if}
                    {/if}

                    {#if $applicationData.tellUsApplying != "Company (Non-individual entity)" && $applicationData.allApplicantDetails[i].RelationWithPrimary != "Select Your Relationship With Primary Applicant"}
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Businessman)" && $applicationData.allApplicantDetails[i].depreciationArray}
                        {#if $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
                          <div
                            class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2"
                          >
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.incomeTaxAvailableThreeFinancialYear
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              <!-- If Income Tax Returns are available for last three
                              consecutive financial years? -->
                              {$_(
                                "lap.basic_information_of_applicants.ITR_available"
                              )}
                            </p>
                          </div>

                          <div
                            class="flex md:w-full mt-2 flex-col md:flex-row justify-between gap-2 cursor-pointer"
                          >
                            <Radio
                              groupName={String(i) +
                                "incomeTaxAvailableThreeFinancialYear"}
                              showValue={$_(
                                "lap.basic_information_of_applicants.yes_ITR_available"
                              )}
                              groupValue="Yes"
                              groupId={String(i) +
                                "incomeTaxAvailableThreeFinancialYearYes"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .incomeTaxAvailableThreeFinancialYear
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].incomeTaxAvailableOneFinancialYear = false),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].depreciationArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].netProfitArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].maxlengthOfTurnOver = 3);

                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i]
                                    .incomeTaxAvailableThreeFinancialYear;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                            />
                            <Radio
                              groupName={String(i) +
                                "incomeTaxAvailableThreeFinancialYear"}
                              showValue={$_(
                                "lap.basic_information_of_applicants.no_ITR_available"
                              )}
                              groupValue="No"
                              groupId={String(i) +
                                "incomeTaxAvailableThreeFinancialYearNo"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .incomeTaxAvailableThreeFinancialYear
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].numberOfDirectorOrApplicant = ""),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].incomeTaxAvailableOneFinancialYear = false),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].depreciationArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].netProfitArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].maxlengthOfTurnOver = 1);
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i]
                                    .incomeTaxAvailableThreeFinancialYear;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                            />
                          </div>
                          {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "No"}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                              ></div>

                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- We regret to inform you that we are currently
                                  unable to proceed with your request due to our
                                  service constraints. -->
                                {$_(
                                  "lap.basic_information_of_applicants.regret_msg"
                                )}
                              </p>

                              <br />
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableOneFinancialYear || $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Having name on the property papers"}
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.netProfitArray
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  {$_(
                                    "lap.basic_information_of_applicants.net_profit"
                                  )}
                                {:else}
                                  {$_(
                                    "lap.basic_information_of_applicants.net_profit_last_years"
                                  )}
                                {/if}
                              </p>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  {$_(
                                    "lap.basic_information_of_applicants.if_decr_in_profit"
                                  )}
                                </p>
                              {/if}
                            </div>
                          </div>
                          <div class="flex flex-col gap-4 mt-[1rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[i].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[i].netProfitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                        bind:value={
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].netProfitArray[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .netProfitArray[j]
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].netProfitArray[j] = null;
                                          }
                                        }}
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .netProfitArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-HeadingMedium w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].netProfitArray[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^-?\d{1,12}$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .netProfitArray[j]
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].netProfitArray[j] = null;
                                          }
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].error = "";
                                        }}
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .netProfitArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;

                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {/if}
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[i].netProfitArray[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .netProfitArray[j]
                                  )}</span
                                >
                              {/if}
                            {/each}
                          </div>
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.depreciationArray
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                {@html $_(
                                  "lap.basic_information_of_applicants.sum_of_interest"
                                )}
                              </p>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  {@html $_(
                                    "lap.basic_information_of_applicants.sum_incl_eligibility"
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
                                class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[i].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[i].depreciationArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                        bind:value={
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].depreciationArray[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .depreciationArray[j]
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].depreciationArray[j] = null;
                                          }
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].error = "";
                                        }}
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .depreciationArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].depreciationArray[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .depreciationArray[j]
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].depreciationArray[j] = null;
                                          }
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].error = "";
                                        }}
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .depreciationArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {/if}
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[i].depreciationArray[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .depreciationArray[j]
                                  )}</span
                                >
                              {/if}

                              {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                <div
                                  class="  text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                                >
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Professional)" && $applicationData.allApplicantDetails[i].grossReceiptsArray}
                        {#if $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <label
                                for="profType"
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.professionType
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- Please select your profession. -->
                                {$_(
                                  "lap.basic_information_of_applicants.select_profession"
                                )}
                              </label>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- Banks will require you to provide relevant
                                    certificates or degrees during the loan
                                    application process. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.bank_needs_certificate"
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
                              name=""
                              id="profType"
                              class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .professionType
                              }
                              on:change={() => {
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].professionType;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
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
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                              ></div>
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- We currently assist advocates practicing in the
                                High Courts or Supreme Court who have been
                                allotted chambers by their respective Bar
                                Associations. If you meet these criteria and
                                have the necessary documents for verification,
                                we would be glad to support you. -->

                                {$_(
                                  "lap.basic_information_of_applicants.assist_advocates"
                                )}
                              </p>
                            </div>
                          {/if}
                          <div
                            class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2"
                          >
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.incomeTaxAvailableThreeFinancialYear
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              <!-- If Income Tax Returns are available for last three
                              consecutive financial years? -->
                              {$_(
                                "lap.basic_information_of_applicants.ITR_available"
                              )}
                            </p>
                          </div>

                          <div
                            class="flex md:w-full mt-2 flex-col md:flex-row justify-between gap-2 cursor-pointer"
                          >
                            <Radio
                              groupName={String(i) +
                                "incomeTaxAvailableThreeFinancialYear"}
                              showValue={$_(
                                "lap.basic_information_of_applicants.yes_ITR_available"
                              )}
                              groupValue="Yes"
                              groupId={String(i) +
                                "incomeTaxAvailableThreeFinancialYearYes"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .incomeTaxAvailableThreeFinancialYear
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].incomeTaxAvailableOneFinancialYear = false),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].grossReceiptsArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].netProfit = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].maxlengthOfTurnOver = 3);

                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i]
                                    .incomeTaxAvailableThreeFinancialYear;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                            />
                            <Radio
                              groupName={String(i) +
                                "incomeTaxAvailableThreeFinancialYear"}
                              showValue={$_(
                                "lap.basic_information_of_applicants.no_ITR_available"
                              )}
                              groupValue="No"
                              groupId={String(i) +
                                "incomeTaxAvailableThreeFinancialYearNo"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .incomeTaxAvailableThreeFinancialYear
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].numberOfDirectorOrApplicant = ""),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].incomeTaxAvailableOneFinancialYear = false),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].grossReceiptsArray = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].netProfit = []),
                                  ($applicationData.allApplicantDetails[
                                    i
                                  ].maxlengthOfTurnOver = 1);

                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i]
                                    .incomeTaxAvailableThreeFinancialYear;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                            />
                          </div>
                          {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "No"}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                              ></div>

                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- We regret to inform you that we are currently
                                  unable to proceed with your request due to our
                                  service constraints. -->
                                {$_(
                                  "lap.basic_information_of_applicants.regret_msg"
                                )}
                              </p>

                              <br />
                            </div>
                          {/if}
                        {:else}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <label
                                for="profType"
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.professionType
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                {$_(
                                  "lap.basic_information_of_applicants.select_profession"
                                )}
                              </label>
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                {$_(
                                  "lap.basic_information_of_applicants.bank_needs_certificate"
                                )}</span
                              >
                            </div>
                            <select
                              name=""
                              id="profType"
                              class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .professionType
                              }
                              on:change={() => {
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].professionType;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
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
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                              ></div>
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                {$_(
                                  "lap.basic_information_of_applicants.assist_advocates"
                                )}
                              </p>
                            </div>
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].incomeTaxAvailableOneFinancialYear || $applicationData.allApplicantDetails[i].incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.allApplicantDetails[i].existingRoleOfPerson == "Having name on the property papers"}
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.grossReceiptsArray
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <!-- What was the Gross Receipts in the last
                                  financial year? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.gross_receipt"
                                  )}
                                {:else}
                                  <!-- What were the Gross Receipts in the last three
                                  financial years? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.gross_receipt_last_years"
                                  )}
                                {/if}
                              </p>
                            </div>
                          </div>
                          <div class="flex flex-col gap-4 mt-[2rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[i].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[i].grossReceiptsArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2">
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
                                        bind:value={
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].grossReceiptsArray[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .grossReceiptsArray[j]
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].grossReceiptsArray[j] = null;
                                          }
                                        }}
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .grossReceiptsArray;
                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        class="border outline-none font-HeadingMedium w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {:else if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].grossReceiptsArray[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .grossReceiptsArray[j]
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].grossReceiptsArray[j] = null;
                                          }
                                        }}
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i]
                                              .grossReceiptsArray;

                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        class="border outline-none font-HeadingMedium w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {/if}
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[i].grossReceiptsArray[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .grossReceiptsArray[j]
                                  )}</span
                                >
                              {/if}
                            {/each}
                          </div>
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.netProfit
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <!-- What was the Net Profit in the last
                                    financial year? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.net_profit"
                                  )}
                                {:else}
                                  <!-- What were the Net Profits for the last three
                                    financial years? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.net_profit_last_years"
                                  )}
                                {/if}
                              </p>
                              {#if $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  {$_(
                                    "lap.basic_information_of_applicants.if_decr_in_profit"
                                  )}
                                </p>
                              {/if}
                            </div>
                          </div>
                          <div class="flex flex-col gap-4 mt-[2rem] relative">
                            {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                              <div
                                class="absolute h-full bg-btnBg top-0 left-0 w-1"
                              ></div>
                              <div
                                class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                              >
                                {#if $applicationData.allApplicantDetails[i].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 1}
                                  <p class=" px-2 md:px-8 text-sm">
                                    {"FY" +
                                      " " +
                                      (startYear + 2) +
                                      "-" +
                                      (endYear + 2)}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[i].netProfit[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                  <p class=" px-2 md:px-8 text-sm">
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
                                        on:keyup={() => arrayFunction(i)}
                                        bind:value={
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].netProfit[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .netProfit[j]
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].netProfit[j] = null;
                                          }
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].error = "";
                                        }}
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].netProfit;

                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].netProfit[j]
                                        }
                                        on:keyup={() => {
                                          arrayFunction(i);
                                          if (
                                            !/^-?\d{1,12}$/.test(
                                              $applicationData
                                                .allApplicantDetails[i]
                                                .netProfit[j]
                                            )
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].netProfit[j] = null;
                                          }
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].error = "";
                                        }}
                                        on:input={() => {
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].netProfit;

                                            delete inputErrorValue[i]
                                              .monthlyIncome;
                                            delete inputErrorValue[i]
                                              .fixedSalary;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                        }}
                                        on:change={() => handleBlur(i)}
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      />
                                    {/if}
                                  </div>
                                </div>
                              </div>
                              {#if $applicationData.allApplicantDetails[i].netProfit[j]}
                                <span
                                  class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                  >{toWords.convert(
                                    $applicationData.allApplicantDetails[i]
                                      .netProfit[j]
                                  )}</span
                                >
                              {/if}
                              {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && $applicationData.allApplicantDetails[i].fixedSalary && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                                <div
                                  class="  text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                                >
                                  {$applicationData.allApplicantDetails[i]
                                    .error}
                                </div>
                              {/if}
                            {/each}
                          </div>
                        {/if}
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Self-employed(Others)" && $applicationData.allApplicantDetails[i].profitArray}
                        <div class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.profitArray
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.net_profit_last_years"
                              )}
                            </p>
                            <p
                              class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.if_decr_in_profit"
                              )}
                            </p>
                          </div>
                        </div>
                        <div class="flex flex-col gap-4 mt-[2rem] relative">
                          {#each Array($applicationData.allApplicantDetails[i].maxlengthOfTurnOver) as item, j}
                            <div
                              class="absolute h-full bg-btnBg top-0 left-0 w-1"
                            ></div>
                            <div
                              class="py-1 font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont ml-2 px-2"
                            >
                              {#if $applicationData.allApplicantDetails[i].profitArray[j] && $applicationData.allApplicantDetails[i].maxlengthOfTurnOver == 3}
                                <p class=" px-2 md:px-8 text-sm">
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
                                      $applicationData.allApplicantDetails[i]
                                        .profitArray[j]
                                    }
                                    on:keyup={() => {
                                      arrayFunction(i);
                                      if (
                                        !/^-?\d{1,12}$/.test(
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].profitArray[j]
                                        )
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].profitArray[j] = null;
                                      }
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].error = "";
                                    }}
                                    on:input={() => {
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i].profitArray;
                                        delete inputErrorValue[i].monthlyIncome;
                                        delete inputErrorValue[i].fixedSalary;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                    }}
                                    on:change={() => handleBlur(i)}
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                  />
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[i].profitArray[j]}
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[i]
                                    .profitArray[j]
                                )}</span
                              >
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].error && $applicationData.allApplicantDetails[i].fixedSalary >= 0 && j == $applicationData.allApplicantDetails[i].maxlengthOfTurnOver - 1}
                              <div
                                class="  text-dangerColor font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont text-xs px-[3rem]"
                              >
                                {$applicationData.allApplicantDetails[i].error}
                              </div>
                            {/if}
                          {/each}
                        </div>
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Government)" || $applicationData.allApplicantDetails[i].EmploymentType == "Employed(Private)" || $applicationData.allApplicantDetails[i].EmploymentType == "Pensioner"}
                        <div
                          class="grid md:grid-cols-2 gap-6 {$applicationData
                            .allApplicantDetails[i].EmploymentType ==
                            'Employed(Government)' ||
                          $applicationData.allApplicantDetails[i]
                            .EmploymentType == 'Employed(Private)' ||
                          $applicationData.allApplicantDetails[i]
                            .EmploymentType == 'Pensioner'
                            ? 'mt-[3rem] md:mt-[5rem]'
                            : 'mt-4'} md:h-50"
                        >
                          <div
                            class="flex flex-col justify-between items-center"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.grossIncome
                                  ? 'text-dangerColor'
                                  : 'text-black'} "
                              >
                                {@html $_(
                                  "lap.basic_information_of_applicants.what_is_monthly_gross"
                                )}
                              </p>

                              <p class="font-Paragraph text-minParaFont italic">
                                {@html $_(
                                  "lap.basic_information_of_applicants.gross_is_before_tax"
                                )}
                              </p>
                            </div>

                            <div class="w-full relative">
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
                                        $applicationData.allApplicantDetails[i]
                                          .grossIncome
                                      )
                                    ) {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].grossIncome = null;
                                    }
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].grossIncome;
                                      delete inputErrorValue[i]
                                        .totalGrossIncome;
                                      inputErrorValue = [...inputErrorValue];
                                    }

                                    arrayFunction(i);
                                  }}
                                  class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                              <div
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem] absolute"
                              >
                                {#if $applicationData.allApplicantDetails[i]?.grossIncomeError}
                                  <span class=" text-dangerColor text-xs"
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
                          </div>

                          <div
                            class="flex flex-col justify-between items-center mt-[3rem] md:mt-0"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont tracking-wide {inputErrorValue[
                                  i
                                ]?.fixedSalary
                                  ? 'text-dangerColor'
                                  : 'text-black'} "
                              >
                                {@html $_(
                                  "lap.basic_information_of_applicants.monthly_net"
                                )}
                              </p>
                              <p class="font-Paragraph text-minParaFont italic">
                                {@html $_(
                                  "lap.basic_information_of_applicants.what_is_monthly_net"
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
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].fixedSalary;
                                      delete inputErrorValue[i].monthlyIncome;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                    arrayFunction(i);
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].error = "";
                                    grossIncomeValidate(i);
                                  }}
                                  on:change={() => handleBlur(i)}
                                  class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                              <div
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem] absolute"
                              >
                                {#if $applicationData.allApplicantDetails[i].error}
                                  <p class="text-dangerColor text-xs">
                                    {$applicationData.allApplicantDetails[i]
                                      .error}
                                  </p>
                                {:else if $applicationData.allApplicantDetails[i].fixedSalary}
                                  <span class=""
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

                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.monthlyOtherIncome
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.additional_monthly_income"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                {@html $_(
                                  "lap.basic_information_of_applicants.monthly_avg_bonus"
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
                              on:wheel={(event) => event.currentTarget.blur()}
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
                              on:input={() => {
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].monthlyOtherIncome;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                              class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            />
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[i].monthlyOtherIncome}
                          <span
                            class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[i]
                                .monthlyOtherIncome
                            )}</span
                          >
                        {/if}
                      {/if}
                    {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                      <div class="flex mt-[2rem] flex-col gap-4">
                        <p
                          class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                            i
                          ]?.monthlyIncome
                            ? 'text-dangerColor'
                            : 'text-black'}"
                        >
                          {@html $_(
                            "lap.basic_information_of_applicants.monthly_income"
                          )}
                        </p>

                        <div class="w-full relative mt-3">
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
                              placeholder="Enter average monthly income"
                              bind:value={
                                $applicationData.allApplicantDetails[i]
                                  .monthlyIncome
                              }
                              on:input={() => {
                                delete $applicationData.allApplicantDetails[i]
                                  .incomeError;
                                if (
                                  !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                    $applicationData.allApplicantDetails[i]
                                      .monthlyIncome
                                  )
                                ) {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].monthlyIncome = null;
                                }
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].monthlyIncome;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                              on:change={() => {
                                if (
                                  $applicationData.allApplicantDetails[i]
                                    .monthlyIncome < 35000
                                ) {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].incomeError =
                                    "Please enter the monthly income more than equal to 35,000";
                                }
                              }}
                              class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            />
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[i].monthlyIncome && (!$applicationData.allApplicantDetails[i].incomeError || $applicationData.allApplicantDetails[i].incomeError == "")}
                          <span
                            class="font-Paragraph text-subParaFont px-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[i]
                                .monthlyIncome
                            )}</span
                          >
                        {:else if $applicationData.allApplicantDetails[i].incomeError}
                          <div
                            class="text-dangerColor font-Paragraph text-xs px-[3rem]"
                          >
                            {$applicationData.allApplicantDetails[i]
                              .incomeError}
                          </div>
                        {/if}
                      </div>
                      {#if $applicationData.allApplicantDetails[i].monthlyIncome >= 35000}
                        <div class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.totalEMIs
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              {$_(
                                "lap.basic_information_of_applicants.monthly_emi"
                              )}
                              {$applicationData.allApplicantDetails[i].title}
                              {$applicationData.allApplicantDetails[i]
                                .fullNameOfApplicant}?
                            </p>
                            <div class="flex gap-2 relative">
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                {@html $_(
                                  "lap.basic_information_of_applicants.total_sum_emi"
                                )}
                                <br />
                                {#if $applicationData.LoanType != "New Loan"}
                                  {@html $_(
                                    "lap.basic_information_of_applicants.exclude_curr_emi"
                                  )}
                                  {$applicationData.LoanName}
                                  EMI.
                                {:else}
                                  {$_(
                                    "lap.basic_information_of_applicants.enter_zero"
                                  )}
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
                                  .totalEMIs
                              }
                              on:input={() => {
                                if (
                                  $applicationData.allApplicantDetails[i]
                                    .totalEMIs >
                                  $applicationData.allApplicantDetails[i]
                                    .monthlyIncome *
                                    0.9
                                ) {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].totalEMIs = Math.round(
                                    $applicationData.allApplicantDetails[i]
                                      .monthlyIncome * 0.9
                                  );
                                } else if (
                                  $applicationData.allApplicantDetails[i]
                                    .totalEMIs < 0
                                ) {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].totalEMIs = 0;
                                }
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].totalEMIs;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                              class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            />
                          </div>
                        </div>
                        {#if $applicationData.allApplicantDetails[i].totalEMIs}
                          <span
                            class="font-Paragraph text-subParaFont px-[3rem]"
                            >{toWords.convert(
                              $applicationData.allApplicantDetails[i].totalEMIs
                            )}</span
                          >
                        {/if}
                      {/if}
                      {#if $applicationData.allApplicantDetails[i].totalEMIs >= 0}
                        <div class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.creditScore
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              <!-- What's the Credit Score? -->
                              {$_(
                                "lap.basic_information_of_applicants.credit_score"
                              )}
                            </p>
                            <div class="flex gap-2 relative">
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- The credit score is a crucial factor that
                                    lenders consider to determine your
                                    creditworthiness. A higher credit score is
                                    essential for securing more favorable loan
                                    terms and interest rates, directly
                                    influencing loan eligibility and approval. -->
                                {$_(
                                  "lap.basic_information_of_applicants.desc_credit_score"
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
                            class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            bind:value={
                              $applicationData.allApplicantDetails[i]
                                .creditScore
                            }
                            on:change={() => {
                              if (inputErrorValue[i]) {
                                delete inputErrorValue[i].creditScore;
                                inputErrorValue = [...inputErrorValue];
                              }
                            }}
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
                    {#if $applicationData.allApplicantDetails[i].EmploymentType != "Select Employment Type" && $applicationData.allApplicantDetails[i].RelationWithPrimary != "Select Your Relationship With Primary Applicant" && $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                      {#if $applicationData.allApplicantDetails[i].fixedSalary || $applicationData.allApplicantDetails[i].EmploymentType == "Unemployed" || $applicationData.allApplicantDetails[i].EmploymentType == "Home-maker"}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                i
                              ]?.ODRunning
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              <!-- Have you availed any unsecured Over Draft (OD)
                                  facility? -->
                              {$_("lap.basic_information_of_applicants.any_od")}
                            </p>
                            <div class="flex gap-2 relative">
                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- When you opt for an unsecured OD facility, you
                                are charged interest solely on the amount
                                utilized. However, this is considered a
                                financial obligation when applying for loans.
                                The rationale behind this classification is that
                                you have the flexibility to use the entire
                                approved amount at any given time, potentially
                                converting it into a personal loan. -->
                                {$_(
                                  "lap.basic_information_of_applicants.od_desc"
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
                          <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                            <Radio
                              groupName={String(i) + "ODRunning"}
                              groupValue="Yes"
                              groupId={String(i) + "ODRunningYes"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .ODRunning
                              }
                              onClick={() => {
                                ($applicationData.allApplicantDetails[
                                  i
                                ].ODfacilityBank = "Select bank name"),
                                  delete $applicationData.allApplicantDetails[i]
                                    .otherMonthlyEMI;
                                delete $applicationData.allApplicantDetails[i]
                                  .OdTenure,
                                  delete $applicationData.allApplicantDetails[i]
                                    .ODLimit,
                                  delete $applicationData.allApplicantDetails[i]
                                    .ODROI;

                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].ODRunning;
                                  inputErrorValue = [...inputErrorValue];
                                }
                                arrayFunction(i);
                              }}
                            />
                            <Radio
                              groupName={String(i) + "ODRunning"}
                              groupValue="No"
                              groupId={String(i) + "ODRunningNo"}
                              bind:groupVal={
                                $applicationData.allApplicantDetails[i]
                                  .ODRunning
                              }
                              onClick={() => {
                                delete $applicationData.allApplicantDetails[i]
                                  .ODfacilityBank,
                                  delete $applicationData.allApplicantDetails[i]
                                    .OdTenure,
                                  delete $applicationData.allApplicantDetails[i]
                                    .ODLimit,
                                  delete $applicationData.allApplicantDetails[i]
                                    .ODROI;
                                if (inputErrorValue[i]) {
                                  delete inputErrorValue[i].ODRunning;
                                  inputErrorValue = [...inputErrorValue];
                                }
                              }}
                              onChange={() => arrayFunction(i)}
                            />
                          </div>
                        </div>

                        {#if $applicationData.allApplicantDetails[i].ODRunning == "Yes"}
                          <div
                            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.ODfacilityBank
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- Select the lender from where you have
                                    availed the OD facility. -->
                                {$_(
                                  "lap.basic_information_of_applicants.select_lender"
                                )}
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
                                on:change={() => {
                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].ODfacilityBank;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                              >
                                <option
                                  value="Select bank name"
                                  selected
                                  disabled>Select bank name</option
                                >
                                {#each Banks as bank}
                                  <option value={bank}>{bank}</option>
                                {/each}
                              </select>
                            </div>
                          </div>

                          {#if $applicationData.allApplicantDetails[i]?.ODfacilityBank != "Select bank name"}
                            <div class="sm:flex gap-4">
                              <div class="w-full">
                                <div
                                  class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p
                                      class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont
                                    {inputErrorValue[i]?.OdTenure
                                        ? 'text-dangerColor'
                                        : 'text-black'}
                                    "
                                    >
                                      <!-- What is the tenure of OD<span
                                            class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont px-2 opacity-70"
                                            >(in Months)</span
                                          > -->
                                      {@html $_(
                                        "lap.basic_information_of_applicants.od_tenure"
                                      )}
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
                                        class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                        bind:value={
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].OdTenure
                                        }
                                        on:input={() => {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit = undefined;
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardLimit = undefined;
                                          delete $applicationData
                                            .allApplicantDetails[i]
                                            ?.creditScore;
                                          if (
                                            $applicationData
                                              .allApplicantDetails[i].OdTenure >
                                            120
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].OdTenure = 120;
                                          } else if (
                                            $applicationData
                                              .allApplicantDetails[i].OdTenure <
                                            0
                                          ) {
                                            $applicationData.allApplicantDetails[
                                              i
                                            ].OdTenure = undefined;
                                          }
                                          if (inputErrorValue[i]) {
                                            delete inputErrorValue[i].OdTenure;
                                            inputErrorValue = [
                                              ...inputErrorValue,
                                            ];
                                          }
                                          arrayFunction(i);
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div class="w-full">
                                <div
                                  class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                                >
                                  <div class="flex flex-col gap-2">
                                    <p
                                      class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont
                                    {inputErrorValue[i]?.ODROI
                                        ? 'text-dangerColor'
                                        : 'text-black'}
                                    "
                                    >
                                      <!-- Enter your OD rate of Interest (ROI). -->
                                      {$_(
                                        "lap.basic_information_of_applicants.enter_od_rate"
                                      )}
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
                                      class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                      on:input={() => {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].ODLimit = undefined;
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].CreditCardLimit = undefined;
                                        delete $applicationData
                                          .allApplicantDetails[i]?.creditScore;
                                        if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODROI > 25
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODROI = 25;
                                        } else if (
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODROI < 0
                                        ) {
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODROI = undefined;
                                        }
                                        if (inputErrorValue[i]) {
                                          delete inputErrorValue[i].ODROI;
                                          inputErrorValue = [
                                            ...inputErrorValue,
                                          ];
                                        }
                                        arrayFunction(i);
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            {#if $applicationData.allApplicantDetails[i].ODROI && $applicationData.allApplicantDetails[i].OdTenure}
                              <div
                                class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont
                                  {inputErrorValue[i]?.ODLimit
                                      ? 'text-dangerColor'
                                      : 'text-black'}
                                  "
                                  >
                                    <!-- Enter your OD limit. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.enter_od_limit"
                                    )}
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
                                    placeholder="Enter your OD limit"
                                    bind:value={
                                      $applicationData.allApplicantDetails[i]
                                        .ODLimit
                                    }
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    on:input={() => {
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].CreditCardLimit = undefined;
                                      delete $applicationData
                                        .allApplicantDetails[i]?.creditScore;
                                      delete $applicationData
                                        .allApplicantDetails[i].errorOfODlimit;
                                      if (inputErrorValue[i]) {
                                        delete inputErrorValue[i].ODLimit;
                                        inputErrorValue = [...inputErrorValue];
                                      }
                                      arrayFunction(i);

                                      if (
                                        !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].ODLimit
                                        )
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].ODLimit = null;
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].ODLimit}
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                                >{toWords.convert(
                                  $applicationData.allApplicantDetails[i]
                                    .ODLimit
                                )}</span
                              >
                            {/if}
                          {/if}
                        {/if}
                        {#if $applicationData.allApplicantDetails[i].ODLimit > 0 && $applicationData.allApplicantDetails[i].RelationWithPrimary != "Spouse" && ($applicationData.allApplicantDetails[i].EmploymentType == "Unemployed" || $applicationData.allApplicantDetails[i].EmploymentType == "Home-maker")}
                          <div
                            class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                          >
                            <div
                              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                            ></div>

                            <p
                              class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                            >
                              <!-- <span class="font-HeadingBold text-yellow-500"
                                  >Important!</span
                                >
                                <br />Please be informed that the OD of
                                "Unemployed" or "Home Maker" profiles, will be
                                considered as the EMIs of Primary Applicant.
                                <br />
                                Thus, Eligibility and Affordability will be considered
                                accordingly. -->
                              {@html $_(
                                "lap.basic_information_of_applicants.important_msg"
                              )}
                            </p>
                          </div>
                        {/if}

                        {#if $applicationData.allApplicantDetails[i].ODRunning == "No" || $applicationData.allApplicantDetails[i].ODLimit >= 0}
                          <div
                            class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                          >
                            <div class="flex flex-col gap-2">
                              <p
                                class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                  i
                                ]?.otherMonthlyEMI
                                  ? 'text-dangerColor'
                                  : 'text-black'}"
                              >
                                <!-- What are the monthly EMIs being paid from
                                    the account of -->
                                {$_(
                                  "lap.basic_information_of_applicants.monthly_emi"
                                )}
                                {$applicationData.allApplicantDetails[i].title}
                                {$applicationData.allApplicantDetails[i]
                                  .fullNameOfApplicant}?
                              </p>
                              <div class="flex gap-2 relative">
                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- Please enter total amount of EMIs (Home
                                      Loan, Auto Loan, Personal Loan, Credit
                                      Card Loan etc). Do not include EMI's of
                                      the loans where remaining tenure is <span
                                        class="underline"
                                      >
                                        less than 12 months</span
                                      >
                                      or you can close the loan
                                      <span class="underline">
                                        before disbursement</span
                                      >
                                      of the loan you are going to apply for. -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.total_sum_emi"
                                  )}
                                  <br />
                                  {#if $applicationData.LoanType != "New Loan"}
                                    <!-- and <span class=" underline"
                                          >exclude</span
                                        >
                                        the amount currently being paid for the  -->
                                    {@html $_(
                                      "lap.basic_information_of_applicants.exclude_curr_emi"
                                    )}
                                    {$applicationData.LoanName}
                                    EMI.
                                  {:else}
                                    <!-- Enter zero (0) if there is no EMI. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.enter_zero"
                                    )}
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
                                on:input={() => {
                                  $applicationData.allApplicantDetails[
                                    i
                                  ].CreditCardLimit = undefined;
                                  delete $applicationData.allApplicantDetails[i]
                                    ?.creditScore;
                                  delete $applicationData.allApplicantDetails[i]
                                    .IsCurrentEMIIncluded;

                                  if (
                                    $applicationData.allApplicantDetails[i]
                                      .otherMonthlyEMI >
                                    $applicationData.allApplicantDetails[i]
                                      .fixedSalary *
                                      0.9
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].otherMonthlyEMI =
                                      $applicationData.allApplicantDetails[i]
                                        .fixedSalary * 0.9;
                                  } else if (
                                    $applicationData.allApplicantDetails[i]
                                      .otherMonthlyEMI < 0
                                  ) {
                                    $applicationData.allApplicantDetails[
                                      i
                                    ].otherMonthlyEMI = 0;
                                  }
                                  arrayFunction(i);

                                  if (inputErrorValue[i]) {
                                    delete inputErrorValue[i].otherMonthlyEMI,
                                      delete inputErrorValue[i].totalEMIs;
                                    inputErrorValue = [...inputErrorValue];
                                  }
                                }}
                                class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                              />
                            </div>
                          </div>
                          {#if $applicationData.allApplicantDetails[i].otherMonthlyEMI}
                            <span
                              class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
                              >{toWords.convert(
                                $applicationData.allApplicantDetails[i]
                                  .otherMonthlyEMI
                              )}</span
                            >
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].otherMonthlyEMI > 0 && $applicationData.allApplicantDetails[i].RelationWithPrimary != "Spouse" && ($applicationData.allApplicantDetails[i].EmploymentType == "Unemployed" || $applicationData.allApplicantDetails[i].EmploymentType == "Home-maker") && $applicationData.tellUsApplying != "Couple"}
                            <div
                              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                            >
                              <div
                                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                              ></div>

                              <p
                                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                              >
                                <!-- <span class="font-HeadingBold text-yellow-500"
                                  >Important!</span
                                >
                                <br />Please be informed that the OD of
                                "Unemployed" or "Home Maker" profiles, will be
                                considered as the EMIs of Primary Applicant.
                                <br />
                                Thus, Eligibility and Affordability will be considered
                                accordingly. -->
                                {@html $_(
                                  "lap.basic_information_of_applicants.important_msg"
                                )}
                              </p>
                            </div>
                          {/if}

                          {#if $applicationData.allApplicantDetails[i].otherMonthlyEMI >= 0}
                            <div
                              class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                                    i
                                  ]?.CreditCardLimit
                                    ? 'text-dangerColor'
                                    : 'text-black'}"
                                >
                                  <!-- What is the combined limit of all the credit
                                  cards issued in the name of  -->
                                  {$_(
                                    "lap.basic_information_of_applicants.what_is_combined_limit"
                                  )}
                                  {$applicationData.allApplicantDetails[i]
                                    .title}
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
                                  on:wheel={(event) =>
                                    event.currentTarget.blur()}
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
                                    delete $applicationData.allApplicantDetails[
                                      i
                                    ].creditScore;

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
                                    if (inputErrorValue[i]) {
                                      delete inputErrorValue[i].CreditCardLimit;
                                      inputErrorValue = [...inputErrorValue];
                                    }
                                  }}
                                  class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                />
                              </div>
                            </div>

                            {#if $applicationData.allApplicantDetails[i].CreditCardLimit}
                              <span
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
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

                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- Please verify the limits of all the active
                                      credit cards as the entered value seems
                                      wrong. -->
                                  {$_(
                                    "lap.basic_information_of_applicants.verify_limits"
                                  )}
                                </p>
                              </div>
                            {/if}
                            {#if $applicationData.allApplicantDetails[i].CreditCardLimit >= 25000 && !$applicationData.allApplicantDetails[i].CreditCardLimitMsg}
                              <div
                                class="flex flex-col gap-4 md:mt-[5rem] mt-[3rem]"
                              >
                                <div class="flex flex-col gap-2">
                                  <p
                                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                                  >
                                    <!-- What is the combined outstanding balance on
                                    these cards? -->
                                    {$_(
                                      "lap.basic_information_of_applicants.combined_balance"
                                    )}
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
                                      delete $applicationData
                                        .allApplicantDetails[i]
                                        .CreditCardUtilizationMsg;
                                      $applicationData.allApplicantDetails[
                                        i
                                      ].agreeOfCreditLimit = false;
                                      delete $applicationData
                                        .allApplicantDetails[i].creditScore;

                                      delete $applicationData
                                        .allApplicantDetails[i]
                                        .agreeOfCreditLimit;
                                      if (
                                        !/^(null|[0-9]{1,13}(\.[0-9]+)?)$/.test(
                                          $applicationData.allApplicantDetails[
                                            i
                                          ].CreditCardUtilization
                                        )
                                      ) {
                                        $applicationData.allApplicantDetails[
                                          i
                                        ].CreditCardUtilization = null;
                                      }
                                    }}
                                    class="border outline-none font-Paragraph text-leastPara xs:text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                                    on:change={() => {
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
                                class="font-Paragraph text-leastPara xs:text-minParaFont pl-[3rem]"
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

                                <p
                                  class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                >
                                  <!-- Since your "Credit Utilization Ratio"
                                      (CUR) over 40%, Lenders will request you
                                      to pay-off some or all of your outstanding
                                      balances or they will reduce your Loan
                                      Eligibility.
                                      <br />
                                      <br />
                                      Further, we suggest you to close all the unused
                                      credit cards as well as reduce the outstanding
                                      balances within 10% of the card limits before
                                      submitting you loan application. These credit
                                      cards are considered as short term loans and
                                      will affect your eligibility severly. -->
                                  {@html $_(
                                    "lap.basic_information_of_applicants.credit_utilization_ratio"
                                  )}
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
                                    <p class="font-Paragraph text-paraFont">
                                      I agree
                                    </p>
                                  </label>
                                </div>

                                <br />
                              </div>
                            {/if}
                          {/if}
                          {#if $applicationData.allApplicantDetails[i].agreeOfCreditLimit && $applicationData.allApplicantDetails[i].CreditCardLimit >= 0}
                            <div
                              class="flex md:mt-[5rem] mt-[3rem] flex-col gap-4"
                            >
                              <div class="flex flex-col gap-2">
                                <p
                                  class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                                >
                                  <!-- What's the Credit Score? -->
                                  {$_(
                                    "lap.basic_information_of_applicants.credit_score"
                                  )}
                                </p>
                                <div class="flex gap-2 relative">
                                  <p
                                    class="font-Paragraph text-leastPara xs:text-minParaFont italic"
                                  >
                                    <!-- The credit score is a crucial factor that
                                    lenders consider to determine your
                                    creditworthiness. A higher credit score is
                                    essential for securing more favorable loan
                                    terms and interest rates, directly
                                    influencing loan eligibility and approval. -->
                                    {$_(
                                      "lap.basic_information_of_applicants.desc_credit_score"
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
                                class="w-full font-Paragraph text-leastPara xs:text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                <hr />
              {/if}
            </div>
          {/each}
          <div>
            {#if $applicationData.tellUsApplying != "Company (Non-individual entity)" && validatedList.success && $applicationData.selectedDuplicateRelationship == false && !checkError}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)" && listSchemaOfCompany.success && listSchemaOfDirector.success}
              <NavigationButton bind:loaderValue />
            {:else}
              <div
                class="flex flex-row w-full py-[1.5rem] justify-between gap-4"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md back-button test"
                  on:click={() => {
                    history.back();
                  }}
                >
                  {$_("back_btn")}</button
                >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md back-button test"
                  on:click={checkInputValue}>{$_("next_btn")}</button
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
