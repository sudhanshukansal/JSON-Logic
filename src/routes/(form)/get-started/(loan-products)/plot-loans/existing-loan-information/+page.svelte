<script lang="ts">
  import PlotNavigationButton from "$lib/components/PlotNavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";

  import BankSelection from "$lib/components/BankSelection.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import { Banks } from "$lib/data/BankName.js";
  import Loader from "$lib/components/Loader.svelte";
  import { onMount } from "svelte";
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
    }, 6000); // 6seconds

    return () => {
      clearTimeout(timeout);
    };
  });

  Banks.sort();
  let maxValueOfPrincipalOutstanding = 5000000000;
  const toWords = new ToWords();
  let minPOSErrorMsg = false;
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
    let tempMortgageYear = 0;
    if ($applicationData) {
      if ($applicationData.mortgageYear) {
        tempMortgageYear = $applicationData.mortgageYear;
        delete $applicationData.mortgageYear;
      }
      callApi();
      $applicationData.mortgageYear =
        tempMortgageYear > 0 ? tempMortgageYear : 5;
    }
  });
  let principalOutstandingErrorMsg = false;
  $: {
    if ($applicationData.ConstructionArea == null) {
      delete $applicationData.ConstructionArea;
    }

    if (dataOfObject) {
      // $applicationData = data;

      $applicationData.BankCardData = dataOfObject.data?.BankCardData;
      $applicationData.idealEligibility = dataOfObject.data?.BankCardData;

      maxValueOfPrincipalOutstanding =
        dataOfObject.data?.highestPossibleLoanAmount;
    }

    if (
      $applicationData.principalOutstanding > maxValueOfPrincipalOutstanding
    ) {
      principalOutstandingErrorMsg = true;
    } else {
      principalOutstandingErrorMsg = false;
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
    <!-- <div
      class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
    > -->
    {#if $isMobile}
      <div class="flex flex-col justify-center w-full">
        <div
          class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl"
        >
          <FormLogo />
        </div>
        <div class="flex flex-col w-full gap-2 px-4 pt-[1rem] justify-center">
          <h2 class="font-FirstHead text-title">{$_("plot-loan.existingDetails.section_title")}</h2>

          <div class="flex mt-2 flex-col gap-2">
            <div class="flex flex-col gap-2">
              {#if $applicationData.LoanType == "Construction Loan Only"}
                <p class="font-FourthHead text-subPara">
                   {$_("plot-loan.existingDetails.principal_outstanding_label_construction")}
                </p>
              {:else}
                <p class="font-FourthHead text-subPara">
                  {$_("plot-loan.existingDetails.principal_outstanding_label_other")}
                </p>
              {/if}
              <p
                class="font-Paragraph text-leastPara md:text-minParaFont italic"
              >
                 {@html $_("plot-loan.existingDetails.principal_outstanding_description")}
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
                  placeholder="Enter Principal Outstanding "
                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                  bind:value={$applicationData.principalOutstanding}
                  on:input={() => {
                    minPOSErrorMsg = false;
                    if ($applicationData.principalOutstanding < 1) {
                      $applicationData.principalOutstanding = null;
                    }

                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.remainingTenure;
                    delete $applicationData.existingInterestRate;
                    delete $applicationData.insuranceLoanAmount;
                    delete $applicationData.insuranceDetailsOptions;
                    delete $applicationData.includedCurrentEMIsAmount;
                    $applicationData.banksName = "Select bank name";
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
                >{toWords.convert($applicationData.principalOutstanding)}</span
              >
            {/if}
          </div>
          {#if minPOSErrorMsg}
            <div
              class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p
                class="font-Paragraph text-leastPara md:text-minParaFont italic"
              >
                {$_("plot-loan.existingDetails.principal_outstanding_error_min")}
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

              <p
                class="font-Paragraph text-leastPara md:text-minParaFont italic"
              >
                {$_("plot-loan.existingDetails.principal_outstanding_error_eligibility")}
              </p>
            </div>
          {/if}

          {#if $applicationData.principalOutstanding && !minPOSErrorMsg && !principalOutstandingErrorMsg}
            {#if $applicationData.PlotLoanActivity == "New Loan"}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara lg:text-paraFont">
                     {@html $_("plot-loan.existingDetails.remaining_tenure_label")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                       {$_("plot-loan.existingDetails.remaining_tenure_description")}
                    </p>
                  </div>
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
                      placeholder=" Enter remaining tenure"
                      class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.remainingTenure}
                      on:input={() => {
                        if ($applicationData.remainingTenure < 0) {
                          $applicationData.remainingTenure = null;
                        }
                        $applicationData.orignalRemaningTenure =
                          $applicationData.remainingTenure;
                        $applicationData.approvedBankForSelectedByUser = [];
                        delete $applicationData.insuranceLoanAmount;
                        delete $applicationData.insuranceDetailsOptions;
                        delete $applicationData.includedCurrentEMIsAmount;
                        $applicationData.banksName = "Select bank name";
                      }}
                    />
                  </div>
                </div>
              </div>

              {#if $applicationData.remainingTenure != null && $applicationData.remainingTenure < 12}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_("plot-loan.existingDetails.remaining_tenure_error_min")}
                  </p>
                </div>
              {:else if $applicationData.remainingTenure > 180 && ($applicationData.LoanType == "Plot Loan Only" || $applicationData.LoanType == "Plot + Equity Loan")}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                     {$_("plot-loan.existingDetails.remaining_tenure_error_max_plot_loan")}
                  </p>
                </div>
              {:else if $applicationData.remainingTenure > 240 && $applicationData.LoanType == "Plot + Construction Loan"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                    {$_("plot-loan.existingDetails.remaining_tenure_error_max_plot_construction")}
                  </p>
                </div>
              {:else if $applicationData.remainingTenure > 180 && $applicationData.LoanType == "Construction Loan Only" && $applicationData.runningLoan == "Loan Against Property"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                  {$_("plot-loan.existingDetails.remaining_tenure_error_max_plot_loan")}
                  </p>
                </div>
              {:else if $applicationData.remainingTenure > 240 && $applicationData.LoanType == "Construction Loan Only" && $applicationData.runningLoan != "Loan Against Property"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                     {$_("plot-loan.existingDetails.remaining_tenure_error_max_plot_construction")}
                  </p>
                </div>
              {/if}
            {/if}
            {#if ($applicationData.remainingTenure <= 420 && $applicationData.remainingTenure >= 12) || $applicationData.PlotLoanActivity == "Balance Transfer"}
              {#if $applicationData.ifPropertyRegistered == "No"}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara lg:text-paraFont">
                     {$_("plot-loan.existingDetails.approved_lenders_label")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                        {@html $_("plot-loan.existingDetails.approved_lenders_description")}
                      </p>
                    </div>
                  </div>
                  <BankSelection
                    bind:selectedArray={
                      $applicationData.approvedBankForSelectedByUser
                    }
                  />
                </div>
              {/if}

              {#if $applicationData.ifPropertyRegistered == "Yes" || ($applicationData.ifPropertyRegistered == "No" && $applicationData.approvedBankForSelectedByUser)}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara lg:text-paraFont">
                       {$_("plot-loan.existingDetails.current_lender_label")}
                    </p>
                  </div>

                  <div
                    class="flex font-Paragraph text-leastPara md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                  >
                    <select
                      name="banks"
                      bind:value={$applicationData.banksName}
                      id=""
                      class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    >
                      {#each Banks as item, i}
                        <option value={item}>{item}</option>
                      {/each}
                    </select>
                  </div>
                </div>
              {/if}

              {#if $applicationData.banksName != "Select bank name" && $applicationData.banksName}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara lg:text-paraFont">
                     {$_("plot-loan.existingDetails.insurance_label")}
                    </p>

                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                       {@html $_("plot-loan.existingDetails.insurance_description")}
                    </p>
                  </div>

                  <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                    <Radio
                      groupName="InsurenceDetailsOptions"
                      groupValue="Yes"
                      showValue =  {$_("plot-loan.existingDetails.insurance_option_yes")}
                      groupId="yes"
                      bind:groupVal={$applicationData.insuranceDetailsOptions}
                    />
                    <Radio
                      groupName="InsurenceDetailsOptions"
                      groupValue="No"
                      showValue =  {$_("plot-loan.existingDetails.insurance_option_no")}
                      groupId="no"
                      bind:groupVal={$applicationData.insuranceDetailsOptions}
                      onClick={() =>
                        ($applicationData.insuranceLoanAmount = null)}
                    />
                  </div>
                </div>
                {#if $applicationData.insuranceDetailsOptions == "Yes"}
                  <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara lg:text-paraFont">
                         {$_("plot-loan.existingDetails.insurance_amount_label")}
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
                          placeholder="Enter insurance loan amount"
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.insuranceLoanAmount}
                          on:input={() => {
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.insuranceLoanAmount
                              )
                            ) {
                              $applicationData.insuranceLoanAmount = null;
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.insuranceLoanAmount}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.insuranceLoanAmount
                        )}</span
                      >
                    {/if}
                  </div>
                {/if}
              {/if}
            {/if}
          {/if}

          <div>
            {#if (($applicationData.insuranceDetailsOptions == "Yes" && $applicationData.insuranceLoanAmount) || $applicationData.insuranceDetailsOptions == "No") && $applicationData.banksName != "Select bank name" && !minPOSErrorMsg && !principalOutstandingErrorMsg}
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
                  }}>{$_("back_btn")}</button
                >
                <!-- </div> -->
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
        <h2
          class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
        >
        {$_("plot-loan.existingDetails.section_title")}
       
        </h2>

        <div class="flex mt-2 md:mt-[2rem] flex-col gap-2">
          <div class="flex flex-col gap-2">
            {#if $applicationData.LoanType == "Construction Loan Only"}
              <p
                class="font-FifthHead text-miniSubHead md:text-minSubHead italic"
              >
               {$_("plot-loan.existingDetails.principal_outstanding_label_construction")}
                
              </p>
            {:else}
              <p
                class="font-FifthHead text-miniSubHead md:text-minSubHead italic"
              >
               {$_("plot-loan.existingDetails.principal_outstanding_label_other")}
                
              </p>
            {/if}
            <p class="font-Paragraph text-leastPara md:text-minParaFont italic">
               {@html $_("plot-loan.existingDetails.principal_outstanding_description")}
             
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
                placeholder="Enter Principal Outstanding "
                class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                bind:value={$applicationData.principalOutstanding}
                on:input={() => {
                  minPOSErrorMsg = false;
                  if ($applicationData.principalOutstanding < 1) {
                    $applicationData.principalOutstanding = null;
                  }

                  $applicationData.approvedBankForSelectedByUser = [];
                  delete $applicationData.remainingTenure;
                  delete $applicationData.existingInterestRate;
                  delete $applicationData.insuranceLoanAmount;
                  delete $applicationData.insuranceDetailsOptions;
                  delete $applicationData.includedCurrentEMIsAmount;
                  $applicationData.banksName = "Select bank name";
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
              >{toWords.convert($applicationData.principalOutstanding)}</span
            >
          {/if}
        </div>
        {#if minPOSErrorMsg}
          <div
            class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
            ></div>

            <p class="font-Paragraph text-leastPara md:text-minParaFont italic">
               {$_("plot-loan.existingDetails.principal_outstanding_error_min")}
           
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

            <p class="font-Paragraph text-leastPara md:text-minParaFont italic">
               {$_("plot-loan.existingDetails.principal_outstanding_error_eligibility")}
             
            </p>
          </div>
        {/if}

        {#if $applicationData.principalOutstanding && !minPOSErrorMsg && !principalOutstandingErrorMsg}
          {#if $applicationData.PlotLoanActivity == "New Loan"}
            <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara lg:text-paraFont">
                   {@html $_("plot-loan.existingDetails.remaining_tenure_label")}
                 
                </p>
                <div class="flex gap-2 relative">
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                   {$_("plot-loan.existingDetails.remaining_tenure_description")}
                    
                  </p>
                </div>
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
                    placeholder=" Enter remaining tenure"
                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.remainingTenure}
                    on:input={() => {
                      if ($applicationData.remainingTenure < 0) {
                        $applicationData.remainingTenure = null;
                      }
                      $applicationData.orignalRemaningTenure =
                        $applicationData.remainingTenure;
                      $applicationData.approvedBankForSelectedByUser = [];
                      delete $applicationData.insuranceLoanAmount;
                      delete $applicationData.insuranceDetailsOptions;
                      delete $applicationData.includedCurrentEMIsAmount;
                      $applicationData.banksName = "Select bank name";
                    }}
                  />
                </div>
              </div>
            </div>

            {#if $applicationData.remainingTenure != null && $applicationData.remainingTenure < 12}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p
                  class="font-Paragraph text-leastPara md:text-minParaFont italic"
                >
                 {$_("plot-loan.existingDetails.remaining_tenure_error_min")}
                  
                </p>
              </div>
            {:else if $applicationData.remainingTenure > 180 && ($applicationData.LoanType == "Plot Loan Only" || $applicationData.LoanType == "Plot + Equity Loan")}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p
                  class="font-Paragraph text-leastPara md:text-minParaFont italic"
                >
                 {$_("plot-loan.existingDetails.remaining_tenure_error_max_plot_loan")}
                 
                </p>
              </div>
            {:else if $applicationData.remainingTenure > 240 && $applicationData.LoanType == "Plot + Construction Loan"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p
                  class="font-Paragraph text-leastPara md:text-minParaFont italic"
                > 
                 {$_("plot-loan.existingDetails.remaining_tenure_error_max_plot_construction")}
                 
                </p>
              </div>
            {:else if $applicationData.remainingTenure > 180 && $applicationData.LoanType == "Construction Loan Only" && $applicationData.runningLoan == "Loan Against Property"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p
                  class="font-Paragraph text-leastPara md:text-minParaFont italic"
                > 
                 {$_("plot-loan.existingDetails.remaining_tenure_error_max_plot_loan")}
                 
                </p>
              </div>
            {:else if $applicationData.remainingTenure > 240 && $applicationData.LoanType == "Construction Loan Only" && $applicationData.runningLoan != "Loan Against Property"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p
                  class="font-Paragraph text-leastPara md:text-minParaFont italic"
                > 
                 {$_("plot-loan.existingDetails.remaining_tenure_error_max_plot_construction")}
                 
                </p>
              </div>
            {/if}
          {/if}
          {#if ($applicationData.remainingTenure <= 420 && $applicationData.remainingTenure >= 12) || $applicationData.PlotLoanActivity == "Balance Transfer"}
            {#if $applicationData.ifPropertyRegistered == "No"}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara lg:text-paraFont">
                     {$_("plot-loan.existingDetails.approved_lenders_label")}
                  
                  </p>
                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    > 
                     {@html $_("plot-loan.existingDetails.approved_lenders_description")}
                    
                    </p>
                  </div>
                </div>
                <BankSelection
                  bind:selectedArray={
                    $applicationData.approvedBankForSelectedByUser
                  }
                />
              </div>
            {/if}

            {#if $applicationData.ifPropertyRegistered == "Yes" || ($applicationData.ifPropertyRegistered == "No" && $applicationData.approvedBankForSelectedByUser)}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara lg:text-paraFont">
                     {$_("plot-loan.existingDetails.current_lender_label")}
                  
                  </p>
                </div>

                <div
                  class="flex font-Paragraph text-leastPara md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                >
                  <select
                    name="banks"
                    bind:value={$applicationData.banksName}
                    id=""
                    class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  >
                    {#each Banks as item, i}
                      <option value={item}>{item}</option>
                    {/each}
                  </select>
                </div>
              </div>
            {/if}

            {#if $applicationData.banksName != "Select bank name" && $applicationData.banksName}
              <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara lg:text-paraFont">
                     {$_("plot-loan.existingDetails.insurance_label")}
                   
                  </p>

                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  > 
                   {@html $_("plot-loan.existingDetails.insurance_description")}
                   
                  </p>
                </div>

                <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                  <Radio
                    groupName="InsurenceDetailsOptions"
                    groupValue="Yes"
                  
                    showValue =  {$_("plot-loan.existingDetails.insurance_option_yes")}
                    groupId="yes"
                    bind:groupVal={$applicationData.insuranceDetailsOptions}
                  />
                  <Radio
                    groupName="InsurenceDetailsOptions"
                    groupValue="No"
                    showValue =  {$_("plot-loan.existingDetails.insurance_option_no")}
                    groupId="no"
                    bind:groupVal={$applicationData.insuranceDetailsOptions}
                    onClick={() =>
                      ($applicationData.insuranceLoanAmount = null)}
                  />
                </div>
              </div>
              {#if $applicationData.insuranceDetailsOptions == "Yes"}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara lg:text-paraFont">
                       {$_("plot-loan.existingDetails.insurance_amount_label")}
                    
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
                        placeholder="Enter insurance loan amount"
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        bind:value={$applicationData.insuranceLoanAmount}
                        on:input={() => {
                          if (
                            !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                              $applicationData.insuranceLoanAmount
                            )
                          ) {
                            $applicationData.insuranceLoanAmount = null;
                          }
                        }}
                      />
                    </div>
                  </div>
                  {#if $applicationData.insuranceLoanAmount}
                    <span class="font-Paragraph text-leastPara pl-[3rem]"
                      >{toWords.convert(
                        $applicationData.insuranceLoanAmount
                      )}</span
                    >
                  {/if}
                </div>
              {/if}
            {/if}
          {/if}
        {/if}

        <div>
          {#if (($applicationData.insuranceDetailsOptions == "Yes" && $applicationData.insuranceLoanAmount) || $applicationData.insuranceDetailsOptions == "No") && $applicationData.banksName != "Select bank name" && !minPOSErrorMsg && !principalOutstandingErrorMsg}
            <PlotNavigationButton bind:loaderValue />
          {:else}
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
                }}> {$_("back_btn")} </button
              >
              <!-- </div> -->
            </div>
          {/if}
        </div>
      </div>
    {/if}
    <!-- </div> -->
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
