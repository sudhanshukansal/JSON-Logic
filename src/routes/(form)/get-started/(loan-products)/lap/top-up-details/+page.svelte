<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import NavigationButton from "$lib/components/NavigationButton.svelte";

  import Radio from "$lib/components/Radio.svelte";
  import { onMount } from "svelte";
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

  const toWords = new ToWords();

  let TenureOptions = 0;
  let topUpTenure = 1;
  let requiredLoanAmount = 0;
  let maxLoanAmount = 0;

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
      }
    } catch (error) {}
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
        tempMortgageYear > 0 ? tempMortgageYear : 0;
    }
  });
  $: {
    if (dataOfObject) {
      $applicationData.BankCardData = dataOfObject.data?.BankCardData;
      $applicationData.idealEligibility = dataOfObject.data?.BankCardData;
      TenureOptions = dataOfObject.data?.TenureOptions;
      maxLoanAmount = dataOfObject.data?.highestPossibleLoanAmount;
      if (TenureOptions > 15) {
        topUpTenure = 15;
      } else {
        topUpTenure = TenureOptions;
      }
      $applicationData.applicantsEligibilityData =
        dataOfObject.data?.applicantsEligibilityData;
      $applicationData.creditScore = dataOfObject.data?.creditScore;
    }
    if ($applicationData.topUpAmount >= 500000) {
      delete $applicationData.topUpError;
    }
  }

  let NoBanks = false;

  let maxTopUPAmountValue = 0;

  $: {
    if (!$applicationData.checkpropCost) {
      $applicationData.checkpropCost = true;
    }
    maxTopUPAmountValue = Math.min(
      $applicationData.propCost * $applicationData.LAPLTV -
        $applicationData.principalOutstanding,
      maxLoanAmount - $applicationData.principalOutstanding
    );

    if (
      $applicationData.propCost * $applicationData.LAPLTV -
        $applicationData.principalOutstanding >=
      500000
    ) {
      delete $applicationData.TopUpIsNotPossibleError;
    }
    if ($applicationData.TopUpIsNotPossibleError == "Yes") {
      delete $applicationData.topupRequired;
      delete $applicationData.mortgageYear;
      delete $applicationData.topUpAmount;
    }

    if ($applicationData.LAPType == "LAP") {
      if (TenureOptions > 15) {
        TenureOptions = 15;
      }
    } else if ($applicationData.LAPType == "Drop-line OverDraft (DOD)") {
      if (TenureOptions > 10) {
        TenureOptions = 10;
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

{#if TenureOptions >= 1 && !loaderValue}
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
              <!-- Your Loan Requirements -->
              {$_("lap.top_up_details.title")}
            </h3>
          </div>

          <div class="flex mt-2 md:mt-[2rem] flex-col gap-2">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subPara lg:text-paraFont">
                <!-- What would you estimate the current value of your property? -->
                {$_("lap.top_up_details.curr_prop_value")}
              </p>

              <p class="font-Paragraph text-leastPara italic">
                <!-- If uncertain, please provide your best estimate. Keep in mind that
              lenders will independently evaluate the market value of your
              property and determine the maximum lending amount accordingly. -->
                {$_("lap.top_up_details.esti_prop_value")}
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
                  class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                      $applicationData.propCost * $applicationData.LAPLTV -
                        $applicationData.principalOutstanding <=
                      500000
                    ) {
                      $applicationData.TopUpIsNotPossibleError = "Yes";
                    }
                  }}
                />
              </div>
            </div>
            {#if $applicationData.propCost}
              <span class="font-Paragraph text-leastPara pl-[2rem]"
                >{toWords.convert($applicationData.propCost)}</span
              >
            {/if}
          </div>

          {#if $applicationData.TopUpIsNotPossibleError == "Yes" && $applicationData.propCost && $applicationData.LoanType != "New Loan"}
            {#if $applicationData.propCost < 2000000}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-leastPara italic">
                  <!-- We do not provide services for the property value less than
                  20,00,000. -->
                  {$_("lap.top_up_details.no_service")}
                </p>
              </div>
            {:else if $applicationData.propCost >= 2000000}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-leastPara italic">
                  <!-- With the given inputs of "principal outstanding" and "current
                property value", lenders will not be able to give you any Top-up
                amount. Your outstanding amount should be less than  -->
                  {$_("lap.top_up_details.not_able_msg_1")}
                  {Math.round(
                    $applicationData.propCost * ($applicationData.LAPLTV - 0.1)
                  ).toLocaleString("en-IN")}
                  <!-- to avail any Top-up with existing bank.
                  <br />
                  <br />
                  We suggest you to check our "Balance Transfer with Top-up" option
                  to fulfill your requirements with some other banks. -->
                  {@html $_("lap.top_up_details.not_able_msg_2")}
                </p>
              </div>
            {/if}
          {/if}

          {#if maxLoanAmount - $applicationData.principalOutstanding > 0 && $applicationData.TopUpIsNotPossibleError != "Yes"}
            {#if $applicationData.LoanType == "Balance Transfer Only" && ($applicationData.sixMonthsPassedAfterRegistry == "Yes" || $applicationData.ifPropertyRegistered == "Yes")}
              <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara lg:text-paraFont">
                    <!-- Do you want any Top-up loan with balance transfer? -->
                    {$_("lap.top_up_details.want_topup_with_bt")}
                  </p>
                </div>
                <div
                  class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="topupRequired"
                    showValue={$_("lap.top_up_details.yes_topup_required")}
                    groupValue="Yes"
                    groupId="topupRequiredY"
                    bind:groupVal={$applicationData.topupRequired}
                    onClick={() => delete $applicationData.topUpAmount}
                  />
                  <Radio
                    groupName="topupRequired"
                    showValue={$_("lap.top_up_details.no_topup_required")}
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
                  class="flex flex-col gap-4 relative mt-[2rem] md:mt-[5rem]"
                >
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara lg:text-paraFont">
                      <!-- Please specify the required Top-up amount ? -->
                      {$_("lap.top_up_details.specify_req_amt")}
                    </p>
                    {#if maxTopUPAmountValue > 1}
                      <p class="font-Paragraph text-leastPara italic">
                        <!-- Based on LTV and property value, you can enter up to -->
                        {$_("lap.top_up_details.req_amt_desc_1")}
                        {Math.floor(maxTopUPAmountValue).toLocaleString(
                          "en-IN"
                        )}
                        <!-- , though the possible top-up may vary with each lender
                        based on their terms and your eligibility. -->
                        {$_("lap.top_up_details.req_amt_desc_2")}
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
                        id="area"
                        placeholder="Enter required top up amount"
                        class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        bind:value={$applicationData.topUpAmount}
                        on:input={() => {
                          delete $applicationData.topUpError;

                          if (
                            $applicationData.topUpAmount >
                            Math.floor(maxTopUPAmountValue)
                          ) {
                            $applicationData.topUpAmount =
                              Math.floor(maxTopUPAmountValue);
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
                    <span class="font-Paragraph text-leastPara pl-[2rem]"
                      >{toWords.convert($applicationData.topUpAmount)}</span
                    >
                  {/if}
                </div>
              </div>
            {/if}
            {#if $applicationData.topUpError == "Yes"}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-leastPara italic">
                  <!-- Lenders do not accept loan applications below 5 lakh . <br />
				 You should try for personal loan / Business loan for such low amount. -->
                  {@html $_("lap.top_up_details.not_accept_below_five_lakh")}
                </p>
              </div>
            {/if}

            {#if ($applicationData.topUpError != "Yes" && $applicationData.ifPropertyRegistered == "Yes" && (($applicationData.topupRequired == "Yes" && $applicationData.LoanType == "Balance Transfer Only") || $applicationData.LoanType != "Balance Transfer Only")) || $applicationData.topupRequired == "No"}
              <div class="flex flex-col gap-4 mt-[2rem]">
                <div class="flex flex-col gap-2">
                  {#if $applicationData.LoanType == "Top-up Only"}
                    <p class="font-FourthHead text-subPara lg:text-paraFont">
                      <!-- What loan term would you prefer with this top-up? -->
                      {$_("lap.top_up_details.term_with_topup")}
                    </p>
                  {:else}
                    <p class="font-FourthHead text-subPara lg:text-paraFont">
                      <!-- What loan term would you prefer with the new lender? -->
                      {$_("lap.top_up_details.term_with_new_lender")}
                    </p>
                  {/if}

                  <p class="font-Paragraph text-leastPara italic">
                    <!-- You can choose a term between 5 and  -->
                    {$_("lap.top_up_details.choose_term_msg_1")}
                    {TenureOptions}
                    <!-- years. A longer term will result in lower monthly payments but
                    higher total interest over time. You can always change your decision
                    later if needed. -->
                    {$_("lap.top_up_details.choose_term_msg_2")}
                  </p>
                </div>
                <div class="w-full relative">
                  <div
                    class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                  >
                    <!-- years -->
                    {$_("lap.top_up_details.years")}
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
            {/if}
          {/if}

          <div>
            {#if $applicationData.LoanType == "Balance Transfer Only" && $applicationData.propCost && $applicationData.ifPropertyRegistered == "Yes" && (($applicationData.topupRequired == "Yes" && $applicationData.topUpAmount >= 500000) || $applicationData.topupRequired == "No")}
              <NavigationButton bind:loaderValue />
            {:else if ($applicationData.LoanType == "Top-up Only" || $applicationData.LoanType == "Balance Transfer With Top-up") && $applicationData.topUpAmount >= 500000}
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
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>

        <div class="flex flex-col w-full gap-4 justify-center">
          <h3
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            <!-- Your Loan Requirements -->
            {$_("lap.top_up_details.title")}
          </h3>
        </div>

        <div class="flex mt-2 md:mt-[2rem] flex-col gap-2">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-subPara lg:text-paraFont">
              <!-- What would you estimate the current value of your property? -->
              {$_("lap.top_up_details.curr_prop_value")}
            </p>

            <p class="font-Paragraph text-subParaFont">
              <!-- If uncertain, please provide your best estimate. Keep in mind that
              lenders will independently evaluate the market value of your
              property and determine the maximum lending amount accordingly. -->
              {$_("lap.top_up_details.esti_prop_value")}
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
                    $applicationData.propCost * $applicationData.LAPLTV -
                      $applicationData.principalOutstanding <=
                    500000
                  ) {
                    $applicationData.TopUpIsNotPossibleError = "Yes";
                  }
                }}
              />
            </div>
          </div>
          {#if $applicationData.propCost}
            <span class="font-Paragraph text-subParaFont px-[3rem]"
              >{toWords.convert($applicationData.propCost)}</span
            >
          {/if}
        </div>

        {#if $applicationData.TopUpIsNotPossibleError == "Yes" && $applicationData.propCost && $applicationData.LoanType != "New Loan"}
          {#if $applicationData.propCost < 2000000}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-minParaFont">
                <!-- We do not provide services for the property value less than
                  20,00,000. -->
                {$_("lap.top_up_details.no_service")}
              </p>
            </div>
          {:else if $applicationData.propCost >= 2000000}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-minParaFont">
                <!-- With the given inputs of "principal outstanding" and "current
                property value", lenders will not be able to give you any Top-up
                amount. Your outstanding amount should be less than  -->
                {$_("lap.top_up_details.not_able_msg_1")}
                {Math.round(
                  $applicationData.propCost * ($applicationData.LAPLTV - 0.1)
                ).toLocaleString("en-IN")}
                <!-- to avail any Top-up with existing bank.
                  <br />
                  <br />
                  We suggest you to check our "Balance Transfer with Top-up" option
                  to fulfill your requirements with some other banks. -->
                {@html $_("lap.top_up_details.not_able_msg_2")}
              </p>
            </div>
          {/if}
        {/if}

        {#if maxLoanAmount - $applicationData.principalOutstanding > 0 && $applicationData.TopUpIsNotPossibleError != "Yes"}
          {#if $applicationData.LoanType == "Balance Transfer Only" && ($applicationData.sixMonthsPassedAfterRegistry == "Yes" || $applicationData.ifPropertyRegistered == "Yes")}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Do you want any Top-up loan with balance transfer? -->
                  {$_("lap.top_up_details.want_topup_with_bt")}
                </p>
              </div>
              <div
                class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
              >
                <Radio
                  groupName="topupRequired"
                  showValue={$_("lap.top_up_details.yes_topup_required")}
                  groupValue="Yes"
                  groupId="topupRequiredY"
                  bind:groupVal={$applicationData.topupRequired}
                  onClick={() => delete $applicationData.topUpAmount}
                />
                <Radio
                  groupName="topupRequired"
                  showValue={$_("lap.top_up_details.no_topup_required")}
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
              <div class="flex flex-col gap-4 relative mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- Please specify the required Top-up amount ? -->
                    {$_("lap.top_up_details.specify_req_amt")}
                  </p>
                  {#if maxTopUPAmountValue > 1}
                    <p class="font-Paragraph text-subParaFont">
                      <!-- Based on LTV and property value, you can enter up to -->
                      {$_("lap.top_up_details.req_amt_desc_1")}

                      {Math.floor(maxTopUPAmountValue).toLocaleString(
                        "en-IN"
                      )}<!-- , though the possible top-up may vary with each lender
					  based on their terms and your eligibility. -->
                      {$_("lap.top_up_details.req_amt_desc_2")}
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
                      id="area"
                      placeholder="Enter required top up amount"
                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.topUpAmount}
                      on:input={() => {
                        delete $applicationData.topUpError;

                        if (
                          $applicationData.topUpAmount >
                          Math.floor(maxTopUPAmountValue)
                        ) {
                          $applicationData.topUpAmount =
                            Math.floor(maxTopUPAmountValue);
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
                  <span class="font-Paragraph text-subParaFont px-[3rem]"
                    >{toWords.convert($applicationData.topUpAmount)}</span
                  >
                {/if}
              </div>
            </div>
          {/if}
          {#if $applicationData.topUpError == "Yes"}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-minParaFont">
                <!-- Lenders do not accept loan applications below 5 lakh . <br />
				 You should try for personal loan / Business loan for such low amount. -->
                {@html $_("lap.top_up_details.not_accept_below_five_lakh")}
              </p>
            </div>
          {/if}

          {#if ($applicationData.topUpError != "Yes" && $applicationData.ifPropertyRegistered == "Yes" && (($applicationData.topupRequired == "Yes" && $applicationData.LoanType == "Balance Transfer Only") || $applicationData.LoanType != "Balance Transfer Only")) || $applicationData.topupRequired == "No"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                {#if $applicationData.LoanType == "Top-up Only"}
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- What loan term would you prefer with this top-up? -->
                    {$_("lap.top_up_details.term_with_topup")}
                  </p>
                {:else}
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- What loan term would you prefer with the new lender? -->
                    {$_("lap.top_up_details.term_with_new_lender")}
                  </p>
                {/if}

                <p class="font-Paragraph text-subParaFont">
                  <!-- You can choose a term between 5 and  -->
                  {$_("lap.top_up_details.choose_term_msg_1")}
                  {TenureOptions}
                  <!-- years. A longer term will result in lower monthly payments but
                  higher total interest over time. You can always change your decision
                  later if needed. -->
                  {$_("lap.top_up_details.choose_term_msg_2")}
                </p>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md"
                >
                  <!-- years -->
                  {$_("lap.top_up_details.years")}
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
          {/if}
        {/if}

        <div>
          {#if $applicationData.LoanType == "Balance Transfer Only" && $applicationData.propCost && $applicationData.ifPropertyRegistered == "Yes" && (($applicationData.topupRequired == "Yes" && $applicationData.topUpAmount >= 500000) || $applicationData.topupRequired == "No")}
            <NavigationButton bind:loaderValue />
          {:else if ($applicationData.LoanType == "Top-up Only" || $applicationData.LoanType == "Balance Transfer With Top-up") && $applicationData.topUpAmount >= 500000}
            <NavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
              <button
                type="button"
                id="backBtn"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                on:click={() => {
                  history.back();
                }}
              >
                {$_("back_btn")}</button
              >
            </div>
          {/if}
        </div>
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
