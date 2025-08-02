<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { onMount } from "svelte";
  import Radio from "$lib/components/Radio.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { goto } from "$app/navigation";
  import { _ } from "svelte-i18n";
  import AlertModal from "$lib/components/AlertModal.svelte";
  // import schema from "../unsecureSingleData.json"
 

  const toWords = new ToWords();
  let highestPossibleLoanAmount = 0;
  

  let modal = false;
  let previousDataIsAvailable = false;
  let dataLost = false;

  let loaderValue = true;

  onMount(() => {
    if ($applicationData?.LoanName) {
      loaderValue = false;
    }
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

  let TenureOptions = 5;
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
        ////console.log('Failed to update value');
      }
    } catch (error) {
      ////console.log('Error:');
    }
  }
  onMount(async () => {
    if ($applicationData?.LoanName) {
      loaderValue = true;

      try {
        await callApi();
      } finally {
        loaderValue = false;
      }
    }

    if ($applicationData.unSecureLoanType != "Drop-line OverDraft (DOD)") {
      if ($applicationData.mortgageYear > 5) {
        $applicationData.mortgageYear = 3;
      } else if (TenureOptions > 0)
        if ($applicationData.mortgageYear > TenureOptions) {
          $applicationData.mortgageYear = TenureOptions;
        }
    }
  });

  $: {
    if (dataOfObject) {
      $applicationData.BankCardData = dataOfObject.data?.BankCardData;
      $applicationData.idealEligibility = dataOfObject.data?.BankCardData;
      TenureOptions = dataOfObject.data?.TenureOptions;
      highestPossibleLoanAmount = dataOfObject.data?.highestPossibleLoanAmount;
      if (highestPossibleLoanAmount > 0) {
        highestPossibleLoanAmount =
          Math.round(highestPossibleLoanAmount / 100) * 100; // 100
      }
      $applicationData.applicantsEligibilityData =
        dataOfObject.data?.applicantsEligibilityData;
    }
  }
  let loanAmountError = false;
  async function tenureChange() {
    loaderValue = true;

    try {
      await callApi();

      if (
        highestPossibleLoanAmount > $applicationData.RequiredLoanAmount &&
        $applicationData.RequiredLoanAmount > 0
      ) {
        loanAmountError = false;
      } else if ($applicationData.RequiredLoanAmount > 0) {
        loanAmountError = true;
      } else {
        loanAmountError = false;
      }
    } catch (error) {
      console.error("API call failed:", error);
      loanAmountError = true;
    } finally {
      loaderValue = false;
    }
  }
  
   ///////  this comment is important does not delete this  ///
  // const creditScoreOptions = {
  //   "0": "750-779",
  //   "1": "650-699",
  //   "2": "700-729",
  //   "3": "730-749",
  //   "4": "750-779",
  //   "5": "780-799",
  //   "6": "more than 800"
  // };

 ///// this function is filter data with description start here  //////// 
  // function transformUserData(userData, schema) {
   
  //   const transformed = {
  //     loanTransaction: {},
  //     allApplicantDetails: []
  //   };
  //   const getQuestion = (section, key) => {
  //     return schema[section]?.[key]?.question || '';
  //   };
  //   Object.keys(schema.loanTransaction).forEach(key => {
  //     if (userData[key] !== undefined && userData[key] != 0 && userData[key] != "") {
  //       transformed.loanTransaction[key] = {
  //         value: userData[key],
  //         description: getQuestion('loanTransaction', key)
  //       };
  //     }
  //   });

    
  //   if (Array.isArray(userData.allApplicantDetails)) {
  //     userData.allApplicantDetails.forEach(applicant => {
  //       const transformedApplicant = {};
  //       Object.keys(schema.allApplicantDetails).forEach(key => {
  //         if (applicant[key] !== undefined) {
  //           // Special handling for creditScore to map key to value
  //           if (key === 'creditScore' && creditScoreOptions[applicant[key]] !== undefined) {
  //             transformedApplicant[key] = {
  //               value: creditScoreOptions[applicant[key]],
  //               description: getQuestion('allApplicantDetails', key)
  //             };
  //           } else {
  //             transformedApplicant[key] = {
  //               value: applicant[key],
  //               description: getQuestion('allApplicantDetails', key)
  //             };
  //           }
  //         }
  //       });
  //       transformed.allApplicantDetails.push(transformedApplicant);
  //     });
  //   }

  //   return transformed;
  // }
  /////////// end ///////////////////////

  //// this function is filter data with only key value  start code ///////

  // function transformUserData(userData, schema) {
   
  //   const transformed = {
  //     loanTransaction: {},
  //     allApplicantDetails: []
  //   };

  //   // Transform loanTransaction
  //   Object.keys(schema.loanTransaction).forEach(key => {
  //     if (userData[key] !== undefined && userData[key] != 0 && userData[key] != "") {
  //       transformed.loanTransaction[key] = userData[key];
  //     }
  //   });

  //   // Transform allApplicantDetails
  //   if (Array.isArray(userData.allApplicantDetails)) {
  //     userData.allApplicantDetails.forEach(applicant => {
  //       const transformedApplicant = {};
  //       Object.keys(schema.allApplicantDetails).forEach(key => {
  //         if (applicant[key] !== undefined) {
  //           if (key === 'creditScore' && creditScoreOptions[applicant[key]] !== undefined) {
  //             transformedApplicant[key] = creditScoreOptions[applicant[key]];
  //           } else {
  //             transformedApplicant[key] = applicant[key];
  //           }
  //         }
  //       });
  //       transformed.allApplicantDetails.push(transformedApplicant);
  //     });
  //   }

  //   return transformed;
  // }

