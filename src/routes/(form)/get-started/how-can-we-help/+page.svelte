<script lang="ts">
  import { goto } from "$app/navigation";
  import Loader from "$lib/components/Loader.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import { onMount } from "svelte";
  import { ScrollToPlugin } from "gsap/dist/ScrollToPlugin";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import gsap from "gsap";
  import { _ } from "svelte-i18n";

  gsap.registerPlugin(ScrollToPlugin);

  let checkedNext = false;
  let checkBack = false;
  let loaderValue = false;
  let mobile = false;
  let nextBtn;
  let form;

  if ($applicationData) {
    delete $applicationData?.ApplicationId;
  }
  function balanceTransferObjectCreation() {
    $applicationData.balanceTransferDetails = {};
  }

  if (!$applicationData.showRedMsg) {
    $applicationData.showRedMsg = [];
  }
  if (!$applicationData.showYellowMsg) {
    $applicationData.showYellowMsg = [];
  }

  function toggleBack() {
    checkBack = !checkBack;
    if (checkBack) {
      checkedNext = false;
      setTimeout(() => {
        setTimeout(() => {
          let backBtn = document.getElementById("backBtn");
        }, 250);

        setTimeout(() => {
          goto("/");
        }, 500);
      }, 0);
    }
  }

  function toggleNext() {
    checkedNext = !checkedNext;

    if (checkedNext) {
      checkBack = false;

      setTimeout(() => {
        setTimeout(() => {
          let nextBtn = document.getElementById("nextBtn");
          nextBtn?.classList.add("bg-[#FCB650]");
        }, 250);

        setTimeout(() => {
          if ($applicationData.LoanName == "Home Loan") {
            goto("./home-loans/property-identification");
          } else if ($applicationData.LoanName == "Loan Against Property") {
            goto("lap/property-identification");
          } else if ($applicationData.LoanName == "Plot Loan") {
            goto("plot-loans/selection");
          } else if ($applicationData.LoanName == "Business Loan") {
            goto("collateral-free-loans/selection");
          } else if (
            $applicationData.LoanName == "Personal Loan" ||
            $applicationData?.LoanName == "Professional Loan"
          ) {
            goto("collateral-free-loans/selection");
          }
        }, 500);
      }, 0);
    }
  }

  if ($applicationData) {
    $applicationData.proceedForNextPageOfConstructionOnly = true;
  }

  $: {
    if ($applicationData.LoanType == "Plot + Equity Loan") {
      $applicationData.PlotLoanActivity = "New Loan";
    }
    if (
      $applicationData.LoanName == "Personal Loan" ||
      $applicationData?.LoanName == "Professional Loan"
    ) {
      $applicationData.tellUsApplying = "Individual";
    } else {
      delete $applicationData.tellUsApplying;
      delete $applicationData.changeInApplicantsMsg;
    }
    if (
      $applicationData.LoanType == "Construction Loan Only" &&
      $applicationData.PlotLoanActivity == "Balance Transfer" &&
      $applicationData.anyLoanIsActive == "Yes"
    ) {
      $applicationData.proceedForNextPageOfConstructionOnly = false;
    } else {
      $applicationData.proceedForNextPageOfConstructionOnly = true;
    }
    if ($applicationData.changePlotActivity) {
      $applicationData.LoanType = "Plot + Construction Loan";
      delete $applicationData.anyLoanIsActive;
      delete $applicationData.runningLoan;

      delete $applicationData.constructionLoanUnderstanding;
      delete $applicationData.propertyType;
      delete $applicationData.changePlotActivity;
      $applicationData.proceedForNextPageOfConstructionOnly = true;
    }

    if ($applicationData.constructionLoanUnderstanding == false) {
      delete $applicationData.anyLoanIsActive;
      delete $applicationData.runningLoan;
      delete $applicationData.PlotLoanActivity;
    }
  }

  onMount(() => {
    const handleKeyPress = (e) => {
      if (e.key === "Enter") {
        if (nextBtn && nextBtn.offsetParent !== null) {
          loaderValue = true;
          toggleNext();
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);

    const updateMobileStatus = () => {
      mobile = window.innerWidth <= 768;
    };
    updateMobileStatus(); // Check on mount
    window.addEventListener("resize", updateMobileStatus); // Update on resize

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  });

  function deletedData() {
    let typeOfLoan = $applicationData.LoanName;
    const forbiddenValues = {
      allApplicantDetails: [],
      allExistingApplicantDetails: [{}],
      approvedBankForSelectedByUser: [],
    };
    $applicationData = forbiddenValues;

    $applicationData.LoanName = typeOfLoan;
  }

  onMount(() => {
    let tl = gsap.timeline();
    form = document.getElementById("formData");
  });

  function runFormAnimation() {
    const scrollAmount = window.innerWidth <= 768 ? 600 : 300;

    gsap.to(window, {
      scrollTo: window.scrollY + scrollAmount,
      duration: 0.5,
    });
  }
</script>

<svelte:head>
  <title
    >Digital DSA: Let's Discover Your Ideal Lender with the Best Rates Tailored
    to Your Profile!</title
  >
</svelte:head>

{#if !loaderValue}
  <section
    class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
    id="formData"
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
            <!-- Let's Rock! -->
            {$_("first_page.lets_rock")}
          </h2>

          <div
            class="flex flex-col gap-4 flex-start mt-[1rem] md:mt-[2rem] w-full"
          >
            <h3 class="font-FourthHead text-subPara">
              <!-- What are you looking for? -->
              {$_("first_page.what_are_you_looking")}
            </h3>
            <div class="">
              <p class="font-Paragraph text-leastPara italic">
                <!-- Get started by letting us know a little bit about what you need -->
                {$_("first_page.get_started")}
              </p>
            </div>
          </div>

          <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
            <Radio
              groupName="LoanName"
              showValue={$_("first_page.loan_home")}
              groupValue="Home Loan"
              groupId="HomeLoan"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI =
                  "(HL/Construction/Plot+Construction/Plot)";
              }}
            />
            <Radio
              groupName="LoanName"
              showValue={$_("first_page.plot")}
              groupValue="Plot Loan"
              groupId="PlotLoan"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI =
                  "(HL/Construction/Plot+Construction/Plot)";
              }}
            />

            <Radio
              groupName="LoanName"
              showValue={$_("first_page.loan_lap")}
              groupValue="Loan Against Property"
              groupId="LoanAgainstProperty"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI = "LAP ";
              }}
            />

            <Radio
              groupName="LoanName"
              showValue={$_("first_page.business_loan")}
              groupValue="Business Loan"
              groupId="Business/OD"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI = "Business Loan";
                delete $applicationData.unSecureLoanType;
              }}
            />

            <Radio
              groupName="LoanName"
              showValue={$_("first_page.professional_loan")}
              groupValue="Professional Loan"
              groupId="ProfessionalLoan"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI = "Professional Loan ";
                delete $applicationData.unSecureLoanType;
              }}
            />

            <Radio
              groupName="LoanName"
              showValue={$_("first_page.personal_loan")}
              groupValue="Personal Loan"
              groupId="PersonalLoan"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI = "Personal Loan";
                delete $applicationData.unSecureLoanType;
              }}
            />
          </div>

          {#if $applicationData.LoanName == "Loan Against Property"}
            <div
              class="flex flex-col w-full mt-[3rem] md:mt-[5rem] gap-4 justify-center"
            >
              <div class="flex flex-col gap-2 flex-start w-full">
                <p class="font-FourthHead text-subPara">
                  {$_("first_page.please_choose_one")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- The maximum tenure for LAP is 15 years, and for DOD, it is
                    10 years. -->
                    {$_("first_page.max_tenure_lap")}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="LAPType"
                  showValue={$_("first_page.lap")}
                  groupValue="LAP"
                  groupId="LAPType"
                  bind:groupVal={$applicationData.LAPType}
                  onClick={() => {
                    $applicationData.ProductType = "LAP";
                    delete $applicationData.LoanType;
                  }}
                />

                <Radio
                  groupName="LAPType"
                  showValue={$_("first_page.dod")}
                  groupValue="Drop-line OverDraft (DOD)"
                  groupId="Drop-lineOverDraft"
                  bind:groupVal={$applicationData.LAPType}
                  onClick={() => {
                    delete $applicationData.LoanType;
                    $applicationData.ProductType = "DOD";
                  }}
                />
              </div>
            </div>
          {/if}

          {#if $applicationData.LoanName == "Personal Loan"}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>
              <h3 class="font-FourthHead text-leastPara">
                {$_("first_page.note_worthy")}
              </h3>
              <p class="font-Paragraph text-leastPara italic">
                <!-- Personal loan is intended for salaried people as well as
                Directors of the Pvt Ltd companies, who receive regular monthly
                salary. -->
                {$_("first_page.desc_note_worthy")}
              </p>
              <p class="font-Paragraph text-leastPara italic">
                <!-- For loan amounts exceeding
                <span class="font-FourthHead">₹50 lakhs </span>
                (details will be requested later), lenders typically require
                <span class="font-FourthHead">collateral</span>. In such cases,
                a
                <span class="font-FourthHead">
                  Loan Against Property (LAP)</span
                >
                may be a more suitable option, offering improved eligibility and
                terms. -->
                {@html $_("first_page.loan_over_50_lakh_info")}
              </p>
            </div>
          {/if}

          {#if $applicationData.LoanName == "Business Loan"}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>
              <h3 class="font-FourthHead text-leastPara">
                {$_("first_page.note_worthy")}
              </h3>
              <p class="font-Paragraph text-leastPara italic">
                <!-- Business loans are exclusively for
                <span class="font-FourthHead"
                  >GST registered business entities</span
                >, with a minimum of three years’ filed ITRs. -->
                {@html $_("first_page.business_loan_info")}
              </p>
              <p class="font-Paragraph text-leastPara italic">
                <!-- For loan amounts exceeding
                <span class="font-FourthHead">₹50 lakhs </span>
                (details will be requested later), lenders typically require
                <span class="font-FourthHead">collateral</span>. In such cases,
                a
                <span class="font-FourthHead">
                  Loan Against Property (LAP)</span
                >
                may be a more suitable option, offering improved eligibility and
                terms. -->
                {@html $_("first_page.loan_over_50_lakh_info")}
              </p>
            </div>
          {/if}

          {#if $applicationData.LoanName == "Professional Loan"}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>
              <h3 class="font-FourthHead text-leastPara">
                {$_("first_page.note_worthy")}
              </h3>
              <p class="font-Paragraph text-leastPara italic">
                <!-- Professional loan is intended for self-employed professionals
                i.e. CA, CS, MBBS, Dentist, <a
                  href="/personal-loan/why-banks-avoid-loans-to-police-lawyers-politicians"
                  class="text-dangerColor underline underline-offset-4"
                  target="_blank"
                  rel="noopener noreferrer">Lawyer</a
                > or Architect. -->
                {@html $_("first_page.professional_loan_info")}
              </p>
              <p class="font-Paragraph text-leastPara italic">
                <!-- For loan amounts exceeding
              <span class="font-FourthHead">₹50 lakhs </span>
              (details will be requested later), lenders typically require
              <span class="font-FourthHead">collateral</span>. In such cases, a
              <span class="font-FourthHead"> Loan Against Property (LAP)</span>
              may be a more suitable option, offering improved eligibility and terms. -->
                {@html $_("first_page.loan_over_50_lakh_info")}
              </p>
            </div>
          {/if}

          {#if $applicationData.LoanName}
            {#if $applicationData.LoanName == "Home Loan" || ($applicationData.LoanName == "Loan Against Property" && $applicationData.LAPType)}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start">
                  <p class="font-FourthHead text-subPara">
                    {$_("first_page.type_of_loan_plan")}
                  </p>
                  <div class="">
                    <p class="font-Paragraph text-leastPara italic">
                      <!-- It will help us to identify your requirements,
                      specifically -->
                      {$_("first_page.desc_type_of_loan_plan")}
                    </p>
                  </div>
                </div>
                <div class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer">
                  <Radio
                    groupName="LoanType"
                    groupValue="New Loan"
                    showValue={$_("first_page.new_loan")}
                    groupId="NewLoan"
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      (delete $applicationData.ApplicantIsNRI,
                        delete $applicationData.asPerMap,
                        delete $applicationData.approvedByAuthority,
                        delete $applicationData.propertyIdentified,
                        delete $applicationData.propertyCityName,
                        delete $applicationData.cityOptions,
                        delete $applicationData.sixMonthsPassedAfterRegistry,
                        delete $applicationData.ifPropertyRegistered,
                        delete $applicationData.numberOfDirectorOrApplicant,
                        delete $applicationData.propertyStateName,
                        delete $applicationData.purchaseType);
                      delete $applicationData.dipInProfit;
                      delete $applicationData.incomeTaxAvailableOneFinancialYear;
                      (delete $applicationData.companyContinuouslyProfit,
                        delete $applicationData.propertyType);
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.existingLoan;
                      delete $applicationData.secureLoanType;
                    }}
                  />

                  <Radio
                    groupName="LoanType"
                    groupValue="Balance Transfer With Top-up"
                    showValue={$_("first_page.bt_with_top_up")}
                    groupId="BalanceTransferWithTop-Up"
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      (balanceTransferObjectCreation(),
                        ($applicationData.PropertyStage = "Ready To Move"),
                        delete $applicationData.ApplicantIsNRI,
                        delete $applicationData.asPerMap,
                        delete $applicationData.approvedByAuthority,
                        delete $applicationData?.ConstructionStage,
                        ($applicationData.propertyIdentified = "Yes"),
                        delete $applicationData.propertyCityName,
                        delete $applicationData.cityOptions,
                        delete $applicationData.sixMonthsPassedAfterRegistry,
                        delete $applicationData.ifPropertyRegistered,
                        delete $applicationData.numberOfDirectorOrApplicant,
                        delete $applicationData.propertyStateName,
                        delete $applicationData.purchaseType);
                      delete $applicationData.dipInProfit;
                      delete $applicationData.incomeTaxAvailableOneFinancialYear;
                      (delete $applicationData.companyContinuouslyProfit,
                        delete $applicationData.propertyType);
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.existingLoan;
                      delete $applicationData.secureLoanType;
                    }}
                  />
                  {#if $applicationData.LAPType != "Drop-line OverDraft (DOD)"}
                    <Radio
                      groupName="LoanType"
                      groupValue="Balance Transfer Only"
                      showValue={$_("first_page.bt_only")}
                      groupId="BalanceTransfer"
                      bind:groupVal={$applicationData.LoanType}
                      onClick={() => {
                        (balanceTransferObjectCreation(),
                          (($applicationData.propertyIdentified = "Yes"),
                          delete $applicationData.ApplicantIsNRI,
                          delete $applicationData.asPerMap,
                          delete $applicationData.approvedByAuthority,
                          delete $applicationData.propertyCityName,
                          delete $applicationData.cityOptions,
                          delete $applicationData.sixMonthsPassedAfterRegistry,
                          delete $applicationData.ifPropertyRegistered,
                          delete $applicationData.numberOfDirectorOrApplicant,
                          delete $applicationData.purchaseType,
                          delete $applicationData.propertyStateName),
                          delete $applicationData.dipInProfit);
                        delete $applicationData.incomeTaxAvailableOneFinancialYear;
                        (delete $applicationData.companyContinuouslyProfit,
                          delete $applicationData.propertyType);
                        delete $applicationData.approvedBankForSelectedByUser;
                        delete $applicationData.existingLoan;
                        delete $applicationData.secureLoanType;
                      }}
                    />

                    <Radio
                      groupName="LoanType"
                      groupValue="Top-up Only"
                      showValue={$_("first_page.top_up_only")}
                      groupId="Top-UpOnly"
                      bind:groupVal={$applicationData.LoanType}
                      onClick={() => {
                        (balanceTransferObjectCreation(),
                          ($applicationData.PropertyStage = "Ready To Move"),
                          delete $applicationData?.ConstructionStage,
                          delete $applicationData.ApplicantIsNRI,
                          delete $applicationData.asPerMap,
                          delete $applicationData.approvedByAuthority,
                          ($applicationData.propertyIdentified = "Yes"),
                          delete $applicationData.propertyCityName,
                          delete $applicationData.cityOptions,
                          delete $applicationData.sixMonthsPassedAfterRegistry,
                          delete $applicationData.ifPropertyRegistered,
                          delete $applicationData.numberOfDirectorOrApplicant,
                          delete $applicationData.purchaseType,
                          delete $applicationData.propertyStateName);
                        delete $applicationData.dipInProfit;
                        delete $applicationData.incomeTaxAvailableOneFinancialYear;
                        (delete $applicationData.companyContinuouslyProfit,
                          delete $applicationData.propertyType);
                        delete $applicationData.approvedBankForSelectedByUser;
                        delete $applicationData.existingLoan;
                        delete $applicationData.secureLoanType;
                      }}
                    />
                  {/if}
                </div>
              </div>
              <!-- {#if $applicationData.LoanType}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <p class="font-FourthHead text-subPara">
                    {$_("first_page.existing_obligation")}
                  </p>
                  <p class="font-Paragraph text-leastPara italic">
                    
                    {$_("first_page.desc_existing_obligation")}
                  </p>
                  <div
                    class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                  >
                    <Radio
                      groupName="ExistingLoan"
                      showValue={$_("first_page.have_existing_loan")}
                      groupValue="Yes, in the form of loans"
                      groupId="ExistingLoanOnlyLoan"
                      bind:groupVal={$applicationData.existingLoan}
                      onClick={() => {
                        delete $applicationData.secureLoanType;
                      }}
                    />

                    <Radio
                      groupName="ExistingLoan"
                      groupValue="No, I don’t have any"
                      showValue={$_("first_page.don't_have_existing_loan")}
                      groupId="ExistingLoanNo"
                      bind:groupVal={$applicationData.existingLoan}
                      onClick={() => {
                        delete $applicationData.secureLoanType;
                      }}
                    />
                  </div>
                </div>

                {#if (($applicationData.LoanType != "New Loan" && $applicationData.LoanName == "Home Loan") || $applicationData.LoanName == "Loan Against Property") && $applicationData.existingLoan && $applicationData.existingLoan !== "No, I don’t have any" && $applicationData.LoanType != "Balance Transfer Only"}
                  <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                    <div class="flex flex-col gap-2 flex-start w-full">
                      <p class="font-FourthHead text-subPara">
                        {@html $_("first_page.purpose_of_top_up")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {@html $_("first_page.desc_top_up_usage")}
                        </p>
                      </div>
                    </div>
                    <div
                      class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                    >
                      {#if $applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only"}
                        <Radio
                          groupName="secureLoanType"
                          groupValue="Top-up is for additional personal use"
                          showValue={$_(
                            "first_page.additional_top_up_personal_use"
                          )}
                          groupId="Only Balance Transfer With Top-up LoanType"
                          bind:groupVal={$applicationData.secureLoanType}
                        />
                      {:else if $applicationData.LoanName == "Loan Against Property" && $applicationData.LoanType == "New Loan"}
                        <Radio
                          groupName="secureLoanType"
                          groupValue="Start Fresh with New Loan"
                          showValue={$_("first_page.fresh_loan")}
                          groupId="Start Fresh with New Loan LoanType"
                          bind:groupVal={$applicationData.secureLoanType}
                        />
                      {/if}

                      {#if $applicationData.LoanName == "Loan Against Property" && $applicationData.LoanType == "New Loan"}
                        <Radio
                          groupName="secureLoanType"
                          groupValue="To repay or settle existing loans"
                          showValue={$_("first_page.repay_existing_loan")}
                          groupId="Debt Consolidation secureLoanType"
                          bind:groupVal={$applicationData.secureLoanType}
                        />
                      {:else}
                        <Radio
                          groupName="secureLoanType"
                          groupValue="To repay or settle existing loans"
                          showValue={$_("first_page.repay_existing_loan")}
                          groupId="Debt Consolidation with Top-Up Amount secureLoanType"
                          bind:groupVal={$applicationData.secureLoanType}
                        />
                      {/if}
                    </div>
                  </div>
                {/if}
              {/if} -->
            {:else if $applicationData.LoanName == "Plot Loan"}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start w-full">
                  <p class="font-FourthHead text-subPara">
                    {$_("first_page.type_of_loan_plan")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {$_("first_page.desc_type_of_loan_plan")}
                    </p>
                  </div>
                </div>
                <div
                  class="flex md:w-full flex-col xl:flex-row justify-between gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="PlotLoanActivity"
                    groupValue="New Loan"
                    showValue={$_("first_page.new_loan")}
                    groupId="PlotLoanActivityNew"
                    bind:groupVal={$applicationData.PlotLoanActivity}
                    onClick={() => {
                      delete $applicationData.propertyType;
                      delete $applicationData.LoanType;
                      delete $applicationData.ApplicantIsNRI;
                      delete $applicationData.asPerMap;
                      delete $applicationData.approvedByAuthority;
                      delete $applicationData.approvedBankForSelectedByUser;
                    }}
                  />

                  <Radio
                    groupName="PlotLoanActivity"
                    groupValue="Balance Transfer"
                    showValue={$_("first_page.bt_only")}
                    groupId="PlotLoanActivityBt"
                    bind:groupVal={$applicationData.PlotLoanActivity}
                    onClick={() => {
                      delete $applicationData.propertyType;
                      $applicationData.LoanType = "Plot + Construction Loan";
                      delete $applicationData.ApplicantIsNRI;
                      delete $applicationData.asPerMap;
                      delete $applicationData.approvedByAuthority;
                      delete $applicationData.approvedBankForSelectedByUser;
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.PlotLoanActivity == "New Loan"}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <div class="flex flex-col gap-2 flex-start w-full">
                    <p class="font-FourthHead text-subPara">
                      {#if $applicationData.LoanName == "Plot Loan"}
                        <!-- Please select any one sub-category under Plot Loan. -->
                        {$_("first_page.select_any_sub_category")}
                      {/if}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        <!-- Selecting the correct sub-category for plot loans is
                        essential to avoid confusion in documentation, approval
                        processes, and getting the best interest rates. The
                        right option can simplify these aspects significantly. -->
                        {$_("first_page.desc_select_any_sub_category")}
                      </p>
                    </div>
                  </div>
                  <div
                    class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                  >
                    <Radio
                      groupName="LoanType"
                      groupValue="Plot Loan Only"
                      showValue={$_("first_page.plot")}
                      groupId="NewPlotLoan"
                      bind:groupVal={$applicationData.LoanType}
                      onClick={() => {
                        (delete $applicationData.anyLoanIsActive,
                          delete $applicationData.runningLoan,
                          delete $applicationData.constructionLoanUnderstanding);
                        delete $applicationData.plotOnLoan;
                        delete $applicationData.constructionOnLoan;
                        delete $applicationData.ApplicantIsNRI;
                        delete $applicationData.asPerMap;
                        delete $applicationData.approvedByAuthority;
                        delete $applicationData.approvedBankForSelectedByUser;
                      }}
                    />

                    <Radio
                      groupName="LoanType"
                      groupValue="Plot + Construction Loan"
                      showValue={$_("first_page.loan_plot")}
                      groupId="PlotAndConstructionLoan"
                      bind:groupVal={$applicationData.LoanType}
                      onClick={() => {
                        (delete $applicationData.anyLoanIsActive,
                          delete $applicationData.runningLoan,
                          delete $applicationData.constructionLoanUnderstanding);
                        delete $applicationData.plotOnLoan;
                        delete $applicationData.constructionOnLoan;
                        delete $applicationData.ApplicantIsNRI;
                        delete $applicationData.asPerMap;
                        delete $applicationData.approvedByAuthority;
                        delete $applicationData.approvedBankForSelectedByUser;
                      }}
                    />
                    <Radio
                      groupName="LoanType"
                      groupValue="Plot + Equity Loan"
                      showValue={$_("first_page.plot_equity")}
                      groupId="PlotAndEquityLoan"
                      bind:groupVal={$applicationData.LoanType}
                      onClick={() => {
                        delete $applicationData.constructionLoanUnderstanding;
                        delete $applicationData.plotOnLoan;
                        delete $applicationData.constructionOnLoan;
                        (delete $applicationData.anyLoanIsActive,
                          delete $applicationData.runningLoan);
                        delete $applicationData.ApplicantIsNRI;
                        delete $applicationData.asPerMap;
                        delete $applicationData.approvedByAuthority;
                        delete $applicationData.approvedBankForSelectedByUser;
                      }}
                    />

                    <Radio
                      groupName="LoanType"
                      groupValue="Construction Loan Only"
                      showValue={$_("first_page.construction")}
                      groupId="ConstructionLoanOnly"
                      bind:groupVal={$applicationData.LoanType}
                      onClick={() => {
                        delete $applicationData.constructionLoanUnderstanding;
                        delete $applicationData.plotOnLoan;
                        delete $applicationData.constructionOnLoan;
                        delete $applicationData.depositAsPerATS;
                        delete $applicationData.agreementSellValue;
                        delete $applicationData.deposit;
                        delete $applicationData.dealValue;
                        (delete $applicationData.anyLoanIsActive,
                          delete $applicationData.runningLoan,
                          delete $applicationData.depositAsPerATS);
                        delete $applicationData.ApplicantIsNRI;
                        delete $applicationData.asPerMap;
                        delete $applicationData.approvedByAuthority;
                        delete $applicationData.approvedBankForSelectedByUser;

                        $applicationData.purchaseType = "Resale";
                      }}
                    />
                  </div>
                </div>
              {/if}
              <!-- {#if $applicationData.LoanType}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <p class="font-FourthHead text-subPara">
                    {$_("first_page.existing_obligation")}
                  </p>
                  <p class="font-Paragraph text-leastPara italic">
                   
                    {$_("first_page.desc_existing_obligation")}
                  </p>
                  <div
                    class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                  >
                    <Radio
                      groupName="ExistingLoan"
                      showValue={$_("first_page.have_existing_loan")}
                      groupValue="Yes, in the form of loans"
                      groupId="ExistingLoanOnlyLoan"
                      bind:groupVal={$applicationData.existingLoan}
                    />

                    <Radio
                      groupName="ExistingLoan"
                      groupValue="No, I don’t have any"
                      showValue={$_("first_page.don't_have_existing_loan")}
                      groupId="ExistingLoanNo"
                      bind:groupVal={$applicationData.existingLoan}
                    />
                  </div>
                </div>
              {/if} -->
            {:else if $applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Professional Loan"}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start w-full">
                  <p class="font-FourthHead text-subPara">
                    {@html $_("first_page.avail_unsecured")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {@html $_("first_page.desc_dod_info")}
                    </p>
                  </div>
                </div>
                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  {#if $applicationData.LoanName == "Business Loan"}
                    <Radio
                      groupName="UnSecureLoanType"
                      groupValue="Business Loan"
                      showValue={$_("first_page.business_loan")}
                      groupId="UnSecureLoan"
                      bind:groupVal={$applicationData.unSecureLoanType}
                      onClick={() => {
                        delete $applicationData.LoanType;
                        delete $applicationData.existingLoan;
                        delete $applicationData.approvedBankForSelectedByUser;
                        $applicationData.typeOfROI = "Business Loan";
                      }}
                    />
                  {:else if $applicationData.LoanName == "Personal Loan"}
                    <Radio
                      groupName="UnSecureLoanType"
                      groupValue="Personal Loan"
                      showValue={$_("first_page.personal_loan")}
                      groupId="UnSecureLoan"
                      bind:groupVal={$applicationData.unSecureLoanType}
                      onClick={() => {
                        delete $applicationData.LoanType;
                        delete $applicationData.existingLoan;
                        $applicationData.typeOfROI = "Personal Loan";
                        delete $applicationData.approvedBankForSelectedByUser;
                      }}
                    />
                  {:else if $applicationData.LoanName == "Professional Loan"}
                    <Radio
                      groupName="UnSecureLoanType"
                      groupValue="Professional Loan"
                      showValue={$_("first_page.professional_loan")}
                      groupId="UnSecureLoan"
                      bind:groupVal={$applicationData.unSecureLoanType}
                      onClick={() => {
                        delete $applicationData.LoanType;
                        delete $applicationData.existingLoan;
                        $applicationData.typeOfROI = "Professional Loan ";
                        delete $applicationData.approvedBankForSelectedByUser;
                      }}
                    />
                  {/if}
                  <Radio
                    groupName="unSecureLoanDODType"
                    groupValue="Drop-line OverDraft (DOD)"
                    showValue={$_("first_page.drop_line_overdraft")}
                    groupId="unSecureLoanDOD"
                    bind:groupVal={$applicationData.unSecureLoanType}
                    onClick={() => {
                      delete $applicationData.LoanType;
                      delete $applicationData.existingLoan;
                      if ($applicationData.LoanName == "Professional Loan") {
                        $applicationData.typeOfROI = "Professional Loan DOD";
                      } else {
                        $applicationData.typeOfROI += " DOD";
                      }
                      delete $applicationData.approvedBankForSelectedByUser;
                    }}
                  />
                </div>
              </div>
              {#if $applicationData.unSecureLoanType}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <p class="font-FourthHead text-subPara">
                    {#if $applicationData.LoanName == "Business Loan"}
                      {$_("first_page.business_obligation")}
                    {:else}
                      {$_("first_page.existing_obligation")}
                    {/if}
                  </p>
                  <p class="font-Paragraph text-leastPara italic">
                    {#if $applicationData.LoanName == "Business Loan"}
                      {@html $_("first_page.desc_business_obligation")}
                    {:else}
                      {@html $_("first_page.desc_existing_obligation")}
                    {/if}
                  </p>
                  <div
                    class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                  >
                    <Radio
                      groupName="ExistingLoan"
                      showValue={$_("first_page.have_existing_loan")}
                      groupValue="Yes, in the form of loans"
                      groupId="ExistingLoanOnlyLoan"
                      bind:groupVal={$applicationData.existingLoan}
                      onClick={() => {
                        delete $applicationData.LoanType;
                        delete $applicationData.LoanActivity;
                        if (
                          $applicationData.unSecureLoanType ==
                          "Drop-line OverDraft (DOD)"
                        ) {
                          $applicationData.LoanType = "New Loan";
                        }
                      }}
                    />

                    <Radio
                      groupName="ExistingLoan"
                      showValue={$_("first_page.don't_have_existing_loan")}
                      groupValue="No, I don’t have any"
                      groupId="ExistingLoanNo"
                      bind:groupVal={$applicationData.existingLoan}
                      onChange={() => {
                        $applicationData.LoanType = "New Loan";

                        delete $applicationData.LoanActivity;
                      }}
                    />
                  </div>
                </div>
              {/if}

              {#if $applicationData.existingLoan && $applicationData.existingLoan !== "No, I don’t have any" && $applicationData.unSecureLoanType != "Drop-line OverDraft (DOD)"}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <div class="flex flex-col gap-2 flex-start w-full">
                    <p class="font-FourthHead text-subPara">
                      {$_("first_page.proceed_loan")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        {$_("first_page.desc_proceed_loan")}
                      </p>
                    </div>
                  </div>
                  <div
                    class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                  >
                    <Radio
                      groupName="LoanType"
                      showValue={$_("first_page.fresh_loan")}
                      groupValue="New Loan"
                      groupId="StartFreshwithNewLoan"
                      bind:groupVal={$applicationData.LoanType}
                      onClick={() => {
                        delete $applicationData.LoanActivity;
                        delete $applicationData.approvedBankForSelectedByUser;
                        delete $applicationData.tableLoanEntries;
                        delete $applicationData.tableLimitEntries;
                      }}
                    />

                    <Radio
                      groupName="LoanType"
                      showValue={$_("first_page.balance_transfer")}
                      groupValue="Balance Transfer"
                      groupId="RefinanceSomeLoansWithAdditionalFunding"
                      bind:groupVal={$applicationData.LoanType}
                      onClick={() => {
                        $applicationData.LoanActivity = "Yes";
                        delete $applicationData.approvedBankForSelectedByUser;
                        delete $applicationData.tableLoanEntries;
                        delete $applicationData.tableLimitEntries;
                      }}
                    />
                  </div>
                </div>
              {/if}
            {/if}
          {/if}

          <!-- next button for home and lap loan -->
          {#if ($applicationData.LoanName == "Home Loan" || $applicationData.LoanName == "Loan Against Property") && $applicationData.LoanType && $applicationData.LoanType != ""}
            <div
              class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
            >
              <div
                class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subPara rounded-md back-button test {checkBack
                    ? 'checked'
                    : ''}"
                  on:click={toggleBack}>{$_("first_page.back_btn")}</button
                >

                <button
                  bind:this={nextBtn}
                  type="button"
                  id="nextBtn"
                  class="md:w-4/12 font-Paragraph text-subPara bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    ((loaderValue = true), toggleNext());
                  }}>{$_("first_page.next_btn")}</button
                >
              </div>
            </div>
            <!-- next button for unsecured loan -->
          {:else if ($applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Business Loan" || $applicationData?.LoanName == "Professional Loan") && ($applicationData.LoanType == "New Loan" || $applicationData.LoanActivity)}
            <div
              class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
            >
              <div
                class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subPara rounded-md back-button test {checkBack
                    ? 'checked'
                    : ''}"
                  on:click={toggleBack}>{$_("first_page.back_btn")}</button
                >

                <button
                  type="button"
                  bind:this={nextBtn}
                  id="nextBtn"
                  class="md:w-4/12 font-Paragraph text-subPara bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    ((loaderValue = true), toggleNext());
                  }}>{$_("first_page.next_btn")}</button
                >
              </div>
            </div>

            <!-- next button for Plot loan -->
          {:else if $applicationData.LoanName == "Plot Loan" && (($applicationData.PlotLoanActivity && $applicationData.LoanType && $applicationData.proceedForNextPageOfConstructionOnly) || ($applicationData.runningLoan == "Construction Loan Only" && $applicationData.PlotLoanActivity == "Balance Transfer"))}
            <div
              class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
            >
              <div
                class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subPara rounded-md back-button test {checkBack
                    ? 'checked'
                    : ''}"
                  on:click={toggleBack}>{$_("first_page.back_btn")}</button
                >

                <button
                  type="button"
                  bind:this={nextBtn}
                  id="nextBtn"
                  class="md:w-4/12 font-Paragraph text-subPara bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    ((loaderValue = true), toggleNext());
                  }}>{$_("first_page.next_btn")}</button
                >
              </div>
            </div>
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
                  on:click={() => toggleBack()}
                  >{$_("first_page.back_btn")}</button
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
          <h2 class="font-FirstHead text-minSubHead md:text-headFont">
            {$_("first_page.lets_rock")}
          </h2>
        </div>

        <div class="mt-[2rem] flex flex-col gap-4 justify-center">
          <div class="flex flex-col gap-2 ">
            <h3 class="font-FourthHead text-subParaFont lg:text-paraFont">
              {$_("first_page.what_are_you_looking")}
            </h3>

            <p class="font-Paragraph text-minParaFont italic">
              {$_("first_page.get_started")}
            </p>
          </div>

          <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
            <Radio
              groupName="LoanName"
              showValue={$_("first_page.loan_home")}
              groupValue="Home Loan"
              groupId="HomeLoan"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI =
                  "(HL/Construction/Plot+Construction/Plot)";
              }}
            />
            <Radio
              groupName="LoanName"
              showValue={$_("first_page.plot")}
              groupValue="Plot Loan"
              groupId="PlotLoan"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI =
                  "(HL/Construction/Plot+Construction/Plot)";
              }}
            />

            <Radio
              groupName="LoanName"
              showValue={$_("first_page.loan_lap")}
              groupValue="Loan Against Property"
              groupId="LoanAgainstProperty"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI = "LAP ";
              }}
            />

            <Radio
              groupName="LoanName"
              showValue={$_("first_page.business_loan")}
              groupValue="Business Loan"
              groupId="Business/OD"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI = "Business Loan";
                delete $applicationData.unSecureLoanType;
                delete $applicationData.LoanType;
                delete $applicationData.existingLoan;
              }}
            />

            <Radio
              groupName="LoanName"
              showValue={$_("first_page.professional_loan")}
              groupValue="Professional Loan"
              groupId="ProfessionalLoan"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI = "Professional Loan ";
                delete $applicationData.unSecureLoanType;
                delete $applicationData.LoanType;
                delete $applicationData.existingLoan;
              }}
            />

            <Radio
              groupName="LoanName"
              showValue={$_("first_page.personal_loan")}
              groupValue="Personal Loan"
              groupId="PersonalLoan"
              bind:groupVal={$applicationData.LoanName}
              onClick={() => {
                deletedData();
                runFormAnimation();
                $applicationData.typeOfROI = "Personal Loan";
                delete $applicationData.unSecureLoanType;
                delete $applicationData.LoanType;
                delete $applicationData.existingLoan;
              }}
            />
          </div>
        </div>

        {#if $applicationData.LoanName == "Loan Against Property"}
          <div
            class="flex flex-col w-full mt-[3rem] md:mt-[5rem] gap-4 justify-center"
          >
            <div class="flex flex-col gap-2 flex-start w-full">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("first_page.please_choose_one")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  {$_("first_page.max_tenure_lap")}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="LAPType"
                showValue={$_("first_page.lap")}
                groupValue="LAP"
                groupId="LAPType"
                bind:groupVal={$applicationData.LAPType}
                onClick={() => {
                  $applicationData.ProductType = "LAP";
                  delete $applicationData.LoanType;
                }}
              />

              <Radio
                groupName="LAPType"
                showValue={$_("first_page.dod")}
                groupValue="Drop-line OverDraft (DOD)"
                groupId="Drop-lineOverDraft"
                bind:groupVal={$applicationData.LAPType}
                onClick={() => {
                  delete $applicationData.LoanType;
                  $applicationData.ProductType = "DOD";
                }}
              />
            </div>
          </div>
        {/if}

        {#if $applicationData.LoanName == "Personal Loan"}
          <div
            class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
            ></div>
            <h3 class="font-FourthHead text-minParaFont">
              {$_("first_page.note_worthy")}
            </h3>
            <p class="font-Paragraph text-miniParaFont italic mt-2 mb-2">
              {$_("first_page.desc_note_worthy")}
            </p>

            <p class="font-Paragraph text-miniParaFont italic">
              {@html $_("first_page.loan_over_50_lakh_info")}
            </p>
          </div>
        {/if}

        {#if $applicationData.LoanName == "Business Loan"}
          <div
            class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
            ></div>
            <h3 class="font-FourthHead text-minParaFont">
              {$_("first_page.note_worthy")}
            </h3>
            <p class="font-Paragraph text-miniParaFont italic mt-4 mb-2">
              {@html $_("first_page.business_loan_info")}
            </p>

            <p class="font-Paragraph text-miniParaFont italic">
              {@html $_("first_page.loan_over_50_lakh_info")}
            </p>
          </div>
        {/if}

        {#if $applicationData.LoanName == "Professional Loan"}
          <div
            class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
            ></div>
            <h3 class="font-FourthHead text-minParaFont">
              {$_("first_page.note_worthy")}
            </h3>
            <p class="font-Paragraph text-miniParaFont italic mt-4 mb-2">
              {@html $_("first_page.professional_loan_info")}
            </p>

            <p class="font-Paragraph text-miniParaFont italic">
              {@html $_("first_page.loan_over_50_lakh_info")}
            </p>
          </div>
        {/if}

        {#if $applicationData.LoanName}
          {#if $applicationData.LoanName == "Home Loan" || ($applicationData.LoanName == "Loan Against Property" && $applicationData.LAPType)}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
              <div class="flex flex-col gap-2 flex-start">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_("first_page.type_of_loan_plan")}
                </p>
                <div class="">
                  <p class="font-Paragraph text-minParaFont italic">
                    {$_("first_page.desc_type_of_loan_plan")}
                  </p>
                </div>
              </div>
              <div class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer">
                <Radio
                  groupName="LoanType"
                  groupValue="New Loan"
                  showValue={$_("first_page.new_loan")}
                  groupId="NewLoan"
                  bind:groupVal={$applicationData.LoanType}
                  onClick={() => {
                    (delete $applicationData.ApplicantIsNRI,
                      delete $applicationData.asPerMap,
                      delete $applicationData.approvedByAuthority,
                      delete $applicationData.propertyIdentified,
                      delete $applicationData.propertyCityName,
                      delete $applicationData.cityOptions,
                      delete $applicationData.sixMonthsPassedAfterRegistry,
                      delete $applicationData.ifPropertyRegistered,
                      delete $applicationData.numberOfDirectorOrApplicant,
                      delete $applicationData.propertyStateName,
                      delete $applicationData.purchaseType);
                    delete $applicationData.dipInProfit;
                    delete $applicationData.incomeTaxAvailableOneFinancialYear;
                    (delete $applicationData.companyContinuouslyProfit,
                      delete $applicationData.propertyType);
                    delete $applicationData.approvedBankForSelectedByUser;
                    delete $applicationData.existingLoan;
                    delete $applicationData.secureLoanType;
                  }}
                />

                <Radio
                  groupName="LoanType"
                  groupValue="Balance Transfer With Top-up"
                  showValue={$_("first_page.bt_with_top_up")}
                  groupId="BalanceTransferWithTop-Up"
                  bind:groupVal={$applicationData.LoanType}
                  onClick={() => {
                    (balanceTransferObjectCreation(),
                      ($applicationData.PropertyStage = "Ready To Move"),
                      delete $applicationData.ApplicantIsNRI,
                      delete $applicationData.asPerMap,
                      delete $applicationData.approvedByAuthority,
                      delete $applicationData?.ConstructionStage,
                      ($applicationData.propertyIdentified = "Yes"),
                      delete $applicationData.propertyCityName,
                      delete $applicationData.cityOptions,
                      delete $applicationData.sixMonthsPassedAfterRegistry,
                      delete $applicationData.ifPropertyRegistered,
                      delete $applicationData.numberOfDirectorOrApplicant,
                      delete $applicationData.propertyStateName,
                      delete $applicationData.purchaseType);
                    delete $applicationData.dipInProfit;
                    delete $applicationData.incomeTaxAvailableOneFinancialYear;
                    (delete $applicationData.companyContinuouslyProfit,
                      delete $applicationData.propertyType);
                    delete $applicationData.approvedBankForSelectedByUser;
                    delete $applicationData.existingLoan;
                    delete $applicationData.secureLoanType;
                  }}
                />
                {#if $applicationData.LAPType != "Drop-line OverDraft (DOD)"}
                  <Radio
                    groupName="LoanType"
                    groupValue="Balance Transfer Only"
                    groupId="BalanceTransfer"
                    showValue={$_("first_page.bt_only")}
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      (balanceTransferObjectCreation(),
                        (($applicationData.propertyIdentified = "Yes"),
                        delete $applicationData.ApplicantIsNRI,
                        delete $applicationData.asPerMap,
                        delete $applicationData.approvedByAuthority,
                        delete $applicationData.propertyCityName,
                        delete $applicationData.cityOptions,
                        delete $applicationData.sixMonthsPassedAfterRegistry,
                        delete $applicationData.ifPropertyRegistered,
                        delete $applicationData.numberOfDirectorOrApplicant,
                        delete $applicationData.purchaseType,
                        delete $applicationData.propertyStateName),
                        delete $applicationData.dipInProfit);
                      delete $applicationData.incomeTaxAvailableOneFinancialYear;
                      (delete $applicationData.companyContinuouslyProfit,
                        delete $applicationData.propertyType);
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.existingLoan;
                      delete $applicationData.existingLoan;
                      delete $applicationData.secureLoanType;
                    }}
                  />

                  <Radio
                    groupName="LoanType"
                    groupValue="Top-up Only"
                    groupId="Top-UpOnly"
                    showValue={$_("first_page.top_up_only")}
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      (balanceTransferObjectCreation(),
                        ($applicationData.PropertyStage = "Ready To Move"),
                        delete $applicationData?.ConstructionStage,
                        delete $applicationData.ApplicantIsNRI,
                        delete $applicationData.asPerMap,
                        delete $applicationData.approvedByAuthority,
                        ($applicationData.propertyIdentified = "Yes"),
                        delete $applicationData.propertyCityName,
                        delete $applicationData.cityOptions,
                        delete $applicationData.sixMonthsPassedAfterRegistry,
                        delete $applicationData.ifPropertyRegistered,
                        delete $applicationData.numberOfDirectorOrApplicant,
                        delete $applicationData.purchaseType,
                        delete $applicationData.propertyStateName);
                      delete $applicationData.dipInProfit;
                      delete $applicationData.incomeTaxAvailableOneFinancialYear;
                      (delete $applicationData.companyContinuouslyProfit,
                        delete $applicationData.propertyType);
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.existingLoan;
                      delete $applicationData.secureLoanType;
                    }}
                  />
                {/if}
              </div>
            </div>
          {:else if $applicationData.LoanName == "Plot Loan"}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
              <div class="flex flex-col gap-2 flex-start w-full">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_("first_page.type_of_loan_plan")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    {$_("first_page.desc_type_of_loan_plan")}
                  </p>
                </div>
              </div>
              <div
                class="flex md:w-full flex-col xl:flex-row justify-between gap-1 md:gap-2 xl:gap-4 cursor-pointer"
              >
                <Radio
                  groupName="PlotLoanActivity"
                  groupValue="New Loan"
                  showValue={$_("first_page.new_loan")}
                  groupId="PlotLoanActivityNew"
                  bind:groupVal={$applicationData.PlotLoanActivity}
                  onClick={() => {
                    delete $applicationData.propertyType;
                    delete $applicationData.LoanType;
                    delete $applicationData.ApplicantIsNRI;
                    delete $applicationData.asPerMap;
                    delete $applicationData.approvedByAuthority;
                    delete $applicationData.approvedBankForSelectedByUser;
                  }}
                />

                <Radio
                  groupName="PlotLoanActivity"
                  groupValue="Balance Transfer"
                  showValue={$_("first_page.bt_only")}
                  groupId="PlotLoanActivityBt"
                  bind:groupVal={$applicationData.PlotLoanActivity}
                  onClick={() => {
                    delete $applicationData.propertyType;
                    $applicationData.LoanType = "Plot + Construction Loan";
                    delete $applicationData.ApplicantIsNRI;
                    delete $applicationData.asPerMap;
                    delete $applicationData.approvedByAuthority;
                    delete $applicationData.approvedBankForSelectedByUser;
                  }}
                />
              </div>
            </div>
            {#if $applicationData.PlotLoanActivity == "New Loan"}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start w-full">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {#if $applicationData.LoanName == "Plot Loan"}
                      {$_("first_page.select_any_sub_category")}
                    {/if}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                      {$_("first_page.desc_select_any_sub_category")}
                    </p>
                  </div>
                </div>
                <div class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer">
                  <Radio
                    groupName="LoanType"
                    groupValue="Plot Loan Only"
                    showValue={$_("first_page.plot")}
                    groupId="NewPlotLoan"
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      (delete $applicationData.anyLoanIsActive,
                        delete $applicationData.runningLoan,
                        delete $applicationData.constructionLoanUnderstanding);
                      delete $applicationData.plotOnLoan;
                      delete $applicationData.constructionOnLoan;
                      delete $applicationData.ApplicantIsNRI;
                      delete $applicationData.asPerMap;
                      delete $applicationData.approvedByAuthority;
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.existingLoan;
                    }}
                  />

                  <Radio
                    groupName="LoanType"
                    groupValue="Plot + Construction Loan"
                    showValue={$_("first_page.loan_plot")}
                    groupId="PlotAndConstructionLoan"
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      (delete $applicationData.anyLoanIsActive,
                        delete $applicationData.runningLoan,
                        delete $applicationData.constructionLoanUnderstanding);
                      delete $applicationData.plotOnLoan;
                      delete $applicationData.constructionOnLoan;
                      delete $applicationData.ApplicantIsNRI;
                      delete $applicationData.asPerMap;
                      delete $applicationData.approvedByAuthority;
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.existingLoan;
                    }}
                  />
                  <Radio
                    groupName="LoanType"
                    groupValue="Plot + Equity Loan"
                    showValue={$_("first_page.plot_equity")}
                    groupId="PlotAndEquityLoan"
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      delete $applicationData.constructionLoanUnderstanding;
                      delete $applicationData.plotOnLoan;
                      delete $applicationData.constructionOnLoan;
                      (delete $applicationData.anyLoanIsActive,
                        delete $applicationData.runningLoan);
                      delete $applicationData.ApplicantIsNRI;
                      delete $applicationData.asPerMap;
                      delete $applicationData.approvedByAuthority;
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.existingLoan;
                    }}
                  />

                  <Radio
                    groupName="LoanType"
                    groupValue="Construction Loan Only"
                    showValue={$_("first_page.construction")}
                    groupId="ConstructionLoanOnly"
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      delete $applicationData.constructionLoanUnderstanding;
                      delete $applicationData.plotOnLoan;
                      delete $applicationData.constructionOnLoan;
                      delete $applicationData.depositAsPerATS;
                      delete $applicationData.agreementSellValue;
                      delete $applicationData.deposit;
                      delete $applicationData.dealValue;
                      (delete $applicationData.anyLoanIsActive,
                        delete $applicationData.runningLoan,
                        delete $applicationData.depositAsPerATS);
                      delete $applicationData.ApplicantIsNRI;
                      delete $applicationData.asPerMap;
                      delete $applicationData.approvedByAuthority;
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.existingLoan;

                      $applicationData.purchaseType = "Resale";
                    }}
                  />
                </div>
              </div>
            {/if}
            <!-- {#if $applicationData.LoanType}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_("first_page.existing_obligation")}
                </p>
                <p class="font-Paragraph text-minParaFont italic">
                  {$_("first_page.desc_existing_obligation")}
                </p>
                <div class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer">
                  <Radio
                    groupName="ExistingLoan"
                    showValue={$_("first_page.have_existing_loan")}
                    groupValue="Yes, in the form of loans"
                    groupId="ExistingLoanOnlyLoan"
                    bind:groupVal={$applicationData.existingLoan}
                  />

                  <Radio
                    groupName="ExistingLoan"
                    showValue={$_("first_page.don't_have_existing_loan")}
                    groupValue="No, I don’t have any"
                    groupId="ExistingLoanNo"
                    bind:groupVal={$applicationData.existingLoan}
                  />
                </div>
              </div>
            {/if} -->
          {:else if $applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Professional Loan"}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
              <div class="flex flex-col gap-2 flex-start w-full">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {@html $_("first_page.avail_unsecured")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    {@html $_("first_page.desc_dod_info")}
                  </p>
                </div>
              </div>
              <div
                class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
              >
                {#if $applicationData.LoanName == "Business Loan"}
                  <Radio
                    groupName="UnSecureLoanType"
                    groupValue="Business Loan"
                    groupId="UnSecureLoan"
                    showValue={$_("first_page.business_loan")}
                    bind:groupVal={$applicationData.unSecureLoanType}
                    onClick={() => {
                      delete $applicationData.LoanType;
                      delete $applicationData.existingLoan;
                      delete $applicationData.approvedBankForSelectedByUser;
                      $applicationData.typeOfROI = "Business Loan";
                    }}
                  />
                {:else if $applicationData.LoanName == "Personal Loan"}
                  <Radio
                    groupName="UnSecureLoanType"
                    groupValue="Personal Loan"
                    groupId="UnSecureLoan"
                    showValue={$_("first_page.personal_loan")}
                    bind:groupVal={$applicationData.unSecureLoanType}
                    onClick={() => {
                      delete $applicationData.LoanType;
                      delete $applicationData.existingLoan;
                      $applicationData.typeOfROI = "Personal Loan";
                      delete $applicationData.approvedBankForSelectedByUser;
                    }}
                  />
                {:else if $applicationData.LoanName == "Professional Loan"}
                  <Radio
                    groupName="UnSecureLoanType"
                    groupValue="Professional Loan"
                    showValue={$_("first_page.professional_loan")}
                    groupId="UnSecureLoan"
                    bind:groupVal={$applicationData.unSecureLoanType}
                    onClick={() => {
                      delete $applicationData.LoanType;
                      delete $applicationData.existingLoan;
                      $applicationData.typeOfROI = "Professional Loan ";
                      delete $applicationData.approvedBankForSelectedByUser;
                    }}
                  />
                {/if}
                <Radio
                  groupName="unSecureLoanDODType"
                  groupValue="Drop-line OverDraft (DOD)"
                  groupId="unSecureLoanDOD"
                  bind:groupVal={$applicationData.unSecureLoanType}
                  showValue={$_("first_page.drop_line_overdraft")}
                  onClick={() => {
                    delete $applicationData.LoanType;
                    delete $applicationData.existingLoan;

                    if ($applicationData.LoanName == "Professional Loan") {
                      $applicationData.typeOfROI = "Professional Loan DOD";
                    } else {
                      $applicationData.typeOfROI += " DOD";
                    }
                    delete $applicationData.approvedBankForSelectedByUser;
                  }}
                />
              </div>
            </div>
            {#if $applicationData.unSecureLoanType}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {#if $applicationData.LoanName == "Business Loan"}
                    {$_("first_page.business_obligation")}
                  {:else}
                    {$_("first_page.existing_obligation")}
                  {/if}
                </p>
                <p class="font-Paragraph text-minParaFont italic">
                  {#if $applicationData.LoanName == "Business Loan"}
                    {@html $_("first_page.desc_business_obligation")}
                  {:else}
                    {@html $_("first_page.desc_existing_obligation")}
                  {/if}
                </p>
                <div class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer">
                  <Radio
                    groupName="ExistingLoan"
                    showValue={$_("first_page.have_existing_loan")}
                    groupValue="Yes, in the form of loans"
                    groupId="ExistingLoanOnlyLoan"
                    bind:groupVal={$applicationData.existingLoan}
                    onClick={() => {
                      delete $applicationData.LoanType;
                      delete $applicationData.LoanActivity;
                      if (
                        $applicationData.unSecureLoanType ==
                        "Drop-line OverDraft (DOD)"
                      ) {
                        $applicationData.LoanType = "New Loan";
                      }
                    }}
                  />

                  <Radio
                    groupName="ExistingLoan"
                    groupValue="No, I don’t have any"
                    showValue={$_("first_page.don't_have_existing_loan")}
                    groupId="ExistingLoanNo"
                    bind:groupVal={$applicationData.existingLoan}
                    onChange={() => {
                      $applicationData.LoanType = "New Loan";

                      delete $applicationData.LoanActivity;
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.existingLoan && $applicationData.existingLoan !== "No, I don’t have any" && $applicationData.unSecureLoanType != "Drop-line OverDraft (DOD)"}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start w-full">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_("first_page.proceed_loan")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                      {$_("first_page.desc_proceed_loan")}
                    </p>
                  </div>
                </div>
                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="LoanType"
                    showValue={$_("first_page.fresh_loan")}
                    groupValue="New Loan"
                    groupId="StartFreshwithNewLoan"
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      delete $applicationData.LoanActivity;
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.tableLoanEntries;
                      delete $applicationData.tableLimitEntries;
                    }}
                  />

                  <Radio
                    groupName="LoanType"
                    showValue={$_("first_page.balance_transfer")}
                    groupValue="Balance Transfer"
                    groupId="RefinanceSomeLoansWithAdditionalFunding"
                    bind:groupVal={$applicationData.LoanType}
                    onClick={() => {
                      $applicationData.LoanActivity = "Yes";
                      delete $applicationData.approvedBankForSelectedByUser;
                      delete $applicationData.tableLoanEntries;
                      delete $applicationData.tableLimitEntries;
                    }}
                  />
                </div>
              </div>
            {/if}
          {/if}
        {/if}

        <!-- buttons  -->
        {#if ($applicationData.LoanName == "Home Loan" || $applicationData.LoanName == "Loan Against Property") && $applicationData.LoanType && $applicationData.LoanType != ""}
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
            <button
              type="button"
              id="backBtn"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subParaFont rounded-md back-button test {checkBack
                ? 'checked'
                : ''}"
              on:click={toggleBack}>{$_("first_page.back_btn")}</button
            >

            <button
              bind:this={nextBtn}
              type="button"
              id="nextBtn"
              class="md:w-4/12 font-Paragraph text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                ? 'checked'
                : ''}"
              on:click={() => {
                ((loaderValue = true), toggleNext());
              }}>{$_("first_page.next_btn")}</button
            >
          </div>
        {:else if ($applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Business Loan" || $applicationData?.LoanName == "Professional Loan") && ($applicationData.LoanType == "New Loan" || $applicationData.LoanActivity)}
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
            <button
              type="button"
              id="backBtn"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subParaFont rounded-md back-button test {checkBack
                ? 'checked'
                : ''}"
              on:click={toggleBack}>{$_("first_page.back_btn")}</button
            >

            <button
              bind:this={nextBtn}
              type="button"
              id="nextBtn"
              class="md:w-4/12 font-Paragraph text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                ? 'checked'
                : ''}"
              on:click={() => {
                ((loaderValue = true), toggleNext());
              }}>{$_("first_page.next_btn")}</button
            >
          </div>
        {:else if $applicationData.LoanName == "Plot Loan" && (($applicationData.PlotLoanActivity && $applicationData.LoanType && $applicationData.proceedForNextPageOfConstructionOnly) || ($applicationData.runningLoan == "Construction Loan Only" && $applicationData.PlotLoanActivity == "Balance Transfer"))}
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
            <button
              type="button"
              id="backBtn"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subParaFont rounded-md back-button test {checkBack
                ? 'checked'
                : ''}"
              on:click={toggleBack}>{$_("first_page.back_btn")}</button
            >

            <button
              type="button"
              bind:this={nextBtn}
              id="nextBtn"
              class="md:w-4/12 font-Paragraph text-minParaFont lg:text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                ? 'checked'
                : ''}"
              on:click={() => {
                ((loaderValue = true), toggleNext());
              }}>{$_("first_page.next_btn")}</button
            >
          </div>
        {:else}
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
            <button
              type="button"
              id="backBtn"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
              on:click={() => toggleBack()}>{$_("first_page.back_btn")}</button
            >
          </div>
        {/if}
      </div>
    {/if}
  </section>
{:else}
  <div class="flex flex-col items-center justify-center h-screen">
    <Loader />
  </div>
{/if}

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }

  @keyframes radiation {
    0% {
      border-color: rgb(182, 10, 1); /* Semi-transparent yellow */
      box-shadow: 0 0 5px rgba(191, 7, 182, 0.852);
    }
    50% {
      border-color: rgba(255, 255, 0, 1); /* Fully opaque yellow */
      box-shadow: 0 0 15px rgba(255, 255, 0, 0.8);
    }
    100% {
      border-color: rgba(234, 154, 25, 0.963); /* Semi-transparent yellow */
      box-shadow: 0 0 5px rgba(169, 79, 27, 0.337);
    }
  }

  .glowEffect {
    width: 220px;
    height: 50px;
    border: none;
    outline: none;
    color: #fff;
    background: #111;
    cursor: pointer;
    position: relative;
    z-index: 0;
    border-radius: 10px;
  }

  .glowEffect:before {
    content: "";
    background: linear-gradient(
      45deg,
      #ff0000,
      #ff7300,
      #fffb00,
      #48ff00,
      #00ffd5,
      #002bff,
      #7a00ff,
      #ff00c8,
      #ff0000
    );
    position: absolute;
    top: -2px;
    left: -2px;
    background-size: 400%;
    z-index: -1;
    filter: blur(5px);
    width: calc(100% + 4px);
    height: calc(100% + 4px);
    animation: glowing 20s linear infinite;
    opacity: 1; /* Set the opacity to 1 by default */
    transition: opacity 0.3s ease-in-out;
    border-radius: 10px;
  }

  .glowEffect:active:after {
    background: transparent;
  }

  .glowEffect:after {
    z-index: -1;
    content: "";
    position: absolute;
    width: 100%;
    height: 100%;
    background: #111;
    border: 2px solid #fcb650;
    left: 0;
    top: 0;
    border-radius: 10px;
  }

  @keyframes glowing {
    0% {
      background-position: 0 0;
    }
    50% {
      background-position: 400% 0;
    }
    100% {
      background-position: 0 0;
    }
  }
</style>
