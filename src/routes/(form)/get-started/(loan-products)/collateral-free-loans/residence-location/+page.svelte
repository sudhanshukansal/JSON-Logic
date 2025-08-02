<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import Data1 from "$lib/pincode_IN_Selected.json";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import BankSelection from "$lib/components/BankSelection.svelte";
  import { bankData } from "$lib/data/classificationWiseBankData";
  import Radio from "$lib/components/Radio.svelte";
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

  let newState = state.sort();
  if (!$applicationData.cityOptions) {
    $applicationData.cityOptions;
  }

  function residenceCityName() {
    const stateSelect = document.getElementById("redidenceStateName");
    const selectedState = stateSelect.value;
    $applicationData.residenceStateName = selectedState;

    if (selectedState != "") {
      $applicationData.residenceCityOptions = [];
      $applicationData.residenceCityOptions = Object.keys(Data1[selectedState]);
      $applicationData.residenceCityOptions.unshift("Select a City");
      $applicationData.residenceCityName = "Select a City";
    }
  }

  function businessCityName() {
    const stateSelect = document.getElementById("businessStateName");
    const selectedState = stateSelect.value;
    $applicationData.businessStateName = selectedState;

    if (selectedState != "") {
      $applicationData.businessCityOptions = [];
      $applicationData.businessCityOptions = Object.keys(Data1[selectedState]);
      $applicationData.businessCityOptions.unshift("Select a City");
      $applicationData.businessCityName = "Select a City";
    }
  }

  let sameCityError = false;

  $: {
    if ($applicationData.residenceStateName == "") {
      $applicationData.residenceCityOptions =
        $applicationData.residenceCityOptions?.length === 0
          ? []
          : $applicationData.residenceCityOptions?.slice(0, 1);
      $applicationData.residenceCityName = "Select a City";
    }
    if (
      ($applicationData.businessStateName == "" ||
        !$applicationData.businessStateName) &&
      $applicationData.LoanName == "Business Loan"
    ) {
      $applicationData.businessCityOptions = [];
      $applicationData.businessCityOptions.unshift("Select a City");
      $applicationData.businessCityName = "Select a City";
    }

    if ($applicationData.LoanName != "Business Loan") {
      delete $applicationData.businessCityOptions;
      delete $applicationData.businessCityName;
      delete $applicationData.addressSameOrNot;
    }
    if ($applicationData.LoanName == "Business Loan") {
      if (
        $applicationData.addressSameOrNot == "No" &&
        $applicationData.businessCityName ==
          $applicationData.residenceCityName &&
        $applicationData.businessStateName ==
          $applicationData.residenceStateName
      ) {
        sameCityError = true;
        $applicationData.banksOfCurrentAccount = [];
      } else {
        sameCityError = false;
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
      <!-- <PropertyIdentificationPl /> -->
      <div class="flex flex-col justify-center w-full">
        <div
          class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl"
        >
          <FormLogo />
        </div>
        <div class="flex flex-col w-full gap-2 px-4 pt-[1rem] justify-center">
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-title">
              {#if $applicationData.LoanName != "Personal Loan"}
                {$_("property_identification.title_business")}
              {:else}
                {$_("property_identification.title_residence")}
              {/if}
            </h3>
          </div>

          <div class="flex flex-col gap-4 mt-2">
            <div class="flex flex-col gap-2 relative">
              {#if $applicationData.LoanName == "Personal Loan"}
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_("property_identification.location_verification")}
                </p>
                <p class="font-Paragraph text-leastPara italic">
                  {$_("property_identification.desc_location_verification")}
                </p>
              {:else}
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_("property_identification.business_location")}
                </p>
              {/if}
              <div
                class="relative flex flex-col justify-between gap-2 cursor-pointer"
              >
                <p class="font-FourthHead text-leastPara">State Name</p>

                <div class="flex gap-3 justify-between">
                  {#if $applicationData.LoanName != "Business Loan"}
                    <select
                      id="redidenceStateName"
                      on:change={residenceCityName}
                      bind:value={$applicationData.residenceStateName}
                      class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      ><option value="" class="font-Paragraph text-leastPara"
                        >Select Residence State</option
                      >

                      {#each newState as item}
                        <option
                          value={item}
                          class="font-Paragraph text-leastPara cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  {:else}
                    <select
                      id="redidenceStateName"
                      on:change={residenceCityName}
                      disabled
                      bind:value={$applicationData.residenceStateName}
                      class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      ><option value="" class="font-Paragraph text-leastPara"
                        >Select Residence State</option
                      >

                      {#each newState as item}
                        <option
                          value={item}
                          class="font-Paragraph text-leastPara cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  {/if}
                </div>
              </div>

              {#if $applicationData.residenceCityOptions}
                <div
                  class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
                >
                  <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
                  <p class="font-FourthHead text-leastPara">
                    {$_("property_identification.city")}
                  </p>
                  <!-- {/if} -->
                  <div class="flex gap-3 justify-between">
                    <select
                      id="city"
                      class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      bind:value={$applicationData.residenceCityName}
                    >
                      {#each $applicationData.residenceCityOptions as item}
                        <option
                          value={item}
                          class="font-Paragraph text-leastPara cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  </div>
                </div>
              {/if}
              {#if $applicationData.LoanName == "Business Loan" && $applicationData.residenceCityName && $applicationData.residenceCityName != "Select a City"}
                <div class="flex flex-col gap-4 mt-[4rem]">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_(
                      "property_identification.same_registered_business_location"
                    )}
                  </p>
                  <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                    <Radio
                      groupName="addressSameOrNot"
                      groupValue="Yes"
                      showValue={$_(
                        "property_identification.is_same_business_location"
                      )}
                      groupId="addressSameOrNotY"
                      bind:groupVal={$applicationData.addressSameOrNot}
                      onChange={() => {
                        $applicationData.businessStateName =
                          $applicationData.residenceStateName;
                        $applicationData.businessCityName =
                          $applicationData.residenceCityName;
                      }}
                    />
                    <Radio
                      groupName="addressSameOrNot"
                      groupValue="No"
                      showValue={$_(
                        "property_identification.is_not_same_business_location"
                      )}
                      groupId="addressSameOrNotN"
                      bind:groupVal={$applicationData.addressSameOrNot}
                      onChange={() => {
                        $applicationData.banksOfCurrentAccount = [];
                        $applicationData.businessStateName = "";
                        $applicationData.businessCityName = "Select a City";
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.addressSameOrNot == "No"}
                  <div class="flex flex-col gap-2 relative mt-[4rem]">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      {$_("property_identification.actual_business_location")}
                    </p>
                  </div>

                  <div class=" grid md:grid-cols-2 gap-2">
                    <div
                      class="relative flex flex-col justify-between gap-2 cursor-pointer"
                    >
                      <p class="font-Paragraph text-leastPara pt-3">
                        {$_("property_identification.state")}
                      </p>

                      <div class="flex gap-3 justify-between">
                        <select
                          id="businessStateName"
                          on:change={businessCityName}
                          bind:value={$applicationData.businessStateName}
                          class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          ><option
                            value=""
                            class="font-Paragraph text-leastPara"
                            >Select Residence State</option
                          >

                          {#each newState as item}
                            <option
                              value={item}
                              class="font-Paragraph text-leastPara cursor-pointer"
                              >{item}</option
                            >
                          {/each}
                        </select>
                      </div>
                    </div>

                    <div
                      class="relative flex flex-col justify-between gap-2 cursor-pointer"
                    >
                      <p class="font-Paragraph text-leastPara pt-3">
                        {$_("property_identification.city")}
                      </p>

                      <div class="flex gap-3 justify-between">
                        <select
                          id="city"
                          class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          bind:value={$applicationData.businessCityName}
                        >
                          {#each $applicationData.businessCityOptions as item}
                            <option
                              value={item}
                              class="font-Paragraph text-leastPara cursor-pointer"
                              >{item}</option
                            >
                          {/each}
                        </select>
                      </div>
                    </div>
                  </div>
                  {#if sameCityError}
                    <div class=" grid md:grid-cols-2 md:gap-8">
                      <div></div>
                      <div class=" ">
                        <p class="text-dangerColor text-leastPara mt-2">
                          {$_("property_identification.same_city_error")}
                        </p>
                      </div>
                    </div>
                  {/if}
                {/if}
              {/if}
            </div>

            {#if ($applicationData.residenceStateName && $applicationData.residenceCityName != "Select a City" && $applicationData.LoanName != "Business Loan") || ($applicationData.residenceStateName && $applicationData.residenceCityName != "Select a City" && $applicationData.businessCityName != "Select a City" && $applicationData.businessStateName && !sameCityError)}
              {#if $applicationData.LoanName == "Personal Loan"}
                <div class="flex flex-col gap-2 mt-[2rem]">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_("property_identification.select_bank")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {$_("property_identification.desc_select_bank")}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                  <div class="flex w-full gap-3 justify-between">
                    <select
                      name="banks"
                      bind:value={$applicationData.salariedBankName}
                      id=""
                      class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    >
                      {#each bankData as item}
                        {#if item.Classification != "NBFC"}
                          <option value={item.Name}>{item.Name}</option>
                        {/if}
                      {/each}
                    </select>
                  </div>
                </div>
              {:else}
                <div class="flex flex-col gap-4 mt-[2rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      {$_("property_identification.your_current_acc")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        {$_("property_identification.desc_your_current_acc")}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>

                  <div class="">
                    <BankSelection
                      bind:selectedBank={$applicationData.banksOfCurrentAccount}
                      filteredBank="AllBanks"
                      notShowNbfcBanks="Yes"
                    />
                  </div>
                </div>
              {/if}
            {/if}
          </div>

          <!-- btn  -->
          <div>
            {#if $applicationData.LoanName == "Personal Loan" && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.salariedBankName != "Select bank name"}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.LoanName != "Personal Loan" && $applicationData.banksOfCurrentAccount?.length > 0}
              <NavigationButton bind:loaderValue />
            {:else}
              <div
                class="flex flex-row w-full py-[1.5rem] justify-between gap-4"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={() => history.back()}>Back</button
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
        <h2
          class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
        >
          {#if $applicationData.LoanName != "Personal Loan"}
            {$_("property_identification.title_business")}
          {:else}
            {$_("property_identification.title_residence")}
          {/if}
        </h2>

        <div class="flex flex-col gap-2 relative mt-[2rem]">
          {#if $applicationData.LoanName == "Personal Loan"}
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              <!-- Location for residence verification ? -->
              {$_("property_identification.location_verification")}
            </p>
            <p class="font-Paragraph text-leastPara italic">
              <!-- Where would you like to process your loan application from? Select
              the location that’s most convenient for you, ensuring smooth
              coordination with the bank for residence and office verifications,
              and completing loan formalities without disrupting your schedule. -->
              {$_("property_identification.desc_location_verification")}
            </p>
          {:else}
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              {$_("property_identification.business_location")}
            </p>
          {/if}
        </div>

        <div class="relative mt-2">
          <div
            class="relative flex flex-col justify-between gap-2 cursor-pointer"
          >
            <p class="font-Paragraph text-minParaFont">
              {$_("property_identification.state")}
            </p>

            <div class="flex gap-3 justify-between">
              {#if $applicationData.LoanName != "Business Loan"}
                <select
                  id="redidenceStateName"
                  on:change={residenceCityName}
                  bind:value={$applicationData.residenceStateName}
                  class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  ><option value="" class="font-Paragraph text-paraFont"
                    >Select Residence State</option
                  >

                  {#each newState as item}
                    <option
                      value={item}
                      class="font-Paragraph text-paraFont cursor-pointer"
                      >{item}</option
                    >
                  {/each}
                </select>
              {:else}
                <select
                  id="redidenceStateName"
                  on:change={residenceCityName}
                  disabled
                  bind:value={$applicationData.residenceStateName}
                  class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  ><option value="" class="font-Paragraph text-paraFont"
                    >Select Residence State</option
                  >

                  {#each newState as item}
                    <option
                      value={item}
                      class="font-Paragraph text-paraFont cursor-pointer"
                      >{item}</option
                    >
                  {/each}
                </select>
              {/if}
            </div>
          </div>

          {#if $applicationData.residenceCityOptions}
            <div
              class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
            >
              <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
              <p class="font-Paragraph text-subParaFont pt-3">
                {$_("property_identification.city")}
              </p>
              <!-- {/if} -->
              <div class="flex gap-3 justify-between">
                <select
                  id="city"
                  class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  bind:value={$applicationData.residenceCityName}
                >
                  {#each $applicationData.residenceCityOptions as item}
                    <option
                      value={item}
                      class="font-Paragraph text-paraFont cursor-pointer"
                      >{item}</option
                    >
                  {/each}
                </select>
              </div>
            </div>
          {/if}

          {#if $applicationData.LoanName == "Business Loan" && $applicationData.residenceCityName && $applicationData.residenceCityName != "Select a City"}
            <div class="flex flex-col gap-4 mt-[4rem]">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                <!-- Is your GST registered address the same as your actual business
                address? -->
                {$_(
                  "property_identification.same_registered_business_location"
                )}
              </p>
              <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                <Radio
                  groupName="addressSameOrNot"
                  groupValue="Yes"
                  showValue={$_(
                    "property_identification.is_same_business_location"
                  )}
                  groupId="addressSameOrNotY"
                  bind:groupVal={$applicationData.addressSameOrNot}
                  onChange={() => {
                    $applicationData.businessStateName =
                      $applicationData.residenceStateName;
                    $applicationData.businessCityName =
                      $applicationData.residenceCityName;
                  }}
                />
                <Radio
                  groupName="addressSameOrNot"
                  groupValue="No"
                  showValue={$_(
                    "property_identification.is_not_same_business_location"
                  )}
                  groupId="addressSameOrNotN"
                  bind:groupVal={$applicationData.addressSameOrNot}
                  onChange={() => {
                    $applicationData.banksOfCurrentAccount = [];
                    $applicationData.businessStateName = "";
                    $applicationData.businessCityName = "Select a City";
                  }}
                />
              </div>
            </div>
            {#if $applicationData.addressSameOrNot == "No"}
              <div class="flex flex-col gap-2 relative mt-[4rem]">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Select location for your actual business -->
                  {$_("property_identification.actual_business_location")}
                </p>
              </div>

              <div class=" grid grid-cols-2 gap-2">
                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-Paragraph text-minParaFont pt-3">
                    {$_("property_identification.state")}
                  </p>

                  <div class="flex gap-3 justify-between">
                    <select
                      id="businessStateName"
                      on:change={businessCityName}
                      bind:value={$applicationData.businessStateName}
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      ><option value="" class="font-Paragraph text-paraFont"
                        >Select Residence State</option
                      >

                      {#each newState as item}
                        <option
                          value={item}
                          class="font-Paragraph text-paraFont cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  </div>
                </div>

                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-Paragraph text-subParaFont pt-3">
                    {$_("property_identification.city")}
                  </p>

                  <div class="flex gap-3 justify-between">
                    <select
                      id="city"
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      bind:value={$applicationData.businessCityName}
                    >
                      {#each $applicationData.businessCityOptions as item}
                        <option
                          value={item}
                          class="font-Paragraph text-paraFont cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  </div>
                </div>
              </div>
              {#if sameCityError}
                <div class=" grid md:grid-cols-2 md:gap-8">
                  <div></div>
                  <div class=" ">
                    <p class="text-dangerColor text-leastPara mt-2">
                      <!-- Kindly select a different city or update your earlier
                      answer. -->
                      {$_("property_identification.same_city_error")}
                    </p>
                  </div>
                </div>
              {/if}
            {/if}
          {/if}

          {#if ($applicationData.residenceStateName && $applicationData.residenceCityName != "Select a City" && $applicationData.LoanName != "Business Loan") || ($applicationData.residenceStateName && $applicationData.residenceCityName != "Select a City" && $applicationData.businessCityName != "Select a City" && $applicationData.businessStateName && !sameCityError)}
            {#if $applicationData.LoanName == "Personal Loan"}
              <div class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Please select the bank associated with your active salary
                  account. -->
                  {$_("property_identification.select_bank")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- Please select the bank where you have an active salary
                    account that has been open for at least 12 months. -->
                    {$_("property_identification.desc_select_bank")}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
                <div class="flex w-full gap-3 justify-between">
                  <select
                    name="banks"
                    bind:value={$applicationData.salariedBankName}
                    id=""
                    class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  >
                    {#each bankData as item}
                      {#if item.Classification != "NBFC"}
                        <option value={item.Name}>{item.Name}</option>
                      {/if}
                    {/each}
                  </select>
                </div>
              </div>
            {:else}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- Which of these banks have you used for a Current Account,
                    Overdraft (OD), or Cash Credit (CC) ? -->
                    {$_("property_identification.your_current_acc")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                      <!-- Select the banks which you use to receive the payments
                      from your customers. Bank statements of these will verify
                      your business income and cash flow. -->
                      {$_("property_identification.desc_your_current_acc")}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>

                <div class="">
                  <BankSelection
                    bind:selectedBank={$applicationData.banksOfCurrentAccount}
                    filteredBank="AllBanks"
                    notShowNbfcBanks="Yes"
                  />
                </div>
              </div>
            {/if}
          {/if}
        </div>

        <!-- btn  -->
        <div>
          {#if $applicationData.LoanName == "Personal Loan" && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.salariedBankName != "Select bank name"}
            <NavigationButton bind:loaderValue />
          {:else if $applicationData.LoanName != "Personal Loan" && $applicationData.banksOfCurrentAccount?.length > 0 && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
            <NavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
              <button
                type="button"
                id="backBtn"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md back-button test"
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
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }

  select::-ms-expand {
    display: none; /* Hide default dropdown arrow in IE */
  }
  @media only screen and (max-device-width: 480px) {
    select {
      background: white;
      border: 1px solid #ccc;
      border-radius: 5px;
      color: black;
      padding-right: 30px;
      -webkit-appearance: none;
      -moz-appearance: none;
      appearance: none;
      background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="10" height="5"><polygon points="0,0 5,5 10,0" fill="black"/></svg>');
      background-repeat: no-repeat;
      background-position: right 10px center;
      background-size: 10px 5px;
    }
  }
</style>
