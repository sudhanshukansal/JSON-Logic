<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { Banks } from "$lib/data/BankName.js";
  import BankSelection from "$lib/components/BankSelection.svelte";
  import { onMount } from "svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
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


  function calculateEMI(principal, interestRate, loanTerm) {
    let monthlyInterestRate = interestRate / 12 / 100;

    let emi =
      (principal *
        monthlyInterestRate *
        Math.pow(1 + monthlyInterestRate, loanTerm)) /
      (Math.pow(1 + monthlyInterestRate, loanTerm) - 1);
    return Math.round(emi);
  }
  let maxofPrincipalOutstanding = 999999999;
  const toWords = new ToWords();
  $: {
    if ($applicationData.LoanType != "Top-up Only") {
      delete $applicationData.sanctionAmount;
    }
  }
  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }
  $: {
    if ($applicationData) {
      $applicationData.EMidiffrence = Math.abs(
        $applicationData.currentEMIs -
          $applicationData.includedCurrentEMIsAmount
      );
      if ($applicationData.EMidiffrence < 1000) {
        $applicationData.EmiIsCorrect = true;
      }
    }
  }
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
    } catch (error) {}
  }
  onMount(async () => {
    if ($applicationData.mortgageYear) {
      delete $applicationData.mortgageYear;
    }
    if ($applicationData) {
      callApi();
    }
  });
  let highestLoanEligibility = 0;
  let principalOutstandingErrorMsg = false;
  let minPOSErrorMsg = false;
  let minSanctionAmount = false;
  $: {
    if (dataOfObject) {
      highestLoanEligibility = dataOfObject.data?.highestPossibleLoanAmount;
      ////console.log(highestLoanEligibility,"test")
    }
    if ($applicationData.principalOutstanding > highestLoanEligibility && highestLoanEligibility > 0 ) {
      principalOutstandingErrorMsg = true;
    } else {
      principalOutstandingErrorMsg = false;
    }

    
    
  }

  
