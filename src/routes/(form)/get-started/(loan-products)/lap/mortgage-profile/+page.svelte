<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { onMount } from "svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { goto } from "$app/navigation";
  import AlertModal from "$lib/components/AlertModal.svelte";
  import { _ } from "svelte-i18n";
  // import schema from "../lapSinglePage.json"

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

  const toWords = new ToWords();
  const minimumPropertyCost = 2500000;
  const maxPropertyCost = 9999999999;

  $: {
    if ($applicationData.propCost) {
      $applicationData.propCost;
    }
  }

  let TenureOptions = 0;
  let eligblityData: any;
  let maxTenureOfExtraAmount = 0;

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
        eligblityData = await response.json();
        ////console.log(eligblityData, 'kkkkkkkk');
      } else {
        ////console.log('Failed to update value');
      }
    } catch (error) {
      ////console.log('Error:');
    }

  }
  onMount(async () => {
    let tempMortgageYear = 0;
    if ($applicationData) {
      if ($applicationData.mortgageYear) {
        tempMortgageYear = $applicationData.mortgageYear;
        delete $applicationData.mortgageYear;
      }
      callApi();
      if (!$applicationData.mortgageYear) {
        $applicationData.mortgageYear =
          tempMortgageYear > 0 ? tempMortgageYear : 5;
      }
    }
  });

  $: if (eligblityData?.data?.TenureOptions) {
    TenureOptions = eligblityData.data.TenureOptions;
    maxTenureOfExtraAmount = TenureOptions;

    if (maxTenureOfExtraAmount > 15) {
      maxTenureOfExtraAmount = 15;
    }

    if ($applicationData.LAPType === "LAP") {
      if (TenureOptions > 15) {
        TenureOptions = 15;
      }
    } else if ($applicationData.LAPType === "Drop-line OverDraft (DOD)") {
      if (TenureOptions > 10) {
        TenureOptions = 10;
      }
    }

    $applicationData.highestPossibleLoanAmount =
      eligblityData.data.highestPossibleLoanAmount;
  }
  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }

  $: {
    if (
      $applicationData.propCost >= minimumPropertyCost &&
      $applicationData.propCost < maxPropertyCost
    ) {
      delete $applicationData.propertycostError;
    }

    if (
      $applicationData.RequiredLoanAmount >
      $applicationData.propCost * $applicationData.LAPLTV
    ) {
      $applicationData.excessRequiredLoanAmountMsg = "Yes";
    } else {
      $applicationData.excessRequiredLoanAmountMsg = "No";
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
  //   console.log("transformUserData", "hii_2");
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

{#if !loaderValue && TenureOptions}
  <div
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
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-title">
              {$_("lap.mortgage_profile.title")}
            </h3>
          </div>

          <div class="flex flex-col gap-4 mt-2">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subPara lg:text-paraFont">
                {$_("lap.mortgage_profile.lap_term")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-leastPara italic">
                  {$_("lap.mortgage_profile.desc_lap_term_first")}
                  <span>{TenureOptions}</span>
                  {$_("lap.mortgage_profile.desc_lap_term_two")}
                </p>
              </div>
            </div>
            <div class="w-full relative">
              <div
                class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-minParaFont md:text-subParaFont border border-iconColor"
              >
                years
              </div>
              <div>
                <select
                  name=""
                  id=""
                  bind:value={$applicationData.mortgageYear}
                  class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  placeholder="Select Your Tenure"
                >
                  {#if TenureOptions}
                    {#each Array(TenureOptions - (5 - 1)) as item, i}
                      <option value={i + 5}>{i + 5} Years</option>
                    {/each}
                  {/if}
                </select>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara lg:text-paraFont">
                  {$_("lap.mortgage_profile.curr_value")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    {$_("lap.mortgage_profile.desc_curr_value")}
                  </p>
                </div>
              </div>

              {#if $applicationData.foundProp === "No"}
                <p
                  class="font-Paragraph text-leastPara italic md:text-subParaFont md:text-[1rem] text-mbSubHead leading-[1rem] opacity-70"
                >
                  {$_("lap.mortgage_profile.not_prop_err")}
                </p>
              {/if}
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
                  placeholder="Property value"
                  bind:value={$applicationData.propCost}
                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                  on:input={() => {
                    delete $applicationData.propertycostError;
                    if ($applicationData.propCost < 0) {
                      $applicationData.propCost = null;
                    }
                  }}
                  on:change={() => {
                    if ($applicationData.propCost < minimumPropertyCost) {
                      $applicationData.propertycostError = "Yes";
                    }
                    if ($applicationData.propCost > maxPropertyCost) {
                      $applicationData.propertycostError = "Yes";
                    }
                  }}
                />
              </div>
            </div>
            {#if $applicationData.propCost}
              <span class="font-Paragraph text-leastPara pl-[3rem]"
                >{toWords.convert($applicationData.propCost)}</span
              >
            {/if}
          </div>
          {#if $applicationData.propertycostError == "Yes"}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>
              {#if $applicationData.propCost < minimumPropertyCost}
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    {$_("lap.mortgage_profile.prop_cost_err")}
                  </p>
                </div>
              {:else if $applicationData.propCost > maxPropertyCost}
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    {$_("lap.mortgage_profile.prop_cost_err2")}
                  </p>
                </div>
              {/if}
            </div>
          {/if}
          {#if $applicationData.mortgageYear && $applicationData.propCost && $applicationData.propertycostError != "Yes"}
            <div class="flex flex-col gap-4 mt-[2rem]">
              <div class="flex flex-col gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara lg:text-paraFont">
                    {$_("lap.mortgage_profile.specify_loan")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {$_("lap.mortgage_profile.desc_first")}
                      <span
                        >{roundnum(
                          $applicationData.propCost * $applicationData.LAPLTV,
                          1000
                        ).toLocaleString("en-IN")}</span
                      >, {$_("lap.mortgage_profile.desc_sec")}.
                    </p>
                  </div>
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
                    placeholder="Enter Your Required Amount"
                    on:keyup={() => {
                      if (
                        $applicationData.RequiredLoanAmount >
                        Math.round(
                          $applicationData.propCost * $applicationData.LAPLTV
                        )
                      ) {
                        $applicationData.excessRequiredLoanAmountMsg = "Yes";
                      } else {
                        $applicationData.excessRequiredLoanAmountMsg = "no";
                        delete $applicationData.excessRequiredLoanAmountMsg;
                      }
                    }}
                    on:focus={() => {
                      $applicationData.RequiredLoanAmountMag = "No";
                      delete $applicationData.RequiredLoanAmountMag;
                    }}
                    bind:value={$applicationData.RequiredLoanAmount}
                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    on:change={() => {
                      if ($applicationData.RequiredLoanAmount < 3000000) {
                        $applicationData.RequiredLoanAmountMag = "Yes";
                      }
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.RequiredLoanAmount}
                <span class="font-Paragraph text-leastPara pl-[3rem]"
                  >{toWords.convert($applicationData.RequiredLoanAmount)}</span
                >
              {/if}

              {#if $applicationData.RequiredLoanAmountMag == "Yes" && $applicationData.RequiredLoanAmount >= 500000}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- While we'll show you the best offers, we're unable to
                    process loans under ₹30 Lakh due to service limitations.
                    Thank you for understanding. -->
                    {$_("lap.mortgage_profile.short_limit_err")}
                  </p>
                </div>
              {/if}
              {#if $applicationData.RequiredLoanAmountMag == "Yes" && $applicationData.RequiredLoanAmount < 500000}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>
                  <p class="font-Paragraph text-leastPara italic">
                   {$_("lap.mortgage_profile.under_5lkh_err")}
                  </p>
                </div>
              {/if}

              {#if $applicationData.excessRequiredLoanAmountMsg == "Yes"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>
                  <p class="font-Paragraph text-leastPara italic">
                     {$_("lap.mortgage_profile.limit_err")} {Math.round(
                      $applicationData.propCost * $applicationData.LAPLTV
                    )}
                  </p>
                </div>
              {/if}
            </div>
          {/if}

          {#if ($applicationData.SpecificLoanRequirement == "No" || $applicationData.RequiredLoanAmount >= 500000) && $applicationData.excessRequiredLoanAmountMsg != "Yes"}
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
            </div>
          {/if}
        </div>
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>

        <div class="flex flex-col w-full gap-4 justify-center">
          <h2
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("lap.mortgage_profile.title")}
          </h2>
        </div>

        <div class="flex flex-col gap-4 mt-[2rem]">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              {$_("lap.mortgage_profile.lap_term")}
            </p>
            <div class="flex gap-2 relative">
              <p class="font-Paragraph text-minParaFont italic">
                {$_("lap.mortgage_profile.desc_lap_term_first")}
                {TenureOptions}
                <!-- years. A longer term means you'll have lower monthly payments, but
                you'll pay more interest over time. Don't worry, you can change your
                mind later. -->
                {$_("lap.mortgage_profile.desc_lap_term_two")}
              </p>
            </div>
          </div>
          <div class="w-full relative">
            <div
              class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-minParaFont md:text-subParaFont border border-iconColor"
            >
              years
            </div>
            <div>
              <select
                name=""
                id=""
                bind:value={$applicationData.mortgageYear}
                class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                placeholder="Select Your Tenure"
              >
                {#if TenureOptions}
                  {#each Array(TenureOptions - (5 - 1)) as item, i}
                    <option value={i + 5}>{i + 5} Years</option>
                  {/each}
                {/if}
              </select>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
          <div class="flex flex-col gap-2">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("lap.mortgage_profile.curr_value")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  {$_("lap.mortgage_profile.desc_curr_value")}
                </p>
              </div>
            </div>

            {#if $applicationData.foundProp === "No"}
              <p
                class="font-Paragraph text-minParaFont md:text-subParaFont md:text-[1rem] text-mbSubHead leading-[1rem] opacity-70"
              >
                <!-- Because you haven't found a property yet, your best guess on the
                price of the property you would like to buy is fine at this
                point. -->
                {$_("lap.mortgage_profile.not_prop_err")}
              </p>
            {/if}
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
                placeholder="Property value"
                bind:value={$applicationData.propCost}
                class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                on:input={() => {
                  delete $applicationData.propertycostError;
                  if ($applicationData.propCost < 0) {
                    $applicationData.propCost = null;
                  }
                }}
                on:change={() => {
                  if ($applicationData.propCost < minimumPropertyCost) {
                    $applicationData.propertycostError = "Yes";
                  }
                  if ($applicationData.propCost > maxPropertyCost) {
                    $applicationData.propertycostError = "Yes";
                  }
                }}
              />
            </div>
          </div>
          {#if $applicationData.propCost}
            <span class="font-Paragraph text-minParaFont pl-[3rem]"
              >{toWords.convert($applicationData.propCost)}</span
            >
          {/if}
        </div>
        {#if $applicationData.propertycostError == "Yes"}
          <div
            class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
            ></div>
            {#if $applicationData.propCost < minimumPropertyCost}
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  <!-- We are providing services for the minimum loan amount of 25
                  Lakhs Hence the property cost should be more than 25 Lakhs. -->
                  {$_("lap.mortgage_profile.prop_cost_err")}
                </p>
              </div>
            {:else if $applicationData.propCost > maxPropertyCost}
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  <!-- We are providing services for the maximum loan amount of 900
                  Cr. Hence the property cost should be less than 900 Cr. -->
                  {$_("lap.mortgage_profile.prop_cost_err2")}
                </p>
              </div>
            {/if}
          </div>
        {/if}
        {#if $applicationData.mortgageYear && $applicationData.propCost && $applicationData.propertycostError != "Yes"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_("lap.mortgage_profile.specify_loan")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    {$_("lap.mortgage_profile.desc_first")}
                    <span
                      >{roundnum(
                        $applicationData.propCost * $applicationData.LAPLTV,
                        1000
                      ).toLocaleString("en-IN")}</span
                    >, {$_("lap.mortgage_profile.desc_sec")}.
                  </p>
                </div>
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
                  placeholder="Enter Your Required Amount"
                  on:focus={() => {
                    $applicationData.RequiredLoanAmountMag = "No";
                    delete $applicationData.RequiredLoanAmountMag;
                  }}
                  bind:value={$applicationData.RequiredLoanAmount}
                  class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                  on:change={() => {
                    if ($applicationData.RequiredLoanAmount < 3000000) {
                      $applicationData.RequiredLoanAmountMag = "Yes";
                    }
                  }}
                />
              </div>
            </div>
            {#if $applicationData.RequiredLoanAmount}
              <span class="font-Paragraph text-minParaFont pl-[3rem]"
                >{toWords.convert($applicationData.RequiredLoanAmount)}</span
              >
            {/if}

            {#if $applicationData.RequiredLoanAmountMag == "Yes" && $applicationData.RequiredLoanAmount >= 500000}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>
                <p class="font-Paragraph text-minParaFont">
                  {$_("lap.mortgage_profile.short_limit_err")}
                </p>
              </div>
            {/if}
            {#if $applicationData.RequiredLoanAmountMag == "Yes" && $applicationData.RequiredLoanAmount < 500000}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-red-500"
                ></div>
                <p class="font-Paragraph text-minParaFont">
                  <!-- We do not provide services for the requirement value less than
                  5,00,000. -->
                  {$_("lap.mortgage_profile.under_5lkh_err")}
                </p>
              </div>
            {/if}

            {#if $applicationData.excessRequiredLoanAmountMsg == "Yes"}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>
                <p class="font-Paragraph text-minParaFont">
                  {$_("lap.mortgage_profile.limit_err")}
                  {Math.round(
                    $applicationData.propCost * $applicationData.LAPLTV
                  )}
                </p>
              </div>
            {/if}
          </div>
        {/if}

        {#if ($applicationData.SpecificLoanRequirement == "No" || $applicationData.RequiredLoanAmount >= 500000) && $applicationData.excessRequiredLoanAmountMsg != "Yes"}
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
          </div>
        {/if}
      </div>
    {/if}
  </div>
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
