<script lang="ts">
  import { goto } from "$app/navigation";
  import Loader from "$lib/components/Loader.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { appointmentData } from "$lib/store/stores";
  import { onMount } from "svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";

  let checkedNext = false;
  let checkBack = false;
  let mobile = false;
  let loaderValue = false;
  let loanType = "";

  function toggleBack() {
    checkBack = !checkBack;
    if (checkBack) {
      checkedNext = false;
      setTimeout(() => {
        setTimeout(() => {
          let backBtn = document.getElementById("backBtn");
        }, 250);

        setTimeout(() => {
          goto("./");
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
          if ($appointmentData.ServiceType) {
            goto("pick-a-slot");
          }
        }, 500);
      }, 0);
    }
  }

  function deleteAllData() {
    $appointmentData = {};

    if (loanType != "") {
      $appointmentData.ServiceType = loanType;
    }
  }
  function backbutton() {
    $appointmentData = {};
  }

  function deletedData() {
    let typeOfLoan = $appointmentData.LoanName;
    const forbiddenValues = {};
    $appointmentData = forbiddenValues;
    if (loanType != "") {
      $appointmentData.ServiceType = loanType;
    }
    $appointmentData.LoanName = typeOfLoan;
  }

  $: {
    if ($appointmentData.LoanType == "Plot + Equity Loan") {
      $appointmentData.PlotLoanActivity = "New Loan";
    }
    if (
      $appointmentData.LoanName == "Personal Loan" ||
      $appointmentData?.LoanName == "Professional Loan"
    ) {
      $appointmentData.tellUsApplying = "Individual";
    } else {
      delete $appointmentData.tellUsApplying;
    }
    if (
      $appointmentData.LoanType == "Construction Loan Only" &&
      $appointmentData.PlotLoanActivity == "Balance Transfer" &&
      $appointmentData.anyLoanIsActive == "Yes"
    ) {
    } else {
    }
    if ($appointmentData.changePlotActivity) {
      $appointmentData.LoanType = "Plot + Construction Loan";
      delete $appointmentData.anyLoanIsActive;
      delete $appointmentData.runningLoan;

      delete $appointmentData.constructionLoanUnderstanding;
      delete $appointmentData.propertyType;
      delete $appointmentData.changePlotActivity;
    }
    if ($appointmentData.constructionLoanUnderstanding == false) {
      delete $appointmentData.anyLoanIsActive;
      delete $appointmentData.runningLoan;
      delete $appointmentData.PlotLoanActivity;
    }
  }

  onMount(() => {
    const updateMobileStatus = () => {
      mobile = window.innerWidth <= 768;
    };
    updateMobileStatus();
    window.addEventListener("resize", updateMobileStatus);
  });
</script>

<svelte:head>
  <title
    >Digital DSA: Let's Discover Your Ideal Lender with the Best Rates Tailored
    to Your Profile!</title
  >
</svelte:head>

