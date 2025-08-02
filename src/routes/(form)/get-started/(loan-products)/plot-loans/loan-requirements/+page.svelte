<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import PlotNavigationButton from "$lib/components/PlotNavigationButton.svelte";
  import { onMount } from "svelte";
  import Radio from "$lib/components/Radio.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import {
    schemaOfMortgageProfileOfDirectSale,
    schemaOfMortgageProfileOfSale,
  } from "$lib/formValidationSchema";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { goto } from "$app/navigation";
  import AlertModal from "$lib/components/AlertModal.svelte";
  import { _ } from "svelte-i18n";
  // import schema from "../plotSingleData.json";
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

  const minimumPropertyCost = 2500000;
  const maxPropertyCost = 9999999999;
  if (!$applicationData.ErrorOfPropCost) {
    $applicationData.ErrorOfPropCost = "No";
  }

  const regexPatternForDealValue = /^(0*[1-9]\d{0,10}|9000000000)$/;
  const toWords = new ToWords();
  const maxInputPropertyValueAllowed = 1000000000000;
  const minExtraLoanAmount = 500000;
  let requireDownPayment: number;
  let requiredPropertyValue;
  $: {
    if ($applicationData.propCost < 3333333) {
      requireDownPayment = +Math.ceil($applicationData.propCost * 0.1).toFixed(
        0
      );
    }
    if (
      $applicationData.propCost > 3333333 &&
      $applicationData.propCost < 9375000
    ) {
      requireDownPayment = +Math.ceil($applicationData.propCost * 0.2).toFixed(
        0
      );
    }
    if ($applicationData.propCost > 9375000) {
      requireDownPayment = +Math.ceil($applicationData.propCost * 0.25).toFixed(
        0
      );
    }

    if ($applicationData.dealValue < 3333333) {
      requireDownPayment = +Math.ceil($applicationData.dealValue * 0.1).toFixed(
        0
      );
    }
    if (
      $applicationData.dealValue > 3333333 &&
      $applicationData.dealValue < 9375000
    ) {
      requireDownPayment = +Math.ceil($applicationData.dealValue * 0.2).toFixed(
        0
      );
    }
    if ($applicationData.dealValue > 9375000) {
      requireDownPayment = +Math.ceil(
        $applicationData.dealValue * 0.25
      ).toFixed(0);
    }

    if ($applicationData.deposit < 333333) {
      requiredPropertyValue = +Math.ceil(
        $applicationData.deposit * 0.9
      ).toFixed(0);
    }
    if (
      $applicationData.deposit > 333333 &&
      $applicationData.deposit < 1875000
    ) {
      requiredPropertyValue = +Math.ceil(
        $applicationData.deposit * 0.8
      ).toFixed(0);
    }
    if ($applicationData.deposit > 1875000) {
      requiredPropertyValue = +Math.ceil(
        $applicationData.deposit * 0.75
      ).toFixed(0);
    }
    if (
      $applicationData.deposit < requireDownPayment &&
      requireDownPayment - $applicationData.deposit < 50000
    ) {
      $applicationData.PLConfirmationForDP = false;
      $applicationData.ChangeTheDeposit = false;
    }
  }

  let maxPossibleLoanFromBanks = [];
  let maxTenureOfExtraAmount = 0;

  let TenureOptions = 0;
  let eligblityData: any;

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
    if ($applicationData.mortgageYear) {
      tempMortgageYear = $applicationData.mortgageYear;
      delete $applicationData.mortgageYear;
    }
    if ($applicationData) {
      callApi();
      if (!$applicationData.mortgageYear) {
        $applicationData.mortgageYear =
          tempMortgageYear > 0 ? tempMortgageYear : 5;
      }
    }
  });
  $: {
    if (eligblityData) {
      TenureOptions = eligblityData.data?.TenureOptions;
      maxTenureOfExtraAmount = eligblityData.data?.TenureOptions;
      if (maxTenureOfExtraAmount > 20) {
        maxTenureOfExtraAmount = 20;
      }
      if (
        $applicationData.LoanType == "Plot Loan Only" ||
        $applicationData.LoanType == "Plot + Equity Loan"
      ) {
        if (TenureOptions > 15) {
          TenureOptions = 15;
        }
      } else if (
        $applicationData.LoanType == "Plot + Construction Loan" ||
        $applicationData.LoanType == "Construction Loan Only"
      ) {
        if (TenureOptions > 20) {
          TenureOptions = 20;
        }
      }
      $applicationData.highestPossibleLoanAmount =
        eligblityData.data?.highestPossibleLoanAmount;
    }
  }

  let DownPaymentLimit = false;

  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }

  let NoBanks = false;
  function HideMSG() {
    NoBanks = false;
  }
  let requiredLoanAmount = 0;
  $: {
    if (applicationData.requiredExtraAmount > 0) {
      requiredLoanAmount =
        applicationData.requiredExtraAmount +
        applicationData.principalOutstanding;
      applicationData.demandPendingAmount = 0;
    } else if (
      applicationData.demandPendingAmount > 0 &&
      applicationData?.disbursedmentFuture == "Yes"
    ) {
      requiredLoanAmount =
        applicationData.demandPendingAmount +
        applicationData.principalOutstanding;
      applicationData.requiredExtraAmount = 0;
    } else {
      requiredLoanAmount = applicationData.principalOutstanding;
    }

    if (
      $applicationData.ATSReady == "No" &&
      $applicationData.ATSvalue == "Suggestion Required"
    ) {
      if ($applicationData.purchaseType == "Resale") {
        ($applicationData.agreementSellValue = roundnum(
          ($applicationData.dealValue - requireDownPayment) / 0.9,
          100
        )),
          ($applicationData.depositAsPerATS = roundnum(
            $applicationData.agreementSellValue * 0.1,
            100
          ));
      } else if ($applicationData.purchaseType == "Direct Sale") {
        $applicationData.dealValue = $applicationData.propCost;
        $applicationData.agreementSellValue = roundnum(
          ($applicationData.propCost - requireDownPayment) / 0.9,
          100
        );
        $applicationData.depositAsPerATS = roundnum(
          $applicationData.agreementSellValue * 0.1,
          100
        );
      }
    } else if (
      $applicationData.ATSReady == "Yes" ||
      $applicationData.ATSvalue == "By Myself"
    ) {
      if ($applicationData.depositAsPerATS > $applicationData.deposit) {
        $applicationData.depositAsPerATSMsg = "Yes";
        // $applicationData.depositAsPerATS = $applicationData.deposit
      } else if ($applicationData.depositAsPerATS > 0) {
        delete $applicationData.depositAsPerATSMsg;
      }
    }
  }
  let validatedList: any;

  $: {
    if ($applicationData.purchaseType == "Direct Sale") {
      validatedList =
        schemaOfMortgageProfileOfDirectSale.safeParse($applicationData);
    } else if ($applicationData.purchaseType == "Resale") {
      validatedList = schemaOfMortgageProfileOfSale.safeParse($applicationData);
    }

    if ($applicationData.ConstructionArea) {
      if ($applicationData.PlotAreaUnit == "Feet") {
        $applicationData.maxConstractionAmount = Math.round(
          $applicationData.ConstructionArea * 3000
        );
      } else if ($applicationData.PlotAreaUnit == "Meter") {
        $applicationData.maxConstractionAmount = Math.round(
          $applicationData.ConstructionArea * 10.7639 * 3000
        );
      } else if ($applicationData.PlotAreaUnit == "Yard") {
        $applicationData.maxConstractionAmount = Math.round(
          $applicationData.ConstructionArea * 9 * 3000
        );
      } else {
        $applicationData.maxConstractionAmount = 0;
      }
      if (
        $applicationData.requiredExtraAmount >
        $applicationData.maxConstractionAmount
      ) {
        $applicationData.requiredExtraAmount =
          $applicationData.maxConstractionAmount;
      }
    }
  }
  let maxLoanAmount = 0;
  let maxEligilibleforExtraLoanAmount = 0;
  let possibleEquityAmount = 0;

  $: {
    if ($applicationData.propCost > 0) {
      maxLoanAmount = $applicationData.propCost * 0.75;
    }

    if (maxLoanAmount < $applicationData.highestPossibleLoanAmount) {
      maxEligilibleforExtraLoanAmount = Math.floor(
        maxLoanAmount - $applicationData.principalOutstanding
      );
      maxEligilibleforExtraLoanAmount = Math.min(
        maxEligilibleforExtraLoanAmount,
        $applicationData.propCost * 0.4
      );
    } else if ($applicationData.highestPossibleLoanAmount < maxLoanAmount) {
      maxEligilibleforExtraLoanAmount = Math.floor(
        $applicationData.highestPossibleLoanAmount -
          $applicationData.principalOutstanding
      );
    }
    if (
      $applicationData.typeOfExtraLoanAmount == "Equity Loan" &&
      $applicationData.requiredExtraAmount
    ) {
      if (
        $applicationData.requiredExtraAmount > maxEligilibleforExtraLoanAmount
      ) {
        $applicationData.requiredExtraAmount = maxEligilibleforExtraLoanAmount;
      }
    }
  }

  $: {
    if ($applicationData.typeOfExtraLoanAmount == "Construction Loan") {
      TenureOptions = maxTenureOfExtraAmount;
    } else if ($applicationData.typeOfExtraLoanAmount == "Equity Loan") {
      if (maxTenureOfExtraAmount > 15) {
        TenureOptions = 15;
      } else {
        TenureOptions = maxTenureOfExtraAmount;
      }
    }

    if (maxEligilibleforExtraLoanAmount < minExtraLoanAmount) {
      delete $applicationData.requiredExtraAmount;
      delete $applicationData.ConstructionArea;
      delete $applicationData.typeOfExtraLoanAmount;
      delete $applicationData.takeExtraLoanAmount;
    }
  }
  $: {
    if (
      $applicationData.propCost >= minimumPropertyCost &&
      $applicationData.propCost < maxPropertyCost
    ) {
      delete $applicationData.propertycostError;
    }

    if (
      $applicationData.dealValue >= minimumPropertyCost &&
      $applicationData.dealValue < maxPropertyCost
    ) {
      delete $applicationData.dealValueError;
    }
  }
  let constructionAreaError = false;

  $: {
    if ($applicationData.ConstructionArea >= 100001) {
      constructionAreaError = true;
    } else if (!$applicationData.hasOwnProperty("ConstructionArea")) {
      constructionAreaError = false;
    } else {
      constructionAreaError = true;
    }

    if (TenureOptions >= 5) {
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

// ///// call filter data function////////////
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
  <section
    class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
  >
    {#if $isMobile}
      {#if $applicationData.PlotLoanActivity == "New Loan"}
        <div class="flex flex-col w-full justify-center">
          <div
            class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl"
          >
            <FormLogo />
          </div>
          <div class="flex flex-col w-full gap-2 px-4 pt-[1rem] justify-center">
            <h3 class="font-FirstHead text-title"> {$_("plot-loan.loan-requirements.title")}</h3>
            <div class="flex flex-col gap-4 mt-2">
              <div class="flex flex-col gap-2">
                {#if $applicationData.LoanType == "Construction Loan Only"}
                  <p class="font-FourthHead text-subPara">
                   {$_(
                    "plot-loan.loan-requirements.loan_term_label_construction"
                  )}
                  </p>
                {:else}
                  <p class="font-FourthHead text-subPara">
                   {$_("plot-loan.loan-requirements.loan_term_label_plot")}
                  </p>
                {/if}
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    {$_(
                    "plot-loan.loan-requirements.loan_term_description_before")}
                     {TenureOptions}
                     {$_("plot-loan.loan-requirements.loan_term_description_after")}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-leastPara md:text-subParaFont border border-iconColor"
                >
                  {$_("plot-loan.loan-requirements.loan_year")}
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

            {#if $applicationData.purchaseType == "Direct Sale" || $applicationData.LoanType == "Construction Loan Only"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <div class="flex flex-col gap-2">
                    {#if $applicationData.LoanType == "Construction Loan Only"}
                      <p class="font-FourthHead text-subPara">
                       {$_(
                        "plot-loan.loan-requirements.property_value_label_construction"
                      )}
                      </p>
                    {:else}
                      <p class="font-FourthHead text-subPara">
                       {$_(
                        "plot-loan.loan-requirements.property_value_label_direct_sale"
                      )}
                      </p>
                    {/if}
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara">
                       {$_(
                        "plot-loan.loan-requirements.property_value_description"
                      )}
                      </p>
                    </div>
                  </div>

                  {#if applicationData.foundProp === "No"}
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                     {$_(
                      "plot-loan.loan-requirements.property_value_no_property"
                    )}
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
                      on:keyup={() => {
                        delete $applicationData.propertycostError;
                        if ($applicationData.propCost < 0) {
                          $applicationData.propCost = null;
                        }
                        if (
                          $applicationData.deposit >
                          $applicationData.propCost * 0.9
                        ) {
                          $applicationData.deposit = null;
                        }
                        if (
                          $applicationData.propCost >
                          maxInputPropertyValueAllowed
                        ) {
                          $applicationData.propCost = null;
                        }
                      }}
                      on:input={() => {
                        delete $applicationData.depositAsPerATS;
                        delete $applicationData.agreementSellValue;
                        delete $applicationData.depositError;
                        delete $applicationData.ATSvalue;
                        delete $applicationData.ATSReady;
                        delete $applicationData.differentATSandPV;
                      }}
                      class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                  <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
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
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                     {$_("plot-loan.loan-requirements.property_value_error_min")}
                    </p>
                  {:else if $applicationData.propCost > maxPropertyCost}
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                     {$_("plot-loan.loan-requirements.property_value_error_max")}
                    </p>
                  {/if}
                </div>
              {/if}
              {#if $applicationData.LoanType == "Plot + Construction Loan" || $applicationData.LoanType == "Construction Loan Only"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                     {$_("plot-loan.loan-requirements.construction_area_label")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {@html $_(
                        "plot-loan.loan-requirements.construction_area_description"
                      )}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>
                  <div
                    class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                  >
                    <select
                      class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white border border-iconColor font-Paragraph text-leastPara md:text-subParaFont"
                      bind:value={$applicationData.PlotAreaUnit}
                    >
                      <option value="Feet">Sq. Ft.</option>
                      <option value="Meter">Sq. Mt.</option>
                      <option value="Yard">Sq. Yd.</option>
                    </select>

                    <input
                      type="number"
                      on:wheel={(event) => event.currentTarget.blur()}
                      name=""
                      id="area"
                      placeholder="Enter total construction area of Plot"
                      class="outline-none w-full py-[0.7rem] pl-[5rem] font-Paragraph text-leastPara md:text-subParaFont bg-white"
                      bind:value={$applicationData.ConstructionArea}
                      on:input={() => {
                        if ($applicationData.ConstructionArea < 0) {
                          $applicationData.ConstructionArea = null;
                        }
                        if ($applicationData.ConstructionArea > 999999999) {
                          $applicationData.ConstructionArea = null;
                        }
                      }}
                    />
                  </div>
                  {#if $applicationData.ConstructionArea}
                    <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                      >{toWords.convert(
                        $applicationData.ConstructionArea
                      )}</span
                    >
                  {/if}
                </div>

                <div class="relative">
                  <div
                    class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                  >
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-Paragraph text-leastPara md:text-subParaFont md:text-[1.2rem] md:leading-[1rem]"
                      >
                       {$_(
                        "plot-loan.loan-requirements.construction_cost_label"
                      )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {$_(
                          "plot-loan.loan-requirements.construction_cost_description_direct_sale"
                        )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                          id="area"
                          placeholder="Enter estimate amount"
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.requiredExtraAmount}
                          on:input={() => {
                            if (
                              $applicationData.requiredExtraAmount >
                              $applicationData.maxConstractionAmount
                            ) {
                              $applicationData.requiredExtraAmount =
                                $applicationData.maxConstractionAmount;
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.requiredExtraAmount}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert(
                          $applicationData.requiredExtraAmount
                        )}</span
                      >
                    {/if}
                  </div>
                </div>
              {/if}
              {#if $applicationData.LoanType != "Construction Loan Only"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.downpayment_label")}
                    </p>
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
                        id="depositId"
                        placeholder="downpayment amount"
                        on:keyup={() => {
                          if (
                            $applicationData.deposit >=
                            0.9 * $applicationData.propCost
                          ) {
                            DownPaymentLimit = true;
                            $applicationData.deposit = null;
                          } else {
                            DownPaymentLimit = false;
                          }
                        }}
                        bind:value={$applicationData.deposit}
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>
                  {#if $applicationData.deposit}
                    <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                      >{toWords.convert($applicationData.deposit)}</span
                    >
                  {/if}
                  {#if DownPaymentLimit}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>
                      <span
                        class="font-Paragraph text-leastPara md:text-subParaFont text-dangerColor"
                        >{$_("plot-loan.loan-requirements.downpayment_sorry")}!</span
                      >

                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                       {$_("plot-loan.loan-requirements.downpayment_error")} (i.e. ₹: {Math.round(
                          0.9 * $applicationData.propCost
                        ).toLocaleString("en-IN")})
                      </p>
                    </div>
                  {/if}
                </div>
                {#if $applicationData.deposit && $applicationData.propCost && $applicationData.deposit <= $applicationData.propCost * 0.9}
                  <div
                    class="flex flex-col bg-black text-white gap-4 mt-[2rem] w-full rounded-md bg-balck p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
                  >
                    <div
                      class="grid place-content-between md:grid-cols-2 gap-4 w-full"
                    >
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                         {$_(
                          "plot-loan.loan-requirements.deposit_summary_label"
                        )}
                        </p>
                        <div class="flex gap-4 items-center">
                          <p class=" font-FirstHead text-title">
                            {#if $applicationData.deposit && $applicationData.propCost}
                              <span class="  text-btnBg">
                                {(
                                  ($applicationData.deposit /
                                    $applicationData.propCost) *
                                  100
                                ).toFixed()}%
                              </span>
                            {/if}
                          </p>
                          <p class="font-Paragraph text-subPara">
                           {$_(
                            "plot-loan.loan-requirements.deposit_summary_description"
                          )}
                          </p>
                        </div>
                      </div>
                      <div class="flex flex-col gap-1">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                          {$_(
                          "plot-loan.loan-requirements.borrowing_summary_label"
                        )}
                        </p>
                        <div class="flex gap-4 items-center">
                          <p class=" font-FirstHead text-title">
                            {#if $applicationData.propCost && $applicationData.deposit}
                              <span class=" text-btnBg">
                                {(
                                  100 -
                                  ($applicationData.deposit /
                                    $applicationData.propCost) *
                                    100
                                ).toFixed()}%
                              </span>
                            {/if}
                          </p>
                          <p class="font-Paragraph text-subPara">
                             {$_(
                            "plot-loan.loan-requirements.borrowing_summary_description"
                          )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {#if $applicationData.deposit < requireDownPayment}
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont"
                      >
                        {@html $_(
                        "plot-loan.loan-requirements.ltv_shortfall_message"
                      )}
                      </p>
                    {/if}
                  </div>
                {/if}
              {/if}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                   {$_("plot-loan.loan-requirements.ats_difference_label")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {$_(
                      "plot-loan.loan-requirements.ats_difference_description"
                    )}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>
                <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                  <Radio
                    groupName="differentATSandPV"
                    groupValue="Yes"
                    showValue={$_("plot-loan.loan-requirements.ats_yes")}
                    groupId="differentATSandPVY"
                    bind:groupVal={$applicationData.differentATSandPV}
                    onClick={() => {
                      delete $applicationData.ATSvalue;
                    }}
                  />

                  <Radio
                    groupName="differentATSandPV"
                    groupValue="No"
                     showValue={$_("plot-loan.loan-requirements.ats_no")}
                    groupId="differentATSandPVN"
                    bind:groupVal={$applicationData.differentATSandPV}
                    onClick={() => {
                      delete $applicationData.ATSvalue;
                      delete $applicationData.depositAsPerATS;
                      delete $applicationData.agreementSellValue;
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.deposit && $applicationData.differentATSandPV == "Yes"}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subPara md:text-minSubHead text-black"
                    >
                      {$_("plot-loan.loan-requirements.ats_ready_label")}
                    </p>
                  </div>
                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="ATSReady"
                      groupValue="Yes"
                       showValue={$_("plot-loan.loan-requirements.ats_yes")}
                      groupId="ATSReadyY"
                      bind:groupVal={$applicationData.ATSReady}
                      onClick={() => {
                        delete $applicationData.ATSvalue;
                      }}
                    />

                    <Radio
                      groupName="ATSReady"
                      groupValue="No"
                      showValue={$_("plot-loan.loan-requirements.ats_no")}
                      groupId="ATSReadyN"
                      bind:groupVal={$applicationData.ATSReady}
                      onClick={() => {
                        delete $applicationData.ATSvalue;
                        delete $applicationData.depositAsPerATS;
                        delete $applicationData.agreementSellValue;
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.ATSReady == "No"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                         {$_("plot-loan.loan-requirements.ats_value_label")}
                      </p>
                    </div>
                    <div
                      class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                    >
                      <Radio
                        groupName="ATSvalue"
                        groupValue="Suggestion Required"
                        showValue={$_(
                        "plot-loan.loan-requirements.ats_value_suggestion_required"
                      )}
                        groupId="ATSvalueY"
                        bind:groupVal={$applicationData.ATSvalue}
                      />

                      <Radio
                        groupName="ATSvalue"
                        groupValue="By Myself"
                         showValue={$_(
                        "plot-loan.loan-requirements.ats_value_suggestion_by_myself"
                      )}
                        groupId="ATSvalueN"
                        bind:groupVal={$applicationData.ATSvalue}
                      />
                    </div>
                  </div>
                {/if}
                {#if $applicationData.ATSvalue == "By Myself" || $applicationData.ATSReady == "Yes"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                         {$_("plot-loan.loan-requirements.ats_value_manual_label")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {@html $_(
                          "plot-loan.loan-requirements.ats_value_description"
                        )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                          id="agreementSellValue"
                          placeholder="Sell value"
                          bind:value={$applicationData.agreementSellValue}
                          on:keyup={() => {
                            if (
                              $applicationData.agreementSellValue >
                              $applicationData.propCost
                            ) {
                              $applicationData.agreementSellValue =
                                $applicationData.propCost;
                            }
                          }}
                          class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>

                    {#if $applicationData.agreementSellValue}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.agreementSellValue
                        )}</span
                      >
                    {/if}
                  </div>

                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                       {$_(
                        "plot-loan.loan-requirements.ats_downpayment_label_manual"
                      )}
                      </p>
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
                          id="depositId"
                          placeholder="downpayment amount of ATS"
                          bind:value={$applicationData.depositAsPerATS}
                          class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if $applicationData.depositAsPerATS}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.depositAsPerATS
                        )}</span
                      >
                    {/if}
                    {#if $applicationData.depositAsPerATSMsg}
                      <div
                        class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>

                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {#if $applicationData.depositAsPerATS == 0 || $applicationData.depositAsPerATS == null}
                            {$_(
                            "plot-loan.loan-requirements.ats_downpayment_error_zero"
                          )}
                          {:else}
                            {$_(
                            "plot-loan.loan-requirements.ats_downpayment_error_exceeds"
                          )}
                          {/if}
                        </p>
                      </div>
                    {/if}

                    {#if DownPaymentLimit}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        <span
                          class="font-Paragraph text-leastPara text-dangerColor"
                          >{$_("plot-loan.loan-requirements.downpayment_sorry")} </span
                        >

                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                        {$_("plot-loan.loan-requirements.downpayment_error")} (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                  </div>
                {:else if $applicationData.ATSvalue == "Suggestion Required"}
                  <div class=" flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                         {@html $_(
                        "plot-loan.loan-requirements.ats_value_suggestion_label"
                      )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                         {@html $_(
                          "plot-loan.loan-requirements.ats_value_suggestion_description"
                        )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                          disabled
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="agreementSellValue"
                          placeholder="Sell value"
                          bind:value={$applicationData.agreementSellValue}
                          class="border outline-none font-Paragraph text-subPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>

                    {#if $applicationData.agreementSellValue}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.agreementSellValue
                        )}</span
                      >
                    {/if}
                  </div>
                  {#if $applicationData.agreementSellValue > $applicationData.propCost}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>
                       {@html $_("plot-loan.loan-requirements.ats_value_error")}
                    </div>
                  {/if}
                  <div class=" flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {@html $_(
                        "plot-loan.loan-requirements.ats_downpayment_label_suggestion"
                      )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {@html $_(
                          "plot-loan.loan-requirements.ats_downpayment_description_suggestion"
                        )}
                        </p>
                      </div>
                    </div>
                    <div class="w-full relative mt-2">
                      <div
                        class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                      >
                        <i class="fa-solid fa-indian-rupee-sign"></i>
                      </div>
                      <div>
                        <input
                          type="number"
                          disabled
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="depositId"
                          placeholder="downpayment amount of ATS"
                          bind:value={$applicationData.depositAsPerATS}
                          class="border outline-none font-Paragraph text-subPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if $applicationData.depositAsPerATS}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.depositAsPerATS
                        )}</span
                      >
                    {/if}
                    {#if DownPaymentLimit}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        <span
                          class="font-Paragraph text-leastPara text-dangerColor"
                          >Sorry!</span
                        >

                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                         {$_("plot-loan.loan-requirements.downpayment_error")} (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}
              {/if}
            {:else if $applicationData.purchaseType == "Resale" && $applicationData.LoanType != "Construction Loan Only"}
              <div>
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                     {$_("plot-loan.loan-requirements.deal_value_label")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {$_("plot-loan.loan-requirements.deal_value_description")}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                        id="dealValue"
                        placeholder="Deal Value"
                        on:keyup={() => {
                          if (
                            !regexPatternForDealValue.test(
                              $applicationData.dealValue
                            )
                          ) {
                            $applicationData.dealValue = undefined;
                          } else if ($applicationData.deposit) {
                            if (
                              $applicationData.deposit >
                              0.9 * $applicationData.dealValue
                            ) {
                              DownPaymentLimit = true;
                            } else {
                              DownPaymentLimit = false;
                            }
                          }
                        }}
                        on:blur={() => {
                          $applicationData.propCost =
                            $applicationData.dealValue;
                        }}
                        bind:value={$applicationData.dealValue}
                        on:input={() => {
                          delete $applicationData.deposit;
                          delete $applicationData.ATSReady;
                          delete $applicationData.ATSvalue;
                          delete $applicationData.depositAsPerATS;
                          delete $applicationData.agreementSellValue;
                        }}
                        class="border outline-none font-Paragraph text-subPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        on:change={() => {
                          if (
                            $applicationData.dealValue < minimumPropertyCost
                          ) {
                            $applicationData.dealValueError = "Yes";
                          }
                          if ($applicationData.dealValue > maxPropertyCost) {
                            $applicationData.dealValueError = "Yes";
                          }
                        }}
                      />
                    </div>
                  </div>
                  {#if $applicationData.dealValue}
                    <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                      >{toWords.convert($applicationData?.dealValue)}</span
                    >
                  {/if}
                </div>
                {#if $applicationData.dealValueError == "Yes"}
                  <div
                    class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>
                    {#if $applicationData.dealValue < minimumPropertyCost}
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {$_("plot-loan.loan-requirements.deal_value_error_min")}
                      </p>
                    {:else if $applicationData.dealValue > maxPropertyCost}
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                         {$_("plot-loan.loan-requirements.deal_value_error_max")}
                      </p>
                    {/if}
                  </div>
                {/if}
                {#if $applicationData.dealValue}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.deal_value_downpayment")}
                      </p>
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
                          id="depositId"
                          placeholder="downpayment amount"
                          on:keyup={() => {
                            HideMSG();
                            if (
                              $applicationData.deposit >
                              0.9 * $applicationData.dealValue
                            ) {
                              DownPaymentLimit = true;
                              $applicationData.deposit =
                                0.9 * $applicationData.dealValue;
                            } else {
                              DownPaymentLimit = false;
                            }
                          }}
                          bind:value={$applicationData.deposit}
                          class={`border outline-none w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] ${DownPaymentLimit ? "text-dangerColor" : ""}`}
                        />
                      </div>
                    </div>
                    {#if $applicationData.deposit}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert($applicationData.deposit)}</span
                      >
                    {/if}
                    {#if DownPaymentLimit}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        <span
                          class="font-Paragraph text-leastPara md:text-subParaFont text-dangerColor"
                          >{$_("plot-loan.loan-requirements.downpayment_sorry")}</span
                        >

                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {$_("plot-loan.loan-requirements.downpayment_error_deal_value")} (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                    {#if $applicationData.deposit < $applicationData.dealValue * 0.9}
                      <div
                        class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-black text-white p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
                      >
                        <div
                          class="grid place-content-between md:grid-cols-2 gap-4 w-full"
                        >
                          <div class="flex flex-col gap-2">
                            <p
                              class="font-FourthHead text-subPara md:text-paraFont"
                            >
                             {$_(
                              "plot-loan.loan-requirements.deposit_summary_label"
                            )}
                            </p>
                            <div class="flex gap-4 items-center">
                              <p class=" font-FirstHead text-title">
                                {#if $applicationData.deposit && $applicationData.dealValue}
                                  <span class="  text-btnBg">
                                    {(
                                      ($applicationData.deposit /
                                        $applicationData.dealValue) *
                                      100
                                    ).toFixed()}%
                                  </span>
                                {/if}
                              </p>
                              <p
                                class="font-Paragraph text-subPara md:text-minParaFont"
                              >
                               {$_(
                                "plot-loan.loan-requirements.deposit_summary_description"
                              )}
                              </p>
                            </div>
                          </div>
                          <div class="flex flex-col gap-1">
                            <p
                              class="font-FourthHead text-subPara md:text-paraFont"
                            >
                              {$_(
                              "plot-loan.loan-requirements.borrowing_summary_label"
                            )}
                            </p>
                            <div class="flex gap-4 items-center">
                              <p class=" font-FirstHead text-title">
                                {#if $applicationData.dealValue && $applicationData.deposit}
                                  <span class=" text-btnBg">
                                    {(
                                      100 -
                                      ($applicationData.deposit /
                                        $applicationData.dealValue) *
                                        100
                                    ).toFixed()}%
                                  </span>
                                {/if}
                              </p>
                              <p
                                class="font-Paragraph text-subPara md:text-minParaFont"
                              >
                                 {$_("plot-loan.loan-requirements.borrowing_summary_description")}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    {/if}
                  </div>
                {/if}
                {#if ($applicationData.LoanType == "Plot + Construction Loan" || $applicationData.LoanType == "Construction Loan Only") && $applicationData.deposit && $applicationData.dealValue}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_(
                        "plot-loan.loan-requirements.construction_area_label"
                      )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                           {@html $_(
                          "plot-loan.loan-requirements.construction_area_description"
                        )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    </div>
                    <div
                      class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                    >
                      <select
                        name=""
                        id=""
                        bind:value={$applicationData.PlotAreaUnit}
                        class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white border border-iconColor font-Paragraph text-leastPara md:text-subParaFont"
                      >
                        <option value="Feet">Sq. Ft.</option>
                        <option value="Meter">Sq. Mt.</option>
                        <option value="Yard">Sq. Yd.</option>
                      </select>

                      <input
                        type="number"
                        on:wheel={(event) => event.currentTarget.blur()}
                        name=""
                        id="area"
                        placeholder="Enter total construction area of Plot"
                        class="outline-none w-full py-[0.7rem] pl-[5rem] font-Paragraph text-leastPara md:text-subParaFont bg-white"
                        bind:value={$applicationData.ConstructionArea}
                        on:input={() => {
                          if ($applicationData.ConstructionArea < 0) {
                            $applicationData.ConstructionArea = null;
                          }
                          if ($applicationData.ConstructionArea > 999999999) {
                            $applicationData.ConstructionArea = null;
                          }
                        }}
                      />
                    </div>
                  </div>
                  <div class="relative">
                    <div
                      class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                    >
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                          {$_(
                          "plot-loan.loan-requirements.construction_cost_label"
                        )}
                        </p>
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
                            id="area"
                            placeholder="Enter estimate amount"
                            class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            bind:value={$applicationData.requiredExtraAmount}
                            on:input={() => {
                              if (
                                $applicationData.requiredExtraAmount >
                                $applicationData.maxConstractionAmount
                              ) {
                                $applicationData.requiredExtraAmount =
                                  $applicationData.maxConstractionAmount;
                              }
                            }}
                          />
                        </div>
                      </div>
                      {#if $applicationData.requiredExtraAmount}
                        <span
                          class="font-Paragraph text-leastPara px-[3rem] pt-2"
                          >{toWords.convert(
                            $applicationData.requiredExtraAmount
                          )}</span
                        >
                      {/if}
                    </div>
                  </div>
                {/if}
                {#if $applicationData.requiredExtraAmount}
                  {#if NoBanks}
                    <div
                      class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-dangerColor p-[1.5rem] text-white"
                    >
                      <p
                        class="font-FourthHead text-leastPara md:text-paraFont"
                      >
                        {$_("plot-loan.loan-requirements.unaffordable_message")}
                      </p>
                    </div>
                  {:else if $applicationData.deposit < requireDownPayment}
                    {#if requireDownPayment - $applicationData.deposit > 50000}
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont"
                      >
                       {$_(
                        "plot-loan.loan-requirements.ltv_shortfall_large_message_before"
                      )} <span
                          class=" text-black bg-white"
                          >"{(
                            requireDownPayment - $applicationData.deposit
                          ).toLocaleString("en-IN")}"</span
                        >.
                        <br />
                        <!-- <br /> -->
                         {$_(
                        "plot-loan.loan-requirements.ltv_shortfall_large_message_after"
                      )}
                      </p>
                      <div class="flex justify-end">
                        <label
                          for="PropertyApplicantMessageShown"
                          class="flex items-center gap-2 mt-2 border border-white p-1 rounded-md"
                        >
                          <input
                            class="border border-black"
                            id="PropertyApplicantMessageShown"
                            type="checkbox"
                            bind:checked={$applicationData.PLConfirmationForDP}
                          />
                          <p class="font-Paragraph text-leastPara">
                           {$_(
                            "plot-loan.loan-requirements.ltv_confirmation_label"
                          )}
                          </p>
                        </label>
                      </div>
                    {:else}
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont"
                      >
                        {$_(
                        "plot-loan.loan-requirements.ltv_shortfall_small_message_before"
                      )} <span
                          class=" text-black bg-white"
                          >"{(
                            requireDownPayment - $applicationData.deposit
                          ).toLocaleString("en-IN")}"</span
                        >.
                        <br />
                        <br />
                        {$_(
                        "plot-loan.loan-requirements.ltv_shortfall_small_message_after"
                      )}
                      </p>
                      <div class="flex justify-end">
                        <label
                          for="PropertyApplicantMessageShown"
                          class="flex items-center gap-2 mt-2 border border-white p-1 rounded-md"
                        >
                          <input
                            class=" border border-black"
                            id="PropertyApplicantMessageShown"
                            type="checkbox"
                            bind:checked={$applicationData.ChangeTheDeposit}
                            on:click={() => {
                              if (!$applicationData.ChangeTheDeposit) {
                                $applicationData.deposit = requireDownPayment;
                              }
                            }}
                          />
                          <p class="font-Paragraph text-leastPara">
                            {$_(
                            "plot-loan.loan-requirements.ltv_confirmation_label"
                          )}
                          </p>
                        </label>
                      </div>
                    {/if}
                  {/if}
                {/if}
                {#if $applicationData.PLConfirmationForDP || ($applicationData.deposit > 0 && $applicationData.dealValue > 0) || ($applicationData.deposit >= requireDownPayment && $applicationData.deposit > 0 && $applicationData.dealValue > 0)}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.ats_ready_label")}
                      </p>
                    </div>
                    <div
                      class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-leastPara md:text-subParaFont"
                    >
                      <Radio
                        groupName="ATSReady"
                        groupValue="Yes"
                        showValue={$_("plot-loan.loan-requirements.ats_yes")}
                        groupId="ATSReadyY"
                        bind:groupVal={$applicationData.ATSReady}
                        onClick={() => {
                          delete $applicationData.ATSvalue,
                            delete $applicationData.depositAsPerATS,
                            delete $applicationData.agreementSellValue;
                        }}
                      />

                      <Radio
                        groupName="ATSReady"
                        groupValue="No"
                          showValue={$_("plot-loan.loan-requirements.ats_no")}
                        groupId="ATSReadyN"
                        bind:groupVal={$applicationData.ATSReady}
                        onClick={() => {
                          delete $applicationData.ATSvalue,
                            delete $applicationData.depositAsPerATS,
                            delete $applicationData.agreementSellValue;
                        }}
                      />
                    </div>
                  </div>
                  {#if $applicationData.ATSReady == "No"}
                    <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                         {$_("plot-loan.loan-requirements.ats_value_label")}
                        </p>
                      </div>
                      <div
                        class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-leastPara md:text-subParaFont"
                      >
                        <Radio
                          groupName="ATSvalue"
                          groupValue="Suggestion Required"
                           showValue={$_(
                          "plot-loan.loan-requirements.ats_value_suggestion_required"
                        )}
                          groupId="ATSvalueY"
                          bind:groupVal={$applicationData.ATSvalue}
                        />

                        <Radio
                          groupName="ATSvalue"
                          groupValue="By Myself"
                           showValue={$_(
                          "plot-loan.loan-requirements.ats_value_suggestion_by_myself"
                        )}
                          groupId="ATSvalueN"
                          bind:groupVal={$applicationData.ATSvalue}
                          onClick={() => {
                            delete $applicationData.depositAsPerATS,
                              delete $applicationData.agreementSellValue;
                          }}
                        />
                      </div>
                    </div>
                  {/if}
                  {#if $applicationData.ATSvalue == "By Myself" || $applicationData.ATSReady == "Yes"}
                    <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                           {$_(
                          "plot-loan.loan-requirements.ats_value_manual_label"
                        )}
                        </p>
                        <div class="flex gap-2 relative">
                          <p
                            class="font-Paragraph text-leastPara md:text-minParaFont italic"
                          >
                           {@html $_("plot-loan.loan-requirements.ats_value_description")}
                          </p>
                          <div class=" absolute -left-[2.2rem]">
                            <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                            id="agreementSellValue"
                            placeholder="Sell value"
                            on:keyup={() => {
                              if (
                                $applicationData.agreementSellValue >
                                $applicationData.dealValue
                              ) {
                                $applicationData.agreementSellValue =
                                  $applicationData.dealValue;
                              }
                            }}
                            bind:value={$applicationData.agreementSellValue}
                            class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>

                      {#if $applicationData.agreementSellValue}
                        <span
                          class="font-Paragraph text-leastPara px-[3rem] pt-2"
                          >{toWords.convert(
                            $applicationData.agreementSellValue
                          )}</span
                        >
                      {/if}
                    </div>
                    {#if $applicationData.agreementSellValue > $applicationData.dealValue}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont"
                        >
                          {$_(
                            "plot-loan.loan-requirements.ats_value_error"
                          )}
                        </p>
                      </div>
                    {/if}
                    <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                         {$_("plot-loan.loan-requirements.ats_downpayment_showing")}
                        </p>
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
                            id="depositId"
                            placeholder="downpayment amount of ATS"
                            on:keyup={() => {
                              if (
                                $applicationData.depositAsPerATS >
                                0.9 * $applicationData.agreementSellValue
                              ) {
                                $applicationData.depositAsPerATS = null;
                              }
                            }}
                            bind:value={$applicationData.depositAsPerATS}
                            class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>
                      {#if $applicationData.depositAsPerATS}
                        <span
                          class="font-Paragraph text-leastPara px-[3rem] pt-2"
                          >{toWords.convert(
                            $applicationData.depositAsPerATS
                          )}</span
                        >
                      {/if}
                      {#if DownPaymentLimit}
                        <div
                          class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                        >
                          <div
                            class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                          ></div>
                          <span
                            class="font-Paragraph text-leastPara md:text-subParaFont text-dangerColor"
                            >{$_("plot-loan.loan-requirements.downpayment_sorry")}!</span
                          >

                          <p
                            class="font-Paragraph text-leastPara md:text-minParaFont italic"
                          >
                            <br /> {$_(
                            "plot-loan.loan-requirements.downpayment_error"
                          )} (i.e. ₹: {Math.round(
                              0.9 * $applicationData.dealValue
                            ).toLocaleString("en-IN")})
                          </p>
                        </div>
                      {/if}
                    </div>
                  {:else if $applicationData.ATSReady == "No" && $applicationData.ATSvalue == "Suggestion Required"}
                    <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                          {$_("plot-loan.loan-requirements.ats_agreement_to_sell")}
                        </p>
                        <div class="flex gap-2 relative">
                          <p
                            class="font-Paragraph text-leastPara md:text-minParaFont italic"
                          >
                             {@html $_(
                            "plot-loan.loan-requirements.ats_value_description"
                          )}
                          </p>
                          <div class=" absolute -left-[2.2rem]">
                            <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                          </div>
                        </div>
                      </div>
                      <div class="w-full relative mt-1">
                        <div
                          class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                        >
                          <i class="fa-solid fa-indian-rupee-sign"></i>
                        </div>
                        <div>
                          <input
                            type="number"
                            disabled
                            on:wheel={(event) => event.currentTarget.blur()}
                            name=""
                            id="agreementSellValue"
                            placeholder="Sell value"
                            bind:value={$applicationData.agreementSellValue}
                            class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>

                      {#if $applicationData.agreementSellValue}
                        <span
                          class="font-Paragraph text-leastPara px-[3rem] pt-2"
                          >{toWords.convert(
                            $applicationData.agreementSellValue
                          )}</span
                        >
                      {/if}
                    </div>
                    {#if $applicationData.agreementSellValue > $applicationData.dealValue}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        {@html $_("plot-loan.loan-requirements.ats_value_error")}
                      </div>
                    {/if}
                    <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                         {$_("plot-loan.loan-requirements.ats_agreement_to_sell")}
                        </p>
                      </div>
                      <div class="w-full relative">
                        <div
                          class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                        >
                          <i class="fa-solid fa-indian-rupee-sign"></i>
                        </div>
                        <div>
                          <input
                            disabled
                            type="number"
                            on:wheel={(event) => event.currentTarget.blur()}
                            name=""
                            id="depositId"
                            placeholder="downpayment amount of ATS"
                            bind:value={$applicationData.depositAsPerATS}
                            class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>
                      {#if $applicationData.depositAsPerATS}
                        <span
                          class="font-Paragraph text-leastPara px-[3rem] pt-2"
                          >{toWords.convert(
                            $applicationData.depositAsPerATS
                          )}</span
                        >
                      {/if}
                      {#if DownPaymentLimit}
                        <div
                          class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                        >
                          <div
                            class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                          ></div>
                          <span
                            class="font-Paragraph text-leastPara md:text-subParaFont text-dangerColor"
                            >{$_("plot-loan.loan-requirements.downpayment_sorry")}</span
                          >

                          <p
                            class="font-Paragraph text-leastPara md:text-minParaFont italic"
                          >
                            <br /> {$_("plot-loan.loan-requirements.downpayment_error")} (i.e. ₹: {Math.round(
                              0.9 * $applicationData.dealValue
                            ).toLocaleString("en-IN")})
                          </p>
                        </div>
                      {/if}
                    </div>
                  {/if}
                {/if}
              </div>
            {/if}

            <div>
              {#if $applicationData.purchaseType == "Direct Sale" && (($applicationData.differentATSandPV === "Yes" && $applicationData.depositAsPerATS && $applicationData.agreementSellValue) || $applicationData.differentATSandPV === "No") && validatedList.success}
                <PlotNavigationButton bind:loaderValue />
              {:else if $applicationData.purchaseType == "Resale" && validatedList.success && $applicationData.depositAsPerATS}
                <PlotNavigationButton bind:loaderValue />
              {:else if $applicationData.LoanType == "Construction Loan Only" && $applicationData.requiredExtraAmount > minExtraLoanAmount && $applicationData.propCost && $applicationData.ConstructionArea}
                <PlotNavigationButton bind:loaderValue />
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
                    }}> {$_("back_btn")}</button
                  >
                  <!-- </div> -->
                </div>
              {/if}
            </div>
          </div>
        </div>
      {:else if $applicationData.PlotLoanActivity == "Balance Transfer"}
        <div class="flex flex-col justify-center w-full">
          <div
            class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl"
          >
            <FormLogo />
          </div>
          <div class="flex flex-col w-full gap-2 px-4 pt-[1rem] justify-center">
            <h3 class="font-FirstHead text-title"> {$_("plot-loan.loan-requirements.title")}</h3>
            <div class="flex mt-2 md:mt-[2rem] flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara md:text-paraFont">
                   {$_("plot-loan.loan-requirements.property_value_label_construction")}
                </p>
                <div class="flex gap-2 relative">
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_("plot-loan.loan-requirements.balance_transfer_property_value_description")}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                    id="area"
                    placeholder="Property market value"
                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.propCost}
                    on:input={() => {
                      $applicationData.ErrorOfPropCost = "No";
                      if ($applicationData.propCost < 0) {
                        $applicationData.propCost = null;
                      } else if (
                        $applicationData.propCost > maxInputPropertyValueAllowed
                      ) {
                        $applicationData.propCost = null;
                      }
                    }}
                    on:change={() => {
                      if (
                        $applicationData.propCost <
                        Math.round($applicationData.principalOutstanding / 0.75)
                      ) {
                        $applicationData.ErrorOfPropCost = "Yes";
                      }
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.propCost}
                <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                  >{toWords.convert($applicationData.propCost)}</span
                >
              {/if}
            </div>
            {#if $applicationData.ErrorOfPropCost == "Yes"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p
                  class="font-Paragraph text-leastPara md:text-minParaFont italic"
                >
                 {$_("plot-loan.loan-requirements.balance_transfer_property_value_error")}
                </p>
              </div>
            {/if}

            {#if maxEligilibleforExtraLoanAmount < minExtraLoanAmount && $applicationData.propCost > Math.round($applicationData.principalOutstanding / 0.75)}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                    {$_("plot-loan.loan-requirements.loan_term_label_plot")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                     {$_("plot-loan.loan-requirements.loan_term_description_before")} {TenureOptions}
                     {$_("plot-loan.loan-requirements.loan_term_description_after")}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>
                <div class="w-full relative">
                  <div
                    class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                  >
                    {$_("plot-loan.loan-requirements.loan_year")}
                  </div>
                  <div>
                    <select
                      name=""
                      id=""
                      class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      placeholder="Select Your Tenure"
                      bind:value={$applicationData.mortgageYear}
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
            {/if}
            {#if maxEligilibleforExtraLoanAmount > minExtraLoanAmount}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                   {$_("plot-loan.loan-requirements.extra_loan_label")}
                  </p>
                </div>
                <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                  <Radio
                    groupName="takeExtraLoanAmount"
                    groupValue="Yes"
                     showValue={$_("plot-loan.loan-requirements.ats_yes")}
                    groupId="takeExtraLoanAmountY"
                    bind:groupVal={$applicationData.takeExtraLoanAmount}
                    onClick={() => {
                      $applicationData.mortgageYear = 5;
                      if ($applicationData.LoanType != "Plot Loan Only") {
                        $applicationData.typeOfExtraLoanAmount =
                          "Construction Loan";
                        $applicationData.ExtraConstructionLoan = "Yes";
                      }
                    }}
                  />
                  <Radio
                    groupName="takeExtraLoanAmount"
                    groupValue="No"
                     showValue={$_("plot-loan.loan-requirements.ats_no")}
                    groupId="takeExtraLoanAmountN"
                    bind:groupVal={$applicationData.takeExtraLoanAmount}
                    onClick={() => {
                      $applicationData.mortgageYear = 5;
                      delete $applicationData.typeOfExtraLoanAmount;
                      delete $applicationData.requiredExtraAmount;
                      delete $applicationData.ExtraConstructionLoan;
                      delete $applicationData.ExtraEquityLoan;
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.takeExtraLoanAmount == "No"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                       {$_("plot-loan.loan-requirements.loan_term_label_plot")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                       {$_("plot-loan.loan-requirements.loan_term_description_before")} {TenureOptions}
                        {$_("plot-loan.loan-requirements.loan_term_description_after")}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>
                  <div class="w-full relative">
                    <div
                      class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                    >
                     {$_("plot-loan.loan-requirements.loan_year")}
                    </div>
                    <div>
                      <select
                        name=""
                        id=""
                        class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                        placeholder="Select Your Tenure"
                        bind:value={$applicationData.mortgageYear}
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
              {/if}

              {#if $applicationData.takeExtraLoanAmount == "Yes" && $applicationData.LoanType == "Plot Loan Only"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.extra_loan_type_label")}
                    </p>
                  </div>
                  <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                    <Radio
                      groupName="typeOfextraLoanAmount"
                      groupValue="Equity Loan"
                       showValue={$_("plot-loan.loan-requirements.extra_loan_equity")}
                      groupId="typeOfextraLoanAmount"
                      bind:groupVal={$applicationData.typeOfExtraLoanAmount}
                      onClick={() => {
                        $applicationData.mortgageYear = 5;
                        $applicationData.ExtraEquityLoan = "Yes";
                        delete $applicationData.requiredExtraAmount;
                        delete $applicationData.ExtraConstructionLoan;
                        delete $applicationData.ConstructionArea;
                      }}
                    />
                    <Radio
                      groupName="typeOfextraLoanAmount"
                      groupValue="Construction Loan"
                       showValue={$_("plot-loan.loan-requirements.extra_loan_construction")}
                      groupId="typeOfextraLoanAmountN"
                      bind:groupVal={$applicationData.typeOfExtraLoanAmount}
                      onClick={() => {
                        $applicationData.mortgageYear = 5;
                        delete $applicationData.requiredExtraAmount;
                        $applicationData.ExtraConstructionLoan = "Yes";
                        delete $applicationData.ExtraEquityLoan;
                        delete $applicationData.ConstructionArea;
                      }}
                    />
                  </div>
                </div>
              {/if}

              {#if $applicationData.typeOfExtraLoanAmount == "Construction Loan"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.extra_loan_construction_area_label")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                     {@html $_("plot-loan.loan-requirements.extra_loan_construction_area_description")}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>
                  <div
                    class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                  >
                    <select
                      name="plot"
                      bind:value={$applicationData.PlotAreaUnit}
                      class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white border-r border-iconColor font-Paragraph text-leastPara md:text-subParaFont"
                    >
                      <option value="Feet">Sq. Ft.</option>
                      <option value="Meter">Sq. Mt.</option>
                      <option value="Yard">Sq. Yd.</option>
                    </select>

                    <input
                      type="number"
                      on:wheel={(event) => event.currentTarget.blur()}
                      name=""
                      id="area"
                      placeholder={constructionAreaError
                        ? `we cover area upto 1 lakh Sq. ${$applicationData.PlotAreaUnit} `
                        : "enter plot area"}
                      class="outline-none w-full py-[0.7rem] pl-[5rem] font-Paragraph text-leastPara md:text-subParaFont bg-white"
                      bind:value={$applicationData.ConstructionArea}
                      on:input={() => {
                        if ($applicationData.ConstructionArea < 0) {
                          $applicationData.ConstructionArea = null;
                        }
                        if ($applicationData.ConstructionArea > 100000) {
                          constructionAreaError = true;
                          $applicationData.ConstructionArea = null;
                        }
                      }}
                    />
                  </div>
                  {#if $applicationData.ConstructionArea > 0 && !constructionAreaError}
                    <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                      >{toWords.convert(
                        $applicationData.ConstructionArea
                      )}</span
                    >
                  {/if}
                </div>
                {#if $applicationData.ConstructionArea}
                  <div class="relative">
                    <div
                      class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                    >
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                           {$_("plot-loan.loan-requirements.construction_cost_label")}
                        </p>
                        <div class="flex gap-2 relative">
                          <p
                            class="font-Paragraph text-leastPara md:text-minParaFont italic"
                          >
                           {$_("plot-loan.loan-requirements.construction_cost_description_balance_transfer")}
                          </p>
                          <div class=" absolute -left-[2.2rem]">
                            <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                            id="area"
                            placeholder="Enter the construction cost estimate"
                            class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            bind:value={$applicationData.requiredExtraAmount}
                            on:input={() => {
                              if ($applicationData.requiredExtraAmount < 0) {
                                $applicationData.requiredExtraAmount = null;
                              }
                              if (
                                $applicationData.requiredExtraAmount >
                                $applicationData.maxConstractionAmount
                              ) {
                                $applicationData.requiredExtraAmount =
                                  $applicationData.maxConstractionAmount;
                              }
                            }}
                          />
                        </div>
                      </div>
                      {#if $applicationData.requiredExtraAmount}
                        <span
                          class="font-Paragraph text-leastPara px-[3rem] pt-2"
                          >{toWords.convert(
                            $applicationData.requiredExtraAmount
                          )}</span
                        >
                      {/if}
                    </div>
                  </div>
                  {#if $applicationData.ExtraConstructionLoan == "Yes" && $applicationData.requiredExtraAmount}
                    <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                         {$_("plot-loan.loan-requirements.how_long_would_be")}
                        </p>
                      </div>
                      <div class="w-full relative">
                        <div
                          class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                        >
                         {$_("plot-loan.loan-requirements.loan_year")}
                        </div>
                        <div>
                          <select
                            name=""
                            id=""
                            bind:value={$applicationData.mortgageYear}
                            class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                  {/if}
                {/if}
              {/if}
              {#if $applicationData.typeOfExtraLoanAmount == "Equity Loan"}
                <div class="relative">
                  <div
                    class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                  >
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.extra_loan_amount_label")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {$_("plot-loan.loan-requirements.extra_loan_amount_description")}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                          id="area"
                          placeholder="Enter required amount"
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.requiredExtraAmount}
                          on:input={() => {
                            if ($applicationData.requiredExtraAmount < 0) {
                              $applicationData.requiredExtraAmount = null;
                            }
                            if (
                              $applicationData.requiredExtraAmount >
                              Math.round(maxEligilibleforExtraLoanAmount)
                            ) {
                              $applicationData.requiredExtraAmount = Math.round(
                                maxEligilibleforExtraLoanAmount
                              );
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.requiredExtraAmount}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert(
                          $applicationData.requiredExtraAmount
                        )}</span
                      >
                    {/if}
                    {#if $applicationData.ExtraEquityLoan == "Yes" && $applicationData.requiredExtraAmount}
                      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-subPara md:text-paraFont"
                          >
                             {$_("plot-loan.loan-requirements.how_long_would_be")}
                          </p>
                        </div>
                        <div class="w-full relative">
                          <div
                            class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                          >
                             {$_("plot-loan.loan-requirements.loan_year")}
                          </div>
                          <div>
                            <select
                              name=""
                              id=""
                              bind:value={$applicationData.mortgageYear}
                              class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                    {/if}
                  </div>
                </div>
              {/if}
            {/if}
            <div>
              {#if $applicationData.PlotLoanActivity == "Balance Transfer" && $applicationData.propCost > $applicationData.principalOutstanding && (maxEligilibleforExtraLoanAmount < minExtraLoanAmount || $applicationData.requiredExtraAmount >= minExtraLoanAmount || $applicationData.takeExtraLoanAmount == "No")}
                <PlotNavigationButton />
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
                    }}> {$_("back_btn")}</button
                  >
                  <!-- </div> -->
                </div>
              {/if}
            </div>
          </div>
        </div>
      {:else}
        <Loader />
      {/if}
    {:else if !$isMobile}
      {#if $applicationData.PlotLoanActivity == "New Loan"}
        <!-- <div
          class="w-full bg-white text-black rounded-3xl z-10 shadow-md shadow-firstBg/50 border relative"
        >
          <div
            class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
          > -->
        <div
          class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]"
        >
          <div class="absolute right-[2rem] top-4 w-full">
            <FormLogo />
          </div>
          <h3
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("plot-loan.loan-requirements.title")}
           
          </h3>
          <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
            <div class="flex flex-col gap-2">
              {#if $applicationData.LoanType == "Construction Loan Only"}
                <p class="font-FourthHead text-subPara md:text-paraFont">
                  {$_(
                    "plot-loan.loan-requirements.loan_term_label_construction"
                  )}
                 
                </p>
              {:else}
                <p class="font-FourthHead text-subPara md:text-paraFont">
                  {$_("plot-loan.loan-requirements.loan_term_label_plot")}
                  
                </p>
              {/if}
              <div class="flex gap-2 relative">
                <p
                  class="font-Paragraph text-leastPara md:text-minParaFont italic"
                >
                  {$_(
                    "plot-loan.loan-requirements.loan_term_description_before"
                  )}
                  {TenureOptions}

                  {$_("plot-loan.loan-requirements.loan_term_description_after")}
                  
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>
            <div class="w-full relative">
              <div
                class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-leastPara md:text-subParaFont border border-iconColor"
              >
                {$_("plot-loan.loan-requirements.loan_year")}
                
              </div>
              <div>
                <select
                  name=""
                  id=""
                  bind:value={$applicationData.mortgageYear}
                  class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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

          {#if $applicationData.purchaseType == "Direct Sale" || $applicationData.LoanType == "Construction Loan Only"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <div class="flex flex-col gap-2">
                  {#if $applicationData.LoanType == "Construction Loan Only"}
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_(
                        "plot-loan.loan-requirements.property_value_label_construction"
                      )}
                      
                    </p>
                  {:else}
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_(
                        "plot-loan.loan-requirements.property_value_label_direct_sale"
                      )}
                      
                    </p>
                  {/if}
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {$_(
                        "plot-loan.loan-requirements.property_value_description"
                      )}
                     
                    </p>
                  </div>
                </div>

                {#if applicationData.foundProp === "No"}
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_(
                      "plot-loan.loan-requirements.property_value_no_property"
                    )}
                    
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
                    on:keyup={() => {
                      delete $applicationData.propertycostError;
                      if ($applicationData.propCost < 0) {
                        $applicationData.propCost = null;
                      }
                      if (
                        $applicationData.deposit >
                        $applicationData.propCost * 0.9
                      ) {
                        $applicationData.deposit = null;
                      }
                      if (
                        $applicationData.propCost > maxInputPropertyValueAllowed
                      ) {
                        $applicationData.propCost = null;
                      }
                    }}
                    on:input={() => {
                      delete $applicationData.depositAsPerATS;
                      delete $applicationData.agreementSellValue;
                      delete $applicationData.depositError;
                      delete $applicationData.ATSvalue;
                      delete $applicationData.ATSReady;
                      delete $applicationData.differentATSandPV;
                    }}
                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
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
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_("plot-loan.loan-requirements.property_value_error_min")}
                   
                  </p>
                {:else if $applicationData.propCost > maxPropertyCost}
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_("plot-loan.loan-requirements.property_value_error_max")}
                    
                  </p>
                {/if}
              </div>
            {/if}
            {#if $applicationData.LoanType == "Plot + Construction Loan" || $applicationData.LoanType == "Construction Loan Only"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                    {$_("plot-loan.loan-requirements.construction_area_label")}
                 
                  </p>
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {@html $_(
                        "plot-loan.loan-requirements.construction_area_description"
                      )}
                     
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>
                <div
                  class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                >
                  <select
                    class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white border border-iconColor font-Paragraph text-leastPara md:text-subParaFont"
                    bind:value={$applicationData.PlotAreaUnit}
                  >
                    <option value="Feet">Sq. Ft.</option>
                    <option value="Meter">Sq. Mt.</option>
                    <option value="Yard">Sq. Yd.</option>
                  </select>

                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    placeholder="Enter total construction area of Plot"
                    class="outline-none w-full py-[0.7rem] pl-[5rem] font-Paragraph text-leastPara md:text-subParaFont bg-white"
                    bind:value={$applicationData.ConstructionArea}
                    on:input={() => {
                      if ($applicationData.ConstructionArea < 0) {
                        $applicationData.ConstructionArea = null;
                      }
                      if ($applicationData.ConstructionArea > 999999999) {
                        $applicationData.ConstructionArea = null;
                      }
                    }}
                  />
                </div>
                {#if $applicationData.ConstructionArea}
                  <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                    >{toWords.convert($applicationData.ConstructionArea)}</span
                  >
                {/if}
              </div>

              <div class="relative">
                <div
                  class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                >
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-Paragraph text-leastPara md:text-subParaFont md:text-[1.2rem] md:leading-[1rem]"
                    >
                      {$_(
                        "plot-loan.loan-requirements.construction_cost_label"
                      )}
                    
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {$_(
                          "plot-loan.loan-requirements.construction_cost_description_direct_sale"
                        )}
                       
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                        id="area"
                        placeholder="Enter estimate amount"
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        bind:value={$applicationData.requiredExtraAmount}
                        on:input={() => {
                          if (
                            $applicationData.requiredExtraAmount >
                            $applicationData.maxConstractionAmount
                          ) {
                            $applicationData.requiredExtraAmount =
                              $applicationData.maxConstractionAmount;
                          }
                        }}
                      />
                    </div>
                  </div>
                  {#if $applicationData.requiredExtraAmount}
                    <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                      >{toWords.convert(
                        $applicationData.requiredExtraAmount
                      )}</span
                    >
                  {/if}
                </div>
              </div>
            {/if}
            {#if $applicationData.LoanType != "Construction Loan Only"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                    {$_("plot-loan.loan-requirements.downpayment_label")}
                    
                  </p>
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
                      id="depositId"
                      placeholder="downpayment amount"
                      on:keyup={() => {
                        if (
                          $applicationData.deposit >=
                          0.9 * $applicationData.propCost
                        ) {
                          DownPaymentLimit = true;
                          $applicationData.deposit = null;
                        } else {
                          DownPaymentLimit = false;
                        }
                      }}
                      bind:value={$applicationData.deposit}
                      class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    />
                  </div>
                </div>
                {#if $applicationData.deposit}
                  <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                    >{toWords.convert($applicationData.deposit)}</span
                  >
                {/if}
                {#if DownPaymentLimit}
                  <div
                    class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <span
                      class="font-Paragraph text-leastPara md:text-subParaFont text-dangerColor"
                    >
                      {$_("plot-loan.loan-requirements.downpayment_sorry")}
                      Sorry!</span
                    >

                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {$_("plot-loan.loan-requirements.downpayment_error")}
                      (i.e. ₹: {Math.round(
                        0.9 * $applicationData.propCost
                      ).toLocaleString("en-IN")})
                    </p>
                  </div>
                {/if}
              </div>
              {#if $applicationData.deposit && $applicationData.propCost && $applicationData.deposit <= $applicationData.propCost * 0.9}
                <div
                  class="flex flex-col bg-black text-white gap-4 mt-[2rem] w-full rounded-md bg-balck p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
                >
                  <div
                    class="grid place-content-between md:grid-cols-2 gap-4 w-full"
                  >
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_(
                          "plot-loan.loan-requirements.deposit_summary_label"
                        )}
                       
                      </p>
                      <div class="flex gap-4 items-center">
                        <p class=" font-FirstHead text-headFont">
                          {#if $applicationData.deposit && $applicationData.propCost}
                            <span class="  text-btnBg">
                              {(
                                ($applicationData.deposit /
                                  $applicationData.propCost) *
                                100
                              ).toFixed()}%
                            </span>
                          {/if}
                        </p>
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont"
                        >
                          {$_(
                            "plot-loan.loan-requirements.deposit_summary_description"
                          )}
                        
                        </p>
                      </div>
                    </div>
                    <div class="flex flex-col gap-1">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_(
                          "plot-loan.loan-requirements.borrowing_summary_label"
                        )}
                        
                      </p>
                      <div class="flex gap-4 items-center">
                        <p class=" font-FirstHead text-headFont">
                          {#if $applicationData.propCost && $applicationData.deposit}
                            <span class=" text-btnBg">
                              {(
                                100 -
                                ($applicationData.deposit /
                                  $applicationData.propCost) *
                                  100
                              ).toFixed()}%
                            </span>
                          {/if}
                        </p>
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont"
                        >
                          {$_(
                            "plot-loan.loan-requirements.borrowing_summary_description"
                          )}
                         
                        </p>
                      </div>
                    </div>
                  </div>

                  {#if $applicationData.deposit < requireDownPayment}
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont"
                    >
                      {@html $_(
                        "plot-loan.loan-requirements.ltv_shortfall_message"
                      )}
                      
                    </p>
                  {/if}
                </div>
              {/if}
            {/if}
            <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara md:text-paraFont">
                  {$_("plot-loan.loan-requirements.ats_difference_label")}
                 
                </p>
                <div class="flex gap-2 relative">
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_(
                      "plot-loan.loan-requirements.ats_difference_description"
                    )}
                    
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="differentATSandPV"
                  groupValue="Yes"
                  showValue={$_("plot-loan.loan-requirements.ats_yes")}
                  groupId="differentATSandPVY"
                  bind:groupVal={$applicationData.differentATSandPV}
                  onClick={() => {
                    delete $applicationData.ATSvalue;
                  }}
                />

                <Radio
                  groupName="differentATSandPV"
                  groupValue="No"
                  showValue={$_("plot-loan.loan-requirements.ats_no")}
                  groupId="differentATSandPVN"
                  bind:groupVal={$applicationData.differentATSandPV}
                  onClick={() => {
                    delete $applicationData.ATSvalue;
                    delete $applicationData.depositAsPerATS;
                    delete $applicationData.agreementSellValue;
                  }}
                />
              </div>
            </div>
            {#if $applicationData.deposit && $applicationData.differentATSandPV == "Yes"}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                    {$_("plot-loan.loan-requirements.ats_ready_label")}
                    
                  </p>
                </div>
                <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                  <Radio
                    groupName="ATSReady"
                    groupValue="Yes"
                    showValue={$_("plot-loan.loan-requirements.ats_yes")}
                    groupId="ATSReadyY"
                    bind:groupVal={$applicationData.ATSReady}
                    onClick={() => {
                      delete $applicationData.ATSvalue;
                    }}
                  />

                  <Radio
                    groupName="ATSReady"
                    groupValue="No"
                    showValue={$_("plot-loan.loan-requirements.ats_no")}
                    groupId="ATSReadyN"
                    bind:groupVal={$applicationData.ATSReady}
                    onClick={() => {
                      delete $applicationData.ATSvalue;
                      delete $applicationData.depositAsPerATS;
                      delete $applicationData.agreementSellValue;
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.ATSReady == "No"}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.ats_value_label")}
                     
                    </p>
                  </div>
                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="ATSvalue"
                      groupValue="Suggestion Required"
                      showValue={$_(
                        "plot-loan.loan-requirements.ats_value_suggestion_required"
                      )}
                      groupId="ATSvalueY"
                      bind:groupVal={$applicationData.ATSvalue}
                    />

                    <Radio
                      groupName="ATSvalue"
                      groupValue="By Myself"
                      showValue={$_(
                        "plot-loan.loan-requirements.ats_value_suggestion_by_myself"
                      )}
                      groupId="ATSvalueN"
                      bind:groupVal={$applicationData.ATSvalue}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.ATSvalue == "By Myself" || $applicationData.ATSReady == "Yes"}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.ats_value_manual_label")}
                     
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {@html $_(
                          "plot-loan.loan-requirements.ats_value_description"
                        )}
                       
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                        id="agreementSellValue"
                        placeholder="Sell value"
                        bind:value={$applicationData.agreementSellValue}
                        on:keyup={() => {
                          if (
                            $applicationData.agreementSellValue >
                            $applicationData.propCost
                          ) {
                            $applicationData.agreementSellValue =
                              $applicationData.propCost;
                          }
                        }}
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>

                  {#if $applicationData.agreementSellValue}
                    <span class="font-Paragraph text-minParaFont pl-[3rem]"
                      >{toWords.convert(
                        $applicationData.agreementSellValue
                      )}</span
                    >
                  {/if}
                </div>

                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_(
                        "plot-loan.loan-requirements.ats_downpayment_label_manual"
                      )}
                     
                    </p>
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
                        id="depositId"
                        placeholder="downpayment amount of ATS"
                        bind:value={$applicationData.depositAsPerATS}
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>
                  {#if $applicationData.depositAsPerATS}
                    <span class="font-Paragraph text-minParaFont pl-[3rem]"
                      >{toWords.convert($applicationData.depositAsPerATS)}</span
                    >
                  {/if}
                  {#if $applicationData.depositAsPerATSMsg}
                    <div
                      class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>

                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {#if $applicationData.depositAsPerATS == 0 || $applicationData.depositAsPerATS == null}
                          {$_(
                            "plot-loan.loan-requirements.ats_downpayment_error_zero"
                          )}
                         
                        {:else}
                          {$_(
                            "plot-loan.loan-requirements.ats_downpayment_error_exceeds"
                          )}
                          
                        {/if}
                      </p>
                    </div>
                  {/if}

                  {#if DownPaymentLimit}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>
                      <span
                        class="font-Paragraph text-paraFont text-dangerColor"
                      >
                        {$_("plot-loan.loan-requirements.downpayment_sorry")}</span
                      >

                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {$_("plot-loan.loan-requirements.downpayment_error")}
                        (i.e. ₹: {Math.round(
                          0.9 * $applicationData.dealValue
                        ).toLocaleString("en-IN")})
                      </p>
                    </div>
                  {/if}
                </div>
              {:else if $applicationData.ATSvalue == "Suggestion Required"}
                <div class=" flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {@html $_(
                        "plot-loan.loan-requirements.ats_value_suggestion_label"
                      )} 
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {@html $_(
                          "plot-loan.loan-requirements.ats_value_suggestion_description"
                        )}
                        
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                        disabled
                        on:wheel={(event) => event.currentTarget.blur()}
                        name=""
                        id="agreementSellValue"
                        placeholder="Sell value"
                        bind:value={$applicationData.agreementSellValue}
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>

                  {#if $applicationData.agreementSellValue}
                    <span class="font-Paragraph text-minParaFont pl-[3rem]"
                      >{toWords.convert(
                        $applicationData.agreementSellValue
                      )}</span
                    >
                  {/if}
                </div>
                {#if $applicationData.agreementSellValue > $applicationData.propCost}
                  <div
                    class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>
                    {@html $_("plot-loan.loan-requirements.ats_value_error")}
                    
                    
                  </div>
                {/if}
                <div class=" flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {@html $_(
                        "plot-loan.loan-requirements.ats_downpayment_label_suggestion"
                      )}
                      
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {@html $_(
                          "plot-loan.loan-requirements.ats_downpayment_description_suggestion"
                        )}
                        
                      </p>
                    </div>
                  </div>
                  <div class="w-full relative mt-2">
                    <div
                      class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                    >
                      <i class="fa-solid fa-indian-rupee-sign"></i>
                    </div>
                    <div>
                      <input
                        type="number"
                        disabled
                        on:wheel={(event) => event.currentTarget.blur()}
                        name=""
                        id="depositId"
                        placeholder="downpayment amount of ATS"
                        bind:value={$applicationData.depositAsPerATS}
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>
                  {#if $applicationData.depositAsPerATS}
                    <span class="font-Paragraph text-minParaFont pl-[3rem]"
                      >{toWords.convert($applicationData.depositAsPerATS)}</span
                    >
                  {/if}
                  {#if DownPaymentLimit}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>
                      <span
                        class="font-Paragraph text-paraFont text-dangerColor"
                      >
                        {$_("plot-loan.loan-requirements.downpayment_sorry")} Sorry!</span
                      >

                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {$_("plot-loan.loan-requirements.downpayment_error")}
                        (i.e. ₹: {Math.round(
                          0.9 * $applicationData.dealValue
                        ).toLocaleString("en-IN")})
                      </p>
                    </div>
                  {/if}
                </div>
              {/if}
            {/if}
          {:else if $applicationData.purchaseType == "Resale" && $applicationData.LoanType != "Construction Loan Only"}
            <div>
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                <p class="font-FourthHead text-subPara md:text-paraFont">
                  {$_("plot-loan.loan-requirements.deal_value_label")}
                  
                </p>
                <div class="flex gap-2 relative">
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_("plot-loan.loan-requirements.deal_value_description")}
                   
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                      id="dealValue"
                      placeholder="Deal Value"
                      on:keyup={() => {
                        if (
                          !regexPatternForDealValue.test(
                            $applicationData.dealValue
                          )
                        ) {
                          $applicationData.dealValue = undefined;
                        } else if ($applicationData.deposit) {
                          if (
                            $applicationData.deposit >
                            0.9 * $applicationData.dealValue
                          ) {
                            DownPaymentLimit = true;
                          } else {
                            DownPaymentLimit = false;
                          }
                        }
                      }}
                      on:blur={() => {
                        $applicationData.propCost = $applicationData.dealValue;
                      }}
                      bind:value={$applicationData.dealValue}
                      on:input={() => {
                        delete $applicationData.deposit;
                        delete $applicationData.ATSReady;
                        delete $applicationData.ATSvalue;
                        delete $applicationData.depositAsPerATS;
                        delete $applicationData.agreementSellValue;
                      }}
                      class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      on:change={() => {
                        if ($applicationData.dealValue < minimumPropertyCost) {
                          $applicationData.dealValueError = "Yes";
                        }
                        if ($applicationData.dealValue > maxPropertyCost) {
                          $applicationData.dealValueError = "Yes";
                        }
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.dealValue}
                  <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                    >{toWords.convert($applicationData?.dealValue)}</span
                  >
                {/if}
              </div>
              {#if $applicationData.dealValueError == "Yes"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>
                  {#if $applicationData.dealValue < minimumPropertyCost}
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {$_("plot-loan.loan-requirements.deal_value_error_min")}
                     
                    </p>
                  {:else if $applicationData.dealValue > maxPropertyCost}
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {$_("plot-loan.loan-requirements.deal_value_error_max")}
                     
                    </p>
                  {/if}
                </div>
              {/if}
              {#if $applicationData.dealValue}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.deal_value_downpayment")}
                    
                    </p>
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
                        id="depositId"
                        placeholder="downpayment amount"
                        on:keyup={() => {
                          HideMSG();
                          if (
                            $applicationData.deposit >
                            0.9 * $applicationData.dealValue
                          ) {
                            DownPaymentLimit = true;
                            $applicationData.deposit =
                              0.9 * $applicationData.dealValue;
                          } else {
                            DownPaymentLimit = false;
                          }
                        }}
                        bind:value={$applicationData.deposit}
                        class={`border outline-none w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] ${DownPaymentLimit ? "text-dangerColor" : ""}`}
                      />
                    </div>
                  </div>
                  {#if $applicationData.deposit}
                    <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                      >{toWords.convert($applicationData.deposit)}</span
                    >
                  {/if}
                  {#if DownPaymentLimit}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>
                      <span
                        class="font-Paragraph text-leastPara md:text-subParaFont text-dangerColor"
                      >
                        {$_("plot-loan.loan-requirements.downpayment_sorry")} </span
                      >

                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {$_("plot-loan.loan-requirements.downpayment_error_deal_value")}
                        (i.e. ₹: {Math.round(
                          0.9 * $applicationData.dealValue
                        ).toLocaleString("en-IN")})
                      </p>
                    </div>
                  {/if}
                  {#if $applicationData.deposit < $applicationData.dealValue * 0.9}
                    <div
                      class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-black text-white p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
                    >
                      <div
                        class="grid place-content-between md:grid-cols-2 gap-4 w-full"
                      >
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-subPara md:text-paraFont"
                          >
                            {$_(
                              "plot-loan.loan-requirements.deposit_summary_label"
                            )}
                            
                          </p>
                          <div class="flex gap-4 items-center">
                            <p class=" font-FirstHead text-headFont">
                              {#if $applicationData.deposit && $applicationData.dealValue}
                                <span class="  text-btnBg">
                                  {(
                                    ($applicationData.deposit /
                                      $applicationData.dealValue) *
                                    100
                                  ).toFixed()}%
                                </span>
                              {/if}
                            </p>
                            <p
                              class="font-Paragraph text-leastPara md:text-minParaFont"
                            >
                              {$_(
                                "plot-loan.loan-requirements.deposit_summary_description"
                              )}
                              
                            </p>
                          </div>
                        </div>
                        <div class="flex flex-col gap-1">
                          <p
                            class="font-FourthHead text-subPara md:text-paraFont"
                          >
                            {$_(
                              "plot-loan.loan-requirements.borrowing_summary_label"
                            )}
                           
                          </p>
                          <div class="flex gap-4 items-center">
                            <p class=" font-FirstHead text-headFont">
                              {#if $applicationData.dealValue && $applicationData.deposit}
                                <span class=" text-btnBg">
                                  {(
                                    100 -
                                    ($applicationData.deposit /
                                      $applicationData.dealValue) *
                                      100
                                  ).toFixed()}%
                                </span>
                              {/if}
                            </p>
                            <p
                              class="font-Paragraph text-leastPara md:text-minParaFont"
                            >
                              {$_("plot-loan.loan-requirements.borrowing_summary_description")}
                            
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  {/if}
                </div>
              {/if}
              {#if ($applicationData.LoanType == "Plot + Construction Loan" || $applicationData.LoanType == "Construction Loan Only") && $applicationData.deposit && $applicationData.dealValue}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_(
                        "plot-loan.loan-requirements.construction_area_label"
                      )}
                     
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {@html $_(
                          "plot-loan.loan-requirements.construction_area_description"
                        )}
                        
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>
                  <div
                    class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                  >
                    <select
                      name=""
                      id=""
                      bind:value={$applicationData.PlotAreaUnit}
                      class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white border border-iconColor font-Paragraph text-leastPara md:text-subParaFont"
                    >
                      <option value="Feet">Sq. Ft.</option>
                      <option value="Meter">Sq. Mt.</option>
                      <option value="Yard">Sq. Yd.</option>
                    </select>

                    <input
                      type="number"
                      on:wheel={(event) => event.currentTarget.blur()}
                      name=""
                      id="area"
                      placeholder="Enter total construction area of Plot"
                      class="outline-none w-full py-[0.7rem] pl-[5rem] font-Paragraph text-leastPara md:text-subParaFont bg-white"
                      bind:value={$applicationData.ConstructionArea}
                      on:input={() => {
                        if ($applicationData.ConstructionArea < 0) {
                          $applicationData.ConstructionArea = null;
                        }
                        if ($applicationData.ConstructionArea > 999999999) {
                          $applicationData.ConstructionArea = null;
                        }
                      }}
                    />
                  </div>
                </div>
                <div class="relative">
                  <div
                    class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                  >
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_(
                          "plot-loan.loan-requirements.construction_cost_label"
                        )}
                        
                      </p>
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
                          id="area"
                          placeholder="Enter estimate amount"
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.requiredExtraAmount}
                          on:input={() => {
                            if (
                              $applicationData.requiredExtraAmount >
                              $applicationData.maxConstractionAmount
                            ) {
                              $applicationData.requiredExtraAmount =
                                $applicationData.maxConstractionAmount;
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.requiredExtraAmount}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert(
                          $applicationData.requiredExtraAmount
                        )}</span
                      >
                    {/if}
                  </div>
                </div>
              {/if}
              {#if $applicationData.requiredExtraAmount}
                {#if NoBanks}
                  <div
                    class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-dangerColor p-[1.5rem] text-white"
                  >
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.unaffordable_message")}
                     
                    </p>
                  </div>
                {:else if $applicationData.deposit < requireDownPayment}
                  {#if requireDownPayment - $applicationData.deposit > 50000}
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont"
                    >
                      {$_(
                        "plot-loan.loan-requirements.ltv_shortfall_large_message_before"
                      )}
                      
                      <span class=" text-black bg-white"
                        >"{(
                          requireDownPayment - $applicationData.deposit
                        ).toLocaleString("en-IN")}"</span
                      >.
                      <br />
                      {$_(
                        "plot-loan.loan-requirements.ltv_shortfall_large_message_after"
                      )}
                      <!-- <br /> -->
                      
                    </p>
                    <div class="flex justify-end">
                      <label
                        for="PropertyApplicantMessageShown"
                        class="flex items-center gap-2 mt-2 border border-white p-1 rounded-md"
                      >
                        <input
                          class="border border-black"
                          id="PropertyApplicantMessageShown"
                          type="checkbox"
                          bind:checked={$applicationData.PLConfirmationForDP}
                        />
                        <p class="font-Paragraph text-paraFont">
                          {$_(
                            "plot-loan.loan-requirements.ltv_confirmation_label"
                          )}
                         
                        </p>
                      </label>
                    </div>
                  {:else}
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont"
                    >
                      {$_(
                        "plot-loan.loan-requirements.ltv_shortfall_small_message_before"
                      )}
                     
                      <span class=" text-black bg-white"
                        >"{(
                          requireDownPayment - $applicationData.deposit
                        ).toLocaleString("en-IN")}"</span
                      >.
                      <br />
                      <br />
                      {$_(
                        "plot-loan.loan-requirements.ltv_shortfall_small_message_after"
                      )}
                      
                    </p>
                    <div class="flex justify-end">
                      <label
                        for="PropertyApplicantMessageShown"
                        class="flex items-center gap-2 mt-2 border border-white p-1 rounded-md"
                      >
                        <input
                          class=" border border-black"
                          id="PropertyApplicantMessageShown"
                          type="checkbox"
                          bind:checked={$applicationData.ChangeTheDeposit}
                          on:click={() => {
                            if (!$applicationData.ChangeTheDeposit) {
                              $applicationData.deposit = requireDownPayment;
                            }
                          }}
                        />
                        <p class="font-Paragraph text-paraFont">
                          {$_(
                            "plot-loan.loan-requirements.ltv_confirmation_label"
                          )}
                          
                        </p>
                      </label>
                    </div>
                  {/if}
                {/if}
              {/if}
              {#if $applicationData.PLConfirmationForDP || ($applicationData.deposit > 0 && $applicationData.dealValue > 0) || ($applicationData.deposit >= requireDownPayment && $applicationData.deposit > 0 && $applicationData.dealValue > 0)}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.ats_ready_label")}
                     
                    </p>
                  </div>
                  <div
                    class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-leastPara md:text-subParaFont"
                  >
                    <Radio
                      groupName="ATSReady"
                      groupValue="Yes"
                      showValue={$_("plot-loan.loan-requirements.ats_yes")}
                      groupId="ATSReadyY"
                      bind:groupVal={$applicationData.ATSReady}
                      onClick={() => {
                        delete $applicationData.ATSvalue,
                          delete $applicationData.depositAsPerATS,
                          delete $applicationData.agreementSellValue;
                      }}
                    />

                    <Radio
                      groupName="ATSReady"
                      groupValue="No"
                      showValue={$_("plot-loan.loan-requirements.ats_no")}
                      groupId="ATSReadyN"
                      bind:groupVal={$applicationData.ATSReady}
                      onClick={() => {
                        delete $applicationData.ATSvalue,
                          delete $applicationData.depositAsPerATS,
                          delete $applicationData.agreementSellValue;
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.ATSReady == "No"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.ats_value_label")}
                       
                      </p>
                    </div>
                    <div
                      class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-leastPara md:text-subParaFont"
                    >
                      <Radio
                        groupName="ATSvalue"
                        groupValue="Suggestion Required"
                        showValue={$_(
                          "plot-loan.loan-requirements.ats_value_suggestion_required"
                        )}
                        groupId="ATSvalueY"
                        bind:groupVal={$applicationData.ATSvalue}
                      />

                      <Radio
                        groupName="ATSvalue"
                        groupValue="By Myself"
                        showValue={$_(
                          "plot-loan.loan-requirements.ats_value_suggestion_by_myself"
                        )}
                        groupId="ATSvalueN"
                        bind:groupVal={$applicationData.ATSvalue}
                        onClick={() => {
                          delete $applicationData.depositAsPerATS,
                            delete $applicationData.agreementSellValue;
                        }}
                      />
                    </div>
                  </div>
                {/if}
                {#if $applicationData.ATSvalue == "By Myself" || $applicationData.ATSReady == "Yes"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_(
                          "plot-loan.loan-requirements.ats_value_manual_label"
                        )}
                       
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {@html $_("plot-loan.loan-requirements.ats_value_description")}
                          
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                          id="agreementSellValue"
                          placeholder="Sell value"
                          on:keyup={() => {
                            if (
                              $applicationData.agreementSellValue >
                              $applicationData.dealValue
                            ) {
                              $applicationData.agreementSellValue =
                                $applicationData.dealValue;
                            }
                          }}
                          bind:value={$applicationData.agreementSellValue}
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>

                    {#if $applicationData.agreementSellValue}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert(
                          $applicationData.agreementSellValue
                        )}</span
                      >
                    {/if}
                  </div>
                  {#if $applicationData.agreementSellValue > $applicationData.dealValue}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont"
                      >
                      {$_(
                            "plot-loan.loan-requirements.ats_value_error"
                          )}
                       
                      </p>
                    </div>
                  {/if}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.ats_downpayment_showing")}
                      </p>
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
                          id="depositId"
                          placeholder="downpayment amount of ATS"
                          on:keyup={() => {
                            if (
                              $applicationData.depositAsPerATS >
                              0.9 * $applicationData.agreementSellValue
                            ) {
                              $applicationData.depositAsPerATS = null;
                            }
                          }}
                          bind:value={$applicationData.depositAsPerATS}
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if $applicationData.depositAsPerATS}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert(
                          $applicationData.depositAsPerATS
                        )}</span
                      >
                    {/if}
                    {#if DownPaymentLimit}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        <span
                          class="font-Paragraph text-leastPara md:text-subParaFont text-dangerColor"
                        >
                          {$_("plot-loan.loan-requirements.downpayment_sorry")} Sorry!</span
                        >

                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                         <br />
                          {$_(
                            "plot-loan.loan-requirements.downpayment_error"
                          )}
                         (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                  </div>
                {:else if $applicationData.ATSReady == "No" && $applicationData.ATSvalue == "Suggestion Required"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.ats_agreement_to_sell")}
                        
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {@html $_(
                            "plot-loan.loan-requirements.ats_value_description"
                          )}
                         
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    </div>
                    <div class="w-full relative mt-1">
                      <div
                        class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                      >
                        <i class="fa-solid fa-indian-rupee-sign"></i>
                      </div>
                      <div>
                        <input
                          type="number"
                          disabled
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="agreementSellValue"
                          placeholder="Sell value"
                          bind:value={$applicationData.agreementSellValue}
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>

                    {#if $applicationData.agreementSellValue}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert(
                          $applicationData.agreementSellValue
                        )}</span
                      >
                    {/if}
                  </div>
                  {#if $applicationData.agreementSellValue > $applicationData.dealValue}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>
                    
                      {@html $_("plot-loan.loan-requirements.ats_value_error")}
                      
                    </div>
                  {/if}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.ats_agreement_to_sell")}
                       
                      </p>
                    </div>
                    <div class="w-full relative">
                      <div
                        class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                      >
                        <i class="fa-solid fa-indian-rupee-sign"></i>
                      </div>
                      <div>
                        <input
                          disabled
                          type="number"
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="depositId"
                          placeholder="downpayment amount of ATS"
                          bind:value={$applicationData.depositAsPerATS}
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if $applicationData.depositAsPerATS}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert(
                          $applicationData.depositAsPerATS
                        )}</span
                      >
                    {/if}
                    {#if DownPaymentLimit}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        <span
                          class="font-Paragraph text-leastPara md:text-subParaFont text-dangerColor"
                        >
                          {$_("plot-loan.loan-requirements.downpayment_sorry")} Sorry!</span
                        >

                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                        <br />
                          {$_("plot-loan.loan-requirements.downpayment_error")}
                           (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}
              {/if}
            </div>
          {/if}

          <div>
            {#if $applicationData.purchaseType == "Direct Sale" && (($applicationData.differentATSandPV === "Yes" && $applicationData.depositAsPerATS && $applicationData.agreementSellValue) || $applicationData.differentATSandPV === "No") && validatedList.success}
              <PlotNavigationButton bind:loaderValue />
            {:else if $applicationData.purchaseType == "Resale" && validatedList.success && $applicationData.depositAsPerATS}
              <PlotNavigationButton bind:loaderValue />
            {:else if $applicationData.LoanType == "Construction Loan Only" && $applicationData.requiredExtraAmount > minExtraLoanAmount && $applicationData.propCost && $applicationData.ConstructionArea}
              <PlotNavigationButton bind:loaderValue />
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
                  }}
                >
                  {$_("back_btn")} </button
                >
                <!-- </div> -->
              </div>
            {/if}
          </div>
        </div>
        <!-- </div>
        </div> -->
      {:else if $applicationData.PlotLoanActivity == "Balance Transfer"}
        <!-- <div
          class="w-full bg-white text-black rounded-3xl z-10 shadow-md shadow-firstBg/50 border"
        > -->
        <!-- <div
            class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
          > -->
        <div
          class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]"
        >
          <div class="absolute right-[2rem] top-4 w-full">
            <FormLogo />
          </div>
          <h3
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("plot-loan.loan-requirements.title")}
           
          </h3>
          <div class="flex mt-2 md:mt-[2rem] flex-col gap-2">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subPara md:text-paraFont">
                {$_("plot-loan.loan-requirements.property_value_label_construction")}
              
              </p>
              <div class="flex gap-2 relative">
                <p
                  class="font-Paragraph text-leastPara md:text-minParaFont italic"
                >
                  {$_("plot-loan.loan-requirements.balance_transfer_property_value_description")}
                 
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                  id="area"
                  placeholder="Property market value"
                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                  bind:value={$applicationData.propCost}
                  on:input={() => {
                    $applicationData.ErrorOfPropCost = "No";
                    if ($applicationData.propCost < 0) {
                      $applicationData.propCost = null;
                    } else if (
                      $applicationData.propCost > maxInputPropertyValueAllowed
                    ) {
                      $applicationData.propCost = null;
                    }
                  }}
                  on:change={() => {
                    if (
                      $applicationData.propCost <
                      Math.round($applicationData.principalOutstanding / 0.75)
                    ) {
                      $applicationData.ErrorOfPropCost = "Yes";
                    }
                  }}
                />
              </div>
            </div>
            {#if $applicationData.propCost}
              <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                >{toWords.convert($applicationData.propCost)}</span
              >
            {/if}
          </div>
          {#if $applicationData.ErrorOfPropCost == "Yes"}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p
                class="font-Paragraph text-leastPara md:text-minParaFont italic"
              >
                {$_("plot-loan.loan-requirements.balance_transfer_property_value_error")}
                
              </p>
            </div>
          {/if}

          {#if maxEligilibleforExtraLoanAmount < minExtraLoanAmount && $applicationData.propCost > Math.round($applicationData.principalOutstanding / 0.75)}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara md:text-paraFont">
                  {$_("plot-loan.loan-requirements.loan_term_label_plot")}
                
                </p>
                <div class="flex gap-2 relative">
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_("plot-loan.loan-requirements.loan_term_description_before")}
                    {TenureOptions}
                     {$_("plot-loan.loan-requirements.loan_term_description_after")}
                    
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                >
                  {$_("plot-loan.loan-requirements.loan_year")}
                  
                </div>
                <div>
                  <select
                    name=""
                    id=""
                    class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    placeholder="Select Your Tenure"
                    bind:value={$applicationData.mortgageYear}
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
          {/if}
          {#if maxEligilibleforExtraLoanAmount > minExtraLoanAmount}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara md:text-paraFont">
                  {$_("plot-loan.loan-requirements.extra_loan_label")}
                 
                </p>
              </div>
              <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                <Radio
                  groupName="takeExtraLoanAmount"
                  groupValue="Yes"
                  showValue={$_("plot-loan.loan-requirements.ats_yes")}
                  groupId="takeExtraLoanAmountY"
                  bind:groupVal={$applicationData.takeExtraLoanAmount}
                  onClick={() => {
                    $applicationData.mortgageYear = 5;
                    if ($applicationData.LoanType != "Plot Loan Only") {
                      $applicationData.typeOfExtraLoanAmount =
                        "Construction Loan";
                      $applicationData.ExtraConstructionLoan = "Yes";
                    }
                  }}
                />
                <Radio
                  groupName="takeExtraLoanAmount"
                  groupValue="No"
                  showValue={$_("plot-loan.loan-requirements.ats_no")}
                  groupId="takeExtraLoanAmountN"
                  bind:groupVal={$applicationData.takeExtraLoanAmount}
                  onClick={() => {
                    $applicationData.mortgageYear = 5;
                    delete $applicationData.typeOfExtraLoanAmount;
                    delete $applicationData.requiredExtraAmount;
                    delete $applicationData.ExtraConstructionLoan;
                    delete $applicationData.ExtraEquityLoan;
                  }}
                />
              </div>
            </div>
            {#if $applicationData.takeExtraLoanAmount == "No"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                    {$_("plot-loan.loan-requirements.loan_term_label_plot")}
                   
                  </p>
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {$_("plot-loan.loan-requirements.loan_term_description_before")}
                      {TenureOptions}
                      {$_("plot-loan.loan-requirements.loan_term_description_after")}
                     
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>
                <div class="w-full relative">
                  <div
                    class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                  >
                    {$_("plot-loan.loan-requirements.loan_year")}
                    
                  </div>
                  <div>
                    <select
                      name=""
                      id=""
                      class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      placeholder="Select Your Tenure"
                      bind:value={$applicationData.mortgageYear}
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
            {/if}

            {#if $applicationData.takeExtraLoanAmount == "Yes" && $applicationData.LoanType == "Plot Loan Only"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                    {$_("plot-loan.loan-requirements.extra_loan_type_label")}
                   
                  </p>
                </div>
                <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                  <Radio
                    groupName="typeOfextraLoanAmount"
                    groupValue="Equity Loan"
                    showValue={$_("plot-loan.loan-requirements.extra_loan_equity")}
                    groupId="typeOfextraLoanAmount"
                    bind:groupVal={$applicationData.typeOfExtraLoanAmount}
                    onClick={() => {
                      $applicationData.mortgageYear = 5;
                      $applicationData.ExtraEquityLoan = "Yes";
                      delete $applicationData.requiredExtraAmount;
                      delete $applicationData.ExtraConstructionLoan;
                      delete $applicationData.ConstructionArea;
                    }}
                  />
                  <Radio
                    groupName="typeOfextraLoanAmount"
                    groupValue="Construction Loan"
                    showValue={$_("plot-loan.loan-requirements.extra_loan_construction")}
                    groupId="typeOfextraLoanAmountN"
                    bind:groupVal={$applicationData.typeOfExtraLoanAmount}
                    onClick={() => {
                      $applicationData.mortgageYear = 5;
                      delete $applicationData.requiredExtraAmount;
                      $applicationData.ExtraConstructionLoan = "Yes";
                      delete $applicationData.ExtraEquityLoan;
                      delete $applicationData.ConstructionArea;
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.typeOfExtraLoanAmount == "Construction Loan"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                    {$_("plot-loan.loan-requirements.extra_loan_construction_area_label")}
                    
                  </p>
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                      {@html $_("plot-loan.loan-requirements.extra_loan_construction_area_description")}
                      
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>
                <div
                  class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                >
                  <select
                    name="plot"
                    bind:value={$applicationData.PlotAreaUnit}
                    class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white border-r border-iconColor font-Paragraph text-leastPara md:text-subParaFont"
                  >
                    <option value="Feet">Sq. Ft.</option>
                    <option value="Meter">Sq. Mt.</option>
                    <option value="Yard">Sq. Yd.</option>
                  </select>

                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    placeholder={constructionAreaError
                      ? `we cover area upto 1 lakh Sq. ${$applicationData.PlotAreaUnit} `
                      : "enter plot area"}
                    class="outline-none w-full py-[0.7rem] pl-[5rem] font-Paragraph text-leastPara md:text-subParaFont bg-white"
                    bind:value={$applicationData.ConstructionArea}
                    on:input={() => {
                      if ($applicationData.ConstructionArea < 0) {
                        $applicationData.ConstructionArea = null;
                      }
                      if ($applicationData.ConstructionArea > 100000) {
                        constructionAreaError = true;
                        $applicationData.ConstructionArea = null;
                      }
                    }}
                  />
                </div>
                {#if $applicationData.ConstructionArea > 0 && !constructionAreaError}
                  <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                    >{toWords.convert($applicationData.ConstructionArea)}</span
                  >
                {/if}
              </div>
              {#if $applicationData.ConstructionArea}
                <div class="relative">
                  <div
                    class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                  >
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.construction_cost_label")}
                        
                      </p>
                      <div class="flex gap-2 relative">
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                          {$_("plot-loan.loan-requirements.construction_cost_description_balance_transfer")}
                          
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                          id="area"
                          placeholder="Enter the construction cost estimate"
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.requiredExtraAmount}
                          on:input={() => {
                            if ($applicationData.requiredExtraAmount < 0) {
                              $applicationData.requiredExtraAmount = null;
                            }
                            if (
                              $applicationData.requiredExtraAmount >
                              $applicationData.maxConstractionAmount
                            ) {
                              $applicationData.requiredExtraAmount =
                                $applicationData.maxConstractionAmount;
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.requiredExtraAmount}
                      <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                        >{toWords.convert(
                          $applicationData.requiredExtraAmount
                        )}</span
                      >
                    {/if}
                  </div>
                </div>
                {#if $applicationData.ExtraConstructionLoan == "Yes" && $applicationData.requiredExtraAmount}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara md:text-paraFont">
                        {$_("plot-loan.loan-requirements.how_long_would_be")}
                       
                      </p>
                    </div>
                    <div class="w-full relative">
                      <div
                        class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                      >
                        {$_("plot-loan.loan-requirements.loan_year")}
                        
                      </div>
                      <div>
                        <select
                          name=""
                          id=""
                          bind:value={$applicationData.mortgageYear}
                          class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                {/if}
              {/if}
            {/if}
            {#if $applicationData.typeOfExtraLoanAmount == "Equity Loan"}
              <div class="relative">
                <div
                  class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                >
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.loan-requirements.extra_loan_amount_label")}
                      
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {$_("plot-loan.loan-requirements.extra_loan_amount_description")}
                       
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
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
                        id="area"
                        placeholder="Enter required amount"
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        bind:value={$applicationData.requiredExtraAmount}
                        on:input={() => {
                          if ($applicationData.requiredExtraAmount < 0) {
                            $applicationData.requiredExtraAmount = null;
                          }
                          if (
                            $applicationData.requiredExtraAmount >
                            Math.round(maxEligilibleforExtraLoanAmount)
                          ) {
                            $applicationData.requiredExtraAmount = Math.round(
                              maxEligilibleforExtraLoanAmount
                            );
                          }
                        }}
                      />
                    </div>
                  </div>
                  {#if $applicationData.requiredExtraAmount}
                    <span class="font-Paragraph text-leastPara px-[3rem] pt-2"
                      >{toWords.convert(
                        $applicationData.requiredExtraAmount
                      )}</span
                    >
                  {/if}
                  {#if $applicationData.ExtraEquityLoan == "Yes" && $applicationData.requiredExtraAmount}
                    <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara md:text-paraFont"
                        >
                          {$_("plot-loan.loan-requirements.how_long_would_be")}
                         
                        </p>
                      </div>
                      <div class="w-full relative">
                        <div
                          class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                        >
                          {$_("plot-loan.loan-requirements.loan_year")}
                          
                        </div>
                        <div>
                          <select
                            name=""
                            id=""
                            bind:value={$applicationData.mortgageYear}
                            class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                  {/if}
                </div>
              </div>
            {/if}
          {/if}
          <div>
            {#if $applicationData.PlotLoanActivity == "Balance Transfer" && $applicationData.propCost > $applicationData.principalOutstanding && (maxEligilibleforExtraLoanAmount < minExtraLoanAmount || $applicationData.requiredExtraAmount >= minExtraLoanAmount || $applicationData.takeExtraLoanAmount == "No")}
              <PlotNavigationButton />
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
                  }}
                >
                  {$_("back_btn")} </button
                >
                <!-- </div> -->
              </div>
            {/if}
          </div>
        </div>
        <!-- </div> -->
        <!-- </div> -->
      {:else}
        <Loader />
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
