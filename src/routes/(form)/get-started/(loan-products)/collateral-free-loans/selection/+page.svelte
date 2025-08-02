<script lang="ts">
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import Data1 from "$lib/pincode_IN_Selected.json";
  import stateNameWithGstNo from "$lib/stateNameWithGst.json";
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

  let newData = Data1;
  let state = [];

  for (const key in newData) {
    state.push(key);
  }

  if (!$applicationData.showRedMsg) {
    $applicationData.showRedMsg = [];
  }
  if (!$applicationData.showYellowMsg) {
    $applicationData.showYellowMsg = [];
  }

  $: {
    $applicationData.showRedMsg = [...new Set($applicationData.showRedMsg)];
    $applicationData.showYellowMsg = [
      ...new Set($applicationData.showYellowMsg),
    ];
  }

  let isValid = true;

  let gstStateError = "";

  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  function validateGST() {
    isValid = gstRegex.test($applicationData.gstNumber?.trim().toUpperCase());
    if (
      $applicationData.gstNumber?.length == 15 &&
      $applicationData.LoanName == "Business Loan"
    ) {
      let stateCode = $applicationData.gstNumber.substring(0, 2);
      let stateGstWise = stateNameWithGstNo[stateCode];

      if (state.includes(stateGstWise)) {
        $applicationData.residenceStateName = stateGstWise;
        $applicationData.residenceCityOptions = Object.keys(
          Data1[stateGstWise]
        );
        $applicationData.residenceCityOptions.unshift("Select a City");

        $applicationData.residenceCityName = "Select a City";
        delete $applicationData.businessCityName;
        delete $applicationData.addressSameOrNot;
        delete $applicationData.businessCityOptions;
        delete $applicationData.businessStateName;
        $applicationData.banksOfCurrentAccount = [];

        isValid = true;
        gstStateError = "";
      } else {
        isValid = false;
        gstStateError = `Your GST number indicates that your state is ${stateGstWise}. Currently, the loan feature for this state is not available, but we are working on it and the issue will be resolved soon.  `;
      }
    } else {
      gstStateError = "";
    }

    if (!isValid) {
      $applicationData.gstValueError = "True";
    } else {
      delete $applicationData.gstValueError;
    }
  }

  onMount(() => {
    if (
      $applicationData.LoanName == "Business Loan" &&
      $applicationData.gstNumber?.length > 2 &&
      $applicationData.gstValueError == "True"
    ) {
      validateGST();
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
        <div class="flex flex-col w-full gap-2 px-4 pt-[1rem] justify-center">
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-title">
              {$_("collateral_selection_page.few_check")}
            </h3>
          </div>

          {#if $applicationData.LoanName == "Personal Loan"}
            <div class="flex flex-col gap-4 mt-2">
              <p class="font-FourthHead text-subPara">
                {@html $_("collateral_selection_page.payslip_available")}
              </p>
              <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                <Radio
                  groupName="payslips"
                  groupValue="Yes"
                  showValue={$_("collateral_selection_page.have_payslip")}
                  groupId="payslipsY"
                  bind:groupVal={$applicationData.payslips}
                  onClick={() => {
                    $applicationData.showRedMsg = [];
                  }}
                />
                <Radio
                  groupName="payslips"
                  groupValue="No"
                  showValue={$_("collateral_selection_page.don't_have_payslip")}
                  groupId="payslipsN"
                  bind:groupVal={$applicationData.payslips}
                  onClick={() => {
                    delete $applicationData.ApplicantIsNRI;
                    delete $applicationData.Form16Available;
                    $applicationData.showRedMsg = [];
                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                      "Payslips not available .",
                    ];
                  }}
                />
              </div>
            </div>
            {#if $applicationData.payslips == "Yes"}
              <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                <p class="font-FourthHead text-subPara">
                  {@html $_("collateral_selection_page.form_16_available")}
                </p>
                <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                  <Radio
                    groupName="Form16Available"
                    groupValue="Yes"
                    showValue={$_("collateral_selection_page.have_form_16")}
                    groupId="Form16AvailableY"
                    bind:groupVal={$applicationData.Form16Available}
                    onClick={() => {
                      $applicationData.showRedMsg = [];
                    }}
                  />
                  <Radio
                    groupName="Form16Available"
                    groupValue="No"
                    groupId="Form16AvailableN"
                    showValue={$_(
                      "collateral_selection_page.don't_have_form_16"
                    )}
                    bind:groupVal={$applicationData.Form16Available}
                    onClick={() => {
                      delete $applicationData.ApplicantIsNRI;
                      $applicationData.showRedMsg = [];
                      $applicationData.showRedMsg = [
                        ...$applicationData.showRedMsg,
                        $_("collateral_selection_page.msg_form_16"),
                      ];
                    }}
                  />
                </div>
              </div>
            {/if}
          {/if}
          {#if $applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Professional Loan"}
            <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subPara">
                {@html $_("collateral_selection_page.itr_available")}
              </p>
              <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                <Radio
                  groupName="ITRAvailable"
                  groupValue="Yes"
                  showValue={$_("collateral_selection_page.have_itr")}
                  groupId="ITRAvailableY"
                  bind:groupVal={$applicationData.ITRAvailable}
                  onClick={() => {
                    $applicationData.showRedMsg = [];
                  }}
                />
                <Radio
                  groupName="ITRAvailable"
                  groupValue="No"
                  showValue={$_("collateral_selection_page.don't_have_itr")}
                  groupId="ITRAvailableN"
                  bind:groupVal={$applicationData.ITRAvailable}
                  onClick={() => {
                    delete $applicationData.gstRegistration;
                    delete $applicationData.ApplicantIsNRI;
                    delete $applicationData.haveCurrentAccount;
                    $applicationData.showRedMsg = [];
                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                      $_("collateral_selection_page.itr_msg"),
                    ];
                  }}
                />
              </div>
            </div>
            {#if ($applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Professional Loan") && $applicationData.ITRAvailable == "Yes"}
              <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                <p class="font-FourthHead text-subPara">
                  {$_("collateral_selection_page.do_you_have_current_OD")}
                </p>
                <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                  <Radio
                    groupName="currentAccount"
                    groupValue="Yes"
                    showValue={$_("collateral_selection_page.have_you_current")}
                    groupId="currentAccountY"
                    bind:groupVal={$applicationData.haveCurrentAccount}
                    onClick={() => {
                      $applicationData.showRedMsg = [];
                    }}
                  />
                  <Radio
                    groupName="currentAccount"
                    groupValue="No"
                    showValue={$_(
                      "collateral_selection_page.don't_have_current"
                    )}
                    groupId="currentAccountN"
                    bind:groupVal={$applicationData.haveCurrentAccount}
                    onClick={() => {
                      delete $applicationData.gstRegistration;
                      delete $applicationData.ApplicantIsNRI;
                      $applicationData.showRedMsg = [];
                      $applicationData.showRedMsg = [
                        ...$applicationData.showRedMsg,
                        "You have not current Account,Overdraft (OD),Cash Credit (CC)",
                      ];
                    }}
                  />
                </div>
              </div>
              {#if $applicationData?.haveCurrentAccount == "Yes" && $applicationData.LoanName == "Business Loan"}
                <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                  <p class="font-FourthHead text-subPara">
                    {@html $_("collateral_selection_page.gst_registered")}
                  </p>
                  <div
                    class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer"
                  >
                    <Radio
                      groupName="gstRegistration"
                      groupValue="Yes"
                      showValue={$_(
                        "collateral_selection_page.have_gst_registered"
                      )}
                      groupId="gstRegistrationY"
                      bind:groupVal={$applicationData.gstRegistration}
                      onClick={() => {
                        $applicationData.showRedMsg = [];
                      }}
                    />
                    <Radio
                      groupName="gstRegistration"
                      groupValue="No"
                      showValue={$_(
                        "collateral_selection_page.don't_have_gst_registered"
                      )}
                      groupId="gstRegistrationN"
                      bind:groupVal={$applicationData.gstRegistration}
                      onClick={() => {
                        delete $applicationData.ApplicantIsNRI;
                        $applicationData.showRedMsg = [];
                        $applicationData.showRedMsg = [
                          ...$applicationData.showRedMsg,
                          $_("collateral_selection_page.gst_msg"),
                        ];
                      }}
                    />
                  </div>
                </div>
              {/if}

              {#if $applicationData.gstRegistration == "Yes" && $applicationData.LoanName == "Business Loan"}
                <div class=" ">
                  <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara text-black">
                        {$_("collateral_selection_page.enter_gst_num")}
                      </p>
                    </div>
                  </div>

                  <div class="w-full relative mt-4">
                    <div
                      class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                    >
                      <i class="fa-solid fa-building"></i>
                    </div>
                    <div>
                      <input
                        type="text"
                        on:wheel={(event) => event.currentTarget.blur()}
                        placeholder="Enter GST Number"
                        bind:value={$applicationData.gstNumber}
                        on:input={() => {
                          isValid = true;
                          $applicationData.ApplicantIsNRI = "";
                        }}
                        on:change={validateGST}
                        class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                      />
                    </div>
                  </div>
                </div>
                {#if !isValid}
                  <div
                    class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>
                    <div>
                      {#if gstStateError == ""}
                        <p class="font-Paragraph text-minParaFont italic">
                          <!-- We regret to inform you that we are unable to process
                        you request at this time due to the following reasons: -->
                          {$_("collateral_selection_page.regret_msg")}
                        </p>
                        <ol class="px-8">
                          <li
                            class="list-decimal font-Paragraph text-subParaFont text-formParaColor italic"
                          >
                            <!-- Invalid GST Number -->
                            {$_("collateral_selection_page.regret_list")}
                          </li>
                        </ol>
                      {:else}
                        <p
                          class=" font-Paragraph text-subParaFont text-formParaColor italic"
                        >
                          {gstStateError}
                        </p>
                      {/if}
                    </div>
                  </div>
                {/if}
              {/if}
            {/if}
          {/if}

          {#if $applicationData.Form16Available == "Yes" || ($applicationData.ITRAvailable == "Yes" && $applicationData.haveCurrentAccount == "Yes" && $applicationData.LoanName == "Professional Loan") || ($applicationData.gstRegistration == "Yes" && $applicationData.gstNumber && isValid)}
            <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subPara">
                {$_("collateral_selection_page.applicant_NRI")}
              </p>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="ApplicantIsNRI"
                  groupValue="Yes"
                  showValue={$_("collateral_selection_page.is_NRI")}
                  groupId="ApplicantIsNRIY"
                  bind:groupVal={$applicationData.ApplicantIsNRI}
                  onClick={() => {
                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                      $_("collateral_selection_page.NRI_msg"),
                    ];
                  }}
                />
                <Radio
                  groupName="ApplicantIsNRI"
                  groupValue="No"
                  showValue={$_("collateral_selection_page.not_NRI")}
                  groupId="ApplicantIsNRIN"
                  bind:groupVal={$applicationData.ApplicantIsNRI}
                  onClick={() => {
                    if (
                      $applicationData.showRedMsg.indexOf(
                        $_("collateral_selection_page.NRI_msg")
                      ) !== -1
                    ) {
                      $applicationData.showRedMsg.splice(
                        $applicationData.showRedMsg.indexOf($_("collateral_selection_page.NRI_msg")),
                        1
                      );
                    }
                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                    ];
                  }}
                />
              </div>
            </div>
          {/if}

          {#if $applicationData.showRedMsg.length > 0}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>
              <div>
                <p class="font-Paragraph text-leastPara italic">
                  {$_("collateral_selection_page.regret_msg")}
                </p>
                <ol class="px-2">
                  {#each $applicationData.showRedMsg as item, i}
                    <li
                      class="list-decimal font-Paragraph text-leastPara italic"
                    >
                      {item}
                    </li>
                  {/each}
                </ol>
              </div>
            </div>
          {:else if $applicationData.showYellowMsg.length > 0 && $applicationData.showRedMsg.length == 0 && (($applicationData.ApplicantIsNRI == "Yes" && ($applicationData.UnstableCountries || $applicationData.LoanName != "Personal Loan")) || $applicationData.ApplicantIsNRI == "No")}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>
              <ol class="px-2">
                {#if $applicationData.approvedByAuthority == "No" || ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "No")}
                  <li class="list-disc font-Paragraph text-leastPara italic">
                    {$_("collateral_selection_page.not_per_map")}
                  </li>
                {/if}
              </ol>
            </div>
          {/if}

          {#if $applicationData.ApplicantIsNRI == "No" && $applicationData.showRedMsg.length == 0 && ((isValid && $applicationData.gstNumber && $applicationData.LoanName == "Business Loan") || $applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Professional Loan")}
            <NavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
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
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2 flex-start w-full">
          <h3
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            <!-- A few check points ! -->
            {$_("collateral_selection_page.few_check")}
          </h3>
        </div>

        {#if $applicationData.LoanName == "Personal Loan"}
          <div class="flex flex-col gap-4 mt-[2rem]">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              <!-- If payslips are available for <span class="underline">
                last 6 months</span
              > ? -->
              {@html $_("collateral_selection_page.payslip_available")}
            </p>
            <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
              <Radio
                groupName="payslips"
                groupValue="Yes"
                showValue={$_("collateral_selection_page.have_payslip")}
                groupId="payslipsY"
                bind:groupVal={$applicationData.payslips}
                onClick={() => {
                  $applicationData.showRedMsg = [];
                }}
              />
              <Radio
                groupName="payslips"
                groupValue="No"
                showValue={$_("collateral_selection_page.don't_have_payslip")}
                groupId="payslipsN"
                bind:groupVal={$applicationData.payslips}
                onClick={() => {
                  delete $applicationData.ApplicantIsNRI;
                  delete $applicationData.Form16Available;
                  $applicationData.showRedMsg = [];
                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                    $_("collateral_selection_page.pay_slip_msg"),
                  ];
                }}
              />
            </div>
          </div>
          {#if $applicationData.payslips == "Yes"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                <!-- If latest <span class="underline"> Form-16</span> is available ? -->
                {@html $_("collateral_selection_page.form_16_available")}
              </p>
              <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                <Radio
                  groupName="Form16Available"
                  groupValue="Yes"
                  showValue={$_("collateral_selection_page.have_form_16")}
                  groupId="Form16AvailableY"
                  bind:groupVal={$applicationData.Form16Available}
                  onClick={() => {
                    $applicationData.showRedMsg = [];
                  }}
                />
                <Radio
                  groupName="Form16Available"
                  groupValue="No"
                  groupId="Form16AvailableN"
                  showValue={$_("collateral_selection_page.don't_have_form_16")}
                  bind:groupVal={$applicationData.Form16Available}
                  onClick={() => {
                    delete $applicationData.ApplicantIsNRI;
                    $applicationData.showRedMsg = [];
                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                      $_("collateral_selection_page.msg_form_16"),
                    ];
                  }}
                />
              </div>
            </div>
          {/if}
        {/if}
        {#if $applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Professional Loan"}
          <div class="flex flex-col gap-4 mt-[2rem]">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              <!-- Have you filed Income Tax Returns (ITRs) for <span
                class="underline">the last 3 financial years</span
              > ? -->
              {@html $_("collateral_selection_page.itr_available")}
            </p>
            <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
              <Radio
                groupName="ITRAvailable"
                groupValue="Yes"
                showValue={$_("collateral_selection_page.have_itr")}
                groupId="ITRAvailableY"
                bind:groupVal={$applicationData.ITRAvailable}
                onClick={() => {
                  $applicationData.showRedMsg = [];
                }}
              />
              <Radio
                groupName="ITRAvailable"
                groupValue="No"
                showValue={$_("collateral_selection_page.don't_have_itr")}
                groupId="ITRAvailableN"
                bind:groupVal={$applicationData.ITRAvailable}
                onClick={() => {
                  delete $applicationData.gstRegistration;
                  delete $applicationData.ApplicantIsNRI;
                  delete $applicationData.haveCurrentAccount;
                  $applicationData.showRedMsg = [];
                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                    $_("collateral_selection_page.itr_msg"),
                  ];
                }}
              />
            </div>
          </div>
          {#if ($applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Professional Loan") && $applicationData.ITRAvailable == "Yes"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                <!-- Do you have Current, OD, or CC accounts in any bank with a total active history of 3 years or more? -->
                {$_("collateral_selection_page.do_you_have_current_OD")}
              </p>

              <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                <Radio
                  groupName="currentAccount"
                  groupValue="Yes"
                  showValue={$_("collateral_selection_page.have_you_current")}
                  groupId="currentAccountY"
                  bind:groupVal={$applicationData.haveCurrentAccount}
                  onClick={() => {
                    $applicationData.showRedMsg = [];
                  }}
                />
                <Radio
                  groupName="currentAccount"
                  groupValue="No"
                  showValue={$_("collateral_selection_page.don't_have_current")}
                  groupId="currentAccountN"
                  bind:groupVal={$applicationData.haveCurrentAccount}
                  onClick={() => {
                    delete $applicationData.gstRegistration;
                    delete $applicationData.ApplicantIsNRI;
                    $applicationData.showRedMsg = [];
                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                      $_("collateral_selection_page.current_error_msg"),
                    ];
                  }}
                />
              </div>
            </div>
            {#if $applicationData?.haveCurrentAccount == "Yes" && $applicationData.LoanName == "Business Loan"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Is the GST registration with the current account <span
                    class="underline"
                    >three years old
                  </span> ? -->
                  {@html $_("collateral_selection_page.gst_registered")}
                </p>
                <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                  <Radio
                    groupName="gstRegistration"
                    groupValue="Yes"
                    showValue={$_(
                      "collateral_selection_page.have_gst_registered"
                    )}
                    groupId="gstRegistrationY"
                    bind:groupVal={$applicationData.gstRegistration}
                    onClick={() => {
                      $applicationData.showRedMsg = [];
                    }}
                  />
                  <Radio
                    groupName="gstRegistration"
                    groupValue="No"
                    showValue={$_(
                      "collateral_selection_page.don't_have_gst_registered"
                    )}
                    groupId="gstRegistrationN"
                    bind:groupVal={$applicationData.gstRegistration}
                    onClick={() => {
                      delete $applicationData.ApplicantIsNRI;
                      $applicationData.showRedMsg = [];
                      $applicationData.showRedMsg = [
                        ...$applicationData.showRedMsg,
                        $_("collateral_selection_page.gst_msg"),
                      ];
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.gstRegistration == "Yes" && $applicationData.LoanName == "Business Loan"}
              <div class=" ">
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont text-black"
                    >
                      <!-- Please enter your GST Number ? -->
                      {$_("collateral_selection_page.enter_gst_num")}
                    </p>
                  </div>
                </div>

                <div class="w-full relative mt-4">
                  <div
                    class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                  >
                    <i class="fa-solid fa-building"></i>
                  </div>
                  <div>
                    <input
                      type="text"
                      on:wheel={(event) => event.currentTarget.blur()}
                      placeholder="Enter GST Number"
                      bind:value={$applicationData.gstNumber}
                      on:input={() => {
                        isValid = true;
                        $applicationData.ApplicantIsNRI = "";
                      }}
                      on:change={validateGST}
                      class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    />
                  </div>
                </div>
              </div>

              {#if !isValid}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>
                  <div>
                    {#if gstStateError == ""}
                      <p class="font-Paragraph text-minParaFont italic">
                        <!-- We regret to inform you that we are unable to process
                        you request at this time due to the following reasons: -->
                        {$_("collateral_selection_page.regret_msg")}
                      </p>
                      <ol class="px-8">
                        <li
                          class="list-decimal font-Paragraph text-subParaFont text-formParaColor italic"
                        >
                          <!-- Invalid GST Number -->
                          {$_("collateral_selection_page.regret_list")}
                        </li>
                      </ol>
                    {:else}
                      <p
                        class="font-Paragraph text-subParaFont text-formParaColor italic"
                      >
                        {gstStateError}
                      </p>
                    {/if}
                  </div>
                </div>
              {/if}
            {/if}
          {/if}
        {/if}

        {#if $applicationData.Form16Available == "Yes" || ($applicationData.ITRAvailable == "Yes" && $applicationData.haveCurrentAccount == "Yes" && $applicationData.LoanName == "Professional Loan") || ($applicationData.gstRegistration == "Yes" && $applicationData.gstNumber && isValid)}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              <!-- If applicant or any of the co-applicants is NRI? -->
              {$_("collateral_selection_page.applicant_NRI")}
            </p>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="ApplicantIsNRI"
                groupValue="Yes"
                showValue={$_("collateral_selection_page.is_NRI")}
                groupId="ApplicantIsNRIY"
                bind:groupVal={$applicationData.ApplicantIsNRI}
                onClick={() => {
                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                    $_("collateral_selection_page.NRI_msg"),
                  ];
                }}
              />
              <Radio
                groupName="ApplicantIsNRI"
                groupValue="No"
                showValue={$_("collateral_selection_page.not_NRI")}
                groupId="ApplicantIsNRIN"
                bind:groupVal={$applicationData.ApplicantIsNRI}
                onClick={() => {
                  if (
                    $applicationData.showRedMsg.indexOf(
                      $_("collateral_selection_page.NRI_msg")
                    ) !== -1
                  ) {
                    $applicationData.showRedMsg.splice(
                      $applicationData.showRedMsg.indexOf($_("collateral_selection_page.NRI_msg")),
                      1
                    );
                  }
                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                  ];
                }}
              />
            </div>
          </div>
        {/if}

        {#if $applicationData.showRedMsg.length > 0}
          <div
            class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
            ></div>
            <div>
              <p class="font-Paragraph text-minParaFont italic">
                {$_("collateral_selection_page.regret_msg")}
              </p>
              <ol class="px-8">
                {#each $applicationData.showRedMsg as item}
                  <li
                    class="list-decimal font-Paragraph text-subParaFont text-formParaColor italic"
                  >
                    {item}
                  </li>
                {/each}
              </ol>
            </div>
          </div>
        {:else if $applicationData.showYellowMsg.length > 0 && $applicationData.showRedMsg.length == 0 && (($applicationData.ApplicantIsNRI == "Yes" && ($applicationData.UnstableCountries || $applicationData.LoanName != "Personal Loan")) || $applicationData.ApplicantIsNRI == "No")}
          <div
            class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
            ></div>
            <ol class="px-8">
              {#if $applicationData.approvedByAuthority == "No" || ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "No")}
                <li
                  class="list-disc font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm text-formParaColor lg:text-subHeadingForm-md"
                >
                  <!-- As your property is not as per map, only NBFC banks can
                  approve your loan. You'll have to search which NBFC working in
                  your location. -->
                  {$_("collateral_selection_page.not_per_map")}
                </li>
              {/if}
            </ol>
          </div>
        {/if}

        {#if $applicationData.ApplicantIsNRI == "No" && $applicationData.showRedMsg.length == 0 && ((isValid && $applicationData.gstNumber && $applicationData.LoanName == "Business Loan") || $applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Professional Loan")}
          <NavigationButton bind:loaderValue />
        {:else}
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
            <button
              type="button"
              id="backBtn"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
              on:click={() => history.back()}>{$_("back_btn")}</button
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
</style>
