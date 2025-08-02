<script lang="ts">
  import { ToWords } from "to-words";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import Radio from "$lib/components/Radio.svelte";
  import { onMount } from "svelte";
  import schema from '../singleData.json'

  import {
    schemaOfMortgageProfileOfDirectSale,
    schemaOfMortgageProfileOfSale,
  } from "$lib/formValidationSchema";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { goto } from "$app/navigation";

  import AlertModal from "$lib/components/AlertModal.svelte";
    import { _ } from "svelte-i18n";

  let modal = false;
  let previousDataIsAvailable= false;
  let dataLost=false;
  
   let loaderValue = true;

  $:{
    if($applicationData?.LoanName){
      loaderValue = false;
    }

  }
  onMount(() => {
     const currentValue = $applicationData?.LoanName;

    const timeout = setTimeout(() => {
      if (!currentValue) {
       if (window.history.length > 3) {
          modal=true;
          previousDataIsAvailable = true;
        } else {
          modal=true;
          dataLost = true;
        }
      }
    }, 6000); // 6seconds

    return () => {
      clearTimeout(timeout);
    };
  });


  let TenureOptions = 0;
  const regexPatternForDealValue = /^(0*[1-9]\d{0,10}|9000000000)$/;
  const toWords = new ToWords();
  const minimumPropertyCost = 2500000;
  const maxPropertyCost = 9999999999;
  let validatedList: any;
  let requireDownPayment: number;

  let DownPaymentLimit = false;

  let dataOfObject: any;
  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }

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
    if (dataOfObject) {
      $applicationData.idealEligibility = dataOfObject.data?.BankCardData;
      TenureOptions = dataOfObject.data?.TenureOptions;

      if ($applicationData.mortgageYear > TenureOptions) {
        $applicationData.mortgageYear = TenureOptions;
      }

      // requireDownPayment = dataOfObject.data?.requireDownPayment
      $applicationData.applicantsEligibilityData =
        dataOfObject.data?.applicantsEligibilityData;
      $applicationData.creditScore = dataOfObject.data?.creditScore;
    }

    if ($applicationData.purchaseType == "Direct")
      if ($applicationData.propCost < 3333333) {
        requireDownPayment = +Math.ceil(
          $applicationData.propCost * 0.1
        ).toFixed(0);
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
    if (
      $applicationData.purchaseType == "Resale" ||
      $applicationData.unauthorizedPurchaseType
    ) {
      if ($applicationData.dealValue < 3333333) {
        requireDownPayment = +Math.ceil(
          $applicationData.dealValue * 0.1
        ).toFixed(0);
      }
      if (
        $applicationData.dealValue > 3333333 &&
        $applicationData.dealValue < 9375000
      ) {
        requireDownPayment = +Math.ceil(
          $applicationData.dealValue * 0.2
        ).toFixed(0);
      }
      if ($applicationData.dealValue > 9375000) {
        requireDownPayment = +Math.ceil(
          $applicationData.dealValue * 0.25
        ).toFixed(0);
      }
    }
  }

  let NoBanks = false;
  function HideMSG() {
    NoBanks = false;
  }

  $: {
    if (
      $applicationData.ATSReady == "No" &&
      $applicationData.ATSvalue == "Suggestion Required"
    ) {
      if (
        $applicationData.purchaseType == "Resale" ||
        $applicationData.unauthorizedPurchaseType
      ) {
        ($applicationData.agreementSellValue = roundnum(
          ($applicationData.dealValue - requireDownPayment) / 1.5,
          100
        )),
          ($applicationData.depositAsPerATS = roundnum(
            $applicationData.agreementSellValue * 0.1,
            100
          ));
      } else if ($applicationData.purchaseType == "Direct Sale") {
        $applicationData.agreementSellValue = roundnum(
          ($applicationData.propCost - requireDownPayment) / 1.5,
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

    if ($applicationData.purchaseType == "Direct Sale") {
      if ($applicationData.differentATSandPV == "Yes") {
        $applicationData.sellerAllotmentValue =
          $applicationData.agreementSellValue;
        $applicationData.dealValue = $applicationData.propCost;
      } else if ($applicationData.differentATSandPV == "No") {
        $applicationData.sellerAllotmentValue = 0;
        $applicationData.dealValue = 0;
      }

      validatedList =
        schemaOfMortgageProfileOfDirectSale.safeParse($applicationData);
    } else if (
      $applicationData.purchaseType == "Resale" ||
      $applicationData.unauthorizedPurchaseType
    ) {
      validatedList = schemaOfMortgageProfileOfSale.safeParse($applicationData);
    }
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

  

  let ErrorOfAgreementSellValue = "";

  function formatNumber(num) {
    if (num >= 10000000) {
      return `${(num / 10000000).toFixed(2)} Cr`;
    } else if (num >= 100000) {
      return `${(num / 100000).toFixed(2)} Lakh`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(2)} K`;
    } else {
      return num.toString();
    }
  }

  let AtsError = "";

  function checkBuilderDemand() {
    if (
      $applicationData.builderPaymentPending == "Yes" &&
      $applicationData.builderDemandDueAmount > 0
    ) {
      let compareBuilderDemand =
        ($applicationData.dealValue - requireDownPayment) / 1.5;
      if (compareBuilderDemand < $applicationData.builderDemandDueAmount) {
        let tempValue = $applicationData.builderDemandDueAmount * 1.5;

        let actualPropertyValue =
          tempValue / 0.9 <= 3333333
            ? tempValue / 0.9
            : tempValue / 0.8 <= 9375000
              ? tempValue / 0.8
              : tempValue / 0.75;

        ErrorOfAgreementSellValue = `You may consider entering an estimated deal value of approximately ₹ ${formatNumber(actualPropertyValue + 100000)} based on your builder demand. `;
      }

      if (
        $applicationData.agreementSellValue <
        $applicationData.builderDemandDueAmount
      ) {
        AtsError = `The Agreement to Sell amount must be greater than the builder's demand due amount of ₹ ${$applicationData.builderDemandDueAmount.toLocaleString("en-IN")}.`;
      }
    }
  }

  onMount(() => {
    if (
      $applicationData.builderPaymentPending == "Yes" &&
      $applicationData.builderDemandDueAmount > 0
    ) {
      if (
        $applicationData.dealValue > 0 &&
        $applicationData.agreementSellValue
      ) {
        checkBuilderDemand();
      }
    }
  });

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
  //     if (userData[key] !== undefined && userData[key] != 0 && userData[key] != "" ) {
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
//     console.log($applicationData,"app")
//  }
</script>

<!-- <button on:click={()=> {generateData()}}>click and filter Data</button> -->

{#if modal}
    <AlertModal bind:showModal={modal} bind:previousDataIsAvailable={previousDataIsAvailable} bind:dataLost={dataLost} >
      {#if previousDataIsAvailable }
      <p class=" font-Paragraph text-paraFont py-1">Your data has been lost on this page. Please go back. </p>
        <button class=" font-Paragraph text-paraFont px-6 py-1 rounded-full bg-btnBg text-black mt-2" on:click={() => {window.history.back()}}>
            Go Back
        </button>
      {:else if dataLost}
      <p class=" font-Paragraph text-paraFont py-1">Your data has been lost. Redirecting to the home page. </p>
        <button class=" font-Paragraph text-paraFont px-6 py-1  rounded-full bg-btnBg text-black mt-2" on:click={()=> {goto("/")}}>
          Go To Home
        </button>
      {/if}
       
    </AlertModal>
{/if}

{#if !loaderValue}
  {#if TenureOptions >= 5}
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

          <div
            class="flex flex-col w-full lg:w-11/12 gap-2 px-4 pt-[1rem] justify-center"
          >
            <h3 class="font-FirstHead text-title">  {$_("home-loan.mortgage-profile.title")}</h3>
            <div class="flex flex-col gap-4 mt-[1rem] md:mt-[2rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  {$_("home-loan.mortgage-profile.loan_term_label")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                      {$_("home-loan.mortgage-profile.loan_term_description_before")} {TenureOptions}
                       {$_("home-loan.mortgage-profile.loan_term_description_after")}
                  </p>
                </div>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-leastPara border border-iconColor"
                >
                      {$_("home-loan.mortgage-profile.loan_term_unit")}
                </div>
                <div>
                  <select
                    name=""
                    id=""
                    bind:value={$applicationData.mortgageYear}
                    class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    placeholder="Select Your Tenure"
                  >
                    {#if TenureOptions}
                      {#each Array(TenureOptions - (5 - 1)) as item, i}
                        <option
                          value={i + 5}
                          class="font-Paragraph text-subPara"
                          >{i + 5} Years</option
                        >
                      {/each}
                    {/if}
                  </select>
                </div>
              </div>
            </div>
            {#if $applicationData.purchaseType == "Direct Sale"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                        {$_("home-loan.mortgage-profile.property_cost_label_direct_sale")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                         {$_("home-loan.mortgage-profile.property_cost_description")}
                      </p>
                    </div>
                  </div>

                  {#if applicationData.foundProp === "No"}
                    <p class="font-Paragraph text-leastPara italic">
                      {$_("home-loan.mortgage-profile.property_cost_no_property_description")}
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
                        if ($applicationData.propCost > 999999999999999) {
                          $applicationData.propCost = null;
                        }
                        if (
                          $applicationData.deposit >
                          $applicationData.propCost * 0.9
                        ) {
                          $applicationData.deposit = null;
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
                      on:change={() => {
                        if ($applicationData.propCost < minimumPropertyCost) {
                          $applicationData.propertycostError = "Yes";
                        }
                        if ($applicationData.propCost > maxPropertyCost) {
                          $applicationData.propertycostError = "Yes";
                        }
                      }}
                      class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                    <p class="font-Paragraph text-leastPara italic">
                      {$_("home-loan.mortgage-profile.property_cost_min_error")}
                    </p>
                  {:else if $applicationData.propCost > maxPropertyCost}
                    <p class="font-Paragraph text-leastPara italic">
                        {$_("home-loan.mortgage-profile.property_cost_max_error")}
                    </p>
                  {/if}
                </div>
              {/if}

              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                   {$_("home-loan.mortgage-profile.down_payment_label")}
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
                      class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    />
                  </div>
                </div>
                {#if $applicationData.deposit}
                  <span class="font-Paragraph text-leastPara pl-[3rem]"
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

                    <p class="font-Paragraph text-leastPara italic">
                       {$_("home-loan.mortgage-profile.down_payment_limit_error_before")} {Math.round(
                        0.9 * $applicationData.propCost
                      ).toLocaleString("en-IN")},
                      {@html $_("home-loan.mortgage-profile.down_payment_limit_error_after")}
                    </p>
                  </div>
                {/if}
              </div>

              {#if $applicationData.deposit && $applicationData.propCost && $applicationData.deposit <= $applicationData.propCost * 0.9}
                <div
                  class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-black text-white p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
                >
                  <div
                    class="grid place-content-between md:grid-cols-2 gap-4 w-full"
                  >
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {$_("home-loan.mortgage-profile.down_payment_summary_deposit_label")}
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
                          {$_("home-loan.mortgage-profile.down_payment_summary_deposit_suffix")}
                        </p>
                      </div>
                    </div>
                    <div class="flex flex-col gap-1">
                      <p class="font-FourthHead text-subPara">
                         {$_("home-loan.mortgage-profile.down_payment_summary_borrowing_label")}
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
                         {$_("home-loan.mortgage-profile.down_payment_summary_borrowing_suffix")}
                        </p>
                      </div>
                    </div>
                  </div>

                  {#if $applicationData.deposit < requireDownPayment}
                    <p class="font-Paragraph text-leastPara">
                       {@html $_("home-loan.mortgage-profile.down_payment_ltv_shortfall_personal_loan")}
                    </p>
                  {/if}
                </div>
              {/if}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                       {$_("home-loan.mortgage-profile.ats_difference_label")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                        {$_("home-loan.mortgage-profile.ats_difference_description")}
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
                     showValue =    {$_("home-loan.mortgage-profile.ats_difference_yes")}
                    groupId="differentATSandPVY"
                    bind:groupVal={$applicationData.differentATSandPV}
                    onClick={() => {
                      delete $applicationData.ATSvalue;
                    }}
                  />

                  <Radio
                    groupName="differentATSandPV"
                    groupValue="No"
                     showValue =    {$_("home-loan.mortgage-profile.ats_difference_no")}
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
                    <p class="font-FourthHead text-subPara">
                     {$_("home-loan.mortgage-profile.ats_ready_label")}
                    </p>
                  </div>
                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="ATSReady"
                      groupValue="Yes"
                        showValue =    {$_("home-loan.mortgage-profile.ats_ready_yes")}
                      groupId="ATSReadyY"
                      bind:groupVal={$applicationData.ATSReady}
                      onClick={() => {
                        delete $applicationData.ATSvalue;
                      }}
                    />

                    <Radio
                      groupName="ATSReady"
                      groupValue="No"
                       showValue =    {$_("home-loan.mortgage-profile.ats_ready_no")}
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
                      <p class="font-FourthHead text-subPara">
                        {$_("home-loan.mortgage-profile.ats_value_suggestion_label")}
                      </p>
                    </div>
                    <div
                      class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                    >
                      <Radio
                        groupName="ATSvalue"
                        groupValue="Suggestion Required"
                          showValue =    {$_("home-loan.mortgage-profile.ats_value_suggestion_required")}
                        groupId="ATSvalueY"
                        bind:groupVal={$applicationData.ATSvalue}
                      />

                      <Radio
                        groupName="ATSvalue"
                        groupValue="By Myself"
                         showValue = {$_("home-loan.mortgage-profile.ats_value_suggestion_by_myself")}
                        groupId="ATSvalueN"
                        bind:groupVal={$applicationData.ATSvalue}
                      />
                    </div>
                  </div>
                {/if}
                {#if $applicationData.ATSvalue == "By Myself" || $applicationData.ATSReady == "Yes"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                       {$_("home-loan.mortgage-profile.ats_property_value_label")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {@html $_("home-loan.mortgage-profile.ats_property_value_description")}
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
                            AtsError = "";
                            if (
                              $applicationData.agreementSellValue >
                              $applicationData.propCost
                            ) {
                              $applicationData.agreementSellValue =
                                $applicationData.propCost;
                            }
                          }}
                          on:change={checkBuilderDemand}
                          class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if AtsError}
                      <p class=" text-dangerColor text-leastPara">{AtsError}</p>
                    {:else if $applicationData.agreementSellValue}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.agreementSellValue
                        )}</span
                      >
                    {/if}
                  </div>

                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                         {$_("home-loan.mortgage-profile.ats_down_payment_label")}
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

                        <p class="font-Paragraph text-leastPara italic">
                          {#if $applicationData.depositAsPerATS == 0 || $applicationData.depositAsPerATS == null}
                           {$_("home-loan.mortgage-profile.ats_down_payment_error_zero")}  
                          {:else}
                          {$_("home-loan.mortgage-profile.ats_down_payment_error_exceeds_deposit")}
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

                        <p class="font-Paragraph text-leastPara italic">
                           {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_error")}  (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                  </div>
                {:else if $applicationData.ATSvalue == "Suggestion Required"}
                  <div class=" flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                          {@html $_("home-loan.mortgage-profile.ats_property_value_suggestion_label")}
                      </p>

                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                         {@html $_("home-loan.mortgage-profile.ats_property_value_suggestion_description")}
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
                          disabled
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="agreementSellValue"
                          placeholder="Sell value"
                          bind:value={$applicationData.agreementSellValue}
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
                  {#if $applicationData.agreementSellValue > $applicationData.propCost}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>
                      <p class="font-Paragraph text-leastPara italic">
                          {$_("home-loan.mortgage-profile.ats_property_value_exceeds_deal_error")}
                      </p>
                    </div>
                  {/if}
                  <div class=" flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        
                         {@html $_("home-loan.mortgage-profile.ats_down_payment_suggestion_label")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_description")}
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
                    {#if DownPaymentLimit}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>

                        <p class="font-Paragraph text-leastPara italic">
                             {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_error")} (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}
              {/if}
            {:else if $applicationData.purchaseType == "Resale" || $applicationData.unauthorizedPurchaseType}
              <div>
                {#if $applicationData.ifPropertyRegistered == "No" || $applicationData.PropertyStage == "Under Construction"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                       {$_("home-loan.mortgage-profile.allotment_value_label")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                         {$_("home-loan.mortgage-profile.allotment_value_description")}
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
                          id="sellerAllotmentValue"
                          placeholder="Allotment value"
                          on:keyup={() => {
                            if (
                              !regexPatternForDealValue.test(
                                $applicationData.sellerAllotmentValue
                              )
                            ) {
                              $applicationData.sellerAllotmentValue = undefined;
                            }
                          }}
                          bind:value={$applicationData.sellerAllotmentValue}
                          on:input={() => {
                            delete $applicationData.ATSReady;
                            delete $applicationData.ATSvalue;
                          }}
                          class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if $applicationData.sellerAllotmentValue}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.sellerAllotmentValue
                        )}</span
                      >
                    {/if}
                  </div>
                {/if}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <p class="font-FourthHead text-subPara">
                    {$_("home-loan.mortgage-profile.deal_value_label")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {$_("home-loan.mortgage-profile.deal_value_description")}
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
                        id="dealValue"
                        placeholder="Deal Value"
                        bind:value={$applicationData.dealValue}
                        on:keyup={() => {
                          delete $applicationData.dealValueError;
                          if ($applicationData.dealValue < 0) {
                            $applicationData.dealValue = null;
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
                        on:input={() => {
                          ErrorOfAgreementSellValue = "";
                          delete $applicationData.deposit;
                          delete $applicationData.ATSReady;
                          delete $applicationData.ATSvalue;
                          delete $applicationData.depositAsPerATS;
                          delete $applicationData.agreementSellValue;
                        }}
                        on:change={() => {
                          if (
                            $applicationData.dealValue < minimumPropertyCost
                          ) {
                            $applicationData.dealValueError = "Yes";
                          }
                          if ($applicationData.dealValue > maxPropertyCost) {
                            $applicationData.dealValueError = "Yes";
                          }
                          checkBuilderDemand();
                        }}
                        class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>
                  {#if $applicationData.dealValue}
                    <span class="font-Paragraph text-minParaFont pl-[3rem]"
                      >{toWords.convert($applicationData.dealValue)}</span
                    >
                  {/if}
                </div>
                {#if $applicationData.dealValueError == "Yes" || ErrorOfAgreementSellValue}
                  <div
                    class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>
                    {#if $applicationData.dealValue < minimumPropertyCost}
                      <p class="font-Paragraph text-leastPara italic">
                        {$_("home-loan.mortgage-profile.deal_value_min_error")}
                      </p>
                    {:else if $applicationData.dealValue > maxPropertyCost}
                      <p class="font-Paragraph text-leastPara italic">
                        {$_("home-loan.mortgage-profile.deal_value_max_error")}
                      </p>
                    {:else if ErrorOfAgreementSellValue}
                      <p class="font-Paragraph text-leastPara italic">
                        {ErrorOfAgreementSellValue}
                      </p>
                    {/if}
                  </div>
                {/if}

                {#if $applicationData.dealValue && $applicationData.dealValueError != "Yes"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        {$_("home-loan.mortgage-profile.down_payment_label")}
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
                          bind:value={$applicationData.deposit}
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
                          class={`border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg ${DownPaymentLimit ? "text-dangerColor" : ""}`}
                        />
                      </div>
                    </div>
                    {#if $applicationData.deposit}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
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

                        <p class="font-Paragraph text-leastPara">
                        {$_("home-loan.mortgage-profile.down_payment_limit_error_before")} (
                          in current case ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")}), 
                          {$_("home-loan.mortgage-profile.down_payment_limit_error_after")}
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}

                {#if $applicationData.deposit && $applicationData.dealValue}
                  {#if NoBanks}
                    <div
                      class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-dangerColor p-[1.5rem] text-black"
                    >
                      <p class="font-Paragraph text-leastPara italic">
                         {$_("home-loan.mortgage-profile.unaffordable_error")}
                      </p>
                    </div>
                  {:else if $applicationData.deposit <= $applicationData.dealValue * 0.9}
                    <div
                      class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-black text-white p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
                    >
                      <div
                        class="grid place-content-between md:grid-cols-2 gap-4 w-full"
                      >
                        <div class="flex flex-col gap-2">
                          <p class="font-FourthHead text-subPara">
                            {$_("home-loan.mortgage-profile.down_payment_summary_deposit_label")}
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
                            <p class="font-Paragraph text-subPara">
                               {$_("home-loan.mortgage-profile.down_payment_summary_deposit_suffix")}
                            </p>
                          </div>
                        </div>
                        <div class="flex flex-col gap-1">
                          <p class="font-FourthHead text-subPara">
                            {$_("home-loan.mortgage-profile.down_payment_summary_borrowing_label")}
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
                            <p class="font-Paragraph text-subPara">
                              {$_("home-loan.mortgage-profile.down_payment_summary_borrowing_suffix")}
                            </p>
                          </div>
                        </div>
                      </div>

                      {#if $applicationData.deposit < requireDownPayment}
                        <div class="font-Paragraph text-leastPara">
                          {#if requireDownPayment - $applicationData.deposit > 50000}
                            <p class="font-Paragraph text-leastPara">
                             {$_("home-loan.mortgage-profile.down_payment_ltv_shortfall_small_before")} <span
                                class=" text-black bg-white"
                                >"{(
                                  requireDownPayment - $applicationData.deposit
                                ).toLocaleString("en-IN")}"</span
                              >.

                              <br />
                              {@html $_("home-loan.mortgage-profile.down_payment_ltv_shortfall_small_after")}
                            </p>
                            <div class="flex justify-end">
                              <label
                                for="PropertyApplicantMessageShown"
                                class="flex items-center gap-2 mt-2 border border-fadeColor p-1 rounded-md"
                              >
                                <input
                                  class="border border-iconColor"
                                  id="PropertyApplicantMessageShown"
                                  type="checkbox"
                                  bind:checked={
                                    $applicationData.PLConfirmationForDP
                                  }
                                />

                                <p class="font-Paragraph text-leastPara">
                                 {$_("home-loan.mortgage-profile.down_payment_ltv_shortfall_checkbox")} 
                                </p>
                              </label>
                            </div>
                          {:else}
                            <p class="font-Paragraph text-leastPara">
                              {$_("home-loan.mortgage-profile.down_payment_ltv_shortfall_small_before")} <span
                                class=" text-black bg-white"
                                >"{(
                                  requireDownPayment - $applicationData.deposit
                                ).toLocaleString("en-IN")}"</span
                              >.
                              <br />

                               {@html $_("home-loan.mortgage-profile.down_payment_ltv_shortfall_small_before_description")} 
                            </p>
                            <div class="flex justify-end">
                              <label
                                for="PropertyApplicantMessageShown"
                                class="flex items-center gap-2 mt-2 border border-fadeColor p-1 rounded-md"
                              >
                                <input
                                  class=" border border-iconColor"
                                  id="PropertyApplicantMessageShown"
                                  type="checkbox"
                                  bind:checked={
                                    $applicationData.ChangeTheDeposit
                                  }
                                  on:click={() => {
                                    if (!$applicationData.ChangeTheDeposit) {
                                      $applicationData.deposit =
                                        requireDownPayment;
                                    }
                                  }}
                                />

                                <p class="font-Paragraph text-leastPara">
                                  {$_("home-loan.mortgage-profile.down_payment_ltv_shortfall_checkbox")}
                                </p>
                              </label>
                            </div>
                          {/if}
                        </div>
                      {/if}
                    </div>
                  {/if}
                {/if}

                {#if $applicationData.PLConfirmationForDP || $applicationData.deposit >= requireDownPayment}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                       {$_("home-loan.mortgage-profile.ats_ready_label")}
                      </p>
                    </div>
                    <div
                      class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                    >
                      <Radio
                        groupName="ATSReady"
                        groupValue="Yes"
                         showValue =    {$_("home-loan.mortgage-profile.ats_ready_yes")}
                        groupId="ATSReadyY"
                        bind:groupVal={$applicationData.ATSReady}
                        onClick={() => {
                          delete $applicationData.ATSvalue;
                        }}
                      />

                      <Radio
                        groupName="ATSReady"
                        groupValue="No"
                         showValue =    {$_("home-loan.mortgage-profile.ats_ready_no")}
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
                        <p class="font-FourthHead text-subPara">
                           {$_("home-loan.mortgage-profile.ats_value_suggestion_label")}
                        </p>
                      </div>
                      <div
                        class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                      >
                        <Radio
                          groupName="ATSvalue"
                          groupValue="Suggestion Required"
                            showValue =    {$_("home-loan.mortgage-profile.ats_value_suggestion_required")}
                          groupId="ATSvalueY"
                          bind:groupVal={$applicationData.ATSvalue}
                        />

                        <Radio
                          groupName="ATSvalue"
                          groupValue="By Myself"
                          showValue =    {$_("home-loan.mortgage-profile.ats_value_suggestion_by_myself")}
                          groupId="ATSvalueN"
                          bind:groupVal={$applicationData.ATSvalue}
                        />
                      </div>
                    </div>
                  {/if}
                  {#if $applicationData.ATSvalue == "By Myself" || $applicationData.ATSReady == "Yes"}
                    <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          {$_("home-loan.mortgage-profile.ats_property_value_label")}
                        </p>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-leastPara italic">
                            {@html $_("home-loan.mortgage-profile.ats_property_value_description")}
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
                              AtsError = "";
                              if (
                                $applicationData.agreementSellValue >
                                $applicationData.dealValue
                              ) {
                                $applicationData.agreementSellValue =
                                  $applicationData.dealValue;
                              }
                            }}
                            on:change={checkBuilderDemand}
                            class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>
                      {#if AtsError}
                        <p class=" text-dangerColor text-leastPara">{AtsError}</p>
                      {:else if $applicationData.agreementSellValue}
                        <span class="font-Paragraph text-leastPara pl-[3rem]"
                          >{toWords.convert(
                            $applicationData.agreementSellValue
                          )}</span
                        >
                      {/if}
                    </div>

                    <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          {$_("home-loan.mortgage-profile.ats_down_payment_label")}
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

                          <p class="font-Paragraph text-leastPara italic">
                            {#if $applicationData.depositAsPerATS == 0 || $applicationData.depositAsPerATS == null}
                                {$_("home-loan.mortgage-profile.ats_down_payment_error_zero")}
                            {:else}
                              {$_("home-loan.mortgage-profile.ats_down_payment_error_exceeds_deposit")}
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

                          <p class="font-Paragraph text-leastPara italic">
                            {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_error")} (i.e. ₹: {Math.round(
                              0.9 * $applicationData.dealValue
                            ).toLocaleString("en-IN")})
                          </p>
                        </div>
                      {/if}
                    </div>
                  {:else if $applicationData.ATSvalue == "Suggestion Required"}
                    <div class=" flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                           {@html $_("home-loan.mortgage-profile.ats_property_value_suggestion_label")}
                          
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
                            disabled
                            on:wheel={(event) => event.currentTarget.blur()}
                            name=""
                            id="agreementSellValue"
                            placeholder="Sell value"
                            bind:value={$applicationData.agreementSellValue}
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
                    {#if $applicationData.agreementSellValue > $applicationData.dealValue}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        <p class="font-Paragraph text-leastPara italic">
                           {@html $_("home-loan.mortgage-profile.ats_property_value_exceeds_deal_error")}
                        </p>
                      </div>
                    {/if}
                    <div class=" flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          {@html $_("home-loan.mortgage-profile.ats_down_payment_suggestion_label")}
                        </p>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-leastPara italic">
                            {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_description")}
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
                      {#if DownPaymentLimit}
                        <div
                          class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                        >
                          <div
                            class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                          ></div>

                          <p class="font-Paragraph text-leastPara italic">
                            {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_error")} (i.e. ₹: {Math.round(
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

            <!-- btn  -->
            <div>
              {#if $applicationData.purchaseType == "Direct Sale" && ($applicationData.differentATSandPV == "No" || ($applicationData.differentATSandPV == "Yes" && $applicationData.depositAsPerATS > 0 && $applicationData.agreementSellValue > 0 && $applicationData.depositAsPerATSMsg != "Yes")) && validatedList.success && $applicationData.dealValueError != "Yes" && $applicationData.propertycostError != "Yes"}
                <NavigationButton bind:loaderValue />
              {:else if ($applicationData.purchaseType == "Resale" || $applicationData.unauthorizedPurchaseType) && ErrorOfAgreementSellValue == "" && AtsError == "" && validatedList.success && $applicationData.dealValueError != "Yes" && $applicationData.propertycostError != "Yes" && $applicationData.depositAsPerATSMsg != "Yes"}
                <NavigationButton bind:loaderValue />
              {:else}
                <div
                  class="flex flex-row w-full pb-[1.5rem] justify-between gap-4"
                >
                  <div
                    class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
                  >
                    <button
                      type="button"
                      id="backBtn"
                      class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                      on:click={() => history.back()}>{$_("back_btn")}</button
                    >
                  </div>
                </div>
              {/if}
            </div>
          </div>
        </div>
      {:else}
        <!-- Above Mobile Screen -->

        <div
          class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]"
        >
          <div class="absolute right-[2rem] top-4 w-full">
            <FormLogo />
          </div>
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-minSubHead md:text-headFont">
              {$_("home-loan.mortgage-profile.title")}
             
            </h3>
            <div class="flex flex-col gap-4 mt-[2rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                     {$_("home-loan.mortgage-profile.loan_term_label")}
                
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                       {$_("home-loan.mortgage-profile.loan_term_description_before")}
                     {TenureOptions}
                     

                     {$_("home-loan.mortgage-profile.loan_term_description_after")}
                    
                  </p>
                </div>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-minParaFont md:text-subParaFont border border-iconColor"
                >
                   {$_("home-loan.mortgage-profile.loan_term_unit")}
                 
                </div>
                <div>
                  <select
                    name=""
                    id=""
                    bind:value={$applicationData.mortgageYear}
                    class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    placeholder="Select Your Tenure"
                  >
                    {#if TenureOptions}
                      {#each Array(TenureOptions - (5 - 1)) as item, i}
                        <option
                          value={i + 5}
                          class="font-Paragraph text-paraFont"
                          >{i + 5} Years</option
                        >
                      {/each}
                    {/if}
                  </select>
                </div>
              </div>
            </div>
            {#if $applicationData.purchaseType == "Direct Sale"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                       {$_("home-loan.mortgage-profile.property_cost_label_direct_sale")}
                     
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-minParaFont italic">
                           {$_("home-loan.mortgage-profile.property_cost_description")}
                      </p>
                    </div>
                  </div>

                  {#if applicationData.foundProp === "No"}
                    <p class="font-Paragraph text-minParaFont italic">
                         {$_("home-loan.mortgage-profile.property_cost_no_property_description")}
                     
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
                        if ($applicationData.propCost > 999999999999999) {
                          $applicationData.propCost = null;
                        }
                        if (
                          $applicationData.deposit >
                          $applicationData.propCost * 0.9
                        ) {
                          $applicationData.deposit = null;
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
                      on:change={() => {
                        if ($applicationData.propCost < minimumPropertyCost) {
                          $applicationData.propertycostError = "Yes";
                        }
                        if ($applicationData.propCost > maxPropertyCost) {
                          $applicationData.propertycostError = "Yes";
                        }
                      }}
                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                    <p class="font-Paragraph text-minParaFont italic">
                         {$_("home-loan.mortgage-profile.property_cost_min_error")}
                      
                    </p>
                  {:else if $applicationData.propCost > maxPropertyCost}
                    <p class="font-Paragraph text-minParaFont italic">
                         {$_("home-loan.mortgage-profile.property_cost_max_error")}
                      
                    </p>
                  {/if}
                </div>
              {/if}

              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                       {$_("home-loan.mortgage-profile.down_payment_label")}
                    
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
                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    />
                  </div>
                </div>
                {#if $applicationData.deposit}
                  <span class="font-Paragraph text-minParaFont pl-[3rem]"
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

                    <p class="font-Paragraph text-minParaFont italic">
                         {$_("home-loan.mortgage-profile.down_payment_limit_error_before")}
                     ( in
                      current case
                       ₹: {Math.round(
                        0.9 * $applicationData.propCost
                      ).toLocaleString("en-IN")}), 
                      
                       {@html $_("home-loan.mortgage-profile.down_payment_limit_error_after")}
                      
                    </p>
                  </div>
                {/if}
              </div>

              {#if $applicationData.deposit && $applicationData.propCost && $applicationData.deposit <= $applicationData.propCost * 0.9}
                <div
                  class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-black text-white p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
                >
                  <div
                    class="grid place-content-between md:grid-cols-2 gap-4 w-full"
                  >
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {$_("home-loan.mortgage-profile.down_payment_summary_deposit_label")}
                       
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
                        <p class="font-Paragraph text-minParaFont">
                             {$_("home-loan.mortgage-profile.down_payment_summary_deposit_suffix")}
                         
                        </p>
                      </div>
                    </div>
                    <div class="flex flex-col gap-1">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {$_("home-loan.mortgage-profile.down_payment_summary_borrowing_label")}
                    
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
                        <p class="font-Paragraph text-minParaFont">
                             {$_("home-loan.mortgage-profile.down_payment_summary_borrowing_suffix")}
                         
                        </p>
                      </div>
                    </div>
                  </div>

                  {#if $applicationData.deposit < requireDownPayment}
                    <p class="font-Paragraph text-minParaFont">
                         {@html $_("home-loan.mortgage-profile.down_payment_ltv_shortfall_personal_loan")}
                     
                    </p>
                  {/if}
                </div>
              {/if}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                <div class="flex flex-col gap-2">
                  
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                     {$_("home-loan.mortgage-profile.ats_difference_label")}
                   
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                         {$_("home-loan.mortgage-profile.ats_difference_description")}
                     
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
                    showValue =    {$_("home-loan.mortgage-profile.ats_difference_yes")}
                    groupId="differentATSandPVY"
                    bind:groupVal={$applicationData.differentATSandPV}
                    onClick={() => {
                      delete $applicationData.ATSvalue;
                    }}
                  />

                  <Radio
                    groupName="differentATSandPV"
                    groupValue="No"
                    showValue =    {$_("home-loan.mortgage-profile.ats_difference_no")}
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
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                       {$_("home-loan.mortgage-profile.ats_ready_label")}
                     
                    </p>
                  </div>
                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="ATSReady"
                      groupValue="Yes"
                      showValue =    {$_("home-loan.mortgage-profile.ats_ready_yes")}
                      groupId="ATSReadyY"
                      bind:groupVal={$applicationData.ATSReady}
                      onClick={() => {
                        delete $applicationData.ATSvalue;
                      }}
                    />

                    <Radio
                      groupName="ATSReady"
                      groupValue="No"
                      showValue =    {$_("home-loan.mortgage-profile.ats_ready_no")}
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
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {$_("home-loan.mortgage-profile.ats_value_suggestion_label")}
                      
                      </p>
                    </div>
                    <div
                      class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                    >
                      <Radio
                        groupName="ATSvalue"
                        groupValue="Suggestion Required"
                        showValue =    {$_("home-loan.mortgage-profile.ats_value_suggestion_required")}
                        groupId="ATSvalueY"
                        bind:groupVal={$applicationData.ATSvalue}
                      />

                      <Radio
                        groupName="ATSvalue"
                        groupValue="By Myself"
                        showValue = {$_("home-loan.mortgage-profile.ats_value_suggestion_by_myself")}
                        groupId="ATSvalueN"
                        bind:groupVal={$applicationData.ATSvalue}
                      />
                    </div>
                  </div>
                {/if}
                {#if $applicationData.ATSvalue == "By Myself" || $applicationData.ATSReady == "Yes"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {$_("home-loan.mortgage-profile.ats_property_value_label")}
                       
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                             {@html $_("home-loan.mortgage-profile.ats_property_value_description")}
                         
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
                            AtsError = "";
                            if (
                              $applicationData.agreementSellValue >
                              $applicationData.propCost
                            ) {
                              $applicationData.agreementSellValue =
                                $applicationData.propCost;
                            }
                          }}
                          on:change={checkBuilderDemand}
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if AtsError}
                      <p class=" text-dangerColor text-xs">{AtsError}</p>
                    {:else if $applicationData.agreementSellValue}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.agreementSellValue
                        )}</span
                      >
                    {/if}
                  </div>

                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {$_("home-loan.mortgage-profile.ats_down_payment_label")}
                        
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
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if $applicationData.depositAsPerATS}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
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

                        <p class="font-Paragraph text-minParaFont italic">
                          {#if $applicationData.depositAsPerATS == 0 || $applicationData.depositAsPerATS == null}
                            {$_("home-loan.mortgage-profile.ats_down_payment_error_zero")}   
                          {:else}
                              {$_("home-loan.mortgage-profile.ats_down_payment_error_exceeds_deposit")} 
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
                     
                        <p class="font-Paragraph text-minParaFont italic">
                           {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_error")}   (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                  </div>
                {:else if $applicationData.ATSvalue == "Suggestion Required"}
                  <div class=" flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                           {@html $_("home-loan.mortgage-profile.ats_property_value_suggestion_label")} 
                      </p>

                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                             {@html $_("home-loan.mortgage-profile.ats_property_value_suggestion_description")}
                         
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
                          disabled
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="agreementSellValue"
                          placeholder="Sell value"
                          bind:value={$applicationData.agreementSellValue}
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                      <p class="font-Paragraph text-minParaFont italic">
                         {$_("home-loan.mortgage-profile.ats_property_value_exceeds_deal_error")}
                        
                      </p>
                    </div>
                  {/if}
                  <div class=" flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {@html $_("home-loan.mortgage-profile.ats_down_payment_suggestion_label")}
                       
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                             {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_description")}
                         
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
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if $applicationData.depositAsPerATS}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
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

                        <p class="font-Paragraph text-minParaFont italic">
                             {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_error")}
                          (i.e. ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")})
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}
              {/if}
            {:else if $applicationData.purchaseType == "Resale" || $applicationData.unauthorizedPurchaseType}
              <div>
                {#if $applicationData.ifPropertyRegistered == "No" || $applicationData.PropertyStage == "Under Construction"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {$_("home-loan.mortgage-profile.allotment_value_label")}
                       
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                             {$_("home-loan.mortgage-profile.allotment_value_description")}
                         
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
                          id="sellerAllotmentValue"
                          placeholder="Allotment value"
                          on:keyup={() => {
                            if (
                              !regexPatternForDealValue.test(
                                $applicationData.sellerAllotmentValue
                              )
                            ) {
                              $applicationData.sellerAllotmentValue = undefined;
                            }
                          }}
                          bind:value={$applicationData.sellerAllotmentValue}
                          on:input={() => {
                            delete $applicationData.ATSReady;
                            delete $applicationData.ATSvalue;
                          }}
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        />
                      </div>
                    </div>
                    {#if $applicationData.sellerAllotmentValue}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.sellerAllotmentValue
                        )}</span
                      >
                    {/if}
                  </div>
                {/if}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                       {$_("home-loan.mortgage-profile.deal_value_label")}
                  
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                         {$_("home-loan.mortgage-profile.deal_value_description")}
                     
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
                        id="dealValue"
                        placeholder="Deal Value"
                        bind:value={$applicationData.dealValue}
                        on:keyup={() => {
                          delete $applicationData.dealValueError;
                          if ($applicationData.dealValue < 0) {
                            $applicationData.dealValue = null;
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
                        on:input={() => {
                          ErrorOfAgreementSellValue = "";
                          delete $applicationData.deposit;
                          delete $applicationData.ATSReady;
                          delete $applicationData.ATSvalue;
                          delete $applicationData.depositAsPerATS;
                          delete $applicationData.agreementSellValue;
                        }}
                        on:change={() => {
                          if (
                            $applicationData.dealValue < minimumPropertyCost
                          ) {
                            $applicationData.dealValueError = "Yes";
                          }
                          if ($applicationData.dealValue > maxPropertyCost) {
                            $applicationData.dealValueError = "Yes";
                          }
                          checkBuilderDemand();
                        }}
                        class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>
                  {#if $applicationData.dealValue}
                    <span class="font-Paragraph text-minParaFont pl-[3rem]"
                      >{toWords.convert($applicationData.dealValue)}</span
                    >
                  {/if}
                </div>
                {#if $applicationData.dealValueError == "Yes" || ErrorOfAgreementSellValue}
                  <div
                    class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>
                    {#if $applicationData.dealValue < minimumPropertyCost}
                      <p class="font-Paragraph text-minParaFont italic">
                           {$_("home-loan.mortgage-profile.deal_value_min_error")}
                      
                      </p>
                    {:else if $applicationData.dealValue > maxPropertyCost}
                      <p class="font-Paragraph text-minParaFont italic">
                           {$_("home-loan.mortgage-profile.deal_value_max_error")}
                        
                      </p>
                    {:else if ErrorOfAgreementSellValue}
                      <p class="font-Paragraph text-minParaFont italic">
                        {ErrorOfAgreementSellValue}
                      </p>
                    {/if}
                  </div>
                {/if}

                {#if $applicationData.dealValue && $applicationData.dealValueError != "Yes"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                         {$_("home-loan.mortgage-profile.down_payment_label")}
                        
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
                          bind:value={$applicationData.deposit}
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
                          class={`border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg ${DownPaymentLimit ? "text-dangerColor" : ""}`}
                        />
                      </div>
                    </div>
                    {#if $applicationData.deposit}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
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

                        <p class="font-Paragraph text-minParaFont">
                             {$_("home-loan.mortgage-profile.down_payment_limit_error_before")}
                          (
                          in current case ₹: {Math.round(
                            0.9 * $applicationData.dealValue
                          ).toLocaleString("en-IN")}), 
                           {$_("home-loan.mortgage-profile.down_payment_limit_error_after")}
                         
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}

                {#if $applicationData.deposit && $applicationData.dealValue}
                  {#if NoBanks}
                    <div
                      class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-dangerColor p-[1.5rem] text-black"
                    >
                      <p class="font-Paragraph text-minParaFont italic">
                           {$_("home-loan.mortgage-profile.unaffordable_error")}
                      
                      </p>
                    </div>
                  {:else if $applicationData.deposit <= $applicationData.dealValue * 0.9}
                    <div
                      class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-black text-white p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
                    >
                      <div
                        class="grid place-content-between md:grid-cols-2 gap-4 w-full"
                      >
                        <div class="flex flex-col gap-2">
                          <p
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                          > 
                             {$_("home-loan.mortgage-profile.down_payment_summary_deposit_label")}
                            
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
                            <p class="font-Paragraph text-minParaFont">
                                 {$_("home-loan.mortgage-profile.down_payment_summary_deposit_suffix")}
                              
                            </p>
                          </div>
                        </div>
                        <div class="flex flex-col gap-1">
                          <p
                            class="font-FourthHead text-subParaFont lg:text-paraFont"
                          >
                             {$_("home-loan.mortgage-profile.down_payment_summary_borrowing_label")}
                           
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
                            <p class="font-Paragraph text-minParaFont">
                                 {$_("home-loan.mortgage-profile.down_payment_summary_borrowing_suffix")}
                              
                            </p>
                          </div>
                        </div>
                      </div>

                      {#if $applicationData.deposit < requireDownPayment}
                        <div class="font-Paragraph text-minParaFont">
                          {#if requireDownPayment - $applicationData.deposit > 50000}
                            <p class="font-Paragraph text-minParaFont">
                                 {$_("home-loan.mortgage-profile.down_payment_ltv_shortfall_small_before")}
                            <span
                                class=" text-black bg-white"
                                >"{(
                                  requireDownPayment - $applicationData.deposit
                                ).toLocaleString("en-IN")}"</span
                              >.

                              <br />
                               {@html $_("home-loan.mortgage-profile.down_payment_ltv_shortfall_small_after")}
                             
                            </p>
                            <div class="flex justify-end">
                              <label
                                for="PropertyApplicantMessageShown"
                                class="flex items-center gap-2 mt-2 border border-fadeColor p-1 rounded-md"
                              >
                                <input
                                  class="border border-iconColor"
                                  id="PropertyApplicantMessageShown"
                                  type="checkbox"
                                  bind:checked={
                                    $applicationData.PLConfirmationForDP
                                  }
                                />

                                <p class="font-Paragraph text-paraFont">
                                   {$_("home-loan.mortgage-profile.down_payment_ltv_shortfall_checkbox")}  
                                </p>
                              </label>
                            </div>
                          {:else}
                            <p class="font-Paragraph text-minParaFont">
                               {$_("home-loan.mortgage-profile.down_payment_ltv_shortfall_small_before")}   <span
                                class=" text-black bg-white"
                                >"{(
                                  requireDownPayment - $applicationData.deposit
                                ).toLocaleString("en-IN")}"</span
                              >.

                              {@html $_("home-loan.mortgage-profile.down_payment_ltv_shortfall_small_before_description")} 
                             
                            </p>
                            <div class="flex justify-end">
                              <label
                                for="PropertyApplicantMessageShown"
                                class="flex items-center gap-2 mt-2 border border-fadeColor p-1 rounded-md"
                              >
                                <input
                                  class=" border border-iconColor"
                                  id="PropertyApplicantMessageShown"
                                  type="checkbox"
                                  bind:checked={
                                    $applicationData.ChangeTheDeposit
                                  }
                                  on:click={() => {
                                    if (!$applicationData.ChangeTheDeposit) {
                                      $applicationData.deposit =
                                        requireDownPayment;
                                    }
                                  }}
                                />

                                <p class="font-Paragraph text-paraFont">
                                   {$_("home-loan.mortgage-profile.down_payment_ltv_shortfall_checkbox")} 
                                </p>
                              </label>
                            </div>
                          {/if}
                        </div>
                      {/if}
                    </div>
                  {/if}
                {/if}

                {#if $applicationData.PLConfirmationForDP || $applicationData.deposit >= requireDownPayment}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                           {$_("home-loan.mortgage-profile.ats_ready_label")} 
                      </p>
                    </div>
                    <div
                      class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                    >
                      <Radio
                        groupName="ATSReady"
                        groupValue="Yes"
                        showValue =    {$_("home-loan.mortgage-profile.ats_ready_yes")}
                        groupId="ATSReadyY"
                        bind:groupVal={$applicationData.ATSReady}
                        onClick={() => {
                          delete $applicationData.ATSvalue;
                        }}
                      />

                      <Radio
                        groupName="ATSReady"
                        groupValue="No"
                         showValue =    {$_("home-loan.mortgage-profile.ats_ready_no")}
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
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                            {$_("home-loan.mortgage-profile.ats_value_suggestion_label")}
                         
                        </p>
                      </div>
                      <div
                        class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                      >
                        <Radio
                          groupName="ATSvalue"
                          groupValue="Suggestion Required"
                          showValue =    {$_("home-loan.mortgage-profile.ats_value_suggestion_required")}
                          groupId="ATSvalueY"
                          bind:groupVal={$applicationData.ATSvalue}
                        />

                        <Radio
                          groupName="ATSvalue"
                          groupValue="By Myself"
                          showValue =    {$_("home-loan.mortgage-profile.ats_value_suggestion_by_myself")}
                          groupId="ATSvalueN"
                          bind:groupVal={$applicationData.ATSvalue}
                        />
                      </div>
                    </div>
                  {/if}
                  {#if $applicationData.ATSvalue == "By Myself" || $applicationData.ATSReady == "Yes"}
                    <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                           {$_("home-loan.mortgage-profile.ats_property_value_label")}
                          
                        </p>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-minParaFont italic">
                               {@html $_("home-loan.mortgage-profile.ats_property_value_description")}
                           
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
                              AtsError = "";
                              if (
                                $applicationData.agreementSellValue >
                                $applicationData.dealValue
                              ) {
                                $applicationData.agreementSellValue =
                                  $applicationData.dealValue;
                              }
                            }}
                            on:change={checkBuilderDemand}
                            class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>
                      {#if AtsError}
                        <p class=" text-dangerColor text-xs">{AtsError}</p>
                      {:else if $applicationData.agreementSellValue}
                        <span class="font-Paragraph text-minParaFont pl-[3rem]"
                          >{toWords.convert(
                            $applicationData.agreementSellValue
                          )}</span
                        >
                      {/if}
                    </div>

                    <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                           {$_("home-loan.mortgage-profile.ats_down_payment_label")}
                        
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
                            class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>
                      {#if $applicationData.depositAsPerATS}
                        <span class="font-Paragraph text-minParaFont pl-[3rem]"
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

                          <p class="font-Paragraph text-minParaFont italic">
                            {#if $applicationData.depositAsPerATS == 0 || $applicationData.depositAsPerATS == null}
                                {$_("home-loan.mortgage-profile.ats_down_payment_error_zero")} 
                            {:else}
                                 {$_("home-loan.mortgage-profile.ats_down_payment_error_exceeds_deposit")} 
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

                          <p class="font-Paragraph text-minParaFont italic">
                           {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_error")}    (i.e. ₹: {Math.round(
                              0.9 * $applicationData.dealValue
                            ).toLocaleString("en-IN")})
                          </p>
                        </div>
                      {/if}
                    </div>
                  {:else if $applicationData.ATSvalue == "Suggestion Required"}
                    <div class=" flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                           {@html $_("home-loan.mortgage-profile.ats_property_value_suggestion_label")} 
                        </p>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-minParaFont italic">
                             {@html $_("home-loan.mortgage-profile.ats_property_value_suggestion_description")} 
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
                            class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                    {#if $applicationData.agreementSellValue > $applicationData.dealValue}
                      <div
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>
                        <p class="font-Paragraph text-minParaFont italic">
                          {@html $_("home-loan.mortgage-profile.ats_property_value_exceeds_deal_error")}  
                        </p>
                      </div>
                    {/if}
                    <div class=" flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                           {@html $_("home-loan.mortgage-profile.ats_down_payment_suggestion_label")} 
                        </p>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-minParaFont italic">
                           {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_description")} 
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
                            class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          />
                        </div>
                      </div>
                      {#if $applicationData.depositAsPerATS}
                        <span class="font-Paragraph text-minParaFont pl-[3rem]"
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

                          <p class="font-Paragraph text-minParaFont italic">
                           {$_("home-loan.mortgage-profile.ats_down_payment_suggestion_error")}   (i.e. ₹: {Math.round(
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

            <!-- btn  -->
            <div>
              {#if $applicationData.purchaseType == "Direct Sale" && ($applicationData.differentATSandPV == "No" || ($applicationData.differentATSandPV == "Yes" && $applicationData.depositAsPerATS > 0 && $applicationData.agreementSellValue > 0 && $applicationData.depositAsPerATSMsg != "Yes")) && validatedList.success && $applicationData.dealValueError != "Yes" && $applicationData.propertycostError != "Yes"}
                <NavigationButton bind:loaderValue />
              {:else if ($applicationData.purchaseType == "Resale" || $applicationData.unauthorizedPurchaseType) && ErrorOfAgreementSellValue == "" && AtsError == "" && validatedList.success && $applicationData.dealValueError != "Yes" && $applicationData.propertycostError != "Yes" && $applicationData.depositAsPerATSMsg != "Yes"}
                <NavigationButton bind:loaderValue />
              {:else}
                <div
                  class="flex flex-row w-full pb-[1.5rem] justify-between gap-4"
                >
                  <div
                    class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
                  >
                    <button
                      type="button"
                      id="backBtn"
                      class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                      on:click={() => history.back()}>   {$_("back_btn")} </button
                    >
                  </div>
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

  select::-ms-expand {
    display: none; /* Hide default dropdown arrow in IE */
  }
  @media only screen and (max-device-width: 480px) {
    select {
      border: 1px solid #ccc;
      border-radius: 5px;

      padding-right: 30px;
      -webkit-appearance: none;
      -moz-appearance: none;
      appearance: none;
      background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="5"><polygon points="0,0 5,5 10,0" fill="black"/></svg>');
      background-repeat: no-repeat;
      background-position: right 10px center;
      background-size: 10px 5px;
    }
  }
</style>
