<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { onMount } from "svelte";
  import Radio from "$lib/components/Radio.svelte";
  import Loader from "$lib/components/Loader.svelte";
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

  const regexPatternForDealValue = /^(0*[1-9]\d{0,10}|9000000000)$/;
  const toWords = new ToWords();
  let validatedList: any;
  let requireDownPayment: number;
  let requiredPropertyValue;
  let TenureOptions = 0;
  let topUpTenure = 1;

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
    let tempmortgageYear = 0;
    let temptopUpTenure = 0;
    if ($applicationData.mortgageYear) {
      tempmortgageYear = $applicationData.mortgageYear;
      temptopUpTenure = $applicationData.topUpTenure;
      delete $applicationData.mortgageYear;
    }
    if ($applicationData) {
      callApi();

      if (!$applicationData.mortgageYear) {
        $applicationData.mortgageYear =
          tempmortgageYear > 0 ? tempmortgageYear : 5;
      }
      if ($applicationData.topUpTenure) {
        $applicationData.topUpTenure =
          temptopUpTenure > 0 ? temptopUpTenure : 1;
      }
    }
  });
  let higestLoanEligiblity = 0;
  $: {
    if (dataOfObject) {
      // $applicationData = data;
      $applicationData.BankCardData = dataOfObject.data?.BankCardData;
      $applicationData.idealEligibility = dataOfObject.data?.BankCardData;
      TenureOptions = dataOfObject.data?.TenureOptions;
      if (TenureOptions > 15) {
        topUpTenure = 15;
      } else {
        topUpTenure = TenureOptions;
      }
      if (
        $applicationData.mortgageYear &&
        topUpTenure <= $applicationData.mortgageYear
      ) {
        topUpTenure = topUpTenure;
      } else {
        if ($applicationData.LoanType != "Top-up Only") {
          topUpTenure = $applicationData.mortgageYear;
        }
      }

      higestLoanEligiblity = dataOfObject.data?.highestPossibleLoanAmount;
      $applicationData.applicantsEligibilityData =
        dataOfObject.data?.applicantsEligibilityData;
      $applicationData.creditScore = dataOfObject.data?.creditScore;
    }
  }

  let maxLoanAmount = 0;
  let requiredLoanAmount = 0;
  let maxTopUpAmount = 0;

  $: {
    if (!$applicationData.checkpropCost) {
      $applicationData.checkpropCost = true;
    }
    if ($applicationData.LoanType == "Top-up Only") {
      if ($applicationData?.propCost) {
        maxLoanAmount = $applicationData.propCost * 0.75;
      }
    }

    if ($applicationData.LoanType != "Top-up Only") {
      if ($applicationData.propCost <= 3333333) {
        maxLoanAmount = $applicationData.propCost * 0.9;
      } else if (
        $applicationData.propCost > 3333333 &&
        $applicationData.propCost <= 9375000
      ) {
        maxLoanAmount = $applicationData.propCost * 0.8;
      } else {
        maxLoanAmount = $applicationData.propCost * 0.75;
      }
    }
    maxTopUpAmount = Math.min(
      maxLoanAmount - $applicationData.principalOutstanding,
      higestLoanEligiblity - $applicationData.principalOutstanding
    );

    if ($applicationData.topUpAmount) {
      requiredLoanAmount =
        $applicationData.topUpAmount + $applicationData.principalOutstanding;
      $applicationData.demandPendingAmount = 0;
    } else if (
      $applicationData.demandPendingAmount &&
      $applicationData?.disbursedmentFuture == "Yes"
    ) {
      requiredLoanAmount =
        $applicationData.demandPendingAmount +
        $applicationData.principalOutstanding;
      $applicationData.topUpAmount = 0;
    } else {
      requiredLoanAmount = $applicationData.principalOutstanding;
    }

    if ($applicationData?.iagree) {
      $applicationData.remainingTenure = $applicationData.topUpTenure * 12;
    } else {
      $applicationData.remainingTenure = $applicationData.orignalRemaningTenure;
    }

    if (
      $applicationData.principalOutstanding <
      $applicationData.propCost * 0.7
    ) {
      delete $applicationData.TopUpIsNotPossibleError;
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
  {#if TenureOptions >= 1}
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
            <h2 class="font-FirstHead text-title">
              <!-- Your Loan Requirements -->
              {$_("home-loan.top-up-details.title")}
            </h2>

            <div class="flex mt-[1rem] md:mt-[2rem] flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  <!-- What would you estimate the current value of your property? -->
                  {$_("home-loan.top-up-details.what_is_property_value")}
                </p>

                <p class="font-Paragraph text-leastPara">
                  <!-- If uncertain, please provide your best estimate. Keep in mind
                  that lenders will independently evaluate the market value of
                  your property and determine the maximum lending amount
                  accordingly. -->
                  {$_("home-loan.top-up-details.property_value_desc")}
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
                    placeholder="Property market value"
                    class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.propCost}
                    on:focus={() => {
                      delete $applicationData.TopUpIsNotPossibleError;
                      delete $applicationData.topUpAmount;
                      delete $applicationData.topUpError;
                    }}
                    on:input={() => {
                      if (
                        !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                          $applicationData.propCost
                        )
                      ) {
                        $applicationData.propCost = null;
                      }
                    }}
                    on:blur={() => {
                      if (
                        maxLoanAmount - $applicationData.principalOutstanding <
                        500000
                      ) {
                        $applicationData.TopUpIsNotPossibleError = "Yes";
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

            {#if $applicationData.TopUpIsNotPossibleError == "Yes" && $applicationData.propCost && $applicationData.LoanType != "New Loan"}
              {#if $applicationData.propCost < 2000000}
                <div
                  class="border border-iconColor bg-white rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara">
                    <!-- We do not provide services for the property value less than
                    20,00,000. -->
                    {$_("home-loan.top-up-details.no_service")}
                  </p>
                </div>
              {:else if $applicationData.propCost >= 2000000 && $applicationData.principalOutstanding > Math.floor(maxLoanAmount)}
                <div
                  class="border border-iconColor bg-white rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara">
                    <!-- With the given inputs of "principal outstanding" and
                    "current property value", lenders will not be able to give
                    you any Top-up amount. Your outstanding amount should be
                    less than  -->
                    {$_("home-loan.top-up-details.not_able_msg_1")}
                    {Math.floor(maxLoanAmount - 500000).toLocaleString("en-IN")}
                    <!-- to avail any Top-up with existing bank. -->
                    {$_("home-loan.top-up-details.not_able_msg_2")}
                    {#if $applicationData.LoanType == "Top-up Only"}
                      <br />
                      <br />

                      <!-- We suggest you to check our "Balance Transfer with Top-up"
                      option to fulfill your requirements with some other banks. -->
                      {$_("home-loan.top-up-details.we_suggest_msg")}
                    {/if}
                  </p>
                </div>
              {/if}
            {/if}

            {#if $applicationData.LoanType != "Top-up Only"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    <!-- What loan term would you prefer with the new lender? -->
                    {$_("home-loan.top-up-details.new_loan_term")}
                  </p>

                  <p class="font-Paragraph text-leastPara">
                    <!-- You can choose a term between 5 and -->
                    {$_("home-loan.top-up-details.new_loan_term_desc_1")}
                    {TenureOptions > 25 ? "bank-wise maximum " : TenureOptions}
                    <!-- years.
                    A longer term will result in lower monthly payments but higher
                    total interest over time. You can always change your decision
                    later if needed. -->
                    {$_("home-loan.top-up-details.new_loan_term_desc_2")}
                  </p>
                </div>
                <div class="w-full relative">
                  <div
                    class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-r-md font-Paragraph text-subPara border border-iconColor"
                  >
                    <!-- years -->
                    {$_("home-loan.top-up-details.years")}
                  </div>
                  <div>
                    <select
                      name=""
                      id=""
                      bind:value={$applicationData.mortgageYear}
                      on:change={() => {
                        if (
                          $applicationData.topUpTenure >
                          $applicationData.mortgageYear
                        ) {
                          $applicationData.topUpTenure =
                            $applicationData.mortgageYear;
                        }
                      }}
                      class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      placeholder="Select Your Tenure"
                    >
                      {#if TenureOptions}
                        {#each Array(TenureOptions - (5 - 1)) as item, i}
                          {#if i <= 20}
                            <option value={i + 5}>{i + 5} Years</option>
                          {/if}
                        {/each}
                        {#if TenureOptions > 25}
                          <option value={TenureOptions}>
                            <!-- Bank-wise Max Tenure -->
                            {$_("home-loan.top-up-details.bank_max_tenure")}
                          </option>
                        {/if}
                      {/if}
                    </select>
                  </div>
                </div>
              </div>
            {/if}

            {#if maxLoanAmount - $applicationData.principalOutstanding > 0}
              {#if $applicationData.mortgageYear && $applicationData.LoanType == "Balance Transfer Only" && ($applicationData.sixMonthsPassedAfterRegistry == "Yes" || $applicationData.ifPropertyRegistered == "Yes")}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- Do you want any Top-up loan with balance transfer? -->
                      {$_("home-loan.top-up-details.want_any_topup")}
                    </p>
                  </div>
                  <div
                    class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                  >
                    <Radio
                      groupName="topupRequired"
                      showValue={$_(
                        "home-loan.top-up-details.yes_topup_required"
                      )}
                      groupValue="Yes"
                      groupId="topupRequiredY"
                      bind:groupVal={$applicationData.topupRequired}
                      onClick={() => delete $applicationData.topUpAmount}
                    />
                    <Radio
                      groupName="topupRequired"
                      showValue={$_(
                        "home-loan.top-up-details.no_topup_required"
                      )}
                      groupValue="No"
                      groupId="topupRequiredN"
                      bind:groupVal={$applicationData.topupRequired}
                      onClick={() => {
                        delete $applicationData.topUpAmount;
                        delete $applicationData.topUpError;
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.topupRequired == "Yes" || (($applicationData.LoanType == "Top-up Only" || $applicationData.LoanType == "Balance Transfer With Top-up") && $applicationData.TopUpIsNotPossibleError != "Yes")}
                <div class="relative">
                  <div
                    class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                  >
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        <!-- Please specify the required Top-up amount ? -->
                        {$_("home-loan.top-up-details.specify_amt")}
                      </p>

                      <p class="font-Paragraph text-leastPara">
                        <!-- Based on LTV and property value, you can enter up to  -->
                        {$_("home-loan.top-up-details.based_on_LTV_msg_1")}
                        <span
                          class="font-FifthHead underline underline-offset-4"
                          >{Math.round(maxTopUpAmount).toLocaleString(
                            "en-IN"
                          )}</span
                        >

                        <!-- though the possible top-up may vary with each lender
                        based on their terms and your eligibility. -->
                        {$_("home-loan.top-up-details.based_on_LTV_msg_2")}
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
                          placeholder="Enter required top up amount"
                          class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.topUpAmount}
                          on:input={() => {
                            delete $applicationData.topUpError;

                            if (
                              $applicationData.topUpAmount >
                              Math.floor(maxTopUpAmount)
                            ) {
                              $applicationData.topUpAmount =
                                Math.floor(maxTopUpAmount);
                            }
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.topUpAmount
                              )
                            ) {
                              delete $applicationData.topUpAmount;
                            }
                          }}
                          on:blur={() => {
                            if ($applicationData.topUpAmount < 500000) {
                              $applicationData.topUpError = "Yes";
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.topUpAmount}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert($applicationData.topUpAmount)}</span
                      >
                    {/if}
                  </div>
                </div>
              {/if}
              {#if $applicationData.topUpError == "Yes" && $applicationData.topUpTenure && ($applicationData.LoanType == "Top-up Only" || $applicationData.LoanType == "Balance Transfer With Top-up")}
                <div
                  class="border border-iconColor bg-white rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara">
                    <!-- Lenders do not accept loan applications below 5 lakh . <br
                    />
                    You should try for personal loan / Business loan for such low
                    amount. -->
                    {@html $_("home-loan.top-up-details.lenders_not_accept")}
                  </p>
                </div>
              {/if}

              {#if requiredLoanAmount > 100000 && $applicationData.topUpAmount && $applicationData.ifPropertyRegistered == "Yes"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- How long would you like your Top-up loan term to be? -->
                      {$_("home-loan.top-up-details.topup_loan_term")}
                    </p>
                    <p class="font-Paragraph text-leastPara">
                      {#if $applicationData.LoanType == "Top-up Only"}
                        <!-- Term can be anywhere from 1 to  -->
                        {$_("home-loan.top-up-details.term_by_bank_1")}
                        {topUpTenure}
                        <!-- years. -->
                        {$_("home-loan.top-up-details.term_by_bank_2")}
                      {:else if $applicationData.mortgageYear > 15}
                        <!-- Term between 1 year and the maximum allowed by the bank -->
                        {$_("home-loan.top-up-details.term_by_bank_3")}
                      {:else}
                        <!-- Term can be anywhere from 1 to  -->
                        {$_(
                          "home-loan.top-up-details.term_by_bank_1"
                        )}{$applicationData.mortgageYear}
                        <!-- years. -->
                        {$_("home-loan.top-up-details.term_by_bank_2")}
                      {/if}
                    </p>
                  </div>
                  <div class="w-full relative">
                    <div
                      class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-r-md font-Paragraph text-subPara border border-iconColor"
                    >
                      <!-- years -->
                      {$_("home-loan.top-up-details.years")}
                    </div>
                    <div>
                      {#if $applicationData.LoanType == "Top-up Only"}
                        <select
                          name=""
                          id=""
                          bind:value={$applicationData.mortgageYear}
                          on:change={() => {
                            delete $applicationData.iagree;
                          }}
                          class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          placeholder="Select Your Tenure"
                        >
                          {#if TenureOptions}
                            {#each Array(topUpTenure) as item, i}
                              <option value={i + 1}>{i + 1} Years</option>
                            {/each}
                          {/if}
                        </select>
                      {:else}
                        <select
                          name=""
                          id=""
                          bind:value={$applicationData.topUpTenure}
                          on:change={() => {
                            delete $applicationData.iagree;
                          }}
                          class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          placeholder="Select Your Tenure"
                        >
                          {#if $applicationData.mortgageYear >= 15}
                            {#each Array(topUpTenure) as item, i}
                              <option value={i + 1}>{i + 1} Years</option>
                            {/each}
                            {#if topUpTenure == 15}
                              <option value="maxTopUpTenure">
                                <!-- Bank-wise Max Tenure -->
                                {$_(
                                  "home-loan.top-up-details.bank_max_tenure"
                                )}</option
                              >
                            {/if}
                          {:else}
                            {#each Array($applicationData.mortgageYear) as item, i}
                              <option value={i + 1}>{i + 1} Years</option>
                            {/each}
                          {/if}
                        </select>
                      {/if}
                    </div>
                  </div>
                </div>
              {/if}
              {#if $applicationData.topUpTenure * 12 > $applicationData.orignalRemaningTenure && $applicationData.LoanType == "Top-Up Only"}
                <div
                  class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara">
                    <!-- <span class="font-bold"
                      >Your top-up loan duration cannot exceed your current home
                      loan's remaining tenure.</span
                    > <br /> <br />Hence you have 2 options : -->
                    {@html $_("home-loan.top-up-details.can_not_exceed")} <br />
                  </p>
                  <ol class="font-Paragraph text-leastPara">
                    <li>
                      <!-- Your lender will increase the home loan tenure to match it
                      with your chosen top-up loan duration. -->
                      {$_("home-loan.top-up-details.will_increase_HL_tenure")}
                    </li>
                    <br />
                    <li>
                      <!-- You should keep the top-up loan tenure equal to or shorter
                      than your remaining home loan tenure -->
                      {$_("home-loan.top-up-details.tenure_shorter_to_HL")}
                    </li>
                  </ol>
                  <br /><br />
                  <p class="font-Paragraph text-leastPara">
                    <!-- We pick the number you enter, hence please adjust your
                    previous answer accordingly. -->
                    {$_("home-loan.top-up-details.pick_num_you_enter")}
                  </p>
                  <div class=" float-right">
                    <label
                      for="PropertyApplicantMessageShown"
                      class="flex items-center gap-2 mt-2"
                    >
                      <input
                        id="PropertyApplicantMessageShown"
                        type="checkbox"
                        bind:checked={$applicationData.iagree}
                      />
                      <p class="font-Paragraph text-leastPara">
                        <!-- I understand -->
                        {$_("home-loan.top-up-details.understand_checkbox")}
                      </p>
                    </label>
                  </div>
                  <br />
                </div>
              {/if}
            {/if}

            {#if $applicationData.disbursedmentFuture == "Yes"}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    <!-- What is the total amount pending towards the builder? -->
                    {$_("home-loan.top-up-details.total_amt")}
                  </p>

                  <p class="font-Paragraph text-leastPara">
                    <!-- Please provide the total amount for both, the already due
                    (if any) and upcoming demands. -->
                    {$_("home-loan.top-up-details.provide_total_amt")}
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
                      placeholder="Enter demand amount "
                      class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.demandPendingAmount}
                      on:keyup={() => {
                        if (
                          !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                            $applicationData.demandPendingAmount
                          )
                        ) {
                          $applicationData.demandPendingAmount = null;
                        }
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.demandPendingAmount}
                  <span class="font-Paragraph text-leastPara pl-[3rem]"
                    >{toWords.convert(
                      $applicationData.demandPendingAmount
                    )}</span
                  >
                {/if}
                {#if $applicationData.demandPendingAmount > maxLoanAmount - $applicationData.principalOutstanding && $applicationData.demandPendingAmount}
                  <div
                    class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <p class="font-Paragraph text-leastPara">
                      <!-- Number seems wrong !. <br />
                      Pending amount should'nt exceed  -->
                      {@html $_("home-loan.top-up-details.wrong_num_msg")}
                      {(
                        maxLoanAmount - $applicationData.principalOutstanding
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                {/if}
              </div>
            {/if}

            <div>
              {#if $applicationData.propCost && $applicationData.ifPropertyRegistered == "Yes" && (($applicationData.topupRequired == "Yes" && $applicationData.topUpAmount) || $applicationData.topupRequired == "No")}
                <NavigationButton bind:loaderValue />
              {:else if $applicationData.propCost && ($applicationData.ifPropertyRegistered == "No" || ($applicationData.disbursedmentFuture == "Yes" && $applicationData.demandPendingAmount))}
                <NavigationButton bind:loaderValue />
              {:else if $applicationData.LoanType == "Top-up Only" && $applicationData.topUpAmount >= 500000}
                <NavigationButton bind:loaderValue />
              {:else if $applicationData.LoanType == "Balance Transfer With Top-up" && $applicationData.propCost && $applicationData.ifPropertyRegistered == "Yes" && $applicationData.topUpAmount >= 500000}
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

        <div
          class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]"
        >
          <div class="absolute right-[2rem] top-4 w-full">
            <FormLogo />
          </div>
          <div class="flex flex-col gap-2 flex-start w-full">
            <h2 class="font-FirstHead text-minSubHead md:text-headFont">
              <!-- Your Loan Requirements -->
              {$_("home-loan.top-up-details.title")}
            </h2>

            <div class="flex mt-[2rem] flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- What would you estimate the current value of your property? -->
                  {$_("home-loan.top-up-details.what_is_property_value")}
                </p>

                <p class="font-Paragraph text-minParaFont">
                  <!-- If uncertain, please provide your best estimate. Keep in mind
                  that lenders will independently evaluate the market value of
                  your property and determine the maximum lending amount
                  accordingly. -->
                  {$_("home-loan.top-up-details.property_value_desc")}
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
                    placeholder="Property market value"
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.propCost}
                    on:focus={() => {
                      delete $applicationData.TopUpIsNotPossibleError;
                      delete $applicationData.topUpAmount;
                      delete $applicationData.topUpError;
                    }}
                    on:input={() => {
                      if (
                        !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                          $applicationData.propCost
                        )
                      ) {
                        $applicationData.propCost = null;
                      }
                    }}
                    on:blur={() => {
                      if (
                        maxLoanAmount - $applicationData.principalOutstanding <
                        500000
                      ) {
                        $applicationData.TopUpIsNotPossibleError = "Yes";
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

            {#if $applicationData.TopUpIsNotPossibleError == "Yes" && $applicationData.propCost && $applicationData.LoanType != "New Loan"}
              {#if $applicationData.propCost < 2000000}
                <div
                  class="border border-iconColor bg-white rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-minParaFont">
                    <!-- We do not provide services for the property value less than
                    20,00,000. -->
                    {$_("home-loan.top-up-details.no_service")}
                  </p>
                </div>
              {:else if $applicationData.propCost >= 2000000 && $applicationData.principalOutstanding > Math.floor(maxLoanAmount)}
                <div
                  class="border border-iconColor bg-white rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-minParaFont">
                    <!-- With the given inputs of "principal outstanding" and
                    "current property value", lenders will not be able to give
                    you any Top-up amount. Your outstanding amount should be
                    less than  -->
                    {$_("home-loan.top-up-details.not_able_msg_1")}
                    {Math.floor(maxLoanAmount - 500000).toLocaleString("en-IN")}
                    <!-- to avail any Top-up with existing bank. -->
                    {$_("home-loan.top-up-details.not_able_msg_2")}
                    {#if $applicationData.LoanType == "Top-up Only"}
                      <br />
                      <br />

                      <!-- We suggest you to check our "Balance Transfer with Top-up"
                      option to fulfill your requirements with some other banks. -->
                      {$_("home-loan.top-up-details.we_suggest_msg")}
                    {/if}
                  </p>
                </div>
              {/if}
            {/if}

            {#if $applicationData.LoanType != "Top-up Only"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- What loan term would you prefer with the new lender? -->
                    {$_("home-loan.top-up-details.new_loan_term")}
                  </p>

                  <p class="font-Paragraph text-minParaFont">
                    <!-- You can choose a term between 5 and -->
                    {$_("home-loan.top-up-details.new_loan_term_desc_1")}
                    {TenureOptions > 25 ? "bank-wise maximum " : TenureOptions}
                    <!-- years.
                    A longer term will result in lower monthly payments but higher
                    total interest over time. You can always change your decision
                    later if needed. -->
                    {$_("home-loan.top-up-details.new_loan_term_desc_2")}
                  </p>
                </div>
                <div class="w-full relative">
                  <div
                    class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-r-md font-Paragraph text-minParaFont md:text-subParaFont border border-iconColor"
                  >
                    <!-- years -->
                    {$_("home-loan.top-up-details.years")}
                  </div>
                  <div>
                    <select
                      name=""
                      id=""
                      bind:value={$applicationData.mortgageYear}
                      on:change={() => {
                        if (
                          $applicationData.topUpTenure >
                          $applicationData.mortgageYear
                        ) {
                          $applicationData.topUpTenure =
                            $applicationData.mortgageYear;
                        }
                      }}
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      placeholder="Select Your Tenure"
                    >
                      {#if TenureOptions}
                        {#each Array(TenureOptions - (5 - 1)) as item, i}
                          {#if i <= 20}
                            <option value={i + 5}>{i + 5} Years</option>
                          {/if}
                        {/each}
                        {#if TenureOptions > 25}
                          <option value={TenureOptions}>
                            <!-- Bank-wise Max Tenure -->
                            {$_("home-loan.top-up-details.bank_max_tenure")}
                          </option>
                        {/if}
                      {/if}
                    </select>
                  </div>
                </div>
              </div>
            {/if}

            {#if maxLoanAmount - $applicationData.principalOutstanding > 0}
              {#if $applicationData.mortgageYear && $applicationData.LoanType == "Balance Transfer Only" && ($applicationData.sixMonthsPassedAfterRegistry == "Yes" || $applicationData.ifPropertyRegistered == "Yes")}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- Do you want any Top-up loan with balance transfer? -->
                      {$_("home-loan.top-up-details.want_any_topup")}
                    </p>
                  </div>
                  <div
                    class="flex md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                  >
                    <Radio
                      groupName="topupRequired"
                      showValue={$_(
                        "home-loan.top-up-details.yes_topup_required"
                      )}
                      groupValue="Yes"
                      groupId="topupRequiredY"
                      bind:groupVal={$applicationData.topupRequired}
                      onClick={() => delete $applicationData.topUpAmount}
                    />
                    <Radio
                      groupName="topupRequired"
                      showValue={$_(
                        "home-loan.top-up-details.no_topup_required"
                      )}
                      groupValue="No"
                      groupId="topupRequiredN"
                      bind:groupVal={$applicationData.topupRequired}
                      onClick={() => {
                        delete $applicationData.topUpAmount;
                        delete $applicationData.topUpError;
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.topupRequired == "Yes" || (($applicationData.LoanType == "Top-up Only" || $applicationData.LoanType == "Balance Transfer With Top-up") && $applicationData.TopUpIsNotPossibleError != "Yes")}
                <div class="relative">
                  <div
                    class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]"
                  >
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                        <!-- Please specify the required Top-up amount ? -->
                        {$_("home-loan.top-up-details.specify_amt")}
                      </p>

                      <p class="font-Paragraph text-minParaFont">
                        <!-- Based on LTV and property value, you can enter up to  -->
                        {$_("home-loan.top-up-details.based_on_LTV_msg_1")}
                        {Math.round(maxTopUpAmount).toLocaleString("en-IN")}

                        <!-- though the possible top-up may vary with each lender
                        based on their terms and your eligibility. -->
                        {$_("home-loan.top-up-details.based_on_LTV_msg_2")}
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
                          placeholder="Enter required top up amount"
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.topUpAmount}
                          on:input={() => {
                            delete $applicationData.topUpError;

                            if (
                              $applicationData.topUpAmount >
                              Math.floor(maxTopUpAmount)
                            ) {
                              $applicationData.topUpAmount =
                                Math.floor(maxTopUpAmount);
                            }
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.topUpAmount
                              )
                            ) {
                              delete $applicationData.topUpAmount;
                            }
                          }}
                          on:blur={() => {
                            if ($applicationData.topUpAmount < 500000) {
                              $applicationData.topUpError = "Yes";
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.topUpAmount}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
                        >{toWords.convert($applicationData.topUpAmount)}</span
                      >
                    {/if}
                  </div>
                </div>
              {/if}
              {#if $applicationData.topUpError == "Yes" && $applicationData.topUpTenure && ($applicationData.LoanType == "Top-up Only" || $applicationData.LoanType == "Balance Transfer With Top-up")}
                <div
                  class="border border-iconColor bg-white rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-minParaFont">
                    <!-- Lenders do not accept loan applications below 5 lakh . <br
                    />
                    You should try for personal loan / Business loan for such low
                    amount. -->
                    {@html $_("home-loan.top-up-details.lenders_not_accept")}
                  </p>
                </div>
              {/if}

              {#if requiredLoanAmount > 100000 && $applicationData.topUpAmount && $applicationData.ifPropertyRegistered == "Yes"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- How long would you like your Top-up loan term to be? -->
                      {$_("home-loan.top-up-details.topup_loan_term")}
                    </p>
                    <p class="font-Paragraph text-minParaFont">
                      {#if $applicationData.LoanType == "Top-up Only"}
                        <!-- Term can be anywhere from 1 to  -->
                        {$_("home-loan.top-up-details.term_by_bank_1")}
                        {topUpTenure}
                        <!-- years. -->
                        {$_("home-loan.top-up-details.term_by_bank_2")}
                      {:else if $applicationData.mortgageYear > 15}
                        <!-- Term between 1 year and the maximum allowed by the bank -->
                        {$_("home-loan.top-up-details.term_by_bank_3")}
                      {:else}
                        <!-- Term can be anywhere from 1 to  -->
                        {$_("home-loan.top-up-details.term_by_bank_1")}
                        {$applicationData.mortgageYear}
                        <!-- years. -->
                        {$_("home-loan.top-up-details.term_by_bank_2")}
                      {/if}
                    </p>
                  </div>
                  <div class="w-full relative">
                    <div
                      class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-r-md font-Paragraph text-minParaFont md:text-subParaFont border border-iconColor"
                    >
                      <!-- years -->
                      {$_("home-loan.top-up-details.years")}
                    </div>
                    <div>
                      {#if $applicationData.LoanType == "Top-up Only"}
                        <select
                          name=""
                          id=""
                          bind:value={$applicationData.mortgageYear}
                          on:change={() => {
                            delete $applicationData.iagree;
                          }}
                          class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          placeholder="Select Your Tenure"
                        >
                          {#if TenureOptions}
                            {#each Array(topUpTenure) as item, i}
                              <option value={i + 1}>{i + 1} Years</option>
                            {/each}
                          {/if}
                        </select>
                      {:else}
                        <select
                          name=""
                          id=""
                          bind:value={$applicationData.topUpTenure}
                          on:change={() => {
                            delete $applicationData.iagree;
                          }}
                          class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          placeholder="Select Your Tenure"
                        >
                          {#if $applicationData.mortgageYear >= 15}
                            {#each Array(topUpTenure) as item, i}
                              <option value={i + 1}>{i + 1} Years</option>
                            {/each}
                            {#if topUpTenure == 15}
                              <option value="maxTopUpTenure">
                                <!-- Bank-wise Max Tenure -->
                                {$_(
                                  "home-loan.top-up-details.bank_max_tenure"
                                )}</option
                              >
                            {/if}
                          {:else}
                            {#each Array($applicationData.mortgageYear) as item, i}
                              <option value={i + 1}>{i + 1} Years</option>
                            {/each}
                          {/if}
                        </select>
                      {/if}
                    </div>
                  </div>
                </div>
              {/if}
              {#if $applicationData.topUpTenure * 12 > $applicationData.orignalRemaningTenure && $applicationData.LoanType == "Top-Up Only"}
                <div
                  class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-minParaFont">
                    <!-- <span class="font-bold"
                      >Your top-up loan duration cannot exceed your current home
                      loan's remaining tenure.</span
                    > <br /> <br />Hence you have 2 options : -->
                    {@html $_("home-loan.top-up-details.can_not_exceed")}
                    <br />
                  </p>
                  <ol class="font-Paragraph text-minParaFont">
                    <li>
                      <!-- Your lender will increase the home loan tenure to match it
                      with your chosen top-up loan duration. -->
                      {$_("home-loan.top-up-details.will_increase_HL_tenure")}
                    </li>
                    <br />
                    <li>
                      <!-- You should keep the top-up loan tenure equal to or shorter
                      than your remaining home loan tenure -->
                      {$_("home-loan.top-up-details.tenure_shorter_to_HL")}
                    </li>
                  </ol>
                  <br /><br />
                  <p class="font-Paragraph text-minParaFont">
                    <!-- We pick the number you enter, hence please adjust your
                    previous answer accordingly. -->
                    {$_("home-loan.top-up-details.pick_num_you_enter")}
                  </p>
                  <div class=" float-right">
                    <label
                      for="PropertyApplicantMessageShown"
                      class="flex items-center gap-2 mt-2"
                    >
                      <input
                        id="PropertyApplicantMessageShown"
                        type="checkbox"
                        bind:checked={$applicationData.iagree}
                      />
                      <p class="font-Paragraph text-minParaFont">
                        <!-- I understand -->
                        {$_("home-loan.top-up-details.understand_checkbox")}
                      </p>
                    </label>
                  </div>

                  <br />
                </div>
              {/if}
            {/if}

            {#if $applicationData.disbursedmentFuture == "Yes"}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- What is the total amount pending towards the builder? -->
                    {$_("home-loan.top-up-details.total_amt")}
                  </p>

                  <p class="font-Paragraph text-minParaFont">
                    <!-- Please provide the total amount for both, the already due
                    (if any) and upcoming demands. -->
                    {$_("home-loan.top-up-details.provide_total_amt")}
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
                      placeholder="Enter demand amount "
                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.demandPendingAmount}
                      on:keyup={() => {
                        if (
                          !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                            $applicationData.demandPendingAmount
                          )
                        ) {
                          $applicationData.demandPendingAmount = null;
                        }
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.demandPendingAmount}
                  <span class="font-Paragraph text-minParaFont pl-[3rem]"
                    >{toWords.convert(
                      $applicationData.demandPendingAmount
                    )}</span
                  >
                {/if}
                {#if $applicationData.demandPendingAmount > maxLoanAmount - $applicationData.principalOutstanding && $applicationData.demandPendingAmount}
                  <div
                    class="border mt-[1rem] border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <p class="font-Paragraph text-minParaFont">
                      <!-- Number seems wrong !. <br />
                      Pending amount should'nt exceed  -->
                      {@html $_("home-loan.top-up-details.wrong_num_msg")}
                      {(
                        maxLoanAmount - $applicationData.principalOutstanding
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                {/if}
              </div>
            {/if}
            <!-- btn  -->
            <div>
              {#if $applicationData.propCost && $applicationData.ifPropertyRegistered == "Yes" && (($applicationData.topupRequired == "Yes" && $applicationData.topUpAmount) || $applicationData.topupRequired == "No")}
                <NavigationButton bind:loaderValue />
              {:else if $applicationData.propCost && ($applicationData.ifPropertyRegistered == "No" || ($applicationData.disbursedmentFuture == "Yes" && $applicationData.demandPendingAmount))}
                <NavigationButton bind:loaderValue />
              {:else if $applicationData.LoanType == "Top-up Only" && $applicationData.topUpAmount >= 500000}
                <NavigationButton bind:loaderValue />
              {:else if $applicationData.LoanType == "Balance Transfer With Top-up" && $applicationData.propCost && $applicationData.ifPropertyRegistered == "Yes" && $applicationData.topUpAmount >= 500000}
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
      {/if}
    </section>
  {:else}
    <Loader />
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
</style>
