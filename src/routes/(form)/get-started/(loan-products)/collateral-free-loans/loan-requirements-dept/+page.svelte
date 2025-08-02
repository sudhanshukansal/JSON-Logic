<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { _ } from "svelte-i18n";

  import AlertModal from "$lib/components/AlertModal.svelte";
  const toWords = new ToWords();
  let highestPossibleLoanAmount = 0;
  let TenureOptions = 5;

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

  $: {
    if ($applicationData) {
      $applicationData.pageName = "existingLoanInformation";
    }
  }

  let dataOfObject: any;
  async function callApi() {
    loaderValue = true;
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
        loaderValue = false;
      } else {
      }
    } catch (error) {
      ////console.log('Error:');
    }
  }

  onMount(() => {
    callApi();
  });

  $: {
    if (dataOfObject) {
      TenureOptions = dataOfObject.data.TenureOptions;
      if (TenureOptions > 0 && $applicationData?.LoanName) {
        loaderValue = false;
      }
      highestPossibleLoanAmount = dataOfObject.data?.highestPossibleLoanAmount;
      highestPossibleLoanAmount =
        highestPossibleLoanAmount - $applicationData.principalOutstanding;

      if (!$applicationData.mortgageYear) {
        $applicationData.mortgageYear = TenureOptions;
      }
    }
  }

  onMount(() => {
    if ($applicationData.LoanActivity == "Yes" && highestPossibleLoanAmount) {
      if ($applicationData.topUpAmount > highestPossibleLoanAmount) {
        delete $applicationData.topUpAmount;
      }
    }
  });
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

