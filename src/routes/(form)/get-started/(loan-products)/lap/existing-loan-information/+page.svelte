<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import BankSelection from "$lib/components/BankSelection.svelte";
  import { applicationData, isMobile } from "$lib/store/stores.js";
  import { Banks } from "$lib/data/BankName.js";
  import { ToWords } from "to-words";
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

  let dataOfObject: any;
  let TenureOptions = 0;
  let maxLoanAmount = 0;
  let principalOutstandingErrorMsg = false;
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
  let minPOSErrorMsg = false;
  $: {
    if (dataOfObject) {
      // $applicationData = data;

      $applicationData.BankCardData = dataOfObject.data?.BankCardData;
      $applicationData.idealEligibility = dataOfObject.data?.BankCardData;
      TenureOptions = dataOfObject.data?.TenureOptions;
      maxLoanAmount = dataOfObject.data?.highestPossibleLoanAmount;
    }

    if (
      $applicationData.principalOutstanding > maxLoanAmount &&
      maxLoanAmount > 0
    ) {
      principalOutstandingErrorMsg = true;
    } else {
      principalOutstandingErrorMsg = false;
    }
  }

  function calculateEMI(principal, interestRate, loanTerm) {
    let monthlyInterestRate = interestRate / 12 / 100;

    let emi =
      (principal *
        monthlyInterestRate *
        Math.pow(1 + monthlyInterestRate, loanTerm)) /
      (Math.pow(1 + monthlyInterestRate, loanTerm) - 1);
    return Math.round(emi);
  }
  const toWords = new ToWords();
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
            <h2 class="font-FirstHead text-title">
              <!-- Existing Details -->
              {$_("lap.existing_loan_information.title")}
            </h2>
          </div>

          <div class="flex mt-2 flex-col gap-2">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subPara lg:text-paraFont">
                <!-- What is the outstanding principal of the current loan (LAP), as
                on today? -->
                {$_("lap.existing_loan_information.what_outstanding_prncpl")}
              </p>

              <p class="font-Paragraph text-leastPara italic">
                <!-- The "outstanding principal" is the remaining amount of the <span
                  class="underline">original loan</span
                >, which decreases with each EMI. Sometimes people confuse it
                with
                <span class="underline">total of remaining EMIs</span>, but
                that's not the outstanding principal amount. You can check this
                outstanding amount in "Schedule of repayment" or can ask from
                your lender. -->
                {@html $_("lap.existing_loan_information.prncpl_desc")}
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
              class="border border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-leastPara italic">
                <!-- Please enter a minimum principal outstanding amount of 5 lakh. -->
                {$_("lap.existing_loan_information.enter_min_amt")}
              </p>
            </div>
          {/if}
          {#if principalOutstandingErrorMsg}
            <div
              class="border border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-leastPara italic">
                <!-- It seems your income and the outstanding principal are playing a
                game of tug-of-war, and the outstanding principal won this round
                over eligibility. Unfortunately, we can’t process your balance
                transfer request at this time. We appreciate your understanding! -->
                {$_("lap.existing_loan_information.cant_process_bt")}
              </p>
            </div>
          {/if}

          {#if $applicationData.principalOutstanding && !principalOutstandingErrorMsg && !minPOSErrorMsg}
            <div class="flex flex-col mt-[2rem] gap-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara lg:text-paraFont">
                  <!-- What's the current interest rate with existing Lender? -->
                  {$_("lap.existing_loan_information.curr_rate")}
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
                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.existingInterestRate}
                    on:input={() => {
                      if ($applicationData.existingInterestRate < 1) {
                        $applicationData.existingInterestRate = null;
                      }
                      $applicationData.approvedBankForSelectedByUser = [];
                      delete $applicationData.remainingTenure;
                      delete $applicationData.insuranceLoanAmount;
                      delete $applicationData.insuranceDetailsOptions;
                      delete $applicationData.includedCurrentEMIsAmount;

                      $applicationData.banksName = "Select bank name";
                    }}
                  />
                </div>
              </div>
            </div>

            {#if $applicationData.existingInterestRate > 40}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p class="font-Paragraph text-leastPara italic">
                  <!-- You can enter up to a maximum of 40% as the interest rate. Any
                  figure beyond this may be unreasonable to our AI. -->
                  {$_("lap.existing_loan_information.upto_max_interest")}
                </p>
              </div>
            {/if}

            {#if $applicationData.existingInterestRate <= 40 && $applicationData.existingInterestRate >= 0.1}
              <div class="flex flex-col mt-[2rem] gap-4">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara lg:text-paraFont">
                    <!-- What's the remaining tenure to close the loan at existing
                  Lender?<span
                    class="font-Paragraph text-minParaFont md:text-subParaFont leading-[1.2rem] text-mbSubHead md:text-[1rem] px-2 opacity-70"
                    >(in Months)</span
                  > -->
                    {@html $_("lap.existing_loan_information.remaining_tenure")}
                  </p>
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
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara italic">
                    <!-- As per industry norms, minimum remaining tenure of your
                  current loan, should be 12 months to qualify Balance transfer
                  to any other Lender. -->
                    {@html $_("lap.existing_loan_information.min_tenure")}
                  </p>
                </div>
              {:else if $applicationData.LAPType == "LAP" && $applicationData.remainingTenure > 180}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p class="font-Paragraph text-leastPara italic">
                    <!-- You can enter up to a maximum of 180 months (15 years) as
                    remaining tenures. Any figure beyond this seems
                    unreasonable. -->
                    {$_("lap.existing_loan_information.upto_fifteen_years")}
                  </p>
                </div>
              {:else if $applicationData.LAPType == "Drop-line OverDraft (DOD)" && $applicationData.remainingTenure > 120}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p class="font-Paragraph text-leastPara italic">
                    <!-- You can enter up to a maximum of 120 months (10 years) as
                  remaining tenures. Any figure beyond this seems unreasonable. -->
                    {$_("lap.existing_loan_information.upto_ten_years")}
                  </p>
                </div>
              {/if}

              {#if (($applicationData.LAPType == "Drop-line OverDraft (DOD)" && $applicationData.remainingTenure <= 120) || ($applicationData.LAPType == "LAP" && $applicationData.remainingTenure <= 180)) && $applicationData.remainingTenure >= 12}
                {#if $applicationData.ifPropertyRegistered == "No"}
                  <div class="flex flex-col mt-[2rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara lg:text-paraFont">
                        <!-- Please select all the lenders, from where project is
                        approved. -->
                        {$_("lap.existing_loan_information.select_lenders")}
                      </p>

                      <p class="font-Paragraph text-leastPara italic">
                        <!-- At times, a project may not be approved by all the
                      lenders. Consequently, our results, which display offers
                      from all lenders, may be ineffective. We recommend
                      verifying with your sources and selecting only the
                      appropriate lenders. <br />You can add multiple lenders
                      one by one. -->
                        {@html $_(
                          "lap.existing_loan_information.project_may_not_approved"
                        )}
                      </p>
                    </div>
                    <BankSelection
                      bind:selectedArray={
                        $applicationData.approvedBankForSelectedByUser
                      }
                    />
                  </div>
                {/if}

                {#if $applicationData.ifPropertyRegistered == "Yes" || ($applicationData.ifPropertyRegistered == "No" && $applicationData.approvedBankForSelectedByUser)}
                  <div class="flex flex-col mt-[2rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara lg:text-paraFont">
                        <!-- Please select the lender with whom your current loan is
                        active. -->
                        {$_("lap.existing_loan_information.select_loan_lender")}
                      </p>
                    </div>

                    <div
                      class="flex font-Paragraph text-leastPara md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                    >
                      <select
                        name="banks"
                        bind:value={$applicationData.banksName}
                        on:change={() => {
                          if ($applicationData.LoanType == "Top-up Only") {
                            delete $applicationData.showResultOfBtWithTopUp;
                          } else {
                            $applicationData.showResultOfBtWithTopUp = "Yes";
                          }
                        }}
                        id=""
                        class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      >
                        <option value="Select bank name" selected disabled
                          >Select bank name</option
                        >
                        {#each Banks as item, i}
                          <option value={item}>{item}</option>
                        {/each}
                      </select>
                    </div>
                  </div>
                {/if}
                {#if $applicationData.banksName == "Other Bank" && $applicationData.LoanType == "Top-up Only"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <p
                      class="font-FourthHead text-subPara lg:text-paraFont text-black"
                    >
                      <!-- Since we’re not currently partnered with your selected bank,
                    would you like to see Top-Up offers (with Balance Transfer)
                    from banks we work with? -->
                      {$_("lap.existing_loan_information.not_partnered")}
                    </p>

                    <div
                      class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                    >
                      <Radio
                        groupName="showResultOfBtWithTopUP"
                        showValue={$_(
                          "lap.existing_loan_information.yes_bt_topup"
                        )}
                        groupValue="Yes"
                        groupId="showResultOfBtWithTopUPYes"
                        bind:groupVal={$applicationData.showResultOfBtWithTopUp}
                      />

                      <Radio
                        groupName="showResultOfBtWithTopUP"
                        showValue={$_(
                          "lap.existing_loan_information.no_bt_topup"
                        )}
                        groupValue="No"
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

                      <p class="font-Paragraph text-leastPara italic">
                        <!-- We regret to inform you that we are unable to proceed with
                      your application. -->
                        {$_("lap.existing_loan_information.regret_msg")}
                      </p>
                    </div>
                  {/if}
                {/if}

                {#if $applicationData.banksName != "" && (($applicationData.banksName == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.banksName != "Other Bank")}
                  <div class="flex mt-[2rem] flex-col gap-2">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara lg:text-paraFont">
                        <!-- What's the current EMI? -->
                        {$_("lap.existing_loan_information.curr_emi")}
                      </p>

                      <p class="font-Paragraph text-leastPara italic">
                        <!-- Based on your inputs (outstanding amount, interest rate,
                        remaining tenure), EMI should be around  -->
                        {$_("lap.existing_loan_information.emi_must_be")}
                        <span class=" font-bold">
                          ₹ {roundnum(
                            $applicationData.currentEMIs,
                            100
                          ).toLocaleString("en-IN")}</span
                        >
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
                          placeholder="Enter the EMI amount"
                          class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                            delete $applicationData.insuranceDetailsOptions;

                            $applicationData.currentEMIs = Math.round(
                              calculateEMI(
                                $applicationData.principalOutstanding,
                                $applicationData.existingInterestRate,
                                $applicationData.remainingTenure
                              )
                            );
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
                        class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                        ></div>

                        <p class="font-Paragraph text-leastPara italic">
                          <!-- Kindly provide the correct inputs or EMIs amount. -->
                          {$_(
                            "lap.existing_loan_information.provide_correct_input"
                          )}
                        </p>
                      </div>
                    {/if}
                  </div>
                {/if}
                {#if $applicationData.banksName != "" && (($applicationData.banksName == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.banksName != "Other Bank") && $applicationData.banksName && $applicationData.EmiIsCorrect}
                  <div class="flex flex-col mt-[2rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara lg:text-paraFont">
                        <!-- Have you taken any loan insurance? -->
                        {$_("lap.existing_loan_information.is_any_loan")}
                      </p>

                      <p class="font-Paragraph text-leastPara italic">
                        <!-- When you take a Loan, the bank usually asks you to buy
                      insurance, like Life and Property Insurance. They pay for
                      it and add the cost to your loan repayments. But if you
                      transfer your loan to another bank, these insurance
                      policies get terminated. The remaining amount of
                      'insurance loan' doesn't get transferred with your loan.
                      So, before Balance Transfer, a few lenders may ask you to
                      pay off this insurance loan yourself. <br />
                      Please be informed that the newly opted bank may also demand
                      the insurance for the full loan amount. -->
                        {@html $_(
                          "lap.existing_loan_information.loan_aware_info"
                        )}
                      </p>
                    </div>

                    <div
                      class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-minParaFont md:text-subParaFont"
                    >
                      <Radio
                        groupName="InsurenceDetailsOptions"
                        showValue={$_(
                          "lap.existing_loan_information.yes_insurance"
                        )}
                        groupValue="Yes"
                        groupId="yes"
                        bind:groupVal={$applicationData.insuranceDetailsOptions}
                      />
                      <Radio
                        groupName="InsurenceDetailsOptions"
                        showValue={$_(
                          "lap.existing_loan_information.no_insurance"
                        )}
                        groupValue="No"
                        groupId="no"
                        bind:groupVal={$applicationData.insuranceDetailsOptions}
                        onClick={() =>
                          ($applicationData.insuranceLoanAmount = null)}
                      />
                    </div>
                  </div>
                  {#if $applicationData.insuranceDetailsOptions == "Yes"}
                    <div class="flex mt-[2rem] flex-col gap-2">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara lg:text-paraFont"
                        >
                          <!-- What's the outstanding insurance amount? -->
                          {$_("lap.existing_loan_information.insurance_amt")}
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
          {/if}

          <div>
            {#if (($applicationData.insuranceDetailsOptions == "Yes" && $applicationData.insuranceLoanAmount) || $applicationData.insuranceDetailsOptions == "No") && $applicationData.banksName != "" && (($applicationData.banksName == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.banksName != "Other Bank") && !principalOutstandingErrorMsg && !minPOSErrorMsg}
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
                  }}
                >
                  {$_("back_btn")}</button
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
          <h2
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            <!-- Existing Details -->
            {$_("lap.existing_loan_information.title")}
          </h2>
        </div>

        <div class="flex md:mt-[2rem] flex-col gap-2">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              <!-- What is the outstanding principal of the current loan (LAP), as
                on today? -->
              {$_("lap.existing_loan_information.what_outstanding_prncpl")}
            </p>

            <p class="font-Paragraph text-minParaFont">
              <!-- The "outstanding principal" is the remaining amount of the <span
                  class="underline">original loan</span
                >, which decreases with each EMI. Sometimes people confuse it
                with
                <span class="underline">total of remaining EMIs</span>, but
                that's not the outstanding principal amount. You can check this
                outstanding amount in "Schedule of repayment" or can ask from
                your lender. -->
              {@html $_("lap.existing_loan_information.prncpl_desc")}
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
                class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
            <span class="font-Paragraph text-minParaFont pl-[3rem]"
              >{toWords.convert($applicationData.principalOutstanding)}</span
            >
          {/if}
        </div>
        {#if minPOSErrorMsg}
          <div
            class="border mt-2 border-iconColor bg-white /50 rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
            ></div>

            <p class="font-Paragraph text-minParaFont">
              <!-- Please enter a minimum principal outstanding amount of 5 lakh. -->
              {$_("lap.existing_loan_information.enter_min_amt")}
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

            <p class="font-Paragraph text-minParaFont">
              <!-- It seems your income and the outstanding principal are playing a
                game of tug-of-war, and the outstanding principal won this round
                over eligibility. Unfortunately, we can’t process your balance
                transfer request at this time. We appreciate your understanding! -->
              {$_("lap.existing_loan_information.cant_process_bt")}
            </p>
          </div>
        {/if}

        {#if $applicationData.principalOutstanding && !principalOutstandingErrorMsg && !minPOSErrorMsg}
          <div class="flex flex-col mt-[3rem] gap-2">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                <!-- What's the current interest rate with existing Lender? -->
                {$_("lap.existing_loan_information.curr_rate")}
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
                    delete $applicationData.insuranceLoanAmount;
                    delete $applicationData.insuranceDetailsOptions;
                    delete $applicationData.includedCurrentEMIsAmount;

                    $applicationData.banksName = "Select bank name";
                  }}
                />
              </div>
            </div>
          </div>

          {#if $applicationData.existingInterestRate > 40}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>

              <p class="font-Paragraph text-minParaFont">
                <!-- You can enter up to a maximum of 40% as the interest rate. Any
                  figure beyond this may be unreasonable to our AI. -->
                {$_("lap.existing_loan_information.upto_max_interest")}
              </p>
            </div>
          {/if}

          {#if $applicationData.existingInterestRate <= 40 && $applicationData.existingInterestRate >= 0.1}
            <div class="flex flex-col mt-[3rem] gap-4">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- What's the remaining tenure to close the loan at existing
                  Lender?<span
                    class="font-Paragraph text-minParaFont md:text-subParaFont leading-[1.2rem] text-mbSubHead md:text-[1rem] px-2 opacity-70"
                    >(in Months)</span
                  > -->
                  {@html $_("lap.existing_loan_information.remaining_tenure")}
                </p>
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
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-minParaFont">
                  <!-- As per industry norms, minimum remaining tenure of your
                  current loan, should be 12 months to qualify Balance transfer
                  to any other Lender. -->
                  {@html $_("lap.existing_loan_information.min_tenure")}
                </p>
              </div>
            {:else if $applicationData.LAPType == "LAP" && $applicationData.remainingTenure > 180}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p class="font-Paragraph text-minParaFont">
                  <!-- You can enter up to a maximum of 180 months (15 years) as
                    remaining tenures. Any figure beyond this seems
                    unreasonable. -->
                  {$_("lap.existing_loan_information.upto_fifteen_years")}
                </p>
              </div>
            {:else if $applicationData.LAPType == "Drop-line OverDraft (DOD)" && $applicationData.remainingTenure > 120}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p class="font-Paragraph text-minParaFont">
                  <!-- You can enter up to a maximum of 120 months (10 years) as
                  remaining tenures. Any figure beyond this seems unreasonable. -->
                  {$_("lap.existing_loan_information.upto_ten_years")}
                </p>
              </div>
            {/if}

            {#if (($applicationData.LAPType == "Drop-line OverDraft (DOD)" && $applicationData.remainingTenure <= 120) || ($applicationData.LAPType == "LAP" && $applicationData.remainingTenure <= 180)) && $applicationData.remainingTenure >= 12}
              {#if $applicationData.ifPropertyRegistered == "No"}
                <div class="flex flex-col mt-[3rem] gap-2">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- Please select all the lenders, from where project is
                        approved. -->
                      {$_("lap.existing_loan_information.select_lenders")}
                    </p>

                    <p class="font-Paragraph text-minParaFont">
                      <!-- At times, a project may not be approved by all the
                      lenders. Consequently, our results, which display offers
                      from all lenders, may be ineffective. We recommend
                      verifying with your sources and selecting only the
                      appropriate lenders. <br />You can add multiple lenders
                      one by one. -->
                      {@html $_(
                        "lap.existing_loan_information.project_may_not_approved"
                      )}
                    </p>
                  </div>
                  <BankSelection
                    bind:selectedArray={
                      $applicationData.approvedBankForSelectedByUser
                    }
                  />
                </div>
              {/if}

              {#if $applicationData.ifPropertyRegistered == "Yes" || ($applicationData.ifPropertyRegistered == "No" && $applicationData.approvedBankForSelectedByUser)}
                <div class="flex flex-col mt-[3rem] gap-2">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- Please select the lender with whom your current loan is
                        active. -->
                      {$_("lap.existing_loan_information.select_loan_lender")}
                    </p>
                  </div>

                  <div
                    class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                  >
                    <select
                      name="banks"
                      bind:value={$applicationData.banksName}
                      on:change={() => {
                        if ($applicationData.LoanType == "Top-up Only") {
                          delete $applicationData.showResultOfBtWithTopUp;
                        } else {
                          $applicationData.showResultOfBtWithTopUp = "Yes";
                        }
                      }}
                      id=""
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    >
                      <option value="Select bank name" selected disabled
                        >Select bank name</option
                      >
                      {#each Banks as item, i}
                        <option value={item}>{item}</option>
                      {/each}
                    </select>
                  </div>
                </div>
              {/if}
              {#if $applicationData.banksName == "Other Bank" && $applicationData.LoanType == "Top-up Only"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <p
                    class="font-FourthHead text-subParaFont lg:text-paraFont text-black"
                  >
                    <!-- Since we’re not currently partnered with your selected bank,
                    would you like to see Top-Up offers (with Balance Transfer)
                    from banks we work with? -->
                    {$_("lap.existing_loan_information.not_partnered")}
                  </p>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="showResultOfBtWithTopUP"
                      showValue={$_(
                        "lap.existing_loan_information.yes_bt_topup"
                      )}
                      groupValue="Yes"
                      groupId="showResultOfBtWithTopUPYes"
                      bind:groupVal={$applicationData.showResultOfBtWithTopUp}
                    />

                    <Radio
                      groupName="showResultOfBtWithTopUP"
                      showValue={$_(
                        "lap.existing_loan_information.no_bt_topup"
                      )}
                      groupValue="No"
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
                      <!-- We regret to inform you that we are unable to proceed with
                      your application. -->
                      {$_("lap.existing_loan_information.regret_msg")}
                    </p>
                  </div>
                {/if}
              {/if}

              {#if $applicationData.banksName != "" && (($applicationData.banksName == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.banksName != "Other Bank")}
                <div class="flex mt-[3rem] flex-col gap-2">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- What's the current EMI? -->
                      {$_("lap.existing_loan_information.curr_emi")}
                    </p>

                    <p class="font-Paragraph text-minParaFont">
                      <!-- Based on your inputs (outstanding amount, interest rate,
                        remaining tenure), EMI should be around  -->
                      {$_("lap.existing_loan_information.emi_must_be")}
                      <span class=" font-bold">
                        ₹ {roundnum(
                          $applicationData.currentEMIs,
                          100
                        ).toLocaleString("en-IN")}</span
                      >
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
                        placeholder="Enter the EMI amount"
                        class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        bind:value={$applicationData.includedCurrentEMIsAmount}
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
                          delete $applicationData.insuranceDetailsOptions;

                          $applicationData.currentEMIs = Math.round(
                            calculateEMI(
                              $applicationData.principalOutstanding,
                              $applicationData.existingInterestRate,
                              $applicationData.remainingTenure
                            )
                          );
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
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                      ></div>

                      <p class="font-Paragraph text-minParaFont">
                        <!-- Kindly provide the correct inputs or EMIs amount. -->
                        {$_(
                          "lap.existing_loan_information.provide_correct_input"
                        )}
                      </p>
                    </div>
                  {/if}
                </div>
              {/if}
              {#if $applicationData.banksName != "" && (($applicationData.banksName == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.banksName != "Other Bank") && $applicationData.banksName && $applicationData.EmiIsCorrect}
                <div class="flex flex-col mt-[3rem] gap-2">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- Have you taken any loan insurance? -->
                      {$_("lap.existing_loan_information.is_any_loan")}
                    </p>

                    <p class="font-Paragraph text-minParaFont">
                      <!-- When you take a Loan, the bank usually asks you to buy
                      insurance, like Life and Property Insurance. They pay for
                      it and add the cost to your loan repayments. But if you
                      transfer your loan to another bank, these insurance
                      policies get terminated. The remaining amount of
                      'insurance loan' doesn't get transferred with your loan.
                      So, before Balance Transfer, a few lenders may ask you to
                      pay off this insurance loan yourself. <br />
                      Please be informed that the newly opted bank may also demand
                      the insurance for the full loan amount. -->
                      {@html $_(
                        "lap.existing_loan_information.loan_aware_info"
                      )}
                    </p>
                  </div>

                  <div
                    class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-minParaFont md:text-subParaFont"
                  >
                    <Radio
                      groupName="InsurenceDetailsOptions"
                      showValue={$_(
                        "lap.existing_loan_information.yes_insurance"
                      )}
                      groupValue="Yes"
                      groupId="yes"
                      bind:groupVal={$applicationData.insuranceDetailsOptions}
                    />
                    <Radio
                      groupName="InsurenceDetailsOptions"
                      showValue={$_(
                        "lap.existing_loan_information.no_insurance"
                      )}
                      groupValue="No"
                      groupId="no"
                      bind:groupVal={$applicationData.insuranceDetailsOptions}
                      onClick={() =>
                        ($applicationData.insuranceLoanAmount = null)}
                    />
                  </div>
                </div>
                {#if $applicationData.insuranceDetailsOptions == "Yes"}
                  <div class="flex mt-[3rem] flex-col gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                        <!-- What's the outstanding insurance amount? -->
                        {$_("lap.existing_loan_information.insurance_amt")}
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
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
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
        {/if}

        <div>
          {#if (($applicationData.insuranceDetailsOptions == "Yes" && $applicationData.insuranceLoanAmount) || $applicationData.insuranceDetailsOptions == "No") && $applicationData.banksName != "" && (($applicationData.banksName == "Other Bank" && $applicationData.showResultOfBtWithTopUp == "Yes") || $applicationData.banksName != "Other Bank") && !principalOutstandingErrorMsg && !minPOSErrorMsg}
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
