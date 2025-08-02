<script lang="ts">
  import { applicationData } from "$lib/store/stores";
  import { onMount } from "svelte";
  let empStatus = [
    "Select Employment Type",
    "Employed(Government)",
    "Employed(Private)",
    "Self-employed(Professional)",
    "Self-employed(Businessman)",
    "Self-employed(Others)",
    "Unemployed",
    "Pensioner",
    "Home-maker",
  ];
  import Radio from "./Radio.svelte";
  import FindAgeValue from "./FindAgeValue.svelte";
  import { _ } from "svelte-i18n";

  let titles = ["Mr.", "Mrs.", "Miss"];
  export let i: number;
  let countLoanRepayment = 0;
  export let inputErrorValue = [];

  $: {
    countLoanRepayment = 0;

    if ($applicationData?.allExistingApplicantDetails) {
      for (
        let index = 0;
        index < $applicationData.allExistingApplicantDetails.length - 1;
        index++
      ) {
        if (
          $applicationData.allExistingApplicantDetails[index]
            .existingRoleOfPerson == "For loan repayment only"
        ) {
          countLoanRepayment += 1;
        }
      }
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

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let detailsElement;

  onMount(() => {
    if (detailsElement) {
      detailsElement.addEventListener("toggle", () => {
        if (detailsElement.open) {
          scrollToTop();
        }
      });
    }
  });

  function findErrorsByIndex(errorsArray, index) {
    const errorObject = errorsArray[index];
    return Object.values(errorObject).some((val) => val !== "");
  }

  function findTenure() {
    $applicationData.maxEligibilityTenure = 0;
    let allowedEmploymentTypes = [
      "Employed(Government)",
      "Self-employed(Businessman)",
      "Self-employed(Professional)",
      "Self-employed(Others)",
    ];

    let checkAnyOneInGov = $applicationData.allExistingApplicantDetails.some(
      (item) => allowedEmploymentTypes.includes(item.EmploymentType)
    );

    let ageArray = $applicationData.allExistingApplicantDetails
      .filter(
        (item) => item.existingLoanType !== "Having name on the property papers"
      )
      .map((item) => item.Age?.Years);
    let minAge = Math.min(...ageArray);
    //   let minAge = Math.min(...ageArray.filter(age => age > 0));
    if (checkAnyOneInGov) {
      $applicationData.maxEligibilityTenure = 70 - minAge;
    } else {
      $applicationData.maxEligibilityTenure = 60 - minAge;
    }

    $applicationData.sbiLoanEligibilityTenure = 70 - minAge;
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
        ].maxAgeRelatedOccupation = 65;
        $applicationData.allExistingApplicantDetails[index].dateOfBirth = "";
        $applicationData.allExistingApplicantDetails[index].Age = {};
        $applicationData.allExistingApplicantDetails[index].selectedAge = 0;
      }
    }
  }
</script>

<details
  class="group divide-borderColor/50 divide-y bg-white text-black"
  bind:this={detailsElement}