{#if !loaderValue && TenureOptions}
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
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-title">
              {$_("collateral_loan_requirements_dept.loan_requirement")}
            </h3>
          </div>
          <div class="flex flex-col gap-4 mt-2">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subPara">
                {$_("collateral_loan_requirements_dept.how_long_would_be")}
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
                {$_(
                  "collateral_loan_requirements_dept.how_long_would_be_years"
                )}
              </div>
              <div>
                <select
                  name=""
                  id=""
                  bind:value={$applicationData.mortgageYear}
                  class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  placeholder="Select Your Tenure"
                  on:change={() => {
                    loaderValue = true;
                    callApi();
                    delete $applicationData.topUpAmount;
                  }}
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
                  {$_("collateral_loan_requirements_dept.additional_funding")}
                </p>
              </div>
              <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                <Radio
                  groupName="LoanActivity"
                  groupValue="Yes"
                  showValue={$_(
                    "collateral_loan_requirements_dept.additional_funding_yes"
                  )}
                  groupId="LoanActivityYes"
                  bind:groupVal={$applicationData.LoanActivity}
                />

                <Radio
                  groupName="LoanActivity"
                  groupValue="No"
                  showValue={$_(
                    "collateral_loan_requirements_dept.additional_funding_no"
                  )}
                  groupId="LoanActivityNo"
                  bind:groupVal={$applicationData.LoanActivity}
                  onChange={() => {
                    delete $applicationData.topUpAmount;
                  }}
                />
              </div>
            </div>
          {/if}
          {#if $applicationData.LoanActivity == "Yes" && highestPossibleLoanAmount >= 100000}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {$_(
                      "collateral_loan_requirements_dept.additional_funding_yes_desire_amount"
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
                    bind:value={$applicationData.topUpAmount}
                    on:input={() => {
                      if ($applicationData.topUpAmount < 0) {
                        $applicationData.topUpAmount = undefined;
                      } else if (
                        $applicationData.topUpAmount > highestPossibleLoanAmount
                      ) {
                        $applicationData.topUpAmount =
                          highestPossibleLoanAmount;
                      }
                    }}
                    class="border outline-none font-Paragraph text-leastPara md:text-leastParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                  />
                </div>
              </div>
              {#if $applicationData.topUpAmount}
                <span class="font-Paragraph text-leastPara pl-[3rem]"
                  >{toWords.convert($applicationData.topUpAmount)}</span
                >
              {/if}
            </div>

            <!-- {#if $applicationData.RequiredLoanAmountError == "Yes"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>
                  <p class="font-Paragraph text-leastPara italic">
                    Please enter minimum 1,00,000 amount;
                  </p>
                </div>
              {/if} -->
          {/if}
          {#if highestPossibleLoanAmount < 100000 && highestPossibleLoanAmount > 0 && $applicationData.LoanActivity == "Yes"}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>
              <p class="font-Paragraph text-leastPara italic">
                {$_(
                  "collateral_loan_requirements_dept.additional_funding_amount_yes_desire_amount_error"
                )}
              </p>
            </div>
          {/if}
          <div>
            {#if $applicationData.LoanActivity == "No" || $applicationData.topUpAmount >= 100000}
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
    {:else if !$isMobile}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>

        <div class="flex flex-col gap-2 flex-start w-full">
          <h3
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("collateral_loan_requirements_dept.loan_requirement")}
          </h3>
        </div>
        <div class="flex flex-col gap-4 mt-[2rem]">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              {$_("collateral_loan_requirements_dept.how_long_would_be")}
            </p>
            <div class="flex gap-2 relative">
              <p class="font-Paragraph text-minParaFont italic">
                <!-- Term is the full length of your loan - anywhere from 1 to -->
                {$_("collateral_loan_requirements.how_long_would_be_para_two")}
                {TenureOptions}
                <!-- years. A longer term means you'll have lower monthly payments,
                but you'll pay more interest over time. Don't worry, you can
                change your mind later.  -->
                {$_("collateral_loan_requirements.how_long_would_be_para_two")}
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
              {$_("collateral_loan_requirements_dept.how_long_would_be_years")}
            </div>
            <div>
              <select
                name=""
                id=""
                bind:value={$applicationData.mortgageYear}
                class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                placeholder="Select Your Tenure"
                on:change={() => {
                  loaderValue = true;
                  callApi();
                  delete $applicationData.topUpAmount;
                }}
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
                {$_("collateral_loan_requirements_dept.additional_funding")}
              </p>
            </div>
            <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
              <Radio
                groupName="LoanActivity"
                groupValue="Yes"
                showValue={$_(
                  "collateral_loan_requirements_dept.additional_funding_yes"
                )}
                groupId="LoanActivityYes"
                bind:groupVal={$applicationData.LoanActivity}
              />

              <Radio
                groupName="LoanActivity"
                groupValue="No"
                showValue={$_(
                  "collateral_loan_requirements_dept.additional_funding_no"
                )}
                groupId="LoanActivityNo"
                bind:groupVal={$applicationData.LoanActivity}
                onChange={() => {
                  delete $applicationData.topUpAmount;
                }}
              />
            </div>
          </div>
        {/if}
        {#if $applicationData.LoanActivity == "Yes" && highestPossibleLoanAmount >= 100000}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_(
                    "collateral_loan_requirements_dept.additional_funding_yes_desire_amount"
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
                  bind:value={$applicationData.topUpAmount}
                  class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                  on:input={() => {
                    if ($applicationData.topUpAmount < 0) {
                      $applicationData.topUpAmount = undefined;
                    } else if (
                      $applicationData.topUpAmount > highestPossibleLoanAmount
                    ) {
                      $applicationData.topUpAmount = highestPossibleLoanAmount;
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
        {/if}

        {#if highestPossibleLoanAmount < 100000 && highestPossibleLoanAmount > 0 && $applicationData.LoanActivity == "Yes"}
          <div
            class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
            ></div>
            <p class="font-Paragraph text-minParaFont italic">
              {$_(
                "collateral_loan_requirements_dept.additional_funding_amount_yes_desire_amount_error"
              )}
            </p>
          </div>
        {/if}
        <div>
          {#if $applicationData.LoanActivity == "No" || $applicationData.topUpAmount >= 100000}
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