///////// end code //////////////

///// call filter data function////////////
//  let transformedData = {};
//  function generateData(){
//     transformedData = transformUserData($applicationData, schema);
//     console.log(transformedData,"generateData")
//  }
</script>
<!-- <button on:click={()=> {generateData()}}>click and filter Data</button> -->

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
      {#if $applicationData.LoanType == "New Loan"}
        <div class="flex flex-col justify-center w-full">
          <div
            class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl"
          >
            <FormLogo />
          </div>
          <div class="flex flex-col w-full gap-2 px-4 pt-[1rem] justify-center">
            <div class="flex flex-col gap-2 flex-start w-full">
              <h3 class="font-FirstHead text-title">
                {$_("collateral_loan_requirements.loan_requirement")}
              </h3>
            </div>
            <div class="flex flex-col gap-4 mt-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  {$_("collateral_loan_requirements.how_long_would_be")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- Term is the full length of your loan - anywhere from 1 to -->
                    {$_(
                      "collateral_loan_requirements.how_long_would_be_para_two"
                    )}
                    {TenureOptions}
                    <!-- years. A longer term means you'll have lower monthly payments,
                    but you'll pay more interest over time. Don't worry, you can
                    change your mind later.  -->
                    {$_(
                      "collateral_loan_requirements.how_long_would_be_para_two"
                    )}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-leastPara border border-iconColor"
                >
                  {$_("collateral_loan_requirements.how_long_would_be_years")}
                </div>
                <div>
                  <select
                    name=""
                    id=""
                    bind:value={$applicationData.mortgageYear}
                    on:change={() => {
                      tenureChange();
                      delete $applicationData.RequiredLoanAmount;
                    }}
                    class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    placeholder="Select Your Tenure"
                  >
                    {#if TenureOptions}
                      {#each Array(TenureOptions) as item, i}
                        <option value={i + 1}>{i + 1}</option>
                      {/each}
                    {/if}
                  </select>
                </div>
              </div>
            </div>
            {#if $applicationData.mortgageYear}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {$_("collateral_loan_requirements.specific_loan_amount")}
                  </p>
                </div>
                <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                  <Radio
                    groupName="SpecificLoanRequirement"
                    groupValue="Yes"
                    showValue={$_(
                      "collateral_loan_requirements.specific_loan_amount_yes"
                    )}
                    groupId="SpecificLoanRequirementYes"
                    bind:groupVal={$applicationData.SpecificLoanRequirement}
                    on:click={() => delete $applicationData.RequiredLoanAmount}
                  />

                  <Radio
                    groupName="SpecificLoanRequirement"
                    groupValue="No"
                    showValue={$_(
                      "collateral_loan_requirements.specific_loan_amount_no"
                    )}
                    groupId="SpecificLoanRequirementNo"
                    bind:groupVal={$applicationData.SpecificLoanRequirement}
                    onClick={() => delete $applicationData.RequiredLoanAmount}
                  />
                </div>
              </div>
            {/if}
            {#if $applicationData.SpecificLoanRequirement == "Yes"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      {$_(
                        "collateral_loan_requirements.specific_loan_amount_yes_desire_amount"
                      )}
                      {Math.round(highestPossibleLoanAmount).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>
                </div>
                <div class="w-full relative">
                  <div
                    class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                  >
                    <i class="fa-solid fa-indian-rupee-sign"></i>
                  </div>
                  <div>
                    <input
                      type="number"
                      on:wheel={(event) => event.currentTarget.blur()}
                      name=""
                      id=""
                      placeholder="Enter the amount"
                      bind:value={$applicationData.RequiredLoanAmount}
                      on:input={() => {
                        delete $applicationData.RequiredLoanAmountError;
                        if ($applicationData.RequiredLoanAmount < 0) {
                          delete $applicationData.RequiredLoanAmount;
                        }
                        if (
                          $applicationData.RequiredLoanAmount >
                          highestPossibleLoanAmount
                        ) {
                          $applicationData.RequiredLoanAmount =
                            highestPossibleLoanAmount;
                        }
                        loanAmountError = false;
                      }}
                      on:change={() => {
                        if ($applicationData.RequiredLoanAmount < 100000) {
                          $applicationData.RequiredLoanAmountError = "Yes";
                        } else {
                          $applicationData.RequiredLoanAmountError = "No";
                        }
                      }}
                      class="border outline-none font-Paragraph text-leastPara md:text-leastParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    />
                  </div>
                </div>
                {#if $applicationData.RequiredLoanAmount}
                  <span class="font-Paragraph text-leastPara pl-[3rem]"
                    >{toWords.convert(
                      $applicationData.RequiredLoanAmount
                    )}</span
                  >
                {/if}
              </div>

              {#if $applicationData.RequiredLoanAmountError == "Yes"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>
                  <p class="font-Paragraph text-leastPara italic">
                    {$_(
                      "collateral_loan_requirements.specific_loan_amount_yes_desire_amount_error"
                    )}
                  </p>
                </div>
              {/if}
            {/if}
            <div>
              {#if ($applicationData.SpecificLoanRequirement == "No" || $applicationData.RequiredLoanAmount >= 100000) && !loanAmountError}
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
                  <!-- </div> -->
                </div>
              {/if}
            </div>
          </div>
        </div>
        <!-- </div>
        </div> -->
      {:else}
        <div class="w-full">
          <!-- <div
            class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
          > -->
          <div
            class="flex flex-col w-full lg:w-11/12 gap-2 pt-[1rem] justify-center"
          >
            <h3 class="font-FirstHead text-title">
              Applicant(s) age is more than allowed Age
            </h3>
          </div>
          <!-- </div> -->
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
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
        </div>
      {/if}
    {:else if !$isMobile}
      {#if $applicationData.LoanType == "New Loan"}
        <div
          class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]"
        >
          <div class="absolute right-[2rem] top-4 w-full">
            <FormLogo />
          </div>

          <div class="flex flex-col gap-2 flex-start w-full">
            <h3
              class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
            >
              {$_("collateral_loan_requirements.loan_requirement")}
            </h3>
          </div>
          <div class="flex flex-col gap-4 mt-[2rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("collateral_loan_requirements.how_long_would_be")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  <!-- Term is the full length of your loan - anywhere from 1 to -->
                  {$_(
                    "collateral_loan_requirements.how_long_would_be_para_two"
                  )}
                  {TenureOptions}
                  <!-- years. A longer term means you'll have lower monthly payments,
                  but you'll pay more interest over time. Don't worry, you can
                  change your mind later.  -->
                  {$_(
                    "collateral_loan_requirements.how_long_would_be_para_two"
                  )}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>
            <div class="w-full relative">
              <div
                class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-minParaFont md:text-subParaFont border border-iconColor"
              >
                {$_("collateral_loan_requirements.how_long_would_be_years")}
              </div>
              <div>
                <select
                  name=""
                  id=""
                  bind:value={$applicationData.mortgageYear}
                  on:change={() => {
                    tenureChange();
                    delete $applicationData.RequiredLoanAmount;
                  }}
                  class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  placeholder="Select Your Tenure"
                >
                  {#if TenureOptions}
                    {#each Array(TenureOptions) as item, i}
                      <option value={i + 1}>{i + 1}</option>
                    {/each}
                  {/if}
                </select>
              </div>
            </div>
          </div>
          {#if $applicationData.mortgageYear}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_("collateral_loan_requirements.specific_loan_amount")}
                </p>
              </div>
              <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                <Radio
                  groupName="SpecificLoanRequirement"
                  groupValue="Yes"
                  showValue={$_(
                    "collateral_loan_requirements.specific_loan_amount_yes"
                  )}
                  groupId="SpecificLoanRequirementYes"
                  bind:groupVal={$applicationData.SpecificLoanRequirement}
                  on:click={() => delete $applicationData.RequiredLoanAmount}
                />

                <Radio
                  groupName="SpecificLoanRequirement"
                  groupValue="No"
                  showValue={$_(
                    "collateral_loan_requirements.specific_loan_amount_no"
                  )}
                  groupId="SpecificLoanRequirementNo"
                  bind:groupVal={$applicationData.SpecificLoanRequirement}
                  onClick={() => delete $applicationData.RequiredLoanAmount}
                />
              </div>
            </div>
          {/if}
          {#if $applicationData.SpecificLoanRequirement == "Yes"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- Please specify your desired loan amount, you can enter up to {Math.round(
                      highestPossibleLoanAmount
                    ).toLocaleString("en-IN")} -->
                    {$_(
                      "collateral_loan_requirements.specific_loan_amount_yes_desire_amount"
                    )}
                    {Math.round(highestPossibleLoanAmount).toLocaleString(
                      "en-IN"
                    )}
                  </p>
                </div>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                >
                  <i class="fa-solid fa-indian-rupee-sign"></i>
                </div>
                <div>
                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id=""
                    placeholder="Enter the amount"
                    bind:value={$applicationData.RequiredLoanAmount}
                    on:input={() => {
                      delete $applicationData.RequiredLoanAmountError;
                      if ($applicationData.RequiredLoanAmount < 0) {
                        delete $applicationData.RequiredLoanAmount;
                      }
                      if (
                        $applicationData.RequiredLoanAmount >
                        highestPossibleLoanAmount
                      ) {
                        $applicationData.RequiredLoanAmount =
                          highestPossibleLoanAmount;
                      }
                      loanAmountError = false;
                    }}
                    on:change={() => {
                      if ($applicationData.RequiredLoanAmount < 100000) {
                        $applicationData.RequiredLoanAmountError = "Yes";
                      } else {
                        $applicationData.RequiredLoanAmountError = "No";
                      }
                    }}
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                  />
                </div>
              </div>
              {#if $applicationData.RequiredLoanAmount}
                <span class="font-Paragraph text-minParaFont pl-[3rem]"
                  >{toWords.convert($applicationData.RequiredLoanAmount)}</span
                >
              {/if}
            </div>

            {#if $applicationData.RequiredLoanAmountError == "Yes"}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>
                <p class="font-Paragraph text-minParaFont italic">
                  {$_(
                    "collateral_loan_requirements.specific_loan_amount_yes_desire_amount_error"
                  )}
                </p>
              </div>
            {/if}
          {/if}
          <div>
            {#if ($applicationData.SpecificLoanRequirement == "No" || $applicationData.RequiredLoanAmount >= 100000) && !loanAmountError}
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
      {:else}
        <div class="w-full">
          <!-- <div
            class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
          > -->
          <div class="flex flex-col w-11/12 gap-2 pt-[1rem] justify-center">
            <h3
              class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
            >
              Applicant(s) age is more than allowed Age
            </h3>
          </div>
          <!-- </div> -->
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
            <button
              type="button"
              id="backBtn"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
              on:click={() => {
                history.back();
              }}>Back</button
            >
          </div>
        </div>
      {/if}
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
