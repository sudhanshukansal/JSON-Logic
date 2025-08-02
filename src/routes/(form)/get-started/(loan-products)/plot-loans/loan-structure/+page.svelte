<script lang="ts">
  import CoApplicant from "$lib/components/CoApplicant.svelte";
  import PlotNavigationButton from "$lib/components/PlotNavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores.js";
  import { beforeNavigate, goto } from "$app/navigation";
  import { onMount } from "svelte";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import FindAgeValue from "$lib/components/FindAgeValue.svelte";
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

  onMount(() => {
    if (
      $applicationData.ApplicantIsNRI == "Yes" &&
      $applicationData.tellUsApplying == "Individual / Sole-Proprietor"
    ) {
      $applicationData.allExistingApplicantDetails[0].applicantIsNRI = "Yes";
    }
  });

  let countNumberOfNRIYes = 0;
  let countNumberOfNRINo = 0;
  let yesChangePreviousquestion = false;
  let NoChangePreviousquestion = false;
  let minAgeOfCompany = 3;
  let maxAgeOfCompany = 20;

  $: {
    countNumberOfNRIYes = 0;
    countNumberOfNRINo = 0;
    if ($applicationData?.allExistingApplicantDetails) {
      for (
        let index = 0;
        index < $applicationData.allExistingApplicantDetails.length;
        index++
      ) {
        if (
          $applicationData.allExistingApplicantDetails[index].applicantIsNRI ==
          "No"
        ) {
          countNumberOfNRINo += 1;
        }
        if (
          $applicationData.allExistingApplicantDetails[index].applicantIsNRI ==
          "Yes"
        ) {
          countNumberOfNRIYes += 1;
        }
      }
    }
    if (
      yesChangePreviousquestion &&
      $applicationData?.ApplicantIsNRI == "Yes"
    ) {
      $applicationData.allExistingApplicantDetails.forEach((applicant) => {
        delete applicant.applicantIsNRI;
      });
      $applicationData.allExistingApplicantDetails = [
        ...$applicationData.allExistingApplicantDetails,
      ];

      $applicationData.ApplicantIsNRI = "No";
    }
  }

  let NRIError = false;

  $: {
    if (
      countNumberOfNRIYes + countNumberOfNRINo ==
      $applicationData.allExistingApplicantDetails.length
    ) {
      NRIError = true;
    }
  }

  function calculateDOBFromAge(age) {
    const today = new Date();
    const birthYear = today.getFullYear() - age;
    const dob = new Date(birthYear, today.getMonth(), today.getDate());
    const month = dob.getMonth() + 1;
    const day = dob.getDate();
    const year = dob.getFullYear();
    return `${month}/${day}/${year}`;
  }

  function syncChangedFields() {
    $applicationData.allApplicantDetails =
      $applicationData.allApplicantDetails.map((target, index) => {
        const source = $applicationData.allExistingApplicantDetails[index];
        const result = {};
        let majorFieldChanged = false;

        // Compare and update each field from source to target
        for (const key in source) {
          const srcVal = source[key];
          const tgtVal = target[key];

          if (
            typeof srcVal === "object" &&
            srcVal !== null &&
            !Array.isArray(srcVal)
          ) {
            // Deep compare nested objects like Age
            result[key] = {};
            for (const nestedKey in srcVal) {
              if (
                tgtVal?.[nestedKey] === null ||
                tgtVal?.[nestedKey] === undefined ||
                srcVal[nestedKey] !== tgtVal?.[nestedKey]
              ) {
                result[key][nestedKey] = srcVal[nestedKey];
              } else {
                result[key][nestedKey] = tgtVal[nestedKey];
              }
            }
          } else {
            const isChanged =
              srcVal !== tgtVal || tgtVal === null || tgtVal === undefined;
            result[key] = isChanged ? srcVal : tgtVal;

            if (
              (key === "EmploymentType" || key === "existingRoleOfPerson") &&
              isChanged
            ) {
              majorFieldChanged = true;
            }
          }
        }

        if (majorFieldChanged) {
          // Remove all fields from target that are NOT in source
          for (const key in target) {
            if (!(key in source)) {
              delete result[key];
            }
          }
        } else {
          // Preserve any extra fields from the original target
          for (const key in target) {
            if (!(key in result)) {
              result[key] = target[key];
            }
          }
        }

        return result;
      });
  }

  let empStatus = [
    "Select Employment Type",
    "Employed(Government)",
    "Employed(Private)",
    "Self-employed(Professional)",
    "Self-employed(Businessman)",
    "Self-employed(Others)",
    "Unemployed",
    "Home-maker",
  ];
  let titles = ["Mr.", "Mrs.", "Miss"];

  let id = 0;
  export function getUniqueId(): string {
    return id++ + "";
  }
  if ($applicationData.tellUsApplying == "Individual / Sole-Proprietor") {
    if ($applicationData.allExistingApplicantDetails.length != 1) {
      $applicationData.allExistingApplicantDetails = [];
      $applicationData.allExistingApplicantDetails = [
        {
          fullNameOfApplicant: "",
          existingRoleOfPerson: "",
          title: "",
          Age: {},
          EmploymentType: "Select Employment Type",
          dateOfBirth: "",
        },
      ];
    }
  } else if ($applicationData.tellUsApplying == "Family") {
    if (
      $applicationData.allExistingApplicantDetails.length !=
      $applicationData.numberOfDirectorOrApplicant
    ) {
      $applicationData.allExistingApplicantDetails = [];
      for (let i = 0; i < $applicationData.numberOfDirectorOrApplicant; i++) {
        $applicationData.allExistingApplicantDetails = [
          ...$applicationData.allExistingApplicantDetails,
          {
            fullNameOfApplicant: "",
            existingRoleOfPerson: "",
            title: "",
            Age: {},
            EmploymentType: "Select Employment Type",
            dateOfBirth: "",
          },
        ];
      }
    }
  } else if ($applicationData.tellUsApplying == "Couple") {
    if ($applicationData.allExistingApplicantDetails.length != 2) {
      $applicationData.allExistingApplicantDetails = [];
      $applicationData.allExistingApplicantDetails = [
        {
          fullNameOfApplicant: "",
          existingRoleOfPerson: "",
          title: "",
          Age: {},
          EmploymentType: "Select Employment Type",
          dateOfBirth: "",
        },
        {
          fullNameOfApplicant: "",
          existingRoleOfPerson: "",
          title: "Mr.",
          Age: {},
          EmploymentType: "Select Employment Type",
          dateOfBirth: "",
        },
      ];
    }
  } else if (
    $applicationData.tellUsApplying == "Company (Non-individual entity)"
  ) {
    $applicationData.maxEligibilityTenure = 40;
    if ($applicationData.typeOfCompany != "One Person Company (OPC)") {
      if (
        $applicationData.allExistingApplicantDetails.length !=
        $applicationData.numberOfDirectorOrApplicant + 1
      ) {
        $applicationData.allExistingApplicantDetails = [];
        for (
          let i = 0;
          i < $applicationData.numberOfDirectorOrApplicant + 1;
          i++
        ) {
          if (i == 0) {
            $applicationData.allExistingApplicantDetails = [
              ...$applicationData.allExistingApplicantDetails,
              { companyName: "", dateOfIncorporation: "" },
            ];
          } else {
            $applicationData.allExistingApplicantDetails = [
              ...$applicationData.allExistingApplicantDetails,
              { fullNameOfApplicant: "", dateOfBirth: "" },
            ];
          }
        }
      }
    } else {
      if (
        $applicationData.allExistingApplicantDetails.length !=
        $applicationData.numberOfDirectorOrApplicant
      ) {
        $applicationData.allExistingApplicantDetails = [];
        for (let i = 0; i < $applicationData.numberOfDirectorOrApplicant; i++) {
          if (i == 0) {
            $applicationData.allExistingApplicantDetails = [
              ...$applicationData.allExistingApplicantDetails,
              { companyName: "", dateOfIncorporation: "" },
            ];
          } else {
            $applicationData.allExistingApplicantDetails = [
              ...$applicationData.allExistingApplicantDetails,
              { fullNameOfApplicant: "", dateOfBirth: "" },
            ];
          }
        }
      }
    }
  }
  if (!$applicationData.selectedToRemove) {
    $applicationData.selectedToRemove = [];
  }

  function hasEmptyValues(obj) {
    if ($applicationData.tellUsApplying == "Company (Non-individual entity)") {
      return (
        obj.fullNameOfApplicant == "" ||
        obj.companyName == "" ||
        obj.dateOfIncorporation == "" ||
        obj.dateOfBirth == ""
      );
    } else {
      return (
        obj.existingRoleOfPerson == "" ||
        obj.fullNameOfApplicant == "" ||
        obj.EmploymentType == "Select Employment Type" ||
        obj.dateOfBirth == ""
      );
    }
  }

  function handleBeforeNavigate(navigation) {
    syncChangedFields();
  }
  beforeNavigate(handleBeforeNavigate);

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

  function checkInputValue() {
    inputErrorValue = [];
    if ($applicationData.tellUsApplying != "Company (Non-individual entity)") {
      function validateApplicants(applicants) {
        return applicants
          .map((applicant, index) => {
            let errors = {};

            if (!applicant.fullNameOfApplicant.trim()) {
              errors.fullNameOfApplicant = "Enter the value";
            }

            if (!applicant.existingRoleOfPerson.trim()) {
              errors.existingRoleOfPerson = "Select the value";
            }
            if (
              applicant.title != "Mr." &&
              applicant.existingRoleOfPerson == "For loan repayment only"
            ) {
              errors.existingRoleOfPerson = "Select the value";
            }

            if (!applicant.dateOfBirth.trim()) {
              errors.dateOfBirth = "Select the value";
            }

            if (applicant.EmploymentType === "Select Employment Type") {
              errors.EmploymentType = "Select the value";
            }

            return Object.keys(errors).length > 0 ? errors : {};
          })
          .filter((item) => item !== null);
      }

      inputErrorValue = validateApplicants(
        $applicationData.allExistingApplicantDetails
      );
    } else {
      function validateApplicants(applicants) {
        let inputErrorValue = [];

        return applicants
          .map((applicant, index) => {
            let errors = {};

            if (
              "fullNameOfApplicant" in applicant &&
              (!applicant.fullNameOfApplicant ||
                !applicant.fullNameOfApplicant.trim())
            ) {
              errors.fullNameOfApplicant = "Enter the value";
            }

            if (
              "existingRoleOfPerson" in applicant &&
              (!applicant.existingRoleOfPerson ||
                !applicant.existingRoleOfPerson.trim())
            ) {
              errors.existingRoleOfPerson = "Select the value";
            }

            if (
              "dateOfBirth" in applicant &&
              (!applicant.dateOfBirth || !applicant.dateOfBirth.trim())
            ) {
              errors.dateOfBirth = "Select the value";
            }

            if (
              "EmploymentType" in applicant &&
              (!applicant.EmploymentType ||
                applicant.EmploymentType === "Select Employment Type")
            ) {
              errors.EmploymentType = "Select the value";
            }

            if (
              "companyName" in applicant &&
              (!applicant.companyName || !applicant.companyName.trim())
            ) {
              errors.companyName = "Enter the value";
            }

            if (
              "dateOfIncorporation" in applicant &&
              (!applicant.dateOfIncorporation ||
                !applicant.dateOfIncorporation.trim())
            ) {
              errors.dateOfIncorporation = "Enter the value";
            }

            return Object.keys(errors).length > 0 ? errors : {};
          })
          .filter((item) => item !== null);
      }

      inputErrorValue = validateApplicants(
        $applicationData.allExistingApplicantDetails
      );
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

  function findErrorsByIndex(errorsArray, index) {
    const errorObject = errorsArray[index];
    return Object.values(errorObject).some((val) => val !== "");
  }

  function findTenure() {
    $applicationData.maxEligibilityTenure = 0;
    $applicationData.sbiLoanEligibilityTenure = 0;
    if ($applicationData.tellUsApplying == "Individual / Sole-Proprietor") {
      if (
        $applicationData.allExistingApplicantDetails[0].EmploymentType ==
        "Employed(Private)"
      ) {
        if ($applicationData.allExistingApplicantDetails[0].Age?.Years > 18) {
          $applicationData.maxEligibilityTenure =
            60 - $applicationData.allExistingApplicantDetails[0].Age?.Years;
          $applicationData.sbiLoanEligibilityTenure =
            70 - $applicationData.allExistingApplicantDetails[0].Age?.Years;
        }
      } else {
        if ($applicationData.allExistingApplicantDetails[0].Age?.Years > 18) {
          $applicationData.maxEligibilityTenure =
            70 - $applicationData.allExistingApplicantDetails[0].Age?.Years;
          $applicationData.sbiLoanEligibilityTenure =
            $applicationData.maxEligibilityTenure;
        }
      }
    } else if (
      $applicationData.tellUsApplying == "Company (Non-individual entity)"
    ) {
      $applicationData.maxEligibilityTenure = 40;
      $applicationData.sbiLoanEligibilityTenure = 40;
    }
  }

  function findMaxAge(index) {
    if (
      $applicationData.allExistingApplicantDetails[index].existingLoanType !==
      "Having name on the property papers"
    ) {
      if (
        $applicationData.allExistingApplicantDetails[index].EmploymentType ==
        "Employed(Private)"
      ) {
        $applicationData.allExistingApplicantDetails[
          index
        ].maxAgeRelatedOccupation = 55;
        $applicationData.allExistingApplicantDetails[index].dateOfBirth = "";
        $applicationData.allExistingApplicantDetails[index].Age = {};
        $applicationData.allExistingApplicantDetails[index].selectedAge = 0;
      } else if (
        $applicationData.allExistingApplicantDetails[index].EmploymentType
      ) {
        $applicationData.allExistingApplicantDetails[
          index
        ].maxAgeRelatedOccupation = 55;
        $applicationData.allExistingApplicantDetails[index].dateOfBirth = "";
        $applicationData.allExistingApplicantDetails[index].Age = {};
        $applicationData.allExistingApplicantDetails[index].selectedAge = 0;
      }
    }
  }

  let checkFemaleApplicantIsRepaymentOnly = false;

  $: {
    if ($applicationData.tellUsApplying != "Company (Non-individual entity)") {
      checkFemaleApplicantIsRepaymentOnly =
        $applicationData.allExistingApplicantDetails.some(
          (applicant) =>
            applicant.title != "Mr." &&
            applicant.existingRoleOfPerson == "For loan repayment only"
        );
    } else {
      checkFemaleApplicantIsRepaymentOnly = false;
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
        <div class="flex flex-col w-full gap-2 px-4 pt-[1rem] justify-center">
          <div class="flex flex-col w-full gap-4 justify-center">
            {#if $applicationData.PlotLoanActivity == "Balance Transfer"}
              <h3 class="font-FirstHead text-title">
               {$_("plot-loan.loan-structure.title_balance_transfer")}
              </h3>
            {:else if $applicationData.PlotLoanActivity == "New Loan"}
              <h3 class="font-FirstHead text-title">  {$_("plot-loan.loan-structure.title_new_loan")}</h3>
            {/if}
          </div>

          {#each $applicationData?.allExistingApplicantDetails as applicant, index}
            <div class="w-full mx-auto mt-2">
              {#if index == 0}
                <details class="group divide-y divide-fadeColor" open>
                  <summary
                    class="flex cursor-pointer list-none items-center justify-between py-2"
                  >
                    {#if inputErrorValue.length > 0}
                      <div
                        class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md
					  {findErrorsByIndex(inputErrorValue, index)
                          ? 'text-dangerColor'
                          : 'text-black'}"
                      >
                        {#if $applicationData.tellUsApplying == "Individual / Sole-Proprietor"}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_individual"
                          )} {findErrorsByIndex(inputErrorValue, index)
                            ? "Incomplete"
                            : ""}
                        {:else if $applicationData.tellUsApplying == "Couple"}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_couple"
                          )} {findErrorsByIndex(
                            inputErrorValue,
                            index
                          )
                            ? "Incomplete"
                            : ""}
                        {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                           {$_(
                            "plot-loan.loan-structure.applicant_label_company"
                          )} {findErrorsByIndex(
                            inputErrorValue,
                            index
                          )
                            ? "Incomplete"
                            : ""}
                        {:else}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_family"
                          )} {findErrorsByIndex(
                            inputErrorValue,
                            index
                          )
                            ? "Incomplete"
                            : ""}
                        {/if}
                      </div>
                    {:else}
                      <div
                        class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md"
                      >
                        {#if $applicationData.tellUsApplying == "Individual / Sole-Proprietor"}
                           {$_(
                            "plot-loan.loan-structure.applicant_label_individual"
                          )}
                        {:else if $applicationData.tellUsApplying == "Couple"}
                         {$_(
                            "plot-loan.loan-structure.applicant_label_couple"
                          )}
                        {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                         {$_(
                            "plot-loan.loan-structure.applicant_label_company"
                          )}
                        {:else}
                         {$_(
                            "plot-loan.loan-structure.applicant_label_family"
                          )}
                        {/if}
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

                  <div class="flex flex-col">
                    <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                            <span
                              class={inputErrorValue[index]?.fullNameOfApplicant
                                ? "text-dangerColor"
                                : "text-black"}
                              >{$_(
                                "plot-loan.loan-structure.name_question_individual"
                              )}</span
                            >
                          {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                            <span
                              class={inputErrorValue[index]?.companyName
                                ? "text-dangerColor"
                                : "text-black"}> {$_(
                                "plot-loan.loan-structure.name_question_company"
                              )}</span
                            >
                          {/if}
                        </p>

                        <span class="font-Paragraph text-leastPara italic">
                          {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                           {$_(
                              "plot-loan.loan-structure.name_description_individual"
                            )}
                          {:else}
                            {$_(
                              "plot-loan.loan-structure.name_description_company"
                            )}
                          {/if}
                        </span>
                      </div>
                      {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                        <div
                          class="flex w-full flex-row justify-between cursor-pointer border rounded-md relative overflow-hidden border-iconColor"
                        >
                          <select
                            name="title"
                            id=""
                            class="outline-none absolute text-center top-0 h-full rounded-l-sm bg-black text-white font-FourthHead text-leastPara"
                            bind:value={
                              $applicationData.allExistingApplicantDetails[0]
                                .title
                            }
                            on:change={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index]
                                  .existingRoleOfPerson;
                                inputErrorValue = [...inputErrorValue];
                              }
                              if (
                                $applicationData.allExistingApplicantDetails[0]
                                  ?.titleError
                              ) {
                                $applicationData.allExistingApplicantDetails[0].titleError =
                                  "";
                                delete $applicationData
                                  .allExistingApplicantDetails[0].titleError;
                              }

                              if (
                                $applicationData.allExistingApplicantDetails[0]
                                  .title == ""
                              ) {
                                $applicationData.allExistingApplicantDetails[0].fullNameOfApplicant =
                                  "";
                              }
                            }}
                          >
                            <option value="" selected>Title </option>
                            {#each titles as title}
                              <option value={title}>{title}</option>
                            {/each}
                          </select>
                          <input
                            type="text"
                            name=""
                            id="area"
                            placeholder=" {$applicationData
                              .allExistingApplicantDetails[0].title == ''
                              ? 'First select title '
                              : 'Enter the full name'}"
                            class="outline-none font-Paragraph text-leastPara w-full bg-white p-[0.7rem] rounded-md pl-[3.3rem] focus:ring-2 ring-btnBg"
                            bind:value={
                              $applicationData.allExistingApplicantDetails[0]
                                .fullNameOfApplicant
                            }
                            on:keyup={() => {
                              if (
                                !/^[a-zA-Z\s\x00]{0,29}$/.test(
                                  $applicationData
                                    .allExistingApplicantDetails[0]
                                    .fullNameOfApplicant
                                )
                              ) {
                                $applicationData.allExistingApplicantDetails[0].fullNameOfApplicant =
                                  "";
                              }
                            }}
                            on:input={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index]
                                  .fullNameOfApplicant;
                                inputErrorValue = [...inputErrorValue];
                              }
                              if (
                                $applicationData.allExistingApplicantDetails[0]
                                  .title == ""
                              ) {
                                $applicationData.allExistingApplicantDetails[0].fullNameOfApplicant =
                                  "";
                                $applicationData.allExistingApplicantDetails[0].titleError =
                                  "Select title";
                              } else {
                                delete $applicationData
                                  .allExistingApplicantDetails[0].titleError;
                              }
                            }}
                          />
                        </div>
                        {#if $applicationData.allExistingApplicantDetails[0]?.titleError == "Select title"}
                          <p
                            class="font-Paragraph text-leastPara text-dangerColor"
                          >
                            {$_("plot-loan.loan-structure.name_error_title")}
                          </p>
                        {/if}
                      {:else}
                        <div
                          class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                        >
                          <div
                            class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-black"
                          >
                            <i class="fa-solid fa-building"></i>
                          </div>

                          <input
                            type="text"
                            name=""
                            id="area"
                            placeholder="Enter company name"
                            class="outline-none font-Paragraph text-leastPara w-full bg-white p-[0.7rem] rounded-md pl-[3.3rem] focus:ring-2 ring-btnBg"
                            bind:value={
                              $applicationData.allExistingApplicantDetails[0]
                                .companyName
                            }
                            on:input={() => {
                              if (
                                !/^[a-zA-Z\s\x00]{0,29}$/.test(
                                  $applicationData
                                    .allExistingApplicantDetails[0].companyName
                                )
                              ) {
                                $applicationData.allExistingApplicantDetails[0].companyName =
                                  "";
                              }
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index].companyName;
                                inputErrorValue = [...inputErrorValue];
                              }
                            }}
                          />
                        </div>
                      {/if}
                    </div>

                    {#if $applicationData.tellUsApplying == "Couple" || $applicationData.tellUsApplying == "Family"}
                      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                        <p
                          class="font-FourthHead text-subPara {inputErrorValue[
                            index
                          ]?.existingRoleOfPerson
                            ? 'text-dangerColor'
                            : 'text-black'}"
                        >
                          {#if $applicationData.PlotLoanActivity == "Balance Transfer Only"}
                           {$_(
                              "plot-loan.loan-structure.role_question_new_loan"
                            )}
                          {:else if $applicationData.PlotLoanActivity == "New Loan"}
                            {$_(
                              "plot-loan.loan-structure.role_question_balance_transfer"
                            )}
                          {/if}
                        </p>

                        <div class="grid md:gap-2 gap-1 cursor-pointer">
                          <Radio
                            groupName={String(0) + "existingRole"}
                            groupValue="For loan repayment only"
                            showValue={$_(
                              "plot-loan.loan-structure.role_option_repayment_only"
                            )}
                            groupId={String(0) + "propTypePlot"}
                            bind:groupVal={
                              $applicationData.allExistingApplicantDetails[0]
                                .existingRoleOfPerson
                            }
                            onChange={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index]
                                  .existingRoleOfPerson;
                                inputErrorValue = [...inputErrorValue];
                              }
                            }}
                          />

                          <Radio
                            groupName={String(0) + "existingRole"}
                            groupValue="Loan repayment and having name on the property papers"
                             showValue={$_(
                              "plot-loan.loan-structure.role_option_repayment_and_property"
                            )}
                            groupId={String(0) + "propTypeFlat"}
                            bind:groupVal={
                              $applicationData.allExistingApplicantDetails[0]
                                .existingRoleOfPerson
                            }
                            onChange={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index]
                                  .existingRoleOfPerson;
                                inputErrorValue = [...inputErrorValue];
                              }
                            }}
                          />
                        </div>
                      </div>

                      {#if $applicationData.allExistingApplicantDetails[0].title != "Mr." && $applicationData.allExistingApplicantDetails[0].title != "" && $applicationData.allExistingApplicantDetails[0].existingRoleOfPerson == "For loan repayment only" && $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                        <div
                          class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                        >
                          <div
                            class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-red-500"
                          ></div>

                          <p class="font-Paragraph text-leastPara italic">
                             {@html $_(
                              "plot-loan.loan-structure.role_error_female"
                            )}
                          </p>
                        </div>
                      {/if}
                    {:else if $applicationData.tellUsApplying == "Individual / Sole-Proprietor"}
                      <p
                        class="px-3 font-Paragraph text-leastPara text-formParaColor hidden"
                      >
                       {$_(
                          "plot-loan.loan-structure.role_description_individual"
                        )} <br />
                        <span class="bg-black text-white px-2 py-1 rounded"
                          >{($applicationData.allExistingApplicantDetails[0].existingRoleOfPerson =
                            "Loan repayment and having name on the property papers")}</span
                        >
                      </p>
                    {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                      <p
                        class=" hidden px-3 font-Paragraph text-leastPara text-formParaColor"
                      >
                      {$_(
                          "plot-loan.loan-structure.role_description_company"
                        )} <br />
                        <span class="bg-black text-white px-2 py-1 rounded"
                          >{($applicationData.allExistingApplicantDetails[0].existingRoleOfPerson =
                            "Loan repayment and having name on the property papers")}</span
                        >
                      </p>
                    {/if}

                    {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                      {#if $applicationData.ApplicantIsNRI == "Yes" && $applicationData.tellUsApplying != "Individual / Sole-Proprietor"}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                              {$_(
                          "plot-loan.loan-structure.nri_question"
                        )}
                            </p>
                          </div>
                          <div
                            class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                          >
                            <Radio
                              groupName="applicantIsNRI"
                              groupValue="Yes"
                                showValue={$_("plot-loan.loan-structure.nri_option_yes")}
                              groupId="applicantIsNRIYes"
                              bind:groupVal={
                                $applicationData.allExistingApplicantDetails[0]
                                  .applicantIsNRI
                              }
                              onClick={() =>
                                delete $applicationData
                                  .allExistingApplicantDetails[0].PFdeducted}
                              onChange={() => {
                                $applicationData.allExistingApplicantDetails[0].EmploymentType =
                                  "Select Employment Type";
                              }}
                            />
                            <Radio
                              groupName="applicantIsNRI"
                              groupValue="No"
                               showValue={$_("plot-loan.loan-structure.nri_option_no")}
                              groupId="applicantIsNRINo"
                              bind:groupVal={
                                $applicationData.allExistingApplicantDetails[0]
                                  .applicantIsNRI
                              }
                              onChange={() => {
                                $applicationData.allExistingApplicantDetails[0].EmploymentType =
                                  "Select Employment Type";
                              }}
                            />
                          </div>
                        </div>
                      {/if}
                      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                        <label
                          for="employType"
                          class="font-FourthHead text-subPara {inputErrorValue[
                            index
                          ]?.EmploymentType
                            ? 'text-dangerColor'
                            : 'text-black'}"
                          >{$_("plot-loan.loan-structure.employment_question")}</label
                        >

                        <select
                          name=""
                          id="employType"
                          class="w-full text-black font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          bind:value={
                            $applicationData.allExistingApplicantDetails[0]
                              .EmploymentType
                          }
                          on:change={() => {
                            delete $applicationData
                              .allExistingApplicantDetails[0].PFdeducted;

                            if (inputErrorValue[index]) {
                              delete inputErrorValue[index].EmploymentType;
                              inputErrorValue = [...inputErrorValue];
                            }
                            findMaxAge(index);
                          }}
                        >
                          {#each empStatus as status, k}
                            {#if $applicationData.allExistingApplicantDetails[0].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allExistingApplicantDetails[0].existingRoleOfPerson == "For loan repayment only"}
                              {#if $applicationData.allExistingApplicantDetails[0].applicantIsNRI == "Yes" && $applicationData.ApplicantIsNRI == "Yes"}
                                {#if empStatus[k] == "Employed(Private)" || empStatus[k] == "Employed(Government)" || empStatus[k] == "Select Employment Type"}
                                  <option
                                    value={status}
                                    class="text-[0.8rem] md:text-[1rem]"
                                    >{status}</option
                                  >
                                {/if}
                              {:else if empStatus[k] != "Unemployed" && empStatus[k] != "Home-maker"}
                                <option value={status}>{status}</option>
                              {/if}
                            {:else if $applicationData.allExistingApplicantDetails[0].applicantIsNRI == "Yes" && $applicationData.ApplicantIsNRI == "Yes"}
                              {#if empStatus[k] != "Self-employed(Others)" && empStatus[k] != "Self-employed(Businessman)" && empStatus[k] != "Self-employed(Professional)"}
                                <option
                                  value={status}
                                  class="text-[0.8rem] md:text-[1rem]"
                                  >{status}</option
                                >
                              {/if}
                            {:else}
                              <option value={status}>{status}</option>
                            {/if}
                          {/each}
                        </select>

                        {#if $applicationData.allExistingApplicantDetails[0]?.EmploymentType == "Self-employed(Professional)"}
                          <p class=" text-leastPara text-black px-2">
                            {$_("plot-loan.loan-structure.employment_description_professional")}
                           
                          </p>
                        {:else if $applicationData.allExistingApplicantDetails[0]?.EmploymentType == "Self-employed(Businessman)"}
                          <p class=" text-leastPara text-black px-2">
                             {$_("plot-loan.loan-structure.employment_description_businessman")}
                            
                          </p>
                        {:else if $applicationData.allExistingApplicantDetails[0]?.EmploymentType == "Self-employed(Others)"}
                          <p class=" text-leastPara text-black px-2">
                            {$_("plot-loan.loan-structure.employment_description_others")} 
                           
                          </p>
                        {/if}
                      </div>

                      {#if $applicationData.allExistingApplicantDetails[0].EmploymentType == "Employed(Private)" && (($applicationData.allExistingApplicantDetails[0].applicantIsNRI == "No" && $applicationData.ApplicantIsNRI == "Yes") || $applicationData.ApplicantIsNRI == "No")}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p class="font-FourthHead text-subPara">
                               {$_("plot-loan.loan-structure.pf_question")}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                {$_("plot-loan.loan-structure.pf_description")}
                              </p>
                            </div>
                          </div>
                          <div
                            class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                          >
                            <Radio
                              groupName={String(index) + "PFdeducted"}
                              groupValue="Yes"
                               showValue={$_("plot-loan.loan-structure.pf_option_yes")}
                              groupId={String(index) + "PFdeductedYes"}
                              bind:groupVal={
                                $applicationData.allExistingApplicantDetails[0]
                                  .PFdeducted
                              }
                            />

                            <Radio
                              groupName={String(index) + "PFdeducted"}
                              groupValue="No"
                              showValue={$_("plot-loan.loan-structure.pf_option_no")}
                              groupId={String(index) + "PFdeductedNo"}
                              bind:groupVal={
                                $applicationData.allExistingApplicantDetails[0]
                                  .PFdeducted
                              }
                            />
                          </div>
                        </div>
                      {/if}
                      {#if $applicationData.allExistingApplicantDetails[0]?.EmploymentType != "Select Employment Type"}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara {inputErrorValue[
                                index
                              ]?.dateOfBirth
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                            {$_("plot-loan.loan-structure.age_question_individual")}
                             
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-leastPara italic">
                                 {$_("plot-loan.loan-structure.age_description_individual")}
                              </p>
                            </div>
                          </div>

                          <FindAgeValue
                            bind:ageValue={
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].selectedAge
                            }
                            bind:maxAge={
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].maxAgeRelatedOccupation
                            }
                            onChange={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index].dateOfBirth;
                                inputErrorValue = [...inputErrorValue];
                              }
                              const selectedAge =
                                $applicationData.allExistingApplicantDetails[
                                  index
                                ].selectedAge;
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].dateOfBirth = calculateDOBFromAge(selectedAge);
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].Age = { Years: selectedAge, Month: 0 };
                              findTenure();
                            }}
                          />
                        </div>
                      {/if}
                    {:else}
                      <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                        <p
                          class="font-FourthHead text-subPara {inputErrorValue[
                            index
                          ]?.dateOfIncorporation
                            ? 'text-dangerColor'
                            : 'text-black'} "
                        >
                          {$_(
                          "plot-loan.loan-structure.age_question_company"
                        )}
                        </p>

                        <FindAgeValue
                          bind:ageValue={
                            $applicationData.allExistingApplicantDetails[index]
                              .selectedAge
                          }
                          bind:minValue={minAgeOfCompany}
                          bind:maxAge={maxAgeOfCompany}
                          onChange={() => {
                            if (inputErrorValue[index]) {
                              delete inputErrorValue[index].dateOfIncorporation;
                              inputErrorValue = [...inputErrorValue];
                            }
                            const selectedAge =
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].selectedAge;
                            $applicationData.allExistingApplicantDetails[
                              index
                            ].dateOfIncorporation =
                              calculateDOBFromAge(selectedAge);
                            $applicationData.allExistingApplicantDetails[
                              index
                            ].Age = { Years: selectedAge, Month: 0 };
                            findTenure();
                          }}
                        />
                      </div>

                      <p class=" hidden">
                        {($applicationData.allExistingApplicantDetails[0].EmploymentType =
                          "Self-employed(Businessman)")}
                      </p>
                    {/if}
                  </div>
                </details>
                <!-- <hr /> -->
              {:else}
                <CoApplicant i={index} {inputErrorValue} />
              {/if}
            </div>
          {/each}

          {#if $applicationData.ApplicantIsNRI == "Yes" && countNumberOfNRIYes == 0 && NRIError}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-[3rem]"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <h2 class="font-Paragraph text-leastPara text-dangerColor mb-4">
                 {$_("plot-loan.loan-structure.nri_error_title")}
              </h2>
              <p class="font-Paragraph text-leastPara mb-4">
 {@html $_("plot-loan.loan-structure.nri_error_description")}
              </p>

              <div class="flex justify-end mt-2 px-2">
                <div class="">
                  <label
                    for="constructionLoanUnderstanding"
                    class="flex items-center gap-2 mt-2"
                  >
                    <input
                      id="constructionLoanUnderstanding"
                      type="checkbox"
                      bind:checked={yesChangePreviousquestion}
                    />

                   {$_("plot-loan.loan-structure.nri_error_label")}
                  </label>
                </div>
              </div>
            </div>
          {/if}
          <div>
            {#if ($applicationData.allExistingApplicantDetails.some( (obj) => hasEmptyValues(obj) ) && $applicationData.tellUsApplying != "Company (Non-individual entity)") || checkFemaleApplicantIsRepaymentOnly}
              <div
                class="flex flex-row w-full py-[1.5rem] justify-between gap-4"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={() => history.back()}> {$_("back_btn")}</button
                >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={checkInputValue}> {$_("next_btn")}</button
                >
              </div>
            {:else if ($applicationData.allExistingApplicantDetails.some( (obj) => hasEmptyValues(obj) ) && $applicationData.tellUsApplying == "Company (Non-individual entity)") || $applicationData.allExistingApplicantDetails[0].companyName == "" || checkFemaleApplicantIsRepaymentOnly}
              <div
                class="flex flex-row w-full py-[1.5rem] justify-between gap-4"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={() => history.back()}>{$_("back_btn")}</button
                >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={checkInputValue}> {$_("next_btn")}</button
                >
              </div>
            {:else if ($applicationData.ApplicantIsNRI == "Yes" && countNumberOfNRIYes == 0) || checkFemaleApplicantIsRepaymentOnly}
              <div
                class="flex flex-row w-full py-[1.5rem] justify-between gap-4"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={() => history.back()}> {$_("back_btn")}</button
                >
              </div>
            {:else}
              <PlotNavigationButton bind:loaderValue />
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>

        <div class="flex flex-col gap-2 flex-start w-full">
          <div class="flex flex-col w-full gap-4 justify-center">
            {#if $applicationData.PlotLoanActivity == "Balance Transfer"}
              <h3
                class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
              >
                {$_("plot-loan.loan-structure.title_balance_transfer")}
               
              </h3>
            {:else if $applicationData.PlotLoanActivity == "New Loan"}
              <h3
                class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
              >
                {$_("plot-loan.loan-structure.title_new_loan")}
               
              </h3>
            {/if}
          </div>

          {#each $applicationData?.allExistingApplicantDetails as applicant, index}
            <div class="w-full mx-auto mt-[2rem]">
              {#if index == 0}
                <details class="group divide-y divide-fadeColor" open>
                  <summary
                    class="flex cursor-pointer list-none items-center justify-between py-2"
                  >
                    {#if inputErrorValue.length > 0}
                      <div
                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont bg-btnBg py-1 px-3 rounded-md
						{findErrorsByIndex(inputErrorValue, index) ? 'text-dangerColor' : 'text-black'}"
                      >
                        {#if $applicationData.tellUsApplying == "Individual / Sole-Proprietor"}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_individual"
                          )}  {findErrorsByIndex(
                            inputErrorValue,
                            index
                          )
                            ? "Incomplete"
                            : ""}
                        {:else if $applicationData.tellUsApplying == "Couple"}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_couple"
                          )}  {findErrorsByIndex(
                            inputErrorValue,
                            index
                          )
                            ? "Incomplete"
                            : ""}
                        {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_company"
                          )} {findErrorsByIndex(
                            inputErrorValue,
                            index
                          )
                            ? "Incomplete"
                            : ""}
                        {:else}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_family"
                          )}  {findErrorsByIndex(
                            inputErrorValue,
                            index
                          )
                            ? "Incomplete"
                            : ""}
                        {/if}
                      </div>
                    {:else}
                      <div
                        class="font-HeadingBold text-subHeadingForm lg:text-subHeadingForm-md bg-btnBg py-1 px-3 rounded-md"
                      >
                        {#if $applicationData.tellUsApplying == "Individual / Sole-Proprietor"}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_individual"
                          )} 
                        {:else if $applicationData.tellUsApplying == "Couple"}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_couple"
                          )}  
                        {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_company"
                          )}
                        {:else}
                          {$_(
                            "plot-loan.loan-structure.applicant_label_family"
                          )} 
                        {/if}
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

                  <div class="flex flex-col">
                    <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                          {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                            <span
                              class={inputErrorValue[index]?.fullNameOfApplicant
                                ? "text-dangerColor"
                                : "text-black"}
                            >
                              {$_(
                                "plot-loan.loan-structure.name_question_individual"
                              )}</span
                            >
                          {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                            <span
                              class={inputErrorValue[index]?.companyName
                                ? "text-dangerColor"
                                : "text-black"}
                            >
                              {$_(
                                "plot-loan.loan-structure.name_question_company"
                              )} </span
                            >
                          {/if}
                        </p>

                        <span class="font-Paragraph text-minParaFont italic">
                          {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                            {$_(
                              "plot-loan.loan-structure.name_description_individual"
                            )}
                           
                          {:else}
                            {$_(
                              "plot-loan.loan-structure.name_description_company"
                            )}
                           
                          {/if}
                        </span>
                      </div>
                      {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                        <div
                          class="flex w-full flex-row justify-between cursor-pointer border rounded-md relative overflow-hidden border-iconColor"
                        >
                          <select
                            name="title"
                            id=""
                            class="outline-none absolute text-center top-0 h-full text-[0.8rem] rounded-l-sm bg-black text-white font-FourthHead text-subParaFont lg:text-paraFont"
                            bind:value={
                              $applicationData.allExistingApplicantDetails[0]
                                .title
                            }
                            on:change={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index]
                                  .existingRoleOfPerson;
                                inputErrorValue = [...inputErrorValue];
                              }
                              if (
                                $applicationData.allExistingApplicantDetails[0]
                                  ?.titleError
                              ) {
                                $applicationData.allExistingApplicantDetails[0].titleError =
                                  "";
                                delete $applicationData
                                  .allExistingApplicantDetails[0].titleError;
                              }

                              if (
                                $applicationData.allExistingApplicantDetails[0]
                                  .title == ""
                              ) {
                                $applicationData.allExistingApplicantDetails[0].fullNameOfApplicant =
                                  "";
                              }
                            }}
                          >
                            <option value="" selected>Title </option>
                            {#each titles as title}
                              <option value={title}>{title}</option>
                            {/each}
                          </select>
                          <input
                            type="text"
                            name=""
                            id="area"
                            placeholder=" {$applicationData
                              .allExistingApplicantDetails[0].title == ''
                              ? 'First select title '
                              : 'Enter the full name'}"
                            class="outline-none font-HeadingMedium w-full pl-[4rem] bg-white p-[0.7rem] rounded-md px-[4rem] focus:ring-2 ring-btnBg"
                            bind:value={
                              $applicationData.allExistingApplicantDetails[0]
                                .fullNameOfApplicant
                            }
                            on:keyup={() => {
                              if (
                                !/^[a-zA-Z\s\x00]{0,29}$/.test(
                                  $applicationData
                                    .allExistingApplicantDetails[0]
                                    .fullNameOfApplicant
                                )
                              ) {
                                $applicationData.allExistingApplicantDetails[0].fullNameOfApplicant =
                                  "";
                              }
                            }}
                            on:input={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index]
                                  .fullNameOfApplicant;
                                inputErrorValue = [...inputErrorValue];
                              }
                              if (
                                $applicationData.allExistingApplicantDetails[0]
                                  .title == ""
                              ) {
                                $applicationData.allExistingApplicantDetails[0].fullNameOfApplicant =
                                  "";
                                $applicationData.allExistingApplicantDetails[0].titleError =
                                  "Select title";
                              } else {
                                delete $applicationData
                                  .allExistingApplicantDetails[0].titleError;
                              }
                            }}
                          />
                        </div>
                        {#if $applicationData.allExistingApplicantDetails[0]?.titleError == "Select title"}
                          <p
                            class="font-Paragraph text-minParaFont text-dangerColor"
                          >
                            {$_("plot-loan.loan-structure.name_error_title")}
                          </p>
                        {/if}
                      {:else}
                        <div
                          class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                        >
                          <div
                            class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-black"
                          >
                            <i class="fa-solid fa-building"></i>
                          </div>

                          <input
                            type="text"
                            name=""
                            id="area"
                            placeholder="Enter company name"
                            class="border outline-none font-HeadingMedium w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            bind:value={
                              $applicationData.allExistingApplicantDetails[0]
                                .companyName
                            }
                            on:input={() => {
                              if (
                                !/^[a-zA-Z\s\x00]{0,29}$/.test(
                                  $applicationData
                                    .allExistingApplicantDetails[0].companyName
                                )
                              ) {
                                $applicationData.allExistingApplicantDetails[0].companyName =
                                  "";
                              }
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index].companyName;
                                inputErrorValue = [...inputErrorValue];
                              }
                            }}
                          />
                        </div>
                      {/if}
                    </div>

                    {#if $applicationData.tellUsApplying == "Couple" || $applicationData.tellUsApplying == "Family"}
                      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont {inputErrorValue[
                            index
                          ]?.existingRoleOfPerson
                            ? 'text-dangerColor'
                            : 'text-black'}"
                        >
                          {#if $applicationData.PlotLoanActivity == "Balance Transfer Only"}
                            {$_(
                              "plot-loan.loan-structure.role_question_new_loan"
                            )}
                            
                          {:else if $applicationData.PlotLoanActivity == "New Loan"}
                            {$_(
                              "plot-loan.loan-structure.role_question_balance_transfer"
                            )}
                            
                          {/if}
                        </p>

                        <div class="grid md:gap-2 gap-1 cursor-pointer">
                          <Radio
                            groupName={String(0) + "existingRole"}
                            groupValue="For loan repayment only"
                            showValue={$_(
                              "plot-loan.loan-structure.role_option_repayment_only"
                            )}
                            groupId={String(0) + "propTypePlot"}
                            bind:groupVal={
                              $applicationData.allExistingApplicantDetails[0]
                                .existingRoleOfPerson
                            }
                            onChange={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index]
                                  .existingRoleOfPerson;
                                inputErrorValue = [...inputErrorValue];
                              }
                            }}
                          />

                          <Radio
                            groupName={String(0) + "existingRole"}
                            groupValue="Loan repayment and having name on the property papers"
                            showValue={$_(
                              "plot-loan.loan-structure.role_option_repayment_and_property"
                            )}
                            groupId={String(0) + "propTypeFlat"}
                            bind:groupVal={
                              $applicationData.allExistingApplicantDetails[0]
                                .existingRoleOfPerson
                            }
                            onChange={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index]
                                  .existingRoleOfPerson;
                                inputErrorValue = [...inputErrorValue];
                              }
                            }}
                          />
                        </div>
                      </div>

                      {#if $applicationData.allExistingApplicantDetails[0].title != "Mr." && $applicationData.allExistingApplicantDetails[0].title != "" && $applicationData.allExistingApplicantDetails[0].existingRoleOfPerson == "For loan repayment only" && $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                        <div
                          class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                        >
                          <div
                            class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-red-500"
                          ></div>

                          <p class="font-Paragraph text-minParaFont italic">
                            {@html $_(
                              "plot-loan.loan-structure.role_error_female"
                            )}
                            
                          </p>
                        </div>
                      {/if}
                    {:else if $applicationData.tellUsApplying == "Individual / Sole-Proprietor"}
                      <p
                        class="px-3 font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm text-formParaColor lg:text-subHeadingForm-md hidden"
                      >
                        {$_(
                          "plot-loan.loan-structure.role_description_individual"
                        )}
                        T<br />
                        <span class="bg-black text-white px-2 py-1 rounded"
                          >{($applicationData.allExistingApplicantDetails[0].existingRoleOfPerson =
                            "Loan repayment and having name on the property papers")}</span
                        >
                      </p>
                    {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                      <p
                        class=" hidden px-3 font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm text-formParaColor lg:text-subHeadingForm-md"
                      >
                        {$_(
                          "plot-loan.loan-structure.role_description_company"
                        )}
                       <br />
                        <span class="bg-black text-white px-2 py-1 rounded"
                          >{($applicationData.allExistingApplicantDetails[0].existingRoleOfPerson =
                            "Loan repayment and having name on the property papers")}</span
                        >
                      </p>
                    {/if}

                    {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
                      {#if $applicationData.ApplicantIsNRI == "Yes" && $applicationData.tellUsApplying != "Individual / Sole-Proprietor"}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                            {$_(
                          "plot-loan.loan-structure.nri_question"
                        )}
                             
                            </p>
                          </div>
                          <div
                            class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                          >
                            <Radio
                              groupName="applicantIsNRI"
                              groupValue="Yes"
                              showValue={$_("plot-loan.loan-structure.nri_option_yes")}
                              groupId="applicantIsNRIYes"
                              bind:groupVal={
                                $applicationData.allExistingApplicantDetails[0]
                                  .applicantIsNRI
                              }
                              onClick={() =>
                                delete $applicationData
                                  .allExistingApplicantDetails[0].PFdeducted}
                              onChange={() => {
                                $applicationData.allExistingApplicantDetails[0].EmploymentType =
                                  "Select Employment Type";
                              }}
                            />
                            <Radio
                              groupName="applicantIsNRI"
                              groupValue="No"
                              showValue={$_("plot-loan.loan-structure.nri_option_no")}
                              groupId="applicantIsNRINo"
                              bind:groupVal={
                                $applicationData.allExistingApplicantDetails[0]
                                  .applicantIsNRI
                              }
                              onChange={() => {
                                $applicationData.allExistingApplicantDetails[0].EmploymentType =
                                  "Select Employment Type";
                              }}
                            />
                          </div>
                        </div>
                      {/if}
                      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                        <label
                          for="employType"
                          class="font-FourthHead text-subParaFont lg:text-paraFont {inputErrorValue[
                            index
                          ]?.EmploymentType
                            ? 'text-dangerColor'
                            : 'text-black'}"
                        >
                          {$_("plot-loan.loan-structure.employment_question")} </label
                        >

                        <select
                          name=""
                          id="employType"
                          class="w-full text-black font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          bind:value={
                            $applicationData.allExistingApplicantDetails[0]
                              .EmploymentType
                          }
                          on:change={() => {
                            delete $applicationData
                              .allExistingApplicantDetails[0].PFdeducted;

                            if (inputErrorValue[index]) {
                              delete inputErrorValue[index].EmploymentType;
                              inputErrorValue = [...inputErrorValue];
                            }
                            findMaxAge(index);
                          }}
                        >
                          {#each empStatus as status, k}
                            {#if $applicationData.allExistingApplicantDetails[0].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allExistingApplicantDetails[0].existingRoleOfPerson == "For loan repayment only"}
                              {#if $applicationData.allExistingApplicantDetails[0].applicantIsNRI == "Yes" && $applicationData.ApplicantIsNRI == "Yes"}
                                {#if empStatus[k] == "Employed(Private)" || empStatus[k] == "Employed(Government)" || empStatus[k] == "Select Employment Type"}
                                  <option
                                    value={status}
                                    class="text-[0.8rem] md:text-[1rem]"
                                    >{status}</option
                                  >
                                {/if}
                              {:else if empStatus[k] != "Unemployed" && empStatus[k] != "Home-maker"}
                                <option value={status}>{status}</option>
                              {/if}
                            {:else if $applicationData.allExistingApplicantDetails[0].applicantIsNRI == "Yes" && $applicationData.ApplicantIsNRI == "Yes"}
                              {#if empStatus[k] != "Self-employed(Others)" && empStatus[k] != "Self-employed(Businessman)" && empStatus[k] != "Self-employed(Professional)"}
                                <option
                                  value={status}
                                  class="text-[0.8rem] md:text-[1rem]"
                                  >{status}</option
                                >
                              {/if}
                            {:else}
                              <option value={status}>{status}</option>
                            {/if}
                          {/each}
                        </select>

                        {#if $applicationData.allExistingApplicantDetails[0]?.EmploymentType == "Self-employed(Professional)"}
                          <p class=" text-xs text-black px-2">
                            {$_("plot-loan.loan-structure.employment_description_professional")} 
                          </p>
                        {:else if $applicationData.allExistingApplicantDetails[0]?.EmploymentType == "Self-employed(Businessman)"}
                          <p class=" text-xs text-black px-2">
                            {$_("plot-loan.loan-structure.employment_description_businessman")} 
                          </p>
                        {:else if $applicationData.allExistingApplicantDetails[0]?.EmploymentType == "Self-employed(Others)"}
                          <p class=" text-xs text-black px-2">
                            {$_("plot-loan.loan-structure.employment_description_others")} 
                          </p>
                        {/if}
                      </div>

                      {#if $applicationData.allExistingApplicantDetails[0].EmploymentType == "Employed(Private)" && (($applicationData.allExistingApplicantDetails[0].applicantIsNRI == "No" && $applicationData.ApplicantIsNRI == "Yes") || $applicationData.ApplicantIsNRI == "No")}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont"
                            >
                              {$_("plot-loan.loan-structure.pf_question")}
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-minParaFont italic">
                                {$_("plot-loan.loan-structure.pf_description")} 
                              </p>
                            </div>
                          </div>
                          <div
                            class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                          >
                            <Radio
                              groupName={String(index) + "PFdeducted"}
                              groupValue="Yes"
                              showValue={$_("plot-loan.loan-structure.pf_option_yes")}
                              groupId={String(index) + "PFdeductedYes"}
                              bind:groupVal={
                                $applicationData.allExistingApplicantDetails[0]
                                  .PFdeducted
                              }
                            />

                            <Radio
                              groupName={String(index) + "PFdeducted"}
                              groupValue="No"
                              showValue={$_("plot-loan.loan-structure.pf_option_no")}
                              groupId={String(index) + "PFdeductedNo"}
                              bind:groupVal={
                                $applicationData.allExistingApplicantDetails[0]
                                  .PFdeducted
                              }
                            />
                          </div>
                        </div>
                      {/if}
                      {#if $applicationData.allExistingApplicantDetails[0]?.EmploymentType != "Select Employment Type"}
                        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subParaFont lg:text-paraFont {inputErrorValue[
                                index
                              ]?.dateOfBirth
                                ? 'text-dangerColor'
                                : 'text-black'}"
                            >
                              {$_("plot-loan.loan-structure.age_question_individual")}
                             
                            </p>
                            <div class="flex gap-2 relative">
                              <p class="font-Paragraph text-minParaFont italic">
                                {$_("plot-loan.loan-structure.age_description_individual")}
                                
                              </p>
                            </div>
                          </div>

                          <FindAgeValue
                            bind:ageValue={
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].selectedAge
                            }
                            bind:maxAge={
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].maxAgeRelatedOccupation
                            }
                            onChange={() => {
                              if (inputErrorValue[index]) {
                                delete inputErrorValue[index].dateOfBirth;
                                inputErrorValue = [...inputErrorValue];
                              }
                              const selectedAge =
                                $applicationData.allExistingApplicantDetails[
                                  index
                                ].selectedAge;
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].dateOfBirth = calculateDOBFromAge(selectedAge);
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].Age = { Years: selectedAge, Month: 0 };
                              findTenure();
                            }}
                          />
                        </div>
                      {/if}
                    {:else}
                      <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont {inputErrorValue[
                            index
                          ]?.dateOfIncorporation
                            ? 'text-dangerColor'
                            : 'text-black'} "
                        >
                        {$_(
                          "plot-loan.loan-structure.age_question_company"
                        )}
                         
                        </p>

                        <FindAgeValue
                          bind:ageValue={
                            $applicationData.allExistingApplicantDetails[index]
                              .selectedAge
                          }
                          bind:minValue={minAgeOfCompany}
                          bind:maxAge={maxAgeOfCompany}
                          onChange={() => {
                            if (inputErrorValue[index]) {
                              delete inputErrorValue[index].dateOfIncorporation;
                              inputErrorValue = [...inputErrorValue];
                            }
                            const selectedAge =
                              $applicationData.allExistingApplicantDetails[
                                index
                              ].selectedAge;
                            $applicationData.allExistingApplicantDetails[
                              index
                            ].dateOfIncorporation =
                              calculateDOBFromAge(selectedAge);
                            $applicationData.allExistingApplicantDetails[
                              index
                            ].Age = { Years: selectedAge, Month: 0 };
                            findTenure();
                          }}
                        />
                      </div>

                      <p class=" hidden">
                        {($applicationData.allExistingApplicantDetails[0].EmploymentType =
                          "Self-employed(Businessman)")}
                      </p>
                    {/if}
                  </div>
                </details>
                <!-- <hr /> -->
              {:else}
                <CoApplicant i={index} {inputErrorValue} />
              {/if}
            </div>
          {/each}

          {#if $applicationData.ApplicantIsNRI == "Yes" && countNumberOfNRIYes == 0 && NRIError}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-[3rem]"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <h2 class="font-Paragraph text-subParaFont text-dangerColor mb-4">
                {$_("plot-loan.loan-structure.nri_error_title")}
               
              </h2>
              <p class="font-Paragraph text-subParaFont mb-4">
                {@html $_("plot-loan.loan-structure.nri_error_description")}
              
              </p>

              <div class="flex justify-end mt-2 px-2">
                <div class="">
                  <label
                    for="constructionLoanUnderstanding"
                    class="flex items-center gap-2 mt-2"
                  >
                    <input
                      id="constructionLoanUnderstanding"
                      type="checkbox"
                      bind:checked={yesChangePreviousquestion}
                    />
                    {$_("plot-loan.loan-structure.nri_error_label")}
                  
                  </label>
                </div>
                <!-- <div class="">
				  <label
					for="constructionLoanUnderstanding"
					class="flex items-center gap-2 mt-2"
				  >
					<input
					  id="constructionLoanUnderstanding"
					  type="checkbox"
					  bind:checked={NoChangePreviousquestion}
					/>
					My statement is accurate.
				  </label>
				</div> -->
              </div>
            </div>
          {/if}
          <div>
            {#if ($applicationData.allExistingApplicantDetails.some( (obj) => hasEmptyValues(obj) ) && $applicationData.tellUsApplying != "Company (Non-individual entity)") || checkFemaleApplicantIsRepaymentOnly}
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
                  on:click={() => history.back()}
                >
                  {$_("back_btn")} </button
                >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={checkInputValue}
                >
                  {$_("next_btn")}</button
                >
                <!-- </div> -->
              </div>
            {:else if ($applicationData.allExistingApplicantDetails.some( (obj) => hasEmptyValues(obj) ) && $applicationData.tellUsApplying == "Company (Non-individual entity)") || $applicationData.allExistingApplicantDetails[0].companyName == "" || checkFemaleApplicantIsRepaymentOnly}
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
                  on:click={() => history.back()}
                >
                 {$_("back_btn")}  </button
                >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={checkInputValue}
                >
                  {$_("next_btn")} </button
                >
                <!-- </div> -->
              </div>
            {:else if ($applicationData.ApplicantIsNRI == "Yes" && countNumberOfNRIYes == 0) || checkFemaleApplicantIsRepaymentOnly}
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
                  on:click={() => history.back()}
                >
                  {$_("back_btn")} </button
                >
                <!-- </div> -->
              </div>
            {:else}
              <PlotNavigationButton bind:loaderValue />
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
