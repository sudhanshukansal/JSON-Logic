<script lang="ts">
  import Radio from "$lib/components/Radio.svelte";
  import { fade } from "svelte/transition";
  import { applicationData, isMobile } from "$lib/store/stores";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { browser } from "$app/environment";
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

  if (browser) {
    delete $applicationData.gstRegistration,
      delete $applicationData.ITRAvailable,
      delete $applicationData.Form16Available,
      delete $applicationData.payslips;
  }
  //function for auto scroll the all another div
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

  let NCRCities = [
    "Gurgaon",
    "Gautam Buddha Nagar",
    "South West Delhi",
    "South Delhi",
    "North West Delhi",
    "North Delhi",
    "New Delhi",
    "East Delhi",
    "Central Delhi",
    "West Delhi",
    "Faridabad",
    "Ghaziabad",
  ];

  if ($applicationData.propertyCityName) {
    let inNCR = NCRCities.includes($applicationData.propertyCityName);

    if (inNCR) {
      $applicationData.inNCR = "Yes";
    } else {
      $applicationData.inNCR = "No";
    }
  }

  $: {
    if (
      $applicationData.LoanType === "Balance Transfer Only" &&
      $applicationData.ifPropertyRegistered == "No" &&
      $applicationData.asPerMap == "No"
    ) {
      if (!$applicationData.showRedMsg.includes("asPerMap")) {
        $applicationData.showRedMsg = [
          ...$applicationData.showRedMsg,
          "asPerMap",
        ];
      }
    } else {
      if ($applicationData.showRedMsg.indexOf("asPerMap") !== -1) {
        $applicationData.showRedMsg.splice(
          $applicationData.showRedMsg.indexOf("asPerMap"),
          1
        );
      }
      $applicationData.showRedMsg = [...$applicationData.showRedMsg];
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
            <!-- A few check points ! -->
            {$_("home-loan.selection-page.title")}
          </h3>

          {#if $applicationData.inNCR || $applicationData.loanRange}
            <div class="flex flex-col gap-4 flex-start mt-[1rem] md:mt-[2rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  {#if $applicationData.propertyIdentified == "Yes"}
                    <!-- Please confirm that selected property is situated in
                  officially authorized area by the government? -->
                    {$_("home-loan.selection-page.property_is_situated")}
                  {:else}
                    <!-- Are you planning to purchase the property in government
                  authorized area? -->
                    {$_("home-loan.selection-page.or_buying_property")}
                  {/if}
                </p>

                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- Most of the lenders prefer that your property location should
                  be approved from respective "City's Development Authority" or
                  "Municipal Corporation" -->
                    {$_("home-loan.selection-page.lenders_preferred_location")}
                  </p>
                  <div class="absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="approvedByAuthority"
                  showValue={$_("home-loan.selection-page.yes_approved")}
                  groupValue="Yes"
                  groupId="approvedByAuthorityY"
                  bind:groupVal={$applicationData.approvedByAuthority}
                  onClick={() => {
                    delete $applicationData.ApplicantIsNRI;

                    delete $applicationData.unauthorizedPurchaseType;
                    $applicationData.constructionType = "";

                    if (
                      $applicationData.showRedMsg.indexOf(
                        "approvedByAuthority"
                      ) !== -1
                    ) {
                      $applicationData.showRedMsg.splice(
                        $applicationData.showRedMsg.indexOf(
                          "approvedByAuthority"
                        ),
                        1
                      );
                    }

                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                    ];
                  }}
                />
                <Radio
                  groupName="approvedByAuthority"
                  showValue={$_("home-loan.selection-page.not_approved")}
                  groupValue="No"
                  groupId="approvedByAuthorityN"
                  bind:groupVal={$applicationData.approvedByAuthority}
                  onClick={() => {
                    delete $applicationData.purchaseType;
                    $applicationData.constructionType = "";

                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                      "approvedByAuthority",
                    ];
                    delete $applicationData.asPerMap;
                    delete $applicationData.propertyType;

                    if (
                      $applicationData.showYellowMsg.indexOf("asPerMap") !== -1
                    ) {
                      $applicationData.showYellowMsg.splice(
                        $applicationData.showYellowMsg.indexOf("asPerMap"),
                        1
                      );
                    }
                    $applicationData.showYellowMsg = [
                      ...$applicationData.showYellowMsg,
                    ];
                  }}
                />
              </div>
            </div>
          {/if}

          {#if $applicationData.approvedByAuthority == "Yes"}
            <div
              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
              transition:fade={{ delay: 300, duration: 100 }}
            >
              <div class="flex flex-col gap-2 flex-start w-full">
                <p class="font-FourthHead text-subPara">
                  <!-- If the construction of the property is as per "approved map"
                  from the respective authority? -->
                  {$_("home-loan.selection-page.is_approved_by_map")}
                </p>

                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- Lenders can reject loan application if map is not approved by
                  respective authority. Also construction of the property should
                  be as per the approved map. -->
                    {$_("home-loan.selection-page.approved_by_map_desc")}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="asPerMap"
                  showValue={$_("home-loan.selection-page.yes_approved_map")}
                  groupValue="Yes"
                  groupId="asPerMapY"
                  bind:groupVal={$applicationData.asPerMap}
                  onClick={() => {
                    delete $applicationData.unauthorizedPurchaseType;
                    delete $applicationData.approvedBankForSelectedByUser;
                    $applicationData.constructionType = "";
                    if (
                      $applicationData.showYellowMsg.indexOf("asPerMap") !== -1
                    ) {
                      $applicationData.showYellowMsg.splice(
                        $applicationData.showYellowMsg.indexOf("asPerMap"),
                        1
                      );
                    }
                    $applicationData.showYellowMsg = [
                      ...$applicationData.showYellowMsg,
                    ];
                  }}
                />
                <Radio
                  groupName="asPerMap"
                  showValue={$_("home-loan.selection-page.not_approved_map")}
                  groupValue="No"
                  groupId="asPerMapN"
                  bind:groupVal={$applicationData.asPerMap}
                  onClick={() => {
                    delete $applicationData.purchaseType;
                    delete $applicationData.approvedBankForSelectedByUser;
                    $applicationData.constructionType = "";

                    delete $applicationData.propertyType;
                    $applicationData.showYellowMsg = [
                      ...$applicationData.showYellowMsg,
                      "asPerMap",
                    ];
                  }}
                />
              </div>
            </div>
          {/if}

          {#if ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap) || $applicationData.approvedByAuthority == "No"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subPara">
                <!-- If applicant or any of the co-applicants is NRI? -->
                {$_("home-loan.selection-page.if_applicant_nri")}
              </p>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="ApplicantIsNRI"
                  showValue={$_("home-loan.selection-page.yes_nri")}
                  groupValue="Yes"
                  groupId="ApplicantIsNRIY"
                  bind:groupVal={$applicationData.ApplicantIsNRI}
                  onClick={() => {
                    $applicationData.UnstableCountries = "No";
                  }}
                />
                <Radio
                  groupName="ApplicantIsNRI"
                  showValue={$_("home-loan.selection-page.not_nri")}
                  groupValue="No"
                  groupId="ApplicantIsNRIN"
                  bind:groupVal={$applicationData.ApplicantIsNRI}
                  onClick={() => {
                    delete $applicationData.UnstableCountries;
                    if (
                      $applicationData.showRedMsg.indexOf(
                        "Being the resident of politically or socially unstable country."
                      ) !== -1
                    ) {
                      $applicationData.showRedMsg.splice(
                        $applicationData.showRedMsg.indexOf(
                          "Being the resident of politically or socially unstable country."
                        ),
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

          {#if $applicationData.showRedMsg.length > 0 && (($applicationData.ApplicantIsNRI == "Yes" && $applicationData.UnstableCountries) || $applicationData.ApplicantIsNRI == "No")}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-red-500"
              ></div>
              <div>
                <p class="font-Paragraph text-leastPara">
                  <!-- We regret to inform you that we are unable to process you
                  request at this time due to the following reasons: -->
                  {$_("home-loan.selection-page.regret_msg")}
                </p>
                <ol class="pl-2 font-Paragraph text-leastPara">
                  {#each $applicationData.showRedMsg as item, i}
                    <li class=" font-Paragraph text-leastPara list-decimal">
                      {item}
                    </li>
                  {/each}
                </ol>
              </div>
            </div>
          {:else if $applicationData.LoanType != "New Loan" && $applicationData.showYellowMsg.length > 0 && $applicationData.showRedMsg.length == 0 && (($applicationData.ApplicantIsNRI == "Yes" && $applicationData.UnstableCountries) || $applicationData.ApplicantIsNRI == "No")}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-10"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>
              <ol class="px-8">
                {#if $applicationData.approvedByAuthority == "No" || ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "No")}
                  <div class="flex gap-2 relative items-center">
                    <p class="font-Paragraph text-leastPara italic">
                      <!-- As your property is not as per map, only NBFC banks can
                    approve your loan. You'll have to search which NBFC working
                    in your location. -->
                      {$_("home-loan.selection-page.only_nbfc")}
                    </p>
                    <div class=" absolute -left-[3rem]">
                      <img src="/gif/warning.gif" alt="" class="h-[3rem]" />
                    </div>
                  </div>
                {/if}
              </ol>
            </div>
          {/if}

          {#if (($applicationData.ApplicantIsNRI == "Yes" && $applicationData.UnstableCountries == "No") || $applicationData.ApplicantIsNRI == "No") && $applicationData.showRedMsg.length == 0}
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
                  on:click={() => history.back()}
                >
                  {$_("back_btn")}</button
                >
              </div>
            </div>
          {/if}
        </div>
      </div>
    {:else}
      <!-- Above mobile Screen -->
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2 flex-start w-full">
          <h3 class="font-FirstHead text-minSubHead md:text-headFont w-[80%]">
            <!-- A few check points ! -->
            {$_("home-loan.selection-page.title")}
          </h3>
        </div>

        {#if $applicationData.inNCR || $applicationData.loanRange}
          <div class="flex flex-col gap-4 mt-[2rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {#if $applicationData.propertyIdentified == "Yes"}
                  <!-- Please confirm that selected property is situated in
                  officially authorized area by the government? -->
                  {$_("home-loan.selection-page.property_is_situated")}
                {:else}
                  <!-- Are you planning to purchase the property in government
                  authorized area? -->
                  {$_("home-loan.selection-page.or_buying_property")}
                {/if}
              </p>

              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  <!-- Most of the lenders prefer that your property location should
                  be approved from respective "City's Development Authority" or
                  "Municipal Corporation" -->
                  {$_("home-loan.selection-page.lenders_preferred_location")}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="approvedByAuthority"
                showValue={$_("home-loan.selection-page.yes_approved")}
                groupValue="Yes"
                groupId="approvedByAuthorityY"
                bind:groupVal={$applicationData.approvedByAuthority}
                onClick={() => {
                  delete $applicationData.ApplicantIsNRI;

                  delete $applicationData.unauthorizedPurchaseType;
                  $applicationData.constructionType = "";

                  if (
                    $applicationData.showRedMsg.indexOf(
                      "approvedByAuthority"
                    ) !== -1
                  ) {
                    $applicationData.showRedMsg.splice(
                      $applicationData.showRedMsg.indexOf(
                        "approvedByAuthority"
                      ),
                      1
                    );
                  }

                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                  ];
                }}
              />
              <Radio
                groupName="approvedByAuthority"
                showValue={$_("home-loan.selection-page.not_approved")}
                groupValue="No"
                groupId="approvedByAuthorityN"
                bind:groupVal={$applicationData.approvedByAuthority}
                onClick={() => {
                  delete $applicationData.purchaseType;
                  $applicationData.constructionType = "";

                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                    "approvedByAuthority",
                  ];
                  delete $applicationData.asPerMap;
                  delete $applicationData.propertyType;

                  if (
                    $applicationData.showYellowMsg.indexOf("asPerMap") !== -1
                  ) {
                    $applicationData.showYellowMsg.splice(
                      $applicationData.showYellowMsg.indexOf("asPerMap"),
                      1
                    );
                  }
                  $applicationData.showYellowMsg = [
                    ...$applicationData.showYellowMsg,
                  ];
                }}
              />
            </div>
          </div>
        {/if}

        {#if $applicationData.approvedByAuthority == "Yes"}
          <div
            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
            transition:fade={{ delay: 300, duration: 100 }}
          >
            <div class="flex flex-col gap-2 flex-start w-full">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                <!-- If the construction of the property is as per "approved map"
                  from the respective authority? -->
                {$_("home-loan.selection-page.is_approved_by_map")}
              </p>

              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  <!-- Lenders can reject loan application if map is not approved by
                  respective authority. Also construction of the property should
                  be as per the approved map. -->
                  {$_("home-loan.selection-page.approved_by_map_desc")}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="asPerMap"
                showValue={$_("home-loan.selection-page.yes_approved_map")}
                groupValue="Yes"
                groupId="asPerMapY"
                bind:groupVal={$applicationData.asPerMap}
                onClick={() => {
                  delete $applicationData.unauthorizedPurchaseType;
                  delete $applicationData.approvedBankForSelectedByUser;
                  $applicationData.constructionType = "";
                  if (
                    $applicationData.showYellowMsg.indexOf("asPerMap") !== -1
                  ) {
                    $applicationData.showYellowMsg.splice(
                      $applicationData.showYellowMsg.indexOf("asPerMap"),
                      1
                    );
                  }
                  $applicationData.showYellowMsg = [
                    ...$applicationData.showYellowMsg,
                  ];
                }}
              />
              <Radio
                groupName="asPerMap"
                showValue={$_("home-loan.selection-page.not_approved_map")}
                groupValue="No"
                groupId="asPerMapN"
                bind:groupVal={$applicationData.asPerMap}
                onClick={() => {
                  delete $applicationData.purchaseType;
                  delete $applicationData.approvedBankForSelectedByUser;
                  $applicationData.constructionType = "";

                  delete $applicationData.propertyType;
                  $applicationData.showYellowMsg = [
                    ...$applicationData.showYellowMsg,
                    "asPerMap",
                  ];
                }}
              />
            </div>
          </div>
        {/if}

        {#if ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap) || $applicationData.approvedByAuthority == "No"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              <!-- If applicant or any of the co-applicants is NRI? -->
              {$_("home-loan.selection-page.if_applicant_nri")}
            </p>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="ApplicantIsNRI"
                showValue={$_("home-loan.selection-page.yes_nri")}
                groupValue="Yes"
                groupId="ApplicantIsNRIY"
                bind:groupVal={$applicationData.ApplicantIsNRI}
                onClick={() => {
                  $applicationData.UnstableCountries = "No";
                }}
              />
              <Radio
                groupName="ApplicantIsNRI"
                showValue={$_("home-loan.selection-page.not_nri")}
                groupValue="No"
                groupId="ApplicantIsNRIN"
                bind:groupVal={$applicationData.ApplicantIsNRI}
                onClick={() => {
                  delete $applicationData.UnstableCountries;
                  if (
                    $applicationData.showRedMsg.indexOf(
                      "Being the resident of politically or socially unstable country."
                    ) !== -1
                  ) {
                    $applicationData.showRedMsg.splice(
                      $applicationData.showRedMsg.indexOf(
                        "Being the resident of politically or socially unstable country."
                      ),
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

        {#if $applicationData.showRedMsg.length > 0 && (($applicationData.ApplicantIsNRI == "Yes" && $applicationData.UnstableCountries) || $applicationData.ApplicantIsNRI == "No")}
          <div
            class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-red-500"
            ></div>
            <div>
              <p
                class="font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm lg:text-subHeadingForm-md"
              >
                <!-- We regret to inform you that we are unable to process you
                  request at this time due to the following reasons: -->
                {$_("home-loan.selection-page.regret_msg")}
              </p>
              <ol
                class="px-8 font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm lg:text-subHeadingForm-md"
              >
                {#each $applicationData.showRedMsg as item, i}
                  <li
                    class=" font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm lg:text-subHeadingForm-md list-decimal"
                  >
                    {item}
                  </li>
                {/each}
              </ol>
            </div>
          </div>
        {:else if $applicationData.LoanType != "New Loan" && $applicationData.showYellowMsg.length > 0 && $applicationData.showRedMsg.length == 0 && (($applicationData.ApplicantIsNRI == "Yes" && $applicationData.UnstableCountries) || $applicationData.ApplicantIsNRI == "No")}
          <div
            class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-10"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
            ></div>
            <ol class="px-8">
              {#if $applicationData.approvedByAuthority == "No" || ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "No")}
                <div class="flex gap-2 relative items-center">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- As your property is not as per map, only NBFC banks can
                    approve your loan. You'll have to search which NBFC working
                    in your location. -->
                    {$_("home-loan.selection-page.only_nbfc")}
                  </p>
                  <div class=" absolute -left-[3rem]">
                    <img src="/gif/warning.gif" alt="" class="h-[3rem]" />
                  </div>
                </div>
              {/if}
            </ol>
          </div>
        {/if}

        {#if (($applicationData.ApplicantIsNRI == "Yes" && $applicationData.UnstableCountries == "No") || $applicationData.ApplicantIsNRI == "No") && $applicationData.showRedMsg.length == 0}
          <NavigationButton bind:loaderValue />
          <!-- <NavigationButton /> -->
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
