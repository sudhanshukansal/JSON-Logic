<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import Data1 from "$lib/pincode_IN_Selected.json";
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

  let newData = Data1;
  let state = [];

  for (const key in newData) {
    state.push(key);
  }
  let newState = state.sort();
  if (!$applicationData.cityOptions) {
    $applicationData.cityOptions;
  }

  function populateCities() {
    const stateSelect = document.getElementById("state");
    delete $applicationData.residenceOptionSame;
    delete $applicationData.ifPropertyRegistered;
    delete $applicationData.residenceStateName;
    delete $applicationData.residenceCityName;
    const selectedState = stateSelect.value;
    $applicationData.propertyStateName = selectedState;

    if (selectedState != "") {
      $applicationData.cityOptions = [];
      $applicationData.cityOptions = Object.keys(Data1[selectedState]);
      $applicationData.cityOptions.unshift("Select a City");
      $applicationData.propertyCityName = "Select a City";
    }
  }
  $: {
    if ($applicationData.LoanType != "New Loan") {
      $applicationData.ifPropertyRegistered = "Yes";
    }
    if ($applicationData.propertyCityName == "Select a City") {
      delete $applicationData.residenceOptionSame;
    }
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
  $: {
    if ($applicationData.residenceStateName == "") {
      $applicationData.residenceCityName = "Select a City";
    }

    if ($applicationData.propertyStateName == "") {
      $applicationData.cityOptions =
        $applicationData.cityOptions?.length === 0
          ? []
          : $applicationData.cityOptions?.slice(0, 1);
      $applicationData.propertyCityName = "Select a City";
      delete $applicationData.residenceOptionSame;
      delete $applicationData.ifPropertyRegistered;
    }
    if ($applicationData.residenceOptionSame == "No") {
      if ($applicationData.residenceStateName == "") {
        $applicationData.residenceCityOptions =
          $applicationData.residenceCityOptions?.length === 0
            ? []
            : $applicationData.residenceCityOptions?.slice(0, 1);
      }
    }
  }

  let sameCityError = false;

  $: {
    if (
      $applicationData.propertyCityName != "Select a City" &&
      $applicationData.residenceCityOptions != "Select a City" &&
      $applicationData.residenceOptionSame == "No" &&
      $applicationData.propertyCityName == $applicationData.residenceCityName
    ) {
      sameCityError = true;
    } else if (
      $applicationData.propertyCityName != "Select a City" &&
      $applicationData.residenceOptionSame == "Yes"
    ) {
      sameCityError = false;
    } else {
      sameCityError = false;
    }
  }

  onMount(() => {
    if (
      $applicationData.propertyStateName == "" ||
      !$applicationData.propertyStateName
    ) {
      delete $applicationData.propertyCityName;
      delete $applicationData.residenceCityName;
      delete $applicationData.cityOptions;
      delete $applicationData.residenceOptionSame;
    }
    $applicationData.propertyIdentified = "Yes";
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

        <div
          class="flex flex-col w-full lg:w-11/12 gap-2 px-4 pt-[1rem] justify-center"
        >
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-title">
              {$_("lap.property_identification.title")}
            </h3>
          </div>

          <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
            <div class="grid md:grid-cols-2 gap-3">
              <div
                class="relative flex flex-col justify-between gap-2 cursor-pointer"
              >
                <p class="font-FourthHead text-subPara">
                  <!-- Where your property is located ? -->
                  {$_("lap.property_identification.located_property")}
                </p>
                <p class="font-FourthHead text-leastPara">
                  {$_("lap.property_identification.state_name")}
                </p>

                <div class="flex gap-2 justify-between">
                  <select
                    id="state"
                    on:change={populateCities}
                    bind:value={$applicationData.propertyStateName}
                    class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    ><option value="">Select Property State</option>

                    {#each newState as item}
                      <option value={item}>{item}</option>
                    {/each}
                  </select>
                </div>
              </div>

              <div
                class="relative flex flex-col justify-between gap-2 cursor-pointer"
              >
                <p class="font-FourthHead text-leastPara">
                  {$_("lap.property_identification.city_name")}
                </p>

                <div class="flex gap-3 justify-between">
                  <select
                    id="city"
                    class="w-full font-Paragraph text-leastPara md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    bind:value={$applicationData.propertyCityName}
                  >
                    {#if $applicationData.cityOptions}
                      {#each $applicationData.cityOptions as item}
                        <option value={item}>{item}</option>
                      {/each}
                    {:else}
                      <option value="Select a City">Select a City</option>
                    {/if}
                  </select>
                </div>
              </div>
            </div>

            {#if $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName}
              <div class="flex flex-col gap-2 flex-start mt-[2rem] w-full">
                <p class="font-FourthHead text-subPara">
                  If the residence location is the same as the property
                  location?
                </p>

                <p class="font-Paragraph text-leastPara italic">
                  For an NRI applicant, this should be addressed from the
                  perspective of the GPA (Power of Attorney).
                </p>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="residenceOptionSame"
                    groupValue="Yes"
                    groupId="residenceOptionSameY"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName =
                        $applicationData.propertyStateName;
                      $applicationData.residenceCityName =
                        $applicationData.propertyCityName;
                      delete $applicationData.ifPropertyRegistered;
                    }}
                  />
                  <Radio
                    groupName="residenceOptionSame"
                    groupValue="No"
                    groupId="residenceOptionSameN"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName = "";
                      $applicationData.residenceCityName = "Select a City";
                      delete $applicationData.ifPropertyRegistered;
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.residenceOptionSame == "No"}
              <p class="mt-[2rem] font-FourthHead text-subPara">
                Location for residence verification ?
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-leastPara italic">
                  Where would you like to process your loan application from?
                  Select the location that’s most convenient for you, ensuring
                  smooth coordination with the bank for residence and office
                  verifications, and completing loan formalities without
                  disrupting your schedule.
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>

              <div class="grid md:grid-cols-2 gap-3">
                <div
                  class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
                >
                  <p class="font-FourthHead text-leastPara">
                    {$_("lap.property_identification.state_name")}
                  </p>

                  <div class="flex gap-3 justify-between">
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
                          class="font-Paragraph text-paraFont cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  </div>
                </div>

                <div
                  class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
                >
                  <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
                  <p class="font-FourthHead text-leastPara">
                    {$_("lap.property_identification.city_name")}
                  </p>
                  <!-- {/if} -->
                  <div class="flex gap-3 justify-between">
                    <select
                      id="city"
                      class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      bind:value={$applicationData.residenceCityName}
                    >
                      {#if $applicationData.residenceCityOptions}
                        {#each $applicationData.residenceCityOptions as item}
                          <option
                            value={item}
                            class="font-Paragraph text-leastPara cursor-pointer"
                            >{item}</option
                          >
                        {/each}
                      {:else}
                        <option
                          value="Select a City"
                          class="font-Paragraph text-leastPara cursor-pointer"
                          >Select a City</option
                        >
                      {/if}
                    </select>
                  </div>
                </div>
              </div>
            {/if}
            {#if sameCityError}
              <p class="text-dangerColor font-Paragraph text-leastPara">
                Kindly select a different city or update your earlier answer.
              </p>
            {/if}

            {#if $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.LoanType == "New Loan" && !sameCityError}
              <div class="flex flex-col gap-2 mt-[3rem] md:mt-[5rem]">
                <p class="font-FourthHead text-subPara">
                  If the registry has been done in the name of property
                  owner(s)?
                </p>

                <div
                  class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="RegisteredProperty"
                    groupValue="Yes"
                    groupId="RegisteredPropertyY"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.possessionValue,
                        delete $applicationData.disbursedmentFuture,
                        delete $applicationData.sixMonthsPassedAfterRegistry;
                    }}
                  />
                  <Radio
                    groupName="RegisteredProperty"
                    groupValue="No"
                    groupId="RegisteredPropertyN"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.possessionValue,
                        delete $applicationData.disbursedmentFuture,
                        delete $applicationData.sixMonthsPassedAfterRegistry;
                    }}
                  />
                </div>
                {#if $applicationData.ifPropertyRegistered == "No" && $applicationData.propertyCityName != "Select a City"}
                  <div
                    class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <p class="font-Paragraph text-leastPara italic">
                      If the property hasn't been registered, a LAP is currently
                      not feasible. To qualify for a LAP, the property must be
                      registered in the name of the owner(s),
                    </p>
                  </div>
                {/if}
              </div>
            {/if}

            <div>
              {#if $applicationData.LoanType == "New Loan" && !sameCityError && $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName && $applicationData.residenceCityName != "Select a City" && $applicationData.ifPropertyRegistered == "Yes"}
                <NavigationButton bind:loaderValue />
              {:else if $applicationData.LoanType == "Balance Transfer Only" && !sameCityError && $applicationData.propertyCityName != "Select a City" && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.propertyCityName && $applicationData.ifPropertyRegistered == "Yes"}
                <NavigationButton bind:loaderValue />
              {:else if ($applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only") && !sameCityError && $applicationData.propertyCityName != "Select a City" && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.propertyCityName && $applicationData.ifPropertyRegistered == "Yes"}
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
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <h3
          class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
        >
           {$_("lap.property_identification.title")}
        </h3>

        <div class="flex flex-col gap-2 mt-[2rem]">
          <p class="font-FourthHead text-subParaFont lg:text-paraFont">
            {$_("lap.property_identification.located_property")}
          </p>

          <div class="grid md:grid-cols-2 gap-3">
            <div
              class="relative flex flex-col justify-between gap-2 cursor-pointer"
            >
              <p class="font-Paragraph text-minParaFont">
                {$_("lap.property_identification.state_name")}
              </p>

              <div class="flex gap-2 justify-between">
                <select
                  id="state"
                  on:change={populateCities}
                  bind:value={$applicationData.propertyStateName}
                  class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  ><option value="">Select Property State</option>

                  {#each newState as item}
                    <option value={item}>{item}</option>
                  {/each}
                </select>
              </div>
            </div>

            <div
              class="relative flex flex-col justify-between gap-2 cursor-pointer"
            >
              <p class="font-Paragraph text-subParaFont">
                {$_("lap.property_identification.city_name")}
              </p>

              <div class="flex gap-3 justify-between">
                <select
                  id="city"
                  class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  bind:value={$applicationData.propertyCityName}
                >
                  {#if $applicationData.cityOptions}
                    {#each $applicationData.cityOptions as item}
                      <option value={item}>{item}</option>
                    {/each}
                  {:else}
                    <option value="Select a City">Select a City</option>
                  {/if}
                </select>
              </div>
            </div>
          </div>
        </div>

        {#if $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName}
          <div class="flex flex-col gap-2 flex-start mt-[4rem] w-full">
            <div class="flex">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                <!-- If the residence location is the same as the property location? -->
                {$_("lap.property_identification.same_residence_location")}
              </p>
            </div>

            <div class="flex gap-2 relative">
              <p class="font-Paragraph text-minParaFont italic">
                <!-- For an NRI applicant, this should be addressed from the
                perspective of the GPA (Power of Attorney). -->
                {$_("lap.property_identification.desc_same_residence")}
              </p>
            </div>

            <div
              class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
            >
              <Radio
                groupName="residenceOptionSame"
                showValue={$_("lap.property_identification.yes_same_residence")}
                groupValue="Yes"
                groupId="residenceOptionSameY"
                bind:groupVal={$applicationData.residenceOptionSame}
                onClick={() => {
                  $applicationData.residenceStateName =
                    $applicationData.propertyStateName;
                  $applicationData.residenceCityName =
                    $applicationData.propertyCityName;
                  delete $applicationData.ifPropertyRegistered;
                }}
              />
              <Radio
                groupName="residenceOptionSame"
                groupValue="No"
                showValue={$_("lap.property_identification.no_same_residence")}
                groupId="residenceOptionSameN"
                bind:groupVal={$applicationData.residenceOptionSame}
                onClick={() => {
                  $applicationData.residenceStateName = "";
                  $applicationData.residenceCityName = "Select a City";
                  delete $applicationData.ifPropertyRegistered;
                }}
              />
            </div>
          </div>
        {/if}

        {#if $applicationData.residenceOptionSame == "No"}
          <p
            class="mt-[4rem] font-FourthHead text-subParaFont lg:text-paraFont"
          >
            <!-- Location for residence verification ? -->
            {$_("lap.property_identification.verification_location")}
          </p>
          <div class="flex gap-2 relative">
            <p class="font-Paragraph text-minParaFont italic">
              <!-- Where would you like to process your loan application from? Select
              the location that’s most convenient for you, ensuring smooth
              coordination with the bank for residence and office verifications,
              and completing loan formalities without disrupting your schedule. -->
              {$_("lap.property_identification.desc_verification_location")}
            </p>
            <div class=" absolute -left-[2.2rem]">
              <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
            </div>
          </div>

          <div class=" grid md:grid-cols-2 gap-3">
            <div
              class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
            >
              <p class="font-Paragraph text-minParaFont pt-3">
                {$_("lap.property_identification.state_name")}
              </p>

              <div class="flex gap-3 justify-between">
                <select
                  id="redidenceStateName"
                  on:change={residenceCityName}
                  bind:value={$applicationData.residenceStateName}
                  class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
              class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
            >
              <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
              <p class="font-Paragraph text-subParaFont pt-3">
                {$_("lap.property_identification.city_name")}
              </p>
              <!-- {/if} -->
              <div class="flex gap-3 justify-between">
                <select
                  id="city"
                  class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  bind:value={$applicationData.residenceCityName}
                >
                  {#if $applicationData.residenceCityOptions}
                    {#each $applicationData.residenceCityOptions as item}
                      <option
                        value={item}
                        class="font-Paragraph text-paraFont cursor-pointer"
                        >{item}</option
                      >
                    {/each}
                  {:else}
                    <option
                      value="Select a City"
                      class="font-Paragraph text-paraFont cursor-pointer"
                      >Select a City</option
                    >
                  {/if}
                </select>
              </div>
            </div>
          </div>
        {/if}
        {#if sameCityError}
          <div class=" grid md:grid-cols-2 md:gap-8">
            <div class=" ">
              <p class="text-dangerColor text-minParaFont mt-2">
                <!-- Kindly select a different city or update your earlier answer. -->
                {$_("lap.property_identification.same_city_err")}
              </p>
            </div>
          </div>
        {/if}

        {#if $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.LoanType == "New Loan" && !sameCityError}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                <!-- If the registry has been done in the name of property owner(s)? -->
                {$_("lap.property_identification.registry_same_property")}
              </p>
            </div>

            <div
              class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
            >
              <Radio
                groupName="RegisteredProperty"
                groupValue="Yes"
                showValue={$_("lap.property_identification.yes_registered")}
                groupId="RegisteredPropertyY"
                bind:groupVal={$applicationData.ifPropertyRegistered}
                onClick={() => {
                  delete $applicationData.possessionValue,
                    delete $applicationData.disbursedmentFuture,
                    delete $applicationData.sixMonthsPassedAfterRegistry;
                }}
              />
              <Radio
                groupName="RegisteredProperty"
                groupValue="No"
                showValue={$_("lap.property_identification.no_registered")}
                groupId="RegisteredPropertyN"
                bind:groupVal={$applicationData.ifPropertyRegistered}
                onClick={() => {
                  delete $applicationData.possessionValue,
                    delete $applicationData.disbursedmentFuture,
                    delete $applicationData.sixMonthsPassedAfterRegistry;
                }}
              />
            </div>
          </div>

          {#if $applicationData.ifPropertyRegistered == "No" && $applicationData.propertyCityName != "Select a City"}
            <div
              class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
              ></div>

              <p class="font-Paragraph text-minParaFont italic">
                <!-- If the property hasn't been registered, a LAP is currently not
                feasible. To qualify for a LAP, the property must be registered
                in the name of the owner(s), -->
                {$_("lap.property_identification.not_registered_error")}
              </p>
            </div>
          {/if}
        {/if}

        <div>
          {#if $applicationData.LoanType == "New Loan" && !sameCityError && $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName && $applicationData.residenceCityName != "Select a City" && $applicationData.ifPropertyRegistered == "Yes"}
            <NavigationButton bind:loaderValue />
          {:else if $applicationData.LoanType == "Balance Transfer Only" && !sameCityError && $applicationData.propertyCityName != "Select a City" && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.propertyCityName && $applicationData.ifPropertyRegistered == "Yes"}
            <NavigationButton bind:loaderValue />
          {:else if ($applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only") && !sameCityError && $applicationData.propertyCityName != "Select a City" && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.propertyCityName && $applicationData.ifPropertyRegistered == "Yes"}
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
                on:click={() => {
                  history.back();
                }}>{$_("back_btn")}</button
              >
              <!-- </div> -->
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
</style>
