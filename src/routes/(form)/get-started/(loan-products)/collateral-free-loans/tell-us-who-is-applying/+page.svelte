<script lang="ts">
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { onMount } from "svelte";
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

  let companyNameArray = [
    "select company name",
    "One Person Company (OPC)",
    "Partnership firm",
    "Limited Liability Partnership (LLP)",
    "Private Limited Company (Pvt. Ltd.)",
  ];
  let applicantType = "";
  let businessType = "";
  $: {
    if (applicantType == "") {
      if ($applicationData.tellUsApplying == "Individual") {
        applicantType = "Sole-Proprietorship";
      } else if (
        $applicationData.tellUsApplying == "Company (Non-individual entity)"
      ) {
        applicantType = "Company (Non-individual entity)";
      }
    }
    if ($applicationData.numberOfDirectorOrApplicant > 8) {
      $applicationData.numberOfDirectorOrApplicant = 8;
    }

    if (applicantType == "Sole-Proprietorship") {
      $applicationData.tellUsApplying = "Individual";
    } else if (applicantType == "Company (Non-individual entity)") {
      $applicationData.tellUsApplying = "Company (Non-individual entity)";
    }
    if (!$applicationData.tellUsApplying) {
      delete $applicationData.numberOfDirectorOrApplicant;
      delete $applicationData.companyContinuouslyProfit;
      $applicationData.typeOfCompany = "select company name";
      $applicationData.businessType = "";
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
          <h3 class="font-FirstHead text-title">
            {$_("tell_us_who_is_applying.title")}
          </h3>

          <div class="flex flex-col gap-2 flex-start w-full">
            <p class="font-FourthHead text-subPara">
              {#if $applicationData.LoanType == "Balance Transfer" || $applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only"}
                {$_("tell_us_who_is_applying.who_on_existing_loan")}
              {:else if $applicationData.LoanType == "New Loan"}
                {$_("tell_us_who_is_applying.who_is_applying")}
              {/if}
            </p>
          </div>

          <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
            <Radio
              groupName="applying"
              groupValue="Sole-Proprietorship"
              showValue={$_("tell_us_who_is_applying.sole_proprietorship")}
              groupId="applyingForSole-Proprietorship"
              onClick={() => {
                if (applicantType != "Sole-Proprietorship") {
                  ($applicationData.allExistingApplicantDetails = []),
                    delete $applicationData.companyContinuouslyProfit,
                    delete $applicationData.businessType;
                  ($applicationData.allApplicantDetails = []),
                    ($applicationData.dipInProfit = false),
                    ($applicationData.incomeTaxAvailableOneFinancialYear = false),
                    delete $applicationData?.companyContinuouslyProfit,
                    delete $applicationData?.changeInApplicantsMsg,
                    delete $applicationData.balanceTransferDetails
                      ?.changeInLoanStructure,
                    delete $applicationData?.ContinuityProof,
                    delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                    delete $applicationData?.typeOfCompany,
                    ($applicationData.numberOfDirectorOrApplicant = "");
                }
              }}
              bind:groupVal={applicantType}
            />

            <Radio
              groupName="applying"
              groupValue="Company (Non-individual entity)"
              showValue={$_("tell_us_who_is_applying.company")}
              groupId="applyingForCompany"
              onClick={() => {
                if (applicantType != "Company (Non-individual entity)") {
                  ($applicationData.numberOfDirectorOrApplicant = ""),
                    delete $applicationData.companyContinuouslyProfit,
                    delete $applicationData.businessType;
                  ($applicationData.allExistingApplicantDetails = []),
                    delete $applicationData?.changeInApplicantsMsg,
                    delete $applicationData.balanceTransferDetails
                      ?.changeInLoanStructure,
                    delete $applicationData?.ContinuityProof,
                    delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                    ($applicationData.allApplicantDetails = []);
                }
              }}
              bind:groupVal={applicantType}
            />
          </div>

          {#if $applicationData.tellUsApplying == "Individual" || $applicationData.tellUsApplying == "Company (Non-individual entity)"}
            <div
              class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem] flex-start w-full"
            >
              <p class="font-FourthHead text-subPara">
                {$_("tell_us_who_is_applying.business_type")}
              </p>
              <p class="font-Paragraph text-leastPara italic">
                {@html $_("tell_us_who_is_applying.desc_business_type")}
              </p>
            </div>

            <div class="grid md:grid-cols-2 gap-2 cursor-pointer mt-2">
              <Radio
                groupName="businessType"
                showValue={$_("tell_us_who_is_applying.manufacture_type")}
                groupValue="Manufacturing"
                groupId="businessType-manufacturing"
                bind:groupVal={$applicationData.businessType}
              />

              <Radio
                groupName="businessType"
                showValue={$_("tell_us_who_is_applying.service_type")}
                groupValue="Service industry"
                groupId="businessType-service"
                bind:groupVal={$applicationData.businessType}
              />
              <Radio
                groupName="businessType"
                showValue={$_("tell_us_who_is_applying.retail_type")}
                groupValue="Retail"
                groupId="businessType-retail"
                bind:groupVal={$applicationData.businessType}
              />

              <Radio
                groupName="businessType"
                showValue={$_("tell_us_who_is_applying.trading_type")}
                groupValue="Trading"
                groupId="businessType-trading"
                bind:groupVal={$applicationData.businessType}
              />
            </div>
          {/if}

          {#if $applicationData.tellUsApplying == "Company (Non-individual entity)" && $applicationData.businessType}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <label for="employType" class="font-FourthHead text-subPara"
                >{$_("tell_us_who_is_applying.what_company")}</label
              >

              <select
                name=""
                id="employType"
                class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                bind:value={$applicationData.typeOfCompany}
              >
                {#each companyNameArray as item, i}
                  <option value={item}>{item}</option>
                {/each}
              </select>
            </div>
          {/if}
          {#if ($applicationData.typeOfCompany != "select company name" || $applicationData.tellUsApplying == "Individual") && $applicationData.businessType}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
              <p class="font-FourthHead text-subPara">
                {$_("tell_us_who_is_applying.is_company_profit")}
              </p>
            </div>

            <div
              class="flex md:w-full flex-col md:flex-row justify-between gap-2 cursor-pointer"
            >
              <Radio
                groupName="companyContinuouslyProfit"
                groupValue="Yes"
                showValue={$_("tell_us_who_is_applying.is_profit")}
                groupId="companyContinuouslyProfitYes"
                bind:groupVal={$applicationData.companyContinuouslyProfit}
                onClick={() => {
                  ($applicationData.dipInProfit = false),
                    ($applicationData.numberOfDirectorOrApplicant = null);
                }}
              />
              <Radio
                groupName="companyContinuouslyProfit"
                groupValue="No"
                showValue={$_("tell_us_who_is_applying.not_profit")}
                groupId="companyContinuouslyProfitNo"
                bind:groupVal={$applicationData.companyContinuouslyProfit}
                onClick={() => {
                  ($applicationData.dipInProfit = false),
                    ($applicationData.numberOfDirectorOrApplicant = null);
                }}
              />
            </div>
            {#if $applicationData.companyContinuouslyProfit == "No"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>
                <div class="flex items-center mb-2">
                  <span class="text-yellow-500 text-subPara mr-2">🔔</span>
                  <h2 class="text-subPara font-FourthHead text-yellow-800">
                    {$_("tell_us_who_is_applying.carefully")}
                  </h2>
                </div>
                <p class="font-Paragraph text-leastPara text-gray-800 mb-6">
                  {@html $_("tell_us_who_is_applying.desc_carefully")}
                </p>
                <p class="font-Paragraph text-leastPara text-gray-800">
                  {$_("tell_us_who_is_applying.help_msg_carefully1")}
                </p>
                <p class="font-Paragraph text-leastPara text-black mb-4">
                  {$_("tell_us_who_is_applying.help_msg_carefully2")}
                </p>

                <div class=" float-right">
                  <label
                    for="PropertyApplicantMessageShown"
                    class="flex items-center gap-2 mt-2"
                  >
                    <input
                      id="PropertyApplicantMessageShown"
                      type="checkbox"
                      bind:checked={$applicationData.dipInProfit}
                      on:change={() => {
                        if (!$applicationData.dipInProfit) {
                          $applicationData.numberOfDirectorOrApplicant = null;
                        }
                      }}
                    />
                    <p class="font-Paragraph text-leastPara">
                      {$_("tell_us_who_is_applying.understand")}
                    </p>
                  </label>
                </div>
              </div>
            {/if}
          {/if}
          {#if ($applicationData.companyContinuouslyProfit == "Yes" || $applicationData.dipInProfit) && $applicationData.tellUsApplying != "Individual" && $applicationData.typeOfCompany != "One Person Company (OPC)"}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  {$_("tell_us_who_is_applying.directors_number")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    {$_("tell_us_who_is_applying.desc_directors_number")}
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
                  <i class="fa-solid fa-user-group"></i>
                </div>
                <div>
                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    on:keyup={() => {
                      if ($applicationData.numberOfDirectorOrApplicant < 0) {
                        $applicationData.numberOfDirectorOrApplicant = 0;
                      }
                    }}
                    placeholder="Enter  the number "
                    class="border outline-none font-Paragraph text-leastPara md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.numberOfDirectorOrApplicant}
                  />
                </div>
              </div>
              {#if $applicationData.numberOfDirectorOrApplicant == 1}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara italic">
                    {@html $_("tell_us_who_is_applying.important_info")}
                  </p>
                </div>
              {/if}
            </div>
          {/if}

          {#if $applicationData.tellUsApplying == "Individual" && ($applicationData.companyContinuouslyProfit == "Yes" || $applicationData.dipInProfit)}
            <NavigationButton bind:loaderValue />
          {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)" && ($applicationData.numberOfDirectorOrApplicant > 1 || ($applicationData.typeOfCompany == "One Person Company (OPC)" && ($applicationData.companyContinuouslyProfit == "Yes" || $applicationData.dipInProfit)))}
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
                  on:click={() => history.back()}>{$_("back-btn")}</button
                >
              </div>
            </div>
          {/if}
        </div>
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2 flex-start w-full">
          <h3
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            <!-- {$_("tell_us_who_is_applying.title")} -->
            {$_("tell_us_who_is_applying.title")}
          </h3>

          <div class="flex flex-col gap-2 mt-[2rem] flex-start w-full">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              {#if $applicationData.LoanType == "Balance Transfer" || $applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only"}
                {$_("tell_us_who_is_applying.who_on_existing_loan")}
              {:else if $applicationData.LoanType == "New Loan"}
                {$_("tell_us_who_is_applying.who_is_applying")}
              {/if}
            </p>
          </div>

          <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
            <Radio
              groupName="applying"
              groupValue="Sole-Proprietorship"
              showValue={$_("tell_us_who_is_applying.sole_proprietorship")}
              groupId="applyingForSole-Proprietorship"
              bind:groupVal={applicantType}
              onClick={() => {
                if (applicantType != "Sole-Proprietorship") {
                  ($applicationData.allExistingApplicantDetails = []),
                    delete $applicationData.companyContinuouslyProfit,
                    delete $applicationData.businessType;
                  ($applicationData.allApplicantDetails = []),
                    ($applicationData.dipInProfit = false),
                    ($applicationData.incomeTaxAvailableOneFinancialYear = false),
                    delete $applicationData?.companyContinuouslyProfit,
                    delete $applicationData?.changeInApplicantsMsg,
                    delete $applicationData.balanceTransferDetails
                      ?.changeInLoanStructure,
                    delete $applicationData?.ContinuityProof,
                    delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                    delete $applicationData?.typeOfCompany,
                    ($applicationData.numberOfDirectorOrApplicant = "");
                }
              }}
            />

            <Radio
              groupName="applying"
              showValue={$_("tell_us_who_is_applying.company")}
              groupValue="Company (Non-individual entity)"
              groupId="applyingForCompany"
              bind:groupVal={applicantType}
              onClick={() => {
                if (applicantType != "Company (Non-individual entity)") {
                  ($applicationData.numberOfDirectorOrApplicant = ""),
                    delete $applicationData.companyContinuouslyProfit,
                    delete $applicationData.businessType;
                  ($applicationData.allExistingApplicantDetails = []),
                    delete $applicationData?.changeInApplicantsMsg,
                    delete $applicationData.balanceTransferDetails
                      ?.changeInLoanStructure,
                    delete $applicationData?.ContinuityProof,
                    delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                    ($applicationData.allApplicantDetails = []);
                }
              }}
            />
          </div>

          {#if $applicationData.tellUsApplying == "Individual" || $applicationData.tellUsApplying == "Company (Non-individual entity)"}
            <div
              class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem] flex-start w-full"
            >
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("tell_us_who_is_applying.business_type")}
              </p>
              <p class="font-Paragraph text-minParaFont italic">
                {@html $_("tell_us_who_is_applying.desc_business_type")}
              </p>
            </div>

            <div class="grid md:grid-cols-2 gap-2 cursor-pointer mt-2">
              <Radio
                groupName="businessType"
                showValue={$_("tell_us_who_is_applying.manufacture_type")}
                groupValue="Manufacturing"
                groupId="businessType-manufacturing"
                bind:groupVal={$applicationData.businessType}
              />

              <Radio
                groupName="businessType"
                showValue={$_("tell_us_who_is_applying.service_type")}
                groupValue="Service industry"
                groupId="businessType-service"
                bind:groupVal={$applicationData.businessType}
              />
              <Radio
                groupName="businessType"
                showValue={$_("tell_us_who_is_applying.retail_type")}
                groupValue="Retail"
                groupId="businessType-retail"
                bind:groupVal={$applicationData.businessType}
              />

              <Radio
                groupName="businessType"
                showValue={$_("tell_us_who_is_applying.trading_type")}
                groupValue="Trading"
                groupId="businessType-trading"
                bind:groupVal={$applicationData.businessType}
              />
            </div>
          {/if}

          {#if $applicationData.tellUsApplying == "Company (Non-individual entity)" && $applicationData.businessType}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <label
                for="employType"
                class="font-FourthHead text-subParaFont lg:text-paraFont"
                >{$_("tell_us_who_is_applying.what_company")}</label
              >

              <select
                name=""
                id="employType"
                class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                bind:value={$applicationData.typeOfCompany}
              >
                {#each companyNameArray as item}
                  <option value={item}>{item}</option>
                {/each}
              </select>
            </div>
          {/if}
          {#if ($applicationData.typeOfCompany != "select company name" || $applicationData.tellUsApplying == "Individual") && $applicationData.businessType}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("tell_us_who_is_applying.is_company_profit")}
              </p>
            </div>

            <div
              class="flex md:w-full flex-col md:flex-row justify-between gap-2 cursor-pointer"
            >
              <Radio
                groupName="companyContinuouslyProfit"
                groupValue="Yes"
                showValue={$_("tell_us_who_is_applying.is_profit")}
                groupId="companyContinuouslyProfitYes"
                bind:groupVal={$applicationData.companyContinuouslyProfit}
                onClick={() => {
                  ($applicationData.dipInProfit = false),
                    ($applicationData.numberOfDirectorOrApplicant = null);
                }}
              />
              <Radio
                groupName="companyContinuouslyProfit"
                groupValue="No"
                showValue={$_("tell_us_who_is_applying.not_profit")}
                groupId="companyContinuouslyProfitNo"
                bind:groupVal={$applicationData.companyContinuouslyProfit}
                onClick={() => {
                  ($applicationData.dipInProfit = false),
                    ($applicationData.numberOfDirectorOrApplicant = null);
                }}
              />
            </div>
            {#if $applicationData.companyContinuouslyProfit == "No"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <div class="flex items-center mb-2">
                  <span class="text-yellow-500 text-mobSubHead mr-2">🔔</span>
                  <h2 class="text-lg font-FourthHead text-yellow-800">
                    {$_("tell_us_who_is_applying.carefully")}
                  </h2>
                </div>
                <p class="font-Paragraph text-minParaFont text-gray-800 mb-7">
                  {@html $_("tell_us_who_is_applying.desc_carefully")}
                </p>
                <p class="font-Paragraph text-minParaFont text-gray-800">
                  {$_("tell_us_who_is_applying.help_msg_carefully1")}
                </p>
                <p class="font-Paragraph text-minParaFont text-black mb-4">
                  {$_("tell_us_who_is_applying.help_msg_carefully2")}
                </p>

                <div class=" float-right">
                  <label
                    for="PropertyApplicantMessageShown"
                    class="flex items-center gap-2"
                  >
                    <input
                      id="PropertyApplicantMessageShown"
                      type="checkbox"
                      bind:checked={$applicationData.dipInProfit}
                      on:change={() => {
                        if (!$applicationData.dipInProfit) {
                          $applicationData.numberOfDirectorOrApplicant = null;
                        }
                      }}
                    />
                    <p class="font-Paragraph text-paraFont">
                      {$_("tell_us_who_is_applying.understand")}
                    </p>
                  </label>
                </div>
              </div>
            {/if}
          {/if}
          {#if ($applicationData.companyContinuouslyProfit == "Yes" || $applicationData.dipInProfit) && $applicationData.tellUsApplying != "Individual" && $applicationData.typeOfCompany != "One Person Company (OPC)"}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_("tell_us_who_is_applying.directors_number")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    {$_("tell_us_who_is_applying.desc_directors_number")}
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
                  <i class="fa-solid fa-user-group"></i>
                </div>
                <div>
                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    on:keyup={() => {
                      if ($applicationData.numberOfDirectorOrApplicant < 0) {
                        $applicationData.numberOfDirectorOrApplicant = 0;
                      }
                    }}
                    placeholder="Enter  the number "
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.numberOfDirectorOrApplicant}
                  />
                </div>
              </div>
              {#if $applicationData.numberOfDirectorOrApplicant == 1}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-minParaFont italic">
                    {@html $_("tell_us_who_is_applying.important_info")}
                  </p>

                  <br />
                </div>
              {/if}
            </div>
          {/if}

          {#if $applicationData.tellUsApplying == "Individual" && ($applicationData.companyContinuouslyProfit == "Yes" || $applicationData.dipInProfit)}
            <NavigationButton bind:loaderValue />
          {:else if $applicationData.tellUsApplying == "Company (Non-individual entity)" && ($applicationData.numberOfDirectorOrApplicant > 1 || ($applicationData.typeOfCompany == "One Person Company (OPC)" && ($applicationData.companyContinuouslyProfit == "Yes" || $applicationData.dipInProfit)))}
            <NavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
              <button
                type="button"
                id="backBtn"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                on:click={() => history.back()}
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