{#if !loaderValue}
  <section
    class="w-full bg-white text-black rounded-3xl z-10 shadow-md shadow-firstBg/50 border relative"
    id="formData"
  >
    <div class="absolute right-[1rem] md:right-[2rem] top-4 md:w-full">
      <FormLogo mobileFill="black" />
    </div>
    <div
      class="flex flex-col md:flex-row gap-8 justify-center px-[1rem] md:px-[2rem] lg:px-0 mx-auto w-full md:pb-10"
    >
      <div class="flex flex-col w-full lg:w-11/12 justify-center">
        <div class="flex w-[80%] lg:w-full py-[1rem] md:py-[2rem]">
          <h2 class="font-ThirdHead text-mobSubHead md:text-headFont">
            What are you looking for?
          </h2>
        </div>
        {#if $appointmentData?.ServiceType != "Loan"}
          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-2 flex-start w-full">
              <h3 class="font-FourthHead text-subParaFont lg:text-paraFont">
                Which service are you looking for?
              </h3>
              <p class="font-Paragraph text-minParaFont">
                Get started by letting us know a little bit about what you need
              </p>
            </div>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="Loan"
                groupValue="Loan"
                groupId="Loan"
                bind:groupVal={loanType}
                onChange={() => {
                  deleteAllData();
                }}
              />
              <Radio
                groupName="Investment"
                groupValue="Investment"
                groupId="Investment"
                bind:groupVal={loanType}
                onChange={() => {
                  deleteAllData();
                }}
              />

              <Radio
                groupName="Insurance"
                groupValue="Insurance"
                groupId="Insurance"
                bind:groupVal={loanType}
                onChange={() => {
                  deleteAllData();
                }}
              />

              <Radio
                groupName="Others"
                groupValue="Others"
                groupId="Others"
                bind:groupVal={loanType}
                onChange={() => {
                  deleteAllData();
                }}
              />
            </div>
          </div>
          {#if $appointmentData?.ServiceType == "Insurance" || $appointmentData?.ServiceType == "Investment" || $appointmentData?.ServiceType == "Others"}
            <div
              class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
            >
              <div
                class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-para rounded-md back-button test {checkBack
                    ? 'checked'
                    : ''}"
                  on:click={toggleBack}>Back</button
                >

                <button
                  type="button"
                  id="nextBtn"
                  class="md:w-4/12 font-Paragraph text-para bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    (loaderValue = true), toggleNext();
                  }}>Next</button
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
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-para rounded-md test"
                  on:click={() => goto("./")}>Back</button
                >
              </div>
            </div>
          {/if}
        {:else if $appointmentData.ServiceType == "Loan"}
          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-2 flex-start w-full">
              <h3 class="font-FourthHead text-subParaFont lg:text-paraFont">
                What service would you like to book an appointment for?
              </h3>
              <p class="font-Paragraph text-minParaFont">
                Help us understand your needs to find the best solution for you
              </p>
            </div>

            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="LoanName"
                groupValue="Home Loan"
                groupId="HomeLoan"
                bind:groupVal={$appointmentData.LoanName}
                onClick={() => {
                  deletedData();
                }}
              />
              <Radio
                groupName="LoanName"
                groupValue="Plot Loan"
                groupId="PlotLoan"
                bind:groupVal={$appointmentData.LoanName}
                onClick={() => {
                  deletedData();
                }}
              />

              <Radio
                groupName="LoanName"
                groupValue="Loan Against Property"
                groupId="LoanAgainstProperty"
                bind:groupVal={$appointmentData.LoanName}
                onClick={() => {
                  deletedData();
                }}
              />

              <Radio
                groupName="LoanName"
                groupValue="Business Loan"
                groupId="Business/OD"
                bind:groupVal={$appointmentData.LoanName}
                onClick={() => {
                  deletedData();
                }}
              />

              <Radio
                groupName="LoanName"
                groupValue="Professional Loan"
                groupId="ProfessionalLoan"
                bind:groupVal={$appointmentData.LoanName}
                onClick={() => {
                  deletedData();
                }}
              />

              <Radio
                groupName="LoanName"
                groupValue="Personal Loan"
                groupId="PersonalLoan"
                bind:groupVal={$appointmentData.LoanName}
                onClick={() => {
                  deletedData();
                }}
              />
            </div>
          </div>
          {#if $appointmentData.LoanName == "Loan Against Property"}
            <div
              class="flex flex-col w-full mt-[3rem] md:mt-[5rem] gap-4 justify-center"
            >
              <div class="flex flex-col gap-2 flex-start w-full">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  Would you like to book an appointment to discuss Loan Against
                  Property (LAP) or Drop-line OverDraft (DOD) options?
                </p>
                <p class="font-Paragraph text-minParaFont">
                  The maximum tenure for LAP is 15 years, and for DOD, it is 10
                  years.
                </p>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="LAPType"
                  groupValue="LAP"
                  groupId="LAPType"
                  bind:groupVal={$appointmentData.LAPType}
                  onClick={() => {
                    $appointmentData.ProductType = "LAP";
                  }}
                />

                <Radio
                  groupName="LAPType"
                  groupValue="Drop-line OverDraft (DOD)"
                  groupId="Drop-lineOverDraft"
                  bind:groupVal={$appointmentData.LAPType}
                  onClick={() => {
                    delete $appointmentData.LoanType;
                    $appointmentData.ProductType = "DOD";
                  }}
                />
              </div>
            </div>
          {/if}

          {#if $appointmentData.LoanName == "Personal Loan"}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>

              <p class="font-Paragraph text-minParaFont">
                Personal loan is intended for salaried people as well as
                Directors of the Pvt Ltd companies, who receive regular monthly
                salary.
              </p>
            </div>
          {/if}

          {#if $appointmentData.LoanName == "Business Loan"}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>

              <p class="font-Paragraph text-minParaFont">
                Business loan is intended for business entities only, whether
                they are sole-proprietorship or companies. <br />
                Entity must be GST registered and minimum three years' ITR should
                be available.
              </p>
            </div>
          {/if}

          {#if $appointmentData.LoanName == "Professional Loan"}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>

              <p class="font-Paragraph text-minParaFont">
                Professional loan is intended for self-employed professionals
                i.e. CA, CS, MBBS, Dentist, Lawyer or Architect.
              </p>
            </div>
          {/if}

          {#if $appointmentData.LoanName}
            {#if $appointmentData.LoanName == "Home Loan" || ($appointmentData.LoanName == "Loan Against Property" && $appointmentData.LAPType)}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start w-full">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    What type of loan consultation do you need an appointment
                    for?
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    It will help us to identify your requirements, specifically
                  </p>
                </div>
                <div class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer">
                  <Radio
                    groupName="LoanType"
                    groupValue="New Loan"
                    groupId="NewLoan"
                    bind:groupVal={$appointmentData.LoanType}
                    onClick={() => {
                      delete $appointmentData.ApplicantIsNRI,
                        delete $appointmentData.propertyIdentified,
                        delete $appointmentData.propertyCityName,
                        delete $appointmentData.cityOptions,
                        delete $appointmentData.sixMonthsPassedAfterRegistry,
                        delete $appointmentData.ifPropertyRegistered,
                        delete $appointmentData.numberOfDirectorOrApplicant,
                        delete $appointmentData.propertyStateName,
                        delete $appointmentData.purchaseType;
                      delete $appointmentData.dipInProfit;
                      delete $appointmentData.incomeTaxAvailableOneFinancialYear;
                      delete $appointmentData.companyContinuouslyProfit,
                        delete $appointmentData.propertyType;
                    }}
                  />
                  {#if $appointmentData.LAPType != "Drop-line OverDraft (DOD)"}
                    <Radio
                      groupName="LoanType"
                      groupValue="Balance Transfer With Top-up"
                      groupId="BalanceTransferWithTop-Up"
                      bind:groupVal={$appointmentData.LoanType}
                      onClick={() => {
                        ($appointmentData.PropertyStage = "Ready To Move"),
                          delete $appointmentData.ApplicantIsNRI,
                          delete $appointmentData?.ConstructionStage,
                          ($appointmentData.propertyIdentified = "Yes"),
                          delete $appointmentData.propertyCityName,
                          delete $appointmentData.cityOptions,
                          delete $appointmentData.sixMonthsPassedAfterRegistry,
                          delete $appointmentData.ifPropertyRegistered,
                          delete $appointmentData.numberOfDirectorOrApplicant,
                          delete $appointmentData.propertyStateName,
                          delete $appointmentData.purchaseType;
                        delete $appointmentData.dipInProfit;
                        delete $appointmentData.incomeTaxAvailableOneFinancialYear;
                        delete $appointmentData.companyContinuouslyProfit,
                          delete $appointmentData.propertyType;
                      }}
                    />
                    <Radio
                      groupName="LoanType"
                      groupValue="Balance Transfer Only"
                      groupId="BalanceTransfer"
                      bind:groupVal={$appointmentData.LoanType}
                      onClick={() => {
                        (($appointmentData.propertyIdentified = "Yes"),
                        delete $appointmentData.ApplicantIsNRI,
                        delete $appointmentData.propertyCityName,
                        delete $appointmentData.cityOptions,
                        delete $appointmentData.sixMonthsPassedAfterRegistry,
                        delete $appointmentData.ifPropertyRegistered,
                        delete $appointmentData.numberOfDirectorOrApplicant,
                        delete $appointmentData.purchaseType,
                        delete $appointmentData.propertyStateName),
                          delete $appointmentData.dipInProfit;
                        delete $appointmentData.incomeTaxAvailableOneFinancialYear;
                        delete $appointmentData.companyContinuouslyProfit,
                          delete $appointmentData.propertyType;
                      }}
                    />
                  {/if}
                  <Radio
                    groupName="LoanType"
                    groupValue="Top-up Only"
                    groupId="Top-UpOnly"
                    bind:groupVal={$appointmentData.LoanType}
                    onClick={() => {
                      ($appointmentData.PropertyStage = "Ready To Move"),
                        delete $appointmentData?.ConstructionStage,
                        delete $appointmentData.ApplicantIsNRI,
                        ($appointmentData.propertyIdentified = "Yes"),
                        delete $appointmentData.propertyCityName,
                        delete $appointmentData.cityOptions,
                        delete $appointmentData.sixMonthsPassedAfterRegistry,
                        delete $appointmentData.ifPropertyRegistered,
                        delete $appointmentData.numberOfDirectorOrApplicant,
                        delete $appointmentData.purchaseType,
                        delete $appointmentData.propertyStateName;
                      delete $appointmentData.dipInProfit;
                      delete $appointmentData.incomeTaxAvailableOneFinancialYear;
                      delete $appointmentData.companyContinuouslyProfit,
                        delete $appointmentData.propertyType;
                    }}
                  />
                </div>
              </div>
            {:else if $appointmentData.LoanName == "Plot Loan"}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start w-full">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {#if $appointmentData.LoanName == "Plot Loan"}
                      Help us assist you better—choose a Plot Loan sub-category
                    {/if}
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    Choosing the right plot loan sub-category ensures smooth
                    documentation, faster approval, and the best interest rates.
                  </p>
                </div>
                <div class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer">
                  <Radio
                    groupName="LoanType"
                    groupValue="Plot Loan Only"
                    groupId="NewPlotLoan"
                    bind:groupVal={$appointmentData.LoanType}
                    onClick={() => {
                      delete $appointmentData.PlotLoanActivity;
                      delete $appointmentData.anyLoanIsActive,
                        delete $appointmentData.runningLoan,
                        delete $appointmentData.constructionLoanUnderstanding;
                      delete $appointmentData.plotOnLoan;
                      delete $appointmentData.constructionOnLoan;
                    }}
                  />

                  <Radio
                    groupName="LoanType"
                    groupValue="Plot + Construction Loan"
                    groupId="PlotAndConstructionLoan"
                    bind:groupVal={$appointmentData.LoanType}
                    onClick={() => {
                      delete $appointmentData.anyLoanIsActive,
                        delete $appointmentData.runningLoan,
                        delete $appointmentData.PlotLoanActivity;
                      delete $appointmentData.constructionLoanUnderstanding;
                      delete $appointmentData.plotOnLoan;
                      delete $appointmentData.constructionOnLoan;
                    }}
                  />
                  <Radio
                    groupName="LoanType"
                    groupValue="Plot + Equity Loan"
                    groupId="PlotAndEquityLoan"
                    bind:groupVal={$appointmentData.LoanType}
                    onClick={() => {
                      $appointmentData.PlotLoanActivity = "New Loan";
                      delete $appointmentData.constructionLoanUnderstanding;
                      delete $appointmentData.plotOnLoan;
                      delete $appointmentData.constructionOnLoan;
                      delete $appointmentData.anyLoanIsActive,
                        delete $appointmentData.runningLoan;
                    }}
                  />

                  <Radio
                    groupName="LoanType"
                    groupValue="Construction Loan Only"
                    groupId="ConstructionLoanOnly"
                    bind:groupVal={$appointmentData.LoanType}
                    onClick={() => {
                      delete $appointmentData.PlotLoanActivity;
                      delete $appointmentData.constructionLoanUnderstanding;
                      delete $appointmentData.plotOnLoan;
                      delete $appointmentData.constructionOnLoan;
                      delete $appointmentData.depositAsPerATS;
                      delete $appointmentData.agreementSellValue;
                      delete $appointmentData.deposit;
                      delete $appointmentData.dealValue;
                      delete $appointmentData.anyLoanIsActive,
                        delete $appointmentData.runningLoan,
                        delete $appointmentData.depositAsPerATS;

                      $appointmentData.purchaseType = "Resale";
                    }}
                  />
                </div>
              </div>
              {#if $appointmentData.LoanType == "Plot + Equity Loan"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-1"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p class="font-Paragraph text-minParaFont">
                    Right now, a 'Plot + Equity Loan' is available through one
                    or two lenders only and is <span class="underline"
                      >exclusively available in resale deals</span
                    >
                    . <br />
                    If you have any running loan on your plot, apply for "Top-up
                    only" under 'Loan Against Property'.
                  </p>
                </div>
              {/if}
              {#if $appointmentData.LoanType == "Construction Loan Only"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-1"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <div>
                    <p
                      class="font-Paragraph text-subHeadingForm-md md:text-headingForm"
                    >
                      If your Plot is loan-free :
                    </p>
                    <ul class="	font-Paragraph text-para px-10">
                      <li class="list-decimal">
                        Proceed with the "New Loan" (for New construction loan
                        or additional construction requirements).
                      </li>
                      <li class="list-decimal">
                        Proceed with Balance Transfer of your existing
                        Construction Loan if there is any running Construction
                        loan.
                      </li>
                    </ul>
                    <br />
                    <p
                      class="font-Paragraph text-subHeadingForm-md md:text-headingForm"
                    >
                      If your plot is mortgaged (not Loan-free) :
                    </p>

                    <ul class="	font-Paragraph text-para px-10">
                      <li class="list-decimal">
                        Proceed with the "New Loan" (for New construction loan
                        or additional construction requirements) <span
                          class=" underline font-Paragraph"
                          >from your existing lender</span
                        > (we will ask for the existing loan details at later stage).
                      </li>
                      <li class="list-decimal">
                        Apply with the option of Balance Transfer under "Plot +
                        Construction Loan", <span
                          class=" underline font-Paragraph"
                          >if you are seeking offers from other lenders</span
                        >.
                      </li>
                    </ul>
                  </div>
                  <div class=" float-right">
                    <label
                      for="constructionLoanUnderstanding"
                      class="flex items-center gap-2 mt-2"
                    >
                      <input
                        id="constructionLoanUnderstanding"
                        type="checkbox"
                        bind:checked={
                          $appointmentData.constructionLoanUnderstanding
                        }
                      />
                      <p
                        class="font-Paragraph text-subHeadingForm-md md:text-headingForm"
                      >
                        I understand
                      </p>
                    </label>
                  </div>
                </div>
              {/if}
              {#if $appointmentData.constructionLoanUnderstanding}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <div class="flex flex-col gap-2 flex-start w-full">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      Please confirm if there is currently any existing loan on
                      the plot?
                    </p>
                    <p class="font-Paragraph text-minParaFont">
                      Plot, for which you are requesting a construction loan.
                    </p>
                  </div>
                  <div
                    class="flex md:w-full flex-col xl:flex-row justify-between gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                  >
                    <Radio
                      groupName="anyLoanIsActive"
                      groupValue="Yes"
                      groupId="anyLoanIsActiveYes"
                      bind:groupVal={$appointmentData.anyLoanIsActive}
                      onClick={() => {
                        delete $appointmentData.constructionOnLoan;
                        delete $appointmentData.PlotLoanActivity;
                      }}
                    />

                    <Radio
                      groupName="anyLoanIsActive"
                      groupValue="No"
                      groupId="anyLoanIsActiveNo"
                      bind:groupVal={$appointmentData.anyLoanIsActive}
                      onClick={() => {
                        delete $appointmentData.runningLoan;
                        delete $appointmentData.constructionOnLoan;
                        delete $appointmentData.PlotLoanActivity;
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $appointmentData.anyLoanIsActive == "Yes"}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <div class="flex flex-col gap-2 flex-start w-full">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      Great! Which loan is currently active?
                    </p>
                  </div>
                  <div
                    class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                  >
                    <Radio
                      groupName="plotLoan"
                      groupValue="Plot Loan Only"
                      groupId="PlotLoanrunning"
                      bind:groupVal={$appointmentData.runningLoan}
                    />

                    <Radio
                      groupName="constructionLoan"
                      groupValue="Construction Loan Only"
                      groupId="constructionLoanrunning"
                      bind:groupVal={$appointmentData.runningLoan}
                    />
                    <Radio
                      groupName="plotAndConstruction"
                      groupValue="Plot and Construction Loan"
                      groupId="constructionOnLoanNo"
                      bind:groupVal={$appointmentData.runningLoan}
                    />
                    <Radio
                      groupName="LAPIsRunning"
                      groupValue="Loan Against Property"
                      groupId="LAPIsRunning"
                      bind:groupVal={$appointmentData.runningLoan}
                    />
                  </div>
                </div>
              {/if}
            {:else if $appointmentData.LoanName == "Business Loan" || $appointmentData.LoanName == "Personal Loan" || $appointmentData.LoanName == "Professional Loan"}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start w-full">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    What type of loan consultation would you like to book an
                    appointment for?
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    It will help us to identify your requirements, specifically
                  </p>
                </div>
                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="LoanType"
                    groupValue="New Loan"
                    groupId="LoanTypeNew"
                    bind:groupVal={$appointmentData.LoanType}
                    onClick={() => {
                      delete $appointmentData.LoanActivity;
                    }}
                  />

                  <Radio
                    groupName="LoanType"
                    groupValue="Balance Transfer"
                    groupId="LoanTypeBt"
                    bind:groupVal={$appointmentData.LoanType}
                    onClick={() => {
                      delete $appointmentData.LoanActivity;
                    }}
                  />
                </div>
              </div>
              {#if $appointmentData.LoanType == "Balance Transfer"}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <div class="flex flex-col gap-2 flex-start w-full">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      Would you like to have some top-up with this Balance
                      Transfer?
                    </p>
                    <p class="font-Paragraph text-minParaFont">
                      Based on your eligibility, some banks can offer the top-up
                      amount.
                    </p>
                  </div>
                  <div class="grid grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                    <Radio
                      groupName="LoanActivity"
                      groupValue="Yes"
                      groupId="LoanActivityBtYes"
                      bind:groupVal={$appointmentData.LoanActivity}
                    />

                    <Radio
                      groupName="LoanActivity"
                      groupValue="No"
                      groupId="LoanActivityBtNo"
                      bind:groupVal={$appointmentData.LoanActivity}
                    />
                  </div>
                </div>
              {/if}
            {/if}

            {#if $appointmentData.LoanName == "Plot Loan" && (($appointmentData.LoanType != "Plot + Equity Loan" && $appointmentData.LoanType != "Construction Loan Only") || ($appointmentData.LoanType == "Construction Loan Only" && ($appointmentData.runningLoan || $appointmentData.anyLoanIsActive == "No")))}
              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2 flex-start w-full">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    What type of loan consultation would you like to book an
                    appointment for?
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    It will help us to identify your requirements, specifically
                  </p>
                </div>
                <div
                  class="flex md:w-full flex-col xl:flex-row justify-between gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="PlotLoanActivity"
                    groupValue="New Loan"
                    groupId="PlotLoanActivityNew"
                    bind:groupVal={$appointmentData.PlotLoanActivity}
                    onClick={() => {
                      delete $appointmentData.propertyType;
                    }}
                  />

                  <Radio
                    groupName="PlotLoanActivity"
                    groupValue="Balance Transfer"
                    groupId="PlotLoanActivityBt"
                    bind:groupVal={$appointmentData.PlotLoanActivity}
                    onClick={() => {
                      delete $appointmentData.propertyType;
                    }}
                  />
                </div>
              </div>
            {/if}
            {#if $appointmentData.PlotLoanActivity == "Balance Transfer" && ($appointmentData.runningLoan == "Plot Loan Only" || $appointmentData.runningLoan == "Plot and Construction Loan" || $appointmentData.runningLoan == "Loan Against Property") && $appointmentData.LoanType == "Construction Loan Only"}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-1"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>
                {#if $appointmentData.runningLoan == "Plot Loan Only"}
                  <p class="font-Paragraph text-minParaFont">
                    If your plot is currently on loan and you wish to transfer
                    the balance, you must choose the "Plot + Construction Loan"
                    option for Balance Transfer. <br />
                    Would you like to us to set this option for you?
                  </p>
                {:else if $appointmentData.runningLoan == "Plot and Construction Loan"}
                  <p class="font-Paragraph text-minParaFont">
                    If your Plot and Construction Loan is currently on loan and
                    you wish to transfer the balance, you must choose the "Plot
                    + Construction Loan" option for Balance Transfer. <br />
                    Would you like to us to set this option for you?
                  </p>
                {:else if $appointmentData.runningLoan == "Loan Against Property"}
                  <p class="font-Paragraph text-minParaFont">
                    If your plot is currently on loan (LAP as well as
                    construction loan) and you wish to transfer the balance, you
                    must choose the "Plot + Construction Loan" option for
                    Balance Transfer. <br />
                    Would you like to us to set this option for you?
                  </p>
                {/if}
                <div class=" float-right">
                  <label
                    for="constructionLoanUnderstanding"
                    class="flex items-center gap-2 mt-2"
                  >
                    <input
                      id="constructionLoanUnderstanding"
                      type="checkbox"
                      bind:checked={$appointmentData.changePlotActivity}
                    />
                    <p
                      class="font-Paragraph text-subHeadingForm-md md:text-headingForm"
                    >
                      I agree
                    </p>
                  </label>
                </div>
              </div>
            {/if}

            {#if $appointmentData.PlotLoanActivity == "New Loan" && $appointmentData.LoanType == "Plot + Construction Loan"}
              <div
                class="border border-borderColo/50 rounded-md p-[0.7rem] w-full relative mt-1"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p class="font-Paragraph text-minParaFont">
                  We understand that you are purchasing a new Plot and also want
                  Construction loan.
                </p>
              </div>
            {/if}
            {#if $appointmentData.PlotLoanActivity == "New Loan" && $appointmentData.constructionOnLoan == "Yes"}
              <div
                class="border-2 border-borderColo/50 rounded-md p-[0.7rem] w-full relative mt-1"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p class="font-Paragraph text-minParaFont">
                  We understand that you already having a Construction Loan and
                  applying for additional loan on same property. We will ask
                  about existing loan details at later stage.
                </p>
              </div>
            {/if}
          {/if}

          <!-- buttons  -->
          {#if ($appointmentData.LoanName == "Home Loan" || $appointmentData.LoanName == "Loan Against Property") && $appointmentData.LoanType && $appointmentData.LoanType != ""}
            <div
              class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
            >
              <div
                class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-para rounded-md back-button test {checkBack
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    backbutton();
                  }}>Back</button
                >

                <button
                  type="button"
                  id="nextBtn"
                  class="md:w-4/12 font-Paragraph text-para bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    (loaderValue = true), toggleNext();
                  }}>Next</button
                >
              </div>
            </div>
          {:else if ($appointmentData.LoanName == "Personal Loan" || $appointmentData.LoanName == "Business Loan" || $appointmentData?.LoanName == "Professional Loan") && ($appointmentData.LoanType == "New Loan" || $appointmentData.LoanActivity)}
            <div
              class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
            >
              <div
                class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-para rounded-md back-button test {checkBack
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    backbutton();
                  }}>Back</button
                >

                <button
                  type="button"
                  id="nextBtn"
                  class="md:w-4/12 font-Paragraph text-minParaFont lg:text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    (loaderValue = true), toggleNext();
                  }}>Next</button
                >
              </div>
            </div>
          {:else if $appointmentData.LoanName == "Plot Loan" && (($appointmentData.PlotLoanActivity && $appointmentData.LoanType) || ($appointmentData.runningLoan == "Construction Loan Only" && $appointmentData.PlotLoanActivity == "Balance Transfer"))}
            <div
              class="flex flex-row w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
            >
              <div
                class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-para rounded-md back-button test {checkBack
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    backbutton();
                  }}>Back</button
                >

                <button
                  type="button"
                  id="nextBtn"
                  class="md:w-4/12 font-Paragraph text-minParaFont lg:text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
                    ? 'checked'
                    : ''}"
                  on:click={() => {
                    (loaderValue = true), toggleNext();
                  }}>Next</button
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
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-para rounded-md test"
                  on:click={() => {
                    backbutton();
                  }}>Back</button
                >
              </div>
            </div>
          {/if}
        {/if}
      </div>
    </div>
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