>
  <summary
    class="flex cursor-pointer list-none items-center justify-between py-4 group-open:text-spanColor"
  >
    {#if inputErrorValue.length > 0}
      <div
        class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md bg-gray-300 py-1 px-3 rounded-md
			{findErrorsByIndex(inputErrorValue, i) ? 'text-dangerColor' : 'text-black'}"
      >
        {#if $applicationData.tellUsApplying == "Family"}
          <p
            class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md"
          >
            {$_("plot-loan.loan-structure.coapplicant_title_family")}
            #{i}
            {findErrorsByIndex(inputErrorValue, i) ? "Incomplete" : ""}
          </p>
        {:else if $applicationData.tellUsApplying == "Couple"}
          <p
            class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md"
          >
            {$_("plot-loan.loan-structure.coapplicant_title_couple")}
          </p>
          {findErrorsByIndex(inputErrorValue, i) ? "Incomplete" : ""}
        {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
          <p
            class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md"
          >
            {$_("plot-loan.loan-structure.coapplicant_title_family")}
            #{i}
            {findErrorsByIndex(inputErrorValue, i) ? "Incomplete" : ""}
          </p>
        {/if}
      </div>
    {:else}
      <div
        class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md bg-gray-300 py-1 px-3 rounded-md"
      >
        {#if $applicationData.tellUsApplying == "Family"}
          <p
            class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md"
          >
            {$_("plot-loan.loan-structure.coapplicant_title_family")}
            #{i}
          </p>
        {:else if $applicationData.tellUsApplying == "Couple"}
          <p
            class="font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md"
          >
            {$_("plot-loan.loan-structure.coapplicant_title_couple")}
          </p>
        {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
          <p
            class=" font-FourthHead text-subPara xs:text-subHeadingForm lg:text-subHeadingForm-md"
          >
            {$_("plot-loan.loan-structure.coapplicant_title_family")}
            #{i}
          </p>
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
        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12h-15" />
      </svg>
    </div>
  </summary>

  <div>
    <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
      <div class="flex flex-col gap-2">
        <p
          class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
            i
          ]?.fullNameOfApplicant
            ? 'text-dangerColor'
            : 'text-black'}"
        >
          {$_("plot-loan.loan-structure.coapplicant_full_name_label")}
        </p>
        <div class="flex gap-2 relative">
          <p class="font-Paragraph text-leastPara xs:text-minParaFont italic">
            {$_("plot-loan.loan-structure.coapplicant_full_name_description")}
          </p>
        </div>
      </div>

      <div
        class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
      >
        <select
          name="title"
          id=""
          class="outline-none absolute text-center top-0 h-full rounded-l-sm bg-black text-white font-FourthHead text-leastPara xs:text-subParaFont lg:text-paraFont"
          bind:value={$applicationData.allExistingApplicantDetails[i].title}
          on:change={() => {
            if (inputErrorValue[i]) {
              delete inputErrorValue[i].existingRoleOfPerson;
              inputErrorValue = [...inputErrorValue];
            }
            if ($applicationData.allExistingApplicantDetails[i]?.titleError) {
              $applicationData.allExistingApplicantDetails[i].titleError = "";
              delete $applicationData.allExistingApplicantDetails[i].titleError;
            }

            if ($applicationData.allExistingApplicantDetails[i].title == "") {
              $applicationData.allExistingApplicantDetails[
                i
              ].fullNameOfApplicant = "";
            }
          }}
        >
          <option value="" selected>Title</option>
          {#each titles as title}
            <option value={title} class="">{title}</option>
          {/each}
        </select>

        <input
          type="text"
          name=""
          id="area"
          placeholder={$applicationData.allExistingApplicantDetails[i]?.title ==
          ""
            ? "First select title"
            : "Enter the full name"}
          class="outline-none font-Paragraph text-leastPara xs:text-subParaFont lg:text-paraFont w-full pl-[4rem] bg-white p-[0.7rem] rounded-md px-[4rem] focus:ring-2 ring-btnBg"
          bind:value={
            $applicationData.allExistingApplicantDetails[i].fullNameOfApplicant
          }
          on:input={() => {
            if (
              !/^[a-zA-Z\s\x00]{0,29}$/.test(
                $applicationData.allExistingApplicantDetails[i]
                  .fullNameOfApplicant
              )
            ) {
              $applicationData.allExistingApplicantDetails[
                i
              ].fullNameOfApplicant = "";
            }

            if (inputErrorValue[i]) {
              delete inputErrorValue[i].fullNameOfApplicant;
              inputErrorValue = [...inputErrorValue];
            }

            if ($applicationData.allExistingApplicantDetails[i].title == "") {
              $applicationData.allExistingApplicantDetails[
                i
              ].fullNameOfApplicant = "";
              $applicationData.allExistingApplicantDetails[i].titleError =
                "Select title";
            } else {
              delete $applicationData.allExistingApplicantDetails[i]
                ?.titleError;
            }
          }}
        />
      </div>
      {#if $applicationData.allExistingApplicantDetails[i]?.titleError == "Select title"}
        <p
          class="font-Paragraph text-leastPara xs:text-minParaFont text-dangerColor"
        >
          {$_("plot-loan.loan-structure.coapplicant_title_error")}
        </p>
      {/if}
    </div>

    {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
        <p
          class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
            i
          ]?.existingRoleOfPerson
            ? 'text-dangerColor'
            : 'text-black'}"
        >
          {#if $applicationData.LoanType == "Balance Transfer Only" || $applicationData.PlotLoanActivity == "Balance Transfer Only" || $applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only"}
            {$_(
              "plot-loan.loan-structure.coapplicant_role_label_existing_loan"
            )}
          {:else if $applicationData.LoanType == "New Loan" || $applicationData.PlotLoanActivity == "New Loan"}
            {$_("plot-loan.loan-structure.coapplicant_role_label_new_loan")}
          {/if}
        </p>

        <div class="flex w-full flex-col justify-between gap-2 cursor-pointer">
          {#if $applicationData.tellUsApplying == "Couple"}
            {#if $applicationData.tellUsApplying == "Couple" && $applicationData.allExistingApplicantDetails[0].existingRoleOfPerson != "For loan repayment only"}
              <Radio
                groupName={String(i) + "existingRole"}
                groupValue="For loan repayment only"
                showValue={$_(
                  "plot-loan.loan-structure.coapplicant_role_options_repayment"
                )}
                groupId={String(i) + "propTypePlot"}
                bind:groupVal={
                  $applicationData.allExistingApplicantDetails[i]
                    .existingRoleOfPerson
                }
                onChange={() => {
                  if (inputErrorValue[i]) {
                    delete inputErrorValue[i].existingRoleOfPerson;
                    inputErrorValue = [...inputErrorValue];
                  }

                  $applicationData.allExistingApplicantDetails[
                    i
                  ].EmploymentType = "Select Employment Type";
                }}
              />
            {:else if $applicationData.tellUsApplying != "Couple"}
              <Radio
                groupName={String(i) + "existingRole"}
                groupValue="For loan repayment only"
                showValue={$_(
                  "plot-loan.loan-structure.coapplicant_role_options_repayment"
                )}
                groupId={String(i) + "propTypePlot"}
                bind:groupVal={
                  $applicationData.allExistingApplicantDetails[i]
                    .existingRoleOfPerson
                }
                onChange={() => {
                  if (inputErrorValue[i]) {
                    delete inputErrorValue[i].existingRoleOfPerson;
                    inputErrorValue = [...inputErrorValue];
                  }
                  $applicationData.allExistingApplicantDetails[
                    i
                  ].EmploymentType = "Select Employment Type";
                }}
              />
            {/if}

            <Radio
              groupName={String(i) + "existingRole"}
              groupValue="Having name on the property papers"
              showValue={$_(
                "plot-loan.loan-structure.coapplicant_role_options_name_property"
              )}
              groupId={String(i) + "propTypeHouse"}
              bind:groupVal={
                $applicationData.allExistingApplicantDetails[i]
                  .existingRoleOfPerson
              }
              onChange={() => {
                if (inputErrorValue[i]) {
                  delete inputErrorValue[i].existingRoleOfPerson;
                  inputErrorValue = [...inputErrorValue];
                }
                $applicationData.allExistingApplicantDetails[i].EmploymentType =
                  "Select Employment Type";
              }}
            />

            <Radio
              groupName={String(i) + "existingRole"}
              groupValue="Loan repayment and having name on the property papers"
              showValue={$_(
                "plot-loan.loan-structure.coapplicant_role_options_both"
              )}
              groupId={String(i) + "propTypeFlat"}
              bind:groupVal={
                $applicationData.allExistingApplicantDetails[i]
                  .existingRoleOfPerson
              }
              onChange={() => {
                if (inputErrorValue[i]) {
                  delete inputErrorValue[i].existingRoleOfPerson;
                  inputErrorValue = [...inputErrorValue];
                }
                $applicationData.allExistingApplicantDetails[i].EmploymentType =
                  "Select Employment Type";
              }}
            />
          {:else}
            {#if countLoanRepayment != $applicationData.allExistingApplicantDetails.length - 1 || i != countLoanRepayment}
              <Radio
                groupName={String(i) + "existingRole"}
                groupValue="For loan repayment only"
                showValue={$_(
                  "plot-loan.loan-structure.coapplicant_role_options_repayment"
                )}
                groupId={String(i) + "propTypePlot"}
                bind:groupVal={
                  $applicationData.allExistingApplicantDetails[i]
                    .existingRoleOfPerson
                }
                onChange={() => {
                  if (inputErrorValue[i]) {
                    delete inputErrorValue[i].existingRoleOfPerson;
                    inputErrorValue = [...inputErrorValue];
                  }
                  $applicationData.allExistingApplicantDetails[
                    i
                  ].EmploymentType = "Select Employment Type";
                }}
              />
            {/if}

            <Radio
              groupName={String(i) + "existingRole"}
              groupValue="Having name on the property papers"
              showValue={$_(
                "plot-loan.loan-structure.coapplicant_role_options_name_property"
              )}
              groupId={String(i) + "propTypeHouse"}
              bind:groupVal={
                $applicationData.allExistingApplicantDetails[i]
                  .existingRoleOfPerson
              }
              onChange={() => {
                if (inputErrorValue[i]) {
                  delete inputErrorValue[i].existingRoleOfPerson;
                  inputErrorValue = [...inputErrorValue];
                }
                $applicationData.allExistingApplicantDetails[i].EmploymentType =
                  "Select Employment Type";
              }}
            />

            <Radio
              groupName={String(i) + "existingRole"}
              groupValue="Loan repayment and having name on the property papers"
              showValue={$_(
                "plot-loan.loan-structure.coapplicant_role_options_both"
              )}
              groupId={String(i) + "propTypeFlat"}
              bind:groupVal={
                $applicationData.allExistingApplicantDetails[i]
                  .existingRoleOfPerson
              }
              onChange={() => {
                if (inputErrorValue[i]) {
                  delete inputErrorValue[i].existingRoleOfPerson;
                  inputErrorValue = [...inputErrorValue];
                }
              }}
            />
          {/if}
        </div>
      </div>
    {/if}

    {#if $applicationData.allExistingApplicantDetails[i].title != "Mr." && $applicationData.allExistingApplicantDetails[i].existingRoleOfPerson == "For loan repayment only" && $applicationData.tellUsApplying != "Company (Non-individual entity)"}
      <div
        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
      >
        <div
          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-red-500"
        ></div>

        <p class="font-Paragraph text-leastPara xs:text-minParaFont italic">
          {@html $_("plot-loan.loan-structure.coapplicant_female_repayment_warning")}
        </p>
      </div>
    {/if}
    {#if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
        <div class="flex flex-col gap-2">
          <p
            class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
              i
            ]?.dateOfBirth
              ? 'text-dangerColor'
              : 'text-black'}"
          >
            {$_("plot-loan.loan-structure.coapplicant_age_label")}
          </p>
          <div class="flex gap-2 relative">
            <p class="font-Paragraph text-leastPara xs:text-minParaFont italic">
              {$_("plot-loan.loan-structure.coapplicant_age_description")}
            </p>
          </div>
        </div>

        <FindAgeValue
          bind:ageValue={
            $applicationData.allExistingApplicantDetails[i].selectedAge
          }
          bind:maxAge={
            $applicationData.allExistingApplicantDetails[i]
              .maxAgeRelatedOccupation
          }
          onChange={() => {
            if (inputErrorValue[i]) {
              delete inputErrorValue[i].dateOfBirth;
              inputErrorValue = [...inputErrorValue];
            }
            const selectedAge =
              $applicationData.allExistingApplicantDetails[i].selectedAge;
            $applicationData.allExistingApplicantDetails[i].dateOfBirth =
              calculateDOBFromAge(selectedAge);
            $applicationData.allExistingApplicantDetails[i].Age = {
              Years: selectedAge,
              Month: 0,
            };
            findTenure();
          }}
        />
      </div>
    {/if}

    {#if $applicationData.tellUsApplying != "Company (Non-individual entity)"}
      {#if $applicationData.ApplicantIsNRI == "Yes"}
        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
          <div class="flex flex-col gap-2">
            <p
              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
            >
              {$_("plot-loan.loan-structure.coapplicant_nri_label")}
            </p>
          </div>
          <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
            <Radio
              groupName={String(i) + "applicantIsNRI"}
              groupValue="Yes"
              showValue={$_(
                "plot-loan.loan-structure.nri_option_yes"
              )}
              groupId={String(i) + "applicantIsNRIYes"}
              bind:groupVal={
                $applicationData.allExistingApplicantDetails[i].applicantIsNRI
              }
              onClick={() =>
                delete $applicationData.allExistingApplicantDetails[i]
                  .PFdeducted}
              onChange={() => {
                $applicationData.allExistingApplicantDetails[i].EmploymentType =
                  "Select Employment Type";
              }}
            />
            <Radio
              groupName={String(i) + "applicantIsNRI"}
              groupValue="No"
              showValue={$_(
                "plot-loan.loan-structure.nri_option_no"
              )}
              groupId={String(i) + "applicantIsNRINo"}
              bind:groupVal={
                $applicationData.allExistingApplicantDetails[i].applicantIsNRI
              }
              onChange={() => {
                $applicationData.allExistingApplicantDetails[i].EmploymentType =
                  "Select Employment Type";
              }}
            />
          </div>
        </div>
      {/if}

      <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
        <label
          for="employType"
          class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
            i
          ]?.EmploymentType
            ? 'text-dangerColor'
            : 'text-black'}"
        >
          {$_("plot-loan.loan-structure.coapplicant_employment_label")}
        </label>

        <select
          name=""
          id="employType"
          class="w-full font-Paragraph {$applicationData
            .allExistingApplicantDetails[i]?.occupationNRIError
            ? 'text-dangerColor'
            : ''} text-leastPara md:text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white"
          bind:value={
            $applicationData.allExistingApplicantDetails[i].EmploymentType
          }
          on:change={() => {
            delete $applicationData.allExistingApplicantDetails[i].PFdeducted;
            if (inputErrorValue[i]) {
              delete inputErrorValue[i].EmploymentType;
              inputErrorValue = [...inputErrorValue];
            }
            findMaxAge(i);

            findTenure();
          }}
        >
          {#each empStatus as status, k}
            {#if $applicationData.allExistingApplicantDetails[i].existingRoleOfPerson == "Loan repayment and having name on the property papers" || $applicationData.allExistingApplicantDetails[i].existingRoleOfPerson == "For loan repayment only"}
              {#if $applicationData.allExistingApplicantDetails[i].applicantIsNRI == "Yes" && $applicationData.ApplicantIsNRI == "Yes"}
                {#if empStatus[k] == "Employed(Private)" || empStatus[k] == "Employed(Government)" || empStatus[k] == "Select Employment Type"}
                  <option value={status} class="">{status}</option>
                {/if}
              {:else if empStatus[k] != "Unemployed" && empStatus[k] != "Home-maker"}
                <option value={status}>{status}</option>
              {/if}
            {:else if $applicationData.allExistingApplicantDetails[i].applicantIsNRI == "Yes" && $applicationData.ApplicantIsNRI == "Yes"}
              {#if empStatus[k] != "Self-employed(Others)" && empStatus[k] != "Self-employed(Businessman)" && empStatus[k] != "Self-employed(Professional)"}
                <option value={status} class="">{status}</option>
              {/if}
            {:else}
              <option value={status}>{status}</option>
            {/if}
          {/each}
        </select>
      </div>

      {#if $applicationData.allExistingApplicantDetails[i].EmploymentType == "Employed(Private)"}
        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
          <div class="flex flex-col gap-2">
            <p
              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
            >
              {$_("plot-loan.loan-structure.coapplicant_pf_label")}
            </p>
            <div class="flex gap-2 relative">
              <p
                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
              >
                {$_("plot-loan.loan-structure.pf_description")}
              </p>
            </div>
          </div>
          <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
            <Radio
              groupName={String(i) + "PFdeducted"}
              groupValue="Yes"
              showValue={$_("plot-loan.loan-structure.pf_option_yes")}
              groupId={String(i) + "PFdeductedYes"}
              bind:groupVal={
                $applicationData.allExistingApplicantDetails[i].PFdeducted
              }
            />
            <Radio
              groupName={String(i) + "PFdeducted"}
              groupValue="No"
              showValue={$_("plot-loan.loan-structure.pf_option_no")}
              groupId={String(i) + "PFdeductedNo"}
              bind:groupVal={
                $applicationData.allExistingApplicantDetails[i].PFdeducted
              }
            />
          </div>
        </div>
      {/if}
      {#if $applicationData.allExistingApplicantDetails[i]?.EmploymentType != "Select Employment Type"}
        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
          <div class="flex flex-col gap-2">
            <p
              class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont {inputErrorValue[
                i
              ]?.dateOfBirth
                ? 'text-dangerColor'
                : 'text-black'}"
            >
              {$_("plot-loan.loan-structure.coapplicant_age_label")}
            </p>
            <div class="flex gap-2 relative">
              <p
                class="font-Paragraph text-leastPara xs:text-minParaFont italic"
              >
                {$_("plot-loan.loan-structure.coapplicant_age_description")}
              </p>
            </div>
          </div>

          <FindAgeValue
            bind:ageValue={
              $applicationData.allExistingApplicantDetails[i].selectedAge
            }
            bind:maxAge={
              $applicationData.allExistingApplicantDetails[i]
                .maxAgeRelatedOccupation
            }
            onChange={() => {
              if (inputErrorValue[i]) {
                delete inputErrorValue[i].dateOfBirth;
                inputErrorValue = [...inputErrorValue];
              }
              const selectedAge =
                $applicationData.allExistingApplicantDetails[i].selectedAge;
              $applicationData.allExistingApplicantDetails[i].dateOfBirth =
                calculateDOBFromAge(selectedAge);
              $applicationData.allExistingApplicantDetails[i].Age = {
                Years: selectedAge,
                Month: 0,
              };
              findTenure();
            }}
          />
        </div>
      {/if}
    {/if}
  </div>
</details>
<hr />