</script>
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
  <section
    class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
  >
    {#if $isMobile}
      <div class="flex flex-col justify-center w-full">
        <div class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl">
          <FormLogo />
        </div>
        <div
          class="flex flex-col w-full lg:w-11/12 gap-2 px-4 pt-[1rem] justify-center"
        >
          <h2 class="font-FirstHead text-title">
            {$_("home-loan.existing-loan-information.title")}
          </h2>

          {#if $applicationData.LoanType == "Top-up Only"}
            <div class="flex mt-[1rem] md:mt-[2rem] flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                 {$_("home-loan.existing-loan-information.sanction_amount_label")}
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
                    placeholder="Enter sanction amount"
                    class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.sanctionAmount}
                    on:input={() => {
                      minSanctionAmount = false;
                      if (
                        !/^(null|(?=.*[1-9])\d{0,10}(?:\.\d+)?)$/.test(
                          $applicationData.sanctionAmount
                        )
                      ) {
                        $applicationData.sanctionAmount = null;
                      }

                      delete $applicationData.principalOutstanding;
                      delete $applicationData.remainingTenure;
                      delete $applicationData.existingInterestRate;
                      delete $applicationData.insurenceLoanAmount;
                      delete $applicationData.insurenceDetailsOptions;
                      delete $applicationData.includedCurrentEMIsAmount;
                      $applicationData.selectSingleBank = "";
                    }}
                    on:blur={() => {
                      if ($applicationData.sanctionAmount < 1000000) {
                        minSanctionAmount = true;
                      }
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.sanctionAmount}
                <span class="font-Paragraph text-leastPara pl-[3rem]"
                  >{toWords.convert($applicationData.sanctionAmount)}</span
                >
              {/if}
            </div>
            {#if minSanctionAmount}
              <div
                class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-leastPara italic">
                  {$_("home-loan.existing-loan-information.sanction_amount_min_error")}
                </p>
              </div>
            {/if}

            {#if $applicationData.sanctionAmount && !minSanctionAmount}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {$_("home-loan.existing-loan-information.principal_outstanding_label")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                       {@html $_("home-loan.existing-loan-information.principal_outstanding_description")}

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
                      id="area"
                      placeholder="Enter Principal Outstanding "
                      class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.principalOutstanding}
                      on:input={() => {
                        minPOSErrorMsg = false;
                        if ($applicationData.principalOutstanding < 1) {
                          $applicationData.principalOutstanding = null;
                        }
                        if (
                          $applicationData.principalOutstanding >
                          $applicationData.sanctionAmount
                        ) {
                          $applicationData.principalOutstanding = null;
                        }

                        $applicationData.approvedBankForSelectedByUser = [];
                        delete $applicationData.remainingTenure;
                        delete $applicationData.existingInterestRate;
                        delete $applicationData.insurenceLoanAmount;
                        delete $applicationData.insurenceDetailsOptions;
                        delete $applicationData.includedCurrentEMIsAmount;
                        $applicationData.selectSingleBank = "";
                      }}
                      on:blur={() => {
                        if ($applicationData.principalOutstanding < 500000) {
                          minPOSErrorMsg = true;
                        }
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.principalOutstanding}
                  <span class="font-Paragraph text-leastPara pl-[3rem]"
                    >{toWords.convert(
                      $applicationData.principalOutstanding
                    )}</span
                  >
                {/if}
              </div>
            {/if}
          {:else}
            <div class="flex mt-[1rem] md:mt-[2rem] flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                   {$_("home-loan.existing-loan-information.principal_outstanding_label")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                     {@html $_("home-loan.existing-loan-information.principal_outstanding_description")}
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
                    id="area"
                    placeholder="Enter Principal Outstanding "
                    class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.principalOutstanding}
                    on:input={() => {
                      minPOSErrorMsg = false;
                      if ($applicationData.principalOutstanding < 1) {
                        $applicationData.principalOutstanding = null;
                      }
                      if (
                        $applicationData.principalOutstanding >
                        maxofPrincipalOutstanding
                      ) {
                        $applicationData.principalOutstanding = null;
                      }

                      $applicationData.approvedBankForSelectedByUser = [];
                      delete $applicationData.remainingTenure;
                      delete $applicationData.existingInterestRate;
                      delete $applicationData.insurenceLoanAmount;
                      delete $applicationData.insurenceDetailsOptions;
                      delete $applicationData.includedCurrentEMIsAmount;
                      $applicationData.selectSingleBank = "";
                    }}
                    on:blur={() => {
                      if ($applicationData.principalOutstanding < 500000) {
                        minPOSErrorMsg = true;
                      }
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.principalOutstanding}
                <span class="font-Paragraph text-leastPara pl-[3rem]"
                  >{toWords.convert(
                    $applicationData.principalOutstanding
                  )}</span
                >
              {/if}
            </div>
          {/if}
          {#if minPOSErrorMsg}
            <div
              class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-leastPara italic">
                {$_("home-loan.existing-loan-information.principal_outstanding_min_error")}
              </p>
            </div>
          {/if}

          {#if principalOutstandingErrorMsg}
            <div
              class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-leastPara italic">
               {$_("home-loan.existing-loan-information.principal_outstanding_eligibility_error")}
              </p>
            </div>
          {/if}
          {#if $applicationData.principalOutstanding && !principalOutstandingErrorMsg && !minPOSErrorMsg}
            <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  {$_("home-loan.existing-loan-information.interest_rate_label")}
                </p>
              </div>

              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                >
                  <i class="fa-solid fa-percent"></i>
                </div>
                <div>
                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    placeholder="Enter existing interest rate"
                    class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.existingInterestRate}
                    on:input={() => {
                      if ($applicationData.existingInterestRate < 1) {
                        $applicationData.existingInterestRate = null;
                      }
                      $applicationData.approvedBankForSelectedByUser = [];
                      delete $applicationData.remainingTenure;
                      delete $applicationData.insurenceLoanAmount;
                      delete $applicationData.insurenceDetailsOptions;
                      delete $applicationData.includedCurrentEMIsAmount;

                      $applicationData.selectSingleBank = "";
                    }}
                  />
                </div>
              </div>
            </div>

            {#if $applicationData.existingInterestRate > 40}
              <div
                class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p class="font-Paragraph text-leastPara italic">
                 {$_("home-loan.existing-loan-information.interest_rate_max_error")}
                </p>
              </div>
            {/if}

            {#if $applicationData.existingInterestRate <= 40 && $applicationData.existingInterestRate >= 0.1}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {@html $_("home-loan.existing-loan-information.remaining_tenure_label")}
                  </p>

                  <p class="font-Paragraph text-leastPara"></p>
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
                      on:wheel={(event) => event.currentTarget.blur()}
                      name=""
                      id="area"
                      placeholder="Enter remaining tenure"
                      class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.remainingTenure}
                      on:input={() => {
                        if ($applicationData.remainingTenure < 0) {
                          $applicationData.remainingTenure = null;
                        }
                        $applicationData.orignalRemaningTenure =
                          $applicationData.remainingTenure;
                        $applicationData.approvedBankForSelectedByUser = [];
                        delete $applicationData.insurenceLoanAmount;
                        delete $applicationData.insurenceDetailsOptions;
                        delete $applicationData.includedCurrentEMIsAmount;
                        $applicationData.selectSingleBank = "";
                      }}
                      on:change={() => {
                        if ($applicationData.remainingTenure <= 420) {
                          $applicationData.currentEMIs = Math.round(
                            calculateEMI(
                              $applicationData.principalOutstanding,
                              $applicationData.existingInterestRate,
                              $applicationData.remainingTenure
                            )
                          );
                          $applicationData.EMidiffrence = 20;
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {#if $applicationData.remainingTenure != null && $applicationData.remainingTenure < 12}
                <div
                  class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara italic">
                    {$_("home-loan.existing-loan-information.remaining_tenure_min_error")}

                  </p>
                </div>
              {:else if $applicationData.remainingTenure >= 420}
                <div
                  class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p class="font-Paragraph text-leastPara italic">
                    {$_("home-loan.existing-loan-information.remaining_tenure_max_error")}
                  </p>
                </div>
              {/if}

              {#if $applicationData.remainingTenure <= 420 && $applicationData.remainingTenure >= 12}
                {#if $applicationData.ifPropertyRegistered == "No"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subPara"
                      >
                       {$_("home-loan.existing-loan-information.approved_lenders_label")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {$_("home-loan.existing-loan-information.approved_lenders_description")}
                        </p>
                      </div>
                    </div>
                    <BankSelection
                      bind:selectedBank={
                        $applicationData.approvedBankForSelectedByUser
                      }
                    />
                  </div>
                {/if}

                {#if $applicationData.ifPropertyRegistered == "Yes" || ($applicationData.ifPropertyRegistered == "No" && $applicationData.approvedBankForSelectedByUser)}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subPara"
                      >
                        {$_("home-loan.existing-loan-information.current_lender_label")}
                      </p>

                      <p class="font-Paragraph text-leastPara"></p>
                    </div>

                    <div
                      class="flex font-Paragraph text-subPara md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                    >
                      <select
                        name="banks"
                        bind:value={$applicationData.selectSingleBank}
                        on:change={()=> {
                          
                          if($applicationData.LoanType == "Top-up Only"){
                            delete $applicationData.showResultOfBtWithTopUp;
                          }else{
                            $applicationData.showResultOfBtWithTopUp = "Yes";
                          }

                        }}
                        id=""
                        class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      >
                        {#each Banks as item, i}
                          <option value={item}>{item}</option>
                        {/each}
                      </select>
                    </div>
                  </div>
                {/if}
                {#if $applicationData.selectSingleBank == "Other Bank" && $applicationData.LoanType == "Top-up Only"}

                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                        <p
                          class="font-FourthHead text-subPara text-black "
                        >
                         {$_("home-loan.existing-loan-information.top_up_offers_label")}
                        </p>

                        <div class="grid  md:gap-2 gap-1 cursor-pointer">
                          <Radio
                            groupName="showResultOfBtWithTopUP"
                            groupValue="Yes"
                             showValue =  {$_("home-loan.existing-loan-information.top_up_offers_yes")}
                            groupId="showResultOfBtWithTopUPYes"
                            bind:groupVal={$applicationData.showResultOfBtWithTopUp}
                            
                          />

                          <Radio
                            groupName="showResultOfBtWithTopUP"
                            groupValue="No"
                            showValue =  {$_("home-loan.existing-loan-information.top_up_offers_no")} 
                            groupId="showResultOfBtWithTopUPNo"
                            bind:groupVal={$applicationData.showResultOfBtWithTopUp}
                          />
                        </div>
                  </div>
                  {#if $applicationData.showResultOfBtWithTopUp == "No"}
                      <div
                        class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>

                        <p class="font-Paragraph text-minParaFont italic">
                          {$_("home-loan.existing-loan-information.top_up_offers_no_error")}
                        </p>
                      </div>
                  {/if} 
                 
                {/if}


                {#if $applicationData.selectSingleBank != "" && (($applicationData.selectSingleBank == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.selectSingleBank != "Other Bank") }
                  <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subPara"
                      >
                        {$_("home-loan.existing-loan-information.emi_label")} 
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {@html $_("home-loan.existing-loan-information.emi_description")}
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
                          id="area"
                          placeholder="Enter the current EMI amount"
                          class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={
                            $applicationData.includedCurrentEMIsAmount
                          }
                          on:input={() => {
                            delete $applicationData.EMidiffrence;
                            $applicationData.EmiIsCorrect = false;
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.includedCurrentEMIsAmount
                              )
                            ) {
                              $applicationData.includedCurrentEMIsAmount = null;
                            }
                            delete $applicationData.insurenceDetailsOptions;
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.includedCurrentEMIsAmount}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.includedCurrentEMIsAmount
                        )}</span
                      >
                    {/if}

                    {#if $applicationData.EMidiffrence > 1000}
                      <div
                        class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>

                        <p class="font-Paragraph text-leastPara italic">
                           {$_("home-loan.existing-loan-information.emi_error")} 
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}
                {#if $applicationData.selectSingleBank != "" && (($applicationData.selectSingleBank == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.selectSingleBank != "Other Bank" ) && $applicationData.selectSingleBank && $applicationData.EmiIsCorrect}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subPara"
                      >
                       {$_("home-loan.existing-loan-information.insurance_label")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {@html $_("home-loan.existing-loan-information.insurance_description")}
                        </p>
                      </div>
                    </div>

                    <div
                      class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-subPara"
                    >
                      <Radio
                        groupName="InsurenceDetailsOptions"
                        groupValue="Yes"
                         showValue =  {$_("home-loan.existing-loan-information.insurance_yes")} 
                        groupId="yes"
                        bind:groupVal={$applicationData.insurenceDetailsOptions}
                      />
                      <Radio
                        groupName="InsurenceDetailsOptions"
                        groupValue="No"
                        showValue =  {$_("home-loan.existing-loan-information.insurance_no")} 
                        groupId="no"
                        bind:groupVal={$applicationData.insurenceDetailsOptions}
                        onClick={() =>
                          ($applicationData.insurenceLoanAmount = null)}
                      />
                    </div>
                  </div>
                  {#if $applicationData.insurenceDetailsOptions == "Yes"}
                    <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara"
                        >
                          {$_("home-loan.existing-loan-information.insurance_amount_label")}
                        </p>

                        <p class="font-Paragraph text-leastPara"></p>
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
                            placeholder="Enter Insurance loan amount"
                            class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            bind:value={$applicationData.insurenceLoanAmount}
                            on:input={() => {
                              if (
                                !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                  $applicationData.insurenceLoanAmount
                                )
                              ) {
                                $applicationData.insurenceLoanAmount = null;
                              }
                            }}
                          />
                        </div>
                      </div>
                      {#if $applicationData.insurenceLoanAmount}
                        <span class="font-Paragraph text-leastPara pl-[3rem]"
                          >{toWords.convert(
                            $applicationData.insurenceLoanAmount
                          )}</span
                        >
                      {/if}
                    </div>
                  {/if}
                {/if}
              {/if}
            {/if}
          {/if}

          <div>
            {#if (($applicationData.insurenceDetailsOptions == "Yes" && $applicationData.insurenceLoanAmount) || $applicationData.insurenceDetailsOptions == "No") && $applicationData.selectSingleBank != "" && (($applicationData.selectSingleBank == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.selectSingleBank != "Other Bank" ) && !principalOutstandingErrorMsg}
              <NavigationButton bind:loaderValue />
            {:else}
              <div
                class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
              >
                <div
                  class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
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
              </div>
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <!-- Above Mobile Screen -->
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2 flex-start">
          <h2 class="font-FirstHead text-minSubHead md:text-headFont w-[80%]">
            {$_("home-loan.existing-loan-information.title")}
           
          </h2>

          {#if $applicationData.LoanType == "Top-up Only"}
            <div class="flex mt-[2rem] flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                              {$_("home-loan.existing-loan-information.sanction_amount_label")}

                  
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
                    placeholder="Enter sanction amount"
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.sanctionAmount}
                    on:input={() => {
                      minSanctionAmount = false;
                      if (
                        !/^(null|(?=.*[1-9])\d{0,10}(?:\.\d+)?)$/.test(
                          $applicationData.sanctionAmount
                        )
                      ) {
                        $applicationData.sanctionAmount = null;
                      }

                      delete $applicationData.principalOutstanding;
                      delete $applicationData.remainingTenure;
                      delete $applicationData.existingInterestRate;
                      delete $applicationData.insurenceLoanAmount;
                      delete $applicationData.insurenceDetailsOptions;
                      delete $applicationData.includedCurrentEMIsAmount;
                      $applicationData.selectSingleBank = "";
                    }}
                    on:blur={() => {
                      if ($applicationData.sanctionAmount < 1000000) {
                        minSanctionAmount = true;
                      }
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.sanctionAmount}
                <span class="font-Paragraph text-minParaFont pl-[3rem]"
                  >{toWords.convert($applicationData.sanctionAmount)}</span
                >
              {/if}
            </div>
            {#if minSanctionAmount}
              <div
                class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-subParaFont italic">
                              {$_("home-loan.existing-loan-information.sanction_amount_min_error")}

                 
                </p>
              </div>
            {/if}

            {#if $applicationData.sanctionAmount && !minSanctionAmount}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                                {$_("home-loan.existing-loan-information.principal_outstanding_label")}

                    
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                                  {@html $_("home-loan.existing-loan-information.principal_outstanding_description")}

                     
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
                      id="area"
                      placeholder="Enter Principal Outstanding "
                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.principalOutstanding}
                      on:input={() => {
                        minPOSErrorMsg = false;
                        if ($applicationData.principalOutstanding < 1) {
                          $applicationData.principalOutstanding = null;
                        }
                        if (
                          $applicationData.principalOutstanding >
                          $applicationData.sanctionAmount
                        ) {
                          $applicationData.principalOutstanding = null;
                        }

                        $applicationData.approvedBankForSelectedByUser = [];
                        delete $applicationData.remainingTenure;
                        delete $applicationData.existingInterestRate;
                        delete $applicationData.insurenceLoanAmount;
                        delete $applicationData.insurenceDetailsOptions;
                        delete $applicationData.includedCurrentEMIsAmount;
                        $applicationData.selectSingleBank = "";
                      }}
                      on:blur={() => {
                        if ($applicationData.principalOutstanding < 500000) {
                          minPOSErrorMsg = true;
                        }
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.principalOutstanding}
                  <span class="font-Paragraph text-minParaFont pl-[3rem]"
                    >{toWords.convert(
                      $applicationData.principalOutstanding
                    )}</span
                  >
                {/if}
              </div>
            {/if}
          {:else}
            <div class="flex mt-[2rem] flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                              {$_("home-loan.existing-loan-information.principal_outstanding_label")}

                
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                                {@html $_("home-loan.existing-loan-information.principal_outstanding_description")}

                   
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
                    id="area"
                    placeholder="Enter Principal Outstanding "
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.principalOutstanding}
                    on:input={() => {
                      minPOSErrorMsg = false;
                      if ($applicationData.principalOutstanding < 1) {
                        $applicationData.principalOutstanding = null;
                      }
                      if (
                        $applicationData.principalOutstanding >
                        maxofPrincipalOutstanding
                      ) {
                        $applicationData.principalOutstanding = null;
                      }

                      $applicationData.approvedBankForSelectedByUser = [];
                      delete $applicationData.remainingTenure;
                      delete $applicationData.existingInterestRate;
                      delete $applicationData.insurenceLoanAmount;
                      delete $applicationData.insurenceDetailsOptions;
                      delete $applicationData.includedCurrentEMIsAmount;
                      $applicationData.selectSingleBank = "";
                    }}
                    on:blur={() => {
                      if ($applicationData.principalOutstanding < 500000) {
                        minPOSErrorMsg = true;
                      }
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.principalOutstanding}
                <span class="font-Paragraph text-minParaFont pl-[3rem]"
                  >{toWords.convert(
                    $applicationData.principalOutstanding
                  )}</span
                >
              {/if}
            </div>
          {/if}
          {#if minPOSErrorMsg}
            <div
              class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-minParaFont italic">
                            {$_("home-loan.existing-loan-information.principal_outstanding_min_error")}

                
              </p>
            </div>
          {/if}

          {#if principalOutstandingErrorMsg }
            <div
              class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-minParaFont italic">
                            {$_("home-loan.existing-loan-information.principal_outstanding_eligibility_error")}

                
              </p>
            </div>
          {/if}
          {#if $applicationData.principalOutstanding && !principalOutstandingErrorMsg && !minPOSErrorMsg}
            <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                              {$_("home-loan.existing-loan-information.interest_rate_label")}

                 
                </p>
              </div>

              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                >
                  <i class="fa-solid fa-percent"></i>
                </div>
                <div>
                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    placeholder="Enter existing interest rate"
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.existingInterestRate}
                    on:input={() => {
                      if ($applicationData.existingInterestRate < 1) {
                        $applicationData.existingInterestRate = null;
                      }
                      $applicationData.approvedBankForSelectedByUser = [];
                      delete $applicationData.remainingTenure;
                      delete $applicationData.insurenceLoanAmount;
                      delete $applicationData.insurenceDetailsOptions;
                      delete $applicationData.includedCurrentEMIsAmount;

                      $applicationData.selectSingleBank = "";
                    }}
                  />
                </div>
              </div>
            </div>

            {#if $applicationData.existingInterestRate > 40}
              <div
                class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p class="font-Paragraph text-minParaFont italic">
                              
            {$_("home-loan.existing-loan-information.interest_rate_max_error")}

                 
                </p>
              </div>
            {/if}

            {#if $applicationData.existingInterestRate <= 40 && $applicationData.existingInterestRate >= 0.1}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                                {@html $_("home-loan.existing-loan-information.remaining_tenure_label")}

                    
                  </p>

                  <p class="font-Paragraph text-minParaFont"></p>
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
                      on:wheel={(event) => event.currentTarget.blur()}
                      name=""
                      id="area"
                      placeholder="Enter remaining tenure"
                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.remainingTenure}
                      on:input={() => {
                        if ($applicationData.remainingTenure < 0) {
                          $applicationData.remainingTenure = null;
                        }
                        $applicationData.orignalRemaningTenure =
                          $applicationData.remainingTenure;
                        $applicationData.approvedBankForSelectedByUser = [];
                        delete $applicationData.insurenceLoanAmount;
                        delete $applicationData.insurenceDetailsOptions;
                        delete $applicationData.includedCurrentEMIsAmount;
                        $applicationData.selectSingleBank = "";
                      }}
                      on:change={() => {
                        if ($applicationData.remainingTenure <= 420) {
                          $applicationData.currentEMIs = Math.round(
                            calculateEMI(
                              $applicationData.principalOutstanding,
                              $applicationData.existingInterestRate,
                              $applicationData.remainingTenure
                            )
                          );
                          $applicationData.EMidiffrence = 20;
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {#if $applicationData.remainingTenure != null && $applicationData.remainingTenure < 12}
                <div
                  class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-minParaFont italic">
                                {$_("home-loan.existing-loan-information.remaining_tenure_min_error")}

                    
                  </p>
                </div>
              {:else if $applicationData.remainingTenure >= 420}
                <div
                  class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p class="font-Paragraph text-minParaFont italic">
                                {$_("home-loan.existing-loan-information.remaining_tenure_max_error")}

                   
                  </p>
                </div>
              {/if}

              {#if $applicationData.remainingTenure <= 420 && $applicationData.remainingTenure >= 12}
                {#if $applicationData.ifPropertyRegistered == "No"}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                                  {$_("home-loan.existing-loan-information.approved_lenders_label")}

                        
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                                      {$_("home-loan.existing-loan-information.approved_lenders_description")}

                          
                        </p>
                      </div>
                    </div>
                    <BankSelection
                      bind:selectedBank={
                        $applicationData.approvedBankForSelectedByUser
                      }
                    />
                  </div>
                {/if}

                {#if $applicationData.ifPropertyRegistered == "Yes" || ($applicationData.ifPropertyRegistered == "No" && $applicationData.approvedBankForSelectedByUser)}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                                  {$_("home-loan.existing-loan-information.current_lender_label")}

                        
                      </p>

                      <p class="font-Paragraph text-minParaFont"></p>
                    </div>

                    <div
                      class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                    >
                      <select
                        name="banks"
                        bind:value={$applicationData.selectSingleBank}
                        on:change={()=> {
                          
                          if($applicationData.LoanType == "Top-up Only"){
                            delete $applicationData.showResultOfBtWithTopUp;
                          }else{
                            $applicationData.showResultOfBtWithTopUp = "Yes";
                          }

                        }}
                        id=""
                        class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      >

                         
                          <option value="" selected disabled>       
                                
 Select bank name</option>
                          {#each Banks as item, i}
                            <option value={item}>{item}</option>
                          {/each}
                          
                       
                      </select>
                    </div>
                  </div>
                {/if}

                {#if $applicationData.selectSingleBank == "Other Bank" && $applicationData.LoanType == "Top-up Only"}

                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont text-black "
                        >
                                    {$_("home-loan.existing-loan-information.top_up_offers_label")}

                        
                        </p>

                        <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                          <Radio
                            groupName="showResultOfBtWithTopUP"
                            groupValue="Yes"
                            showValue =  {$_("home-loan.existing-loan-information.top_up_offers_yes")} 
                            groupId="showResultOfBtWithTopUPYes"
                            bind:groupVal={$applicationData.showResultOfBtWithTopUp}
                            
                          />

                          <Radio
                            groupName="showResultOfBtWithTopUP"
                            groupValue="No"
                              showValue =  {$_("home-loan.existing-loan-information.top_up_offers_no")} 
                            groupId="showResultOfBtWithTopUPNo"
                            bind:groupVal={$applicationData.showResultOfBtWithTopUp}
                          />
                        </div>
                       
                  </div>

                  {#if $applicationData.showResultOfBtWithTopUp == "No"}
                    <div
                      class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>

                      <p class="font-Paragraph text-minParaFont italic">
                        {$_("home-loan.existing-loan-information.top_up_offers_no_error")} 
                       
                      </p>
                    </div>
                  {/if}
                 
                {/if}

                {#if $applicationData.selectSingleBank != "" && (($applicationData.selectSingleBank == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.selectSingleBank != "Other Bank") }
                  <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                      {$_("home-loan.existing-loan-information.emi_label")} 
                        
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                          {@html $_("home-loan.existing-loan-information.emi_description")} 
                         <span
                            class=" font-bold"
                          >
                            ₹ {roundnum(
                              $applicationData.currentEMIs,
                              100
                            ).toLocaleString("en-IN")}</span
                          >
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
                          id="area"
                          placeholder="Enter the current EMI amount"
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={
                            $applicationData.includedCurrentEMIsAmount
                          }
                          on:input={() => {
                            delete $applicationData.EMidiffrence;
                            $applicationData.EmiIsCorrect = false;
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.includedCurrentEMIsAmount
                              )
                            ) {
                              $applicationData.includedCurrentEMIsAmount = null;
                            }
                            delete $applicationData.insurenceDetailsOptions;
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.includedCurrentEMIsAmount}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.includedCurrentEMIsAmount
                        )}</span
                      >
                    {/if}

                    {#if $applicationData.EMidiffrence > 1000}
                      <div
                        class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>

                        <p class="font-Paragraph text-minParaFont italic">
                          {$_("home-loan.existing-loan-information.emi_error")} 
                         
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}
                {#if $applicationData.selectSingleBank != "" && (($applicationData.selectSingleBank == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.selectSingleBank != "Other Bank" ) && $applicationData.selectSingleBank && $applicationData.EmiIsCorrect}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                      {$_("home-loan.existing-loan-information.insurance_label")}
                       
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                          {@html $_("home-loan.existing-loan-information.insurance_description")}
                          
                        </p>
                      </div>
                    </div>

                    <div
                      class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-minParaFont md:text-subParaFont"
                    >
                      <Radio
                        groupName="InsurenceDetailsOptions"
                        groupValue="Yes"
                          showValue =  {$_("home-loan.existing-loan-information.insurance_yes")} 
                        groupId="yes"
                        bind:groupVal={$applicationData.insurenceDetailsOptions}
                      />
                      <Radio
                        groupName="InsurenceDetailsOptions"
                        groupValue="No"
                        showValue =  {$_("home-loan.existing-loan-information.insurance_no")} 
                        groupId="no"
                        bind:groupVal={$applicationData.insurenceDetailsOptions}
                        onClick={() =>
                          ($applicationData.insurenceLoanAmount = null)}
                      />
                    </div>
                  </div>
                  {#if $applicationData.insurenceDetailsOptions == "Yes"}
                    <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                        {$_("home-loan.existing-loan-information.insurance_amount_label")}
                        
                        </p>

                        <p class="font-Paragraph text-minParaFont"></p>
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
                            placeholder="Enter Insurance loan amount"
                            class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                            bind:value={$applicationData.insurenceLoanAmount}
                            on:input={() => {
                              if (
                                !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                  $applicationData.insurenceLoanAmount
                                )
                              ) {
                                $applicationData.insurenceLoanAmount = null;
                              }
                            }}
                          />
                        </div>
                      </div>
                      {#if $applicationData.insurenceLoanAmount}
                        <span class="font-Paragraph text-minParaFont pl-[3rem]"
                          >{toWords.convert(
                            $applicationData.insurenceLoanAmount
                          )}</span
                        >
                      {/if}
                    </div>
                  {/if}
                {/if}
              {/if}
            {/if}
          {/if}

          <div>
            {#if (($applicationData.insurenceDetailsOptions == "Yes" && $applicationData.insurenceLoanAmount) || $applicationData.insurenceDetailsOptions == "No") && $applicationData.selectSingleBank != "" && (($applicationData.selectSingleBank == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.selectSingleBank != "Other Bank" ) && !principalOutstandingErrorMsg}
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
                    }}> {$_("back_btn")}</button
                  >
                <!-- </div> -->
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
  .animate-pulse {
    animation: pulse 0.5s infinite ease-in-out;
  }

  @keyframes pulse {
    0% {
      opacity: 0.4;
    }
    50% {
      opacity: 1;
    }
    100% {
      opacity: 0.4;
    }
  }
</style>
