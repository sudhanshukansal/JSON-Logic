<script lang="ts">
  import { ToWords } from "to-words";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import Loader from "$lib/components/Loader.svelte";
  const toWords = new ToWords();

  import { applicationData, isMobile } from "$lib/store/stores";
  import { onMount } from "svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { _ } from "svelte-i18n";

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
        ////console.log(eligblityData,"kkkkkkkk")
      } else {
        // ////console.log('Failed to update value');
      }
    } catch (error) {
      ////console.log('Error:');
    }
  }
  onMount(async () => {
    if ($applicationData) {
      callApi();
    }
  });

  $: {
    if (eligblityData) {
      TenureOptions = eligblityData.data?.TenureOptions;
      $applicationData.idealEligibility = eligblityData.data?.BankCardData;
      ////console.log(TenureOptions,"huchdvdvh")
    }
  }

  let loaderValue = false;
</script>

{#if !loaderValue}
  <section
    class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
  >
    {#if $isMobile}
      {#if TenureOptions >= 5}
        <div class="flex flex-col justify-center w-full">
          <div
            class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl"
          >
            <FormLogo />
          </div>
          <div
            class="flex flex-col w-full lg:w-11/12 gap-2 px-4 pt-[1rem] justify-center"
          >
            <h3 class="font-FirstHead text-title">
              <!-- Your sanction -->
              {$_("home-loan.sanction-profile.title")}
            </h3>

            <div class="flex flex-col gap-4 mt-[1rem] md:mt-[2rem] w-full">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  <!-- How long would you like your home loan term to be? -->
                  {$_("home-loan.sanction-profile.how_long_loan_term")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- Term is the full length of your home loan - anywhere from 5
                    to years. A longer term means you'll have lower monthly
                    payments, but you'll pay more interest over time. Don't
                    worry, you can change your mind later. -->
                    {$_("home-loan.sanction-profile.how_long_loan_term")}
                  </p>
                  <!-- <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div> -->
                </div>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-subPara border border-iconColor"
                >
                  <!-- years -->
                  {$_("home-loan.sanction-profile.years")}
                </div>
                <div>
                  <select
                    name=""
                    id=""
                    bind:value={$applicationData.mortgageYear}
                    class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    ><option value="Select Your Tenure" selected
                      >Select Your Tenure</option
                    >
                    {#if TenureOptions >= 5}
                      {#each Array(TenureOptions - (5 - 1)) as item, i}
                        <option value={i + 5} selected>{i + 5} Years</option>
                      {/each}
                    {/if}
                  </select>
                </div>
              </div>
            </div>
            {#if $applicationData.mortgageYear}
              <div
                class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-black text-white p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
              >
                <p class="font-FourthHead text-leastPara">
                  <!-- Lenders issue sanction letters based solely on <span
                    class="underline">Eligibility</span
                  >
                  which is determined by the monthly income and already running EMIs
                  of the applicant(s).
                  <br /><br />Here it is noteworthy that the disbursement amount
                  will depends on the factors such as:- -->
                  {@html $_("home-loan.sanction-profile.lenders_issue")} <br />
                </p>
                <ul class="px-4 font-Paragraph text-leastPara list-disc">
                  <li>
                    <!-- The LTV (Loan-to-Value) ratio of the property's
                    value,(property which you will select later). -->
                    {$_("home-loan.sanction-profile.LTV_text")}
                  </li>
                  <li>
                    <!-- The ATS (Agreement to Sell) document of the property if you
                    purchase the property in resale. -->
                    {$_("home-loan.sanction-profile.ATS_text")}
                  </li>
                  <li>
                    <!-- The Downpayment, (it is the maximum amount you can arrange
                    through personal funds, such as savings or assistance from
                    immediate family members). -->
                    {$_("home-loan.sanction-profile.downpayment_text")}
                  </li>
                </ul>
                <div class="flex justify-end">
                  <label
                    for="PropertyApplicantMessageShown"
                    class="flex items-center gap-2 mt-2 border border-iconColor p-1 rounded-md"
                  >
                    <input
                      class=" border border-black"
                      id="PropertyApplicantMessageShown"
                      type="checkbox"
                      bind:checked={$applicationData.sanctionAgreement}
                      on:change={() => {
                        if (!$applicationData.sanctionAgreement) {
                          delete $applicationData.sanctionType,
                            delete $applicationData.withPersonalLoan,
                            delete $applicationData.deposit;
                        }
                      }}
                    />
                    <p class="font-Paragraph text-leastPara">
                      <!-- I understand, please proceed. -->
                      {$_("home-loan.sanction-profile.understand_checkbox")}
                    </p>
                  </label>
                </div>
              </div>
            {/if}
            {#if $applicationData.sanctionAgreement}
              {#if $applicationData.mortgageYear}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- How would you like us to suggest you maximum sanctioned
                      amount? -->
                      {$_("home-loan.sanction-profile.max_sanction_amt")}
                    </p>
                  </div>
                  <div
                    class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-leastPara"
                  >
                    <Radio
                      groupName="sanctionType"
                      showValue={$_(
                        "home-loan.sanction-profile.eligibility_option"
                      )}
                      groupValue="Based On Eligibility"
                      groupId="sanctionTypeEligibility"
                      bind:groupVal={$applicationData.sanctionType}
                      onClick={() => {
                        delete $applicationData.deposit;
                        delete $applicationData.withPersonalLoan;
                      }}
                    />

                    <Radio
                      groupName="sanctionType"
                      showValue={$_(
                        "home-loan.sanction-profile.downpayment_option"
                      )}
                      groupValue="Based On Downpayment"
                      groupId="sanctionTypeDownpayment"
                      bind:groupVal={$applicationData.sanctionType}
                    />
                  </div>
                </div>
              {/if}

              {#if $applicationData.sanctionType == "Based On Downpayment"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- How much downpayment you can make? -->
                      {$_("home-loan.sanction-profile.how_much_downpayment")}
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
                        on:input={() => {
                          $applicationData.withPersonalLoan = "";
                        }}
                        class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>
                  {#if $applicationData.deposit}
                    <span class="font-FourthHead text-leastPara pl-[3rem]"
                      >{toWords.convert($applicationData.deposit)}</span
                    >
                  {/if}
                </div>
              {/if}
              {#if $applicationData.deposit && $applicationData.sanctionType == "Based On Downpayment"}
                <div
                  class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem] w-full rounded-md border border-borderColor p-[1.5rem] bg-black text-white"
                >
                  <p class="font-FourthHead text-leastPara">
                    <!-- If we find the case where your eligibility is high but the
                    downpayment falls short, we can recommend a personal loan
                    amount towards the required downpayment. This approach
                    ensures that the property becomes attainable while
                    maximizing the utilization of the sanctioned loan amount
                    from each lender. -->
                    {$_("home-loan.sanction-profile.case_of_short_downpayment")}
                  </p>
                  <div class="flex flex-col gap-4">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-leastPara">
                        <!-- Would you like to have suggestions with personal loan
                        which can bridge the gap of required downpayment? -->
                        {$_(
                          "home-loan.sanction-profile.personal_loan_suggestion"
                        )}
                      </p>
                    </div>
                    <div
                      class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-leastPara"
                    >
                      <Radio
                        groupName="withPersonalLoan"
                        showValue={$_(
                          "home-loan.sanction-profile.yes_personal_loan"
                        )}
                        groupValue="Yes"
                        groupId="withPersonalLoanYes"
                        bind:groupVal={$applicationData.withPersonalLoan}
                      />

                      <Radio
                        groupName="withPersonalLoan"
                        showValue={$_(
                          "home-loan.sanction-profile.no_personal_loan"
                        )}
                        groupValue="No"
                        groupId="withPersonalLoanNo"
                        bind:groupVal={$applicationData.withPersonalLoan}
                      />
                    </div>
                  </div>
                </div>
              {/if}
            {/if}

            {#if $applicationData.sanctionType == "Based On Eligibility" || $applicationData.withPersonalLoan}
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
                    on:click={() => history.back()}>{$_("back_btn")}</button
                  >
                </div>
              </div>
            {/if}
          </div>
        </div>
      {:else}
        <div class="w-full bg-white -z-10 py-10 rounded-3xl">
          <div
            class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
          >
            <div
              class="flex flex-col w-full lg:w-11/12 gap-2 pt-[1rem] justify-center"
            >
              <h3 class="font-FirstHead text-title">
                <!-- Applicant(s) age is more than allowed Age -->
                {$_("home-loan.sanction-profile.applicant_more_age")}
              </h3>
            </div>
          </div>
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
        </div>
      {/if}
    {:else}
      <!-- Above Mobile Screen -->
      {#if TenureOptions >= 5}
        <div
          class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]"
        >
          <div class="absolute right-[2rem] top-4 w-full">
            <FormLogo />
          </div>
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-minSubHead md:text-headFont">
              <!-- Your sanction -->
              {$_("home-loan.sanction-profile.title")}
            </h3>

            <div class="flex flex-col gap-4 mt-[2rem] w-full">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- How long would you like your home loan term to be? -->
                  {$_("home-loan.sanction-profile.how_long_loan_term")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- Term is the full length of your home loan - anywhere from 5
                    to years. A longer term means you'll have lower monthly
                    payments, but you'll pay more interest over time. Don't
                    worry, you can change your mind later. -->
                    {$_("home-loan.sanction-profile.how_long_loan_term")}
                  </p>
                  <!-- <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div> -->
                </div>
              </div>
              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[2rem] justify-center items-center w-5 text-white absolute top-0 right-0 rounded-tr-md rounded-br-md font-Paragraph text-minParaFont md:text-subParaFont border border-iconColor"
                >
                  <!-- years -->
                  {$_("home-loan.sanction-profile.years")}
                </div>
                <div>
                  <select
                    name=""
                    id=""
                    bind:value={$applicationData.mortgageYear}
                    class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    ><option value="Select Your Tenure" selected
                      >Select Your Tenure</option
                    >
                    {#if TenureOptions >= 5}
                      {#each Array(TenureOptions - (5 - 1)) as item, i}
                        <option value={i + 5} selected>{i + 5} Years</option>
                      {/each}
                    {/if}
                  </select>
                </div>
              </div>
            </div>
            {#if $applicationData.mortgageYear}
              <div
                class="flex flex-col gap-4 mt-[2rem] w-full rounded-md bg-black text-white p-2 md:p-[1.5rem] shadow-md border border-iconColor shadow-firstBg/50"
              >
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Lenders issue sanction letters based solely on <span
                    class="underline">Eligibility</span
                  >
                  which is determined by the monthly income and already running EMIs
                  of the applicant(s).
                  <br /><br />Here it is noteworthy that the disbursement amount
                  will depends on the factors such as:- -->
                  {@html $_("home-loan.sanction-profile.lenders_issue")}
                  <br />
                </p>
                <ul class="px-4">
                  <li
                    class="font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm lg:text-subHeadingForm-md list-disc"
                  >
                    <!-- The LTV (Loan-to-Value) ratio of the property's
                    value,(property which you will select later). -->
                    {$_("home-loan.sanction-profile.LTV_text")}
                  </li>
                  <li
                    class="font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm lg:text-subHeadingForm-md list-disc"
                  >
                    <!-- The ATS (Agreement to Sell) document of the property if you
                    purchase the property in resale. -->
                    {$_("home-loan.sanction-profile.ATS_text")}
                  </li>
                  <li
                    class="font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm lg:text-subHeadingForm-md list-disc"
                  >
                    <!-- The Downpayment, (it is the maximum amount you can arrange
                    through personal funds, such as savings or assistance from
                    immediate family members). -->
                    {$_("home-loan.sanction-profile.downpayment_text")}
                  </li>
                </ul>
                <div class="flex justify-end">
                  <label
                    for="PropertyApplicantMessageShown"
                    class="flex items-center gap-2 mt-2 border border-iconColor p-1 rounded-md"
                  >
                    <input
                      class=" border border-black"
                      id="PropertyApplicantMessageShown"
                      type="checkbox"
                      bind:checked={$applicationData.sanctionAgreement}
                      on:change={() => {
                        if (!$applicationData.sanctionAgreement) {
                          delete $applicationData.sanctionType,
                            delete $applicationData.withPersonalLoan,
                            delete $applicationData.deposit;
                        }
                      }}
                    />
                    <p class="font-Paragraph text-paraFont">
                      <!-- I understand, please proceed. -->
                      {$_("home-loan.sanction-profile.understand_checkbox")}
                    </p>
                  </label>
                </div>
              </div>
            {/if}
            {#if $applicationData.sanctionAgreement}
              {#if $applicationData.mortgageYear}
                <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- How would you like us to suggest you maximum sanctioned
                      amount? -->
                      {$_("home-loan.sanction-profile.max_sanction_amt")}
                    </p>
                  </div>
                  <div
                    class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-minParaFont md:text-subParaFont"
                  >
                    <Radio
                      groupName="sanctionType"
                      showValue={$_(
                        "home-loan.sanction-profile.eligibility_option"
                      )}
                      groupValue="Based On Eligibility"
                      groupId="sanctionTypeEligibility"
                      bind:groupVal={$applicationData.sanctionType}
                      onClick={() => {
                        delete $applicationData.deposit;
                        delete $applicationData.withPersonalLoan;
                      }}
                    />

                    <Radio
                      groupName="sanctionType"
                      showValue={$_(
                        "home-loan.sanction-profile.downpayment_option"
                      )}
                      groupValue="Based On Downpayment"
                      groupId="sanctionTypeDownpayment"
                      bind:groupVal={$applicationData.sanctionType}
                    />
                  </div>
                </div>
              {/if}

              {#if $applicationData.sanctionType == "Based On Downpayment"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- How much downpayment you can make? -->
                      {$_("home-loan.sanction-profile.how_much_downpayment")}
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
                        on:input={() => {
                          $applicationData.withPersonalLoan = "";
                        }}
                        class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>
                  {#if $applicationData.deposit}
                    <span
                      class="font-FourthHead text-subParaFont lg:text-paraFont pl-[3rem]"
                      >{toWords.convert($applicationData.deposit)}</span
                    >
                  {/if}
                </div>
              {/if}
              {#if $applicationData.deposit && $applicationData.sanctionType == "Based On Downpayment"}
                <div
                  class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem] w-full rounded-md border border-borderColor p-[1.5rem] bg-black text-white"
                >
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- If we find the case where your eligibility is high but the
                    downpayment falls short, we can recommend a personal loan
                    amount towards the required downpayment. This approach
                    ensures that the property becomes attainable while
                    maximizing the utilization of the sanctioned loan amount
                    from each lender. -->
                    {$_("home-loan.sanction-profile.case_of_short_downpayment")}
                  </p>
                  <div class="flex flex-col gap-4">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                        <!-- Would you like to have suggestions with personal loan
                        which can bridge the gap of required downpayment? -->
                        {$_(
                          "home-loan.sanction-profile.personal_loan_suggestion"
                        )}
                      </p>
                    </div>
                    <div
                      class="flex md:w-full flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer font-Paragraph text-minParaFont md:text-subParaFont"
                    >
                      <Radio
                        groupName="withPersonalLoan"
                        showValue={$_(
                          "home-loan.sanction-profile.yes_personal_loan"
                        )}
                        groupValue="Yes"
                        groupId="withPersonalLoanYes"
                        bind:groupVal={$applicationData.withPersonalLoan}
                      />

                      <Radio
                        groupName="withPersonalLoan"
                        showValue={$_(
                          "home-loan.sanction-profile.no_personal_loan"
                        )}
                        groupValue="No"
                        groupId="withPersonalLoanNo"
                        bind:groupVal={$applicationData.withPersonalLoan}
                      />
                    </div>
                  </div>
                </div>
              {/if}
            {/if}

            {#if $applicationData.sanctionType == "Based On Eligibility" || $applicationData.withPersonalLoan}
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
                  on:click={() => history.back()}>{$_("back_btn")}</button
                >
                <!-- </div> -->
              </div>
            {/if}
          </div>
        </div>
      {:else}
        <div class="w-full bg-white -z-10 py-10 rounded-3xl">
          <div
            class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
          >
            <div
              class="flex flex-col w-full lg:w-11/12 gap-2 pt-[1rem] justify-center"
            >
              <h3 class="font-FirstHead text-minSubHead md:text-headFont">
                <!-- Applicant(s) age is more than allowed Age -->
                {$_("home-loan.sanction-profile.applicant_more_age")}
              </h3>
            </div>
          </div>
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
              }}>{$_("back_btn")}</button
            >
            <!-- </div> -->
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
  /* .back-button.checked {
		background-color: rgba(0, 0, 0, 0.05);
	} */
</style>
