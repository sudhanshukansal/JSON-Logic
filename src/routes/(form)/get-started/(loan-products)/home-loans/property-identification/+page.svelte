<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import Data1 from "$lib/pincode_IN_Selected.json";
  import Loader from "$lib/components/Loader.svelte";
  import { onMount } from "svelte";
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

  let newData = Data1;
  let state = [];

  for (const key in newData) {
    state.push(key);
  }
  let newState = state.sort();
  if (!$applicationData.cityOptions) {
    $applicationData.cityOptions;
  }

  function propertyCityName() {
    const stateSelect = document.getElementById("state");
    delete $applicationData.residenceOptionSame;
    const selectedState = stateSelect.value;
    $applicationData.propertyStateName = selectedState;

    if (selectedState != "") {
      $applicationData.cityOptions = [];
      $applicationData.cityOptions = Object.keys(Data1[selectedState]);
      $applicationData.cityOptions.unshift("Select a City");
      $applicationData.propertyCityName = "Select a City";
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
          <h2 class="font-FirstHead text-title">
            {$_("home-loan.property-identification.title")}
          </h2>

          {#if $applicationData.LoanType == "New Loan"}
            {#if !$applicationData.pathLink}
              <div
                class="flex flex-col gap-4 flex-start mt-[1rem] md:mt-[2rem] w-full"
              >
                <div class="flex">
                  <p class="font-FourthHead text-subPara">
                    <!-- If the property has been identified? -->
                    {$_(
                      "home-loan.property-identification.is_property_identified"
                    )}
                  </p>
                </div>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    onClick={() => (
                      ($applicationData.propertyCityName = "Select a City"),
                      ($applicationData.propertyStateName = ""),
                      delete $applicationData.loanRange,
                      delete $applicationData.approvedByAuthority,
                      delete $applicationData.asPerMap,
                      delete $applicationData.checkDefaulter,
                      delete $applicationData.MadeLatePayments,
                      delete $applicationData.CibilLessThan700,
                      delete $applicationData.ApplicantIsPEP,
                      delete $applicationData.ApplicantIsNRI,
                      delete $applicationData.residenceOptionSame,
                      ($applicationData.residenceCityName = ""),
                      ($applicationData.residenceStateName = ""),
                      ($applicationData.showRedMsg = []),
                      ($applicationData.showYellowMsg = [])
                    )}
                    groupName="propertyIdentified"
                    showValue={$_(
                      "home-loan.property-identification.yes_property_identified"
                    )}
                    groupValue="Yes"
                    groupId="propertyIdentifiedY"
                    bind:groupVal={$applicationData.propertyIdentified}
                  />
                  <Radio
                    onClick={() => (
                      ($applicationData.propertyCityName = "Select a City"),
                      ($applicationData.propertyStateName = ""),
                      delete $applicationData.loanRange,
                      delete $applicationData.approvedByAuthority,
                      delete $applicationData.asPerMap,
                      delete $applicationData.checkDefaulter,
                      delete $applicationData.MadeLatePayments,
                      delete $applicationData.CibilLessThan700,
                      delete $applicationData.ApplicantIsPEP,
                      delete $applicationData.ApplicantIsNRI,
                      delete $applicationData.residenceOptionSame,
                      ($applicationData.residenceCityName = ""),
                      ($applicationData.residenceStateName = ""),
                      ($applicationData.showRedMsg = []),
                      ($applicationData.showYellowMsg = [])
                    )}
                    groupName="propertyIdentified"
                    showValue={$_(
                      "home-loan.property-identification.no_property_identified"
                    )}
                    groupValue="No"
                    groupId="propertyIdentifiedN"
                    bind:groupVal={$applicationData.propertyIdentified}
                  />
                </div>
              </div>
            {/if}
            {#if $applicationData.propertyIdentified}
              {#if $applicationData.propertyIdentified == "Yes"}
                <p class="mt-[1rem] md:mt-[2rem] font-FourthHead text-subPara">
                  <!-- Where your property is located ? -->
                  {$_(
                    "home-loan.property-identification.where_property_located"
                  )}
                </p>
              {:else if $applicationData.propertyIdentified == "No"}
                <p class="mt-[4rem] font-FourthHead text-subPara">
                  <!-- Where are you planning to purchase your property ? -->
                  {$_(
                    "home-loan.property-identification.planning_to_purchase_property"
                  )}
                </p>
              {/if}
              <div class=" grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4">
                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-FourthHead text-subPara pt-3">
                    <!-- State Name -->
                    {$_("home-loan.property-identification.state_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="state"
                      name="state"
                      class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      on:change={propertyCityName}
                      bind:value={$applicationData.propertyStateName}
                    >
                      <option value="" class="font-Paragraph text-subPara">
                        Select Property State
                       
                      </option>
                      {#each newState as item}
                        <option
                          value={item}
                          class="font-Paragraph text-subPara cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  </div>
                </div>

                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
                  <p class="font-FourthHead text-subPara pt-3">
                    <!-- City Name -->
                    {$_("home-loan.property-identification.city_name")}
                  </p>
                  <!-- {/if} -->
                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="city"
                      class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      bind:value={$applicationData.propertyCityName}
                    >
                      {#if $applicationData.cityOptions}
                        {#each $applicationData.cityOptions as item}
                          <option
                            value={item}
                            class="font-Paragraph text-subPara cursor-pointer"
                            >{item}</option
                          >
                        {/each}
                      {:else}
                        <option
                          value="Select a City"
                          class="font-Paragraph text-subPara cursor-pointer"
                        >
                          Select a City
                        </option>
                      {/if}
                    </select>
                  </div>
                </div>
              </div>
            {/if}
            {#if $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName}
              <div class="flex flex-col gap-2 flex-start mt-[4rem] w-full">
                <div class="flex">
                  <p class="font-FourthHead text-subPara">
                    {#if $applicationData.propertyIdentified == "No"}
                      <!-- Are you planning to purchase the property in the same city
                      you reside? -->
                      {$_(
                        "home-loan.property-identification.is_property_purchase_same_city"
                      )}
                    {:else}
                      <!-- Are you residing in the same city where the selected
                      property is located? -->
                      {$_(
                        "home-loan.property-identification.is_residing_in_same_city"
                      )}
                    {/if}
                  </p>
                </div>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- For an NRI applicant, this question should be addressed from
                    the perspective of the GPA (Power of Attorney). -->
                    {$_("home-loan.property-identification.for_nri_applicant")}
                  </p>
                  <!-- <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div> -->
                </div>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="residenceOptionSame"
                    showValue={$_(
                      "home-loan.property-identification.yes_same_residence"
                    )}
                    groupValue="Yes"
                    groupId="residenceOptionSameY"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName =
                        $applicationData.propertyStateName;
                      $applicationData.residenceCityName =
                        $applicationData.propertyCityName;
                    }}
                  />
                  <Radio
                    groupName="residenceOptionSame"
                    showValue={$_(
                      "home-loan.property-identification.not_same_residence"
                    )}
                    groupValue="No"
                    groupId="residenceOptionSameN"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName = "";
                      $applicationData.residenceCityName = "Select a City";
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.residenceOptionSame == "No"}
              <p class="mt-[4rem] font-FourthHead text-subPara">
                <!-- Location for residence verification ? -->
                {$_("home-loan.property-identification.location_verification")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-leastPara italic">
                  <!-- Where would you like to process your loan application from? <br
                  /> Select the location that’s most convenient for you, ensuring
                  smooth coordination with the bank for residence and office verifications,
                  and completing loan formalities without disrupting your schedule. -->
                  {@html $_(
                    "home-loan.property-identification.location_verification_desc"
                  )}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>

              <div class=" grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4">
                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-FourthHead text-subPara pt-3">
                    <!-- State Name -->
                    {$_("home-loan.property-identification.state_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="redidenceStateName"
                      on:change={residenceCityName}
                      bind:value={$applicationData.residenceStateName}
                      class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      ><option value="" class="font-Paragraph text-paraFont">
                        Select Residence State
                       
                      </option>

                      {#each newState as item}
                        <option
                          value={item}
                          class="font-Paragraph text-subPara cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  </div>
                </div>

                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-FourthHead text-subPara pt-3">
                    <!-- City Name -->
                    {$_("home-loan.property-identification.city_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="city"
                      class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      bind:value={$applicationData.residenceCityName}
                    >
                      {#if $applicationData.residenceCityOptions}
                        {#each $applicationData.residenceCityOptions as item}
                          <option
                            value={item}
                            class="font-Paragraph text-subPara cursor-pointer"
                            >{item}</option
                          >
                        {/each}
                      {:else}
                        <option
                          value="Select a City"
                          class="font-Paragraph text-subPara cursor-pointer"
                        >
                          Select a City
                        </option>
                      {/if}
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
                      {$_("home-loan.property-identification.same_city_error")}
                    </p>
                  </div>
                </div>
              {/if}
            {/if}
          {/if}

          {#if $applicationData.LoanType != "New Loan"}
            <p class="mt-[1rem] md:mt-[2rem] font-FourthHead text-subPara">
              <!-- Where your property is located ? -->
              {$_("home-loan.property-identification.where_property_located")}
            </p>

            <div class=" grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4">
              <div
                class="relative flex flex-col justify-between gap-2 cursor-pointer"
              >
                <p class="font-FourthHead text-subPara pt-3">
                  <!-- State Name -->
                  {$_("home-loan.property-identification.state_name")}
                </p>

                <div class="flex gap-3 justify-between relative">
                  <div class="absolute top-2 right-2 z-20">
                    <i class="fa-solid fa-angle-down"></i>
                  </div>
                  <select
                    id="state"
                    name="state"
                    class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    on:change={propertyCityName}
                    bind:value={$applicationData.propertyStateName}
                  >
                    <option value="" class="font-Paragraph text-subPara">
                     Select Property State
                      
                    </option>
                    {#each newState as item}
                      <option
                        value={item}
                        class="font-Paragraph text-subPara cursor-pointer"
                        >{item}</option
                      >
                    {/each}
                  </select>
                </div>
              </div>

              <div
                class="relative flex flex-col justify-between gap-2 cursor-pointer"
              >
                <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
                <p class="font-FourthHead text-subPara pt-3">
                  <!-- City Name -->
                  {$_("home-loan.property-identification.city_name")}
                </p>
                <!-- {/if} -->
                <div class="flex gap-3 justify-between relative">
                  <div class="absolute top-2 right-2 z-20">
                    <i class="fa-solid fa-angle-down"></i>
                  </div>
                  <select
                    id="city"
                    class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    bind:value={$applicationData.propertyCityName}
                  >
                    {#if $applicationData.cityOptions}
                      {#each $applicationData.cityOptions as item}
                        <option
                          value={item}
                          class="font-Paragraph text-subPara cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    {:else}
                      <option
                        value="Select a City"
                        class="font-Paragraph text-subPara cursor-pointer"
                      >
                        Select a City
                      </option>
                    {/if}
                  </select>
                </div>
              </div>
            </div>
            {#if $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName}
              <div class="flex flex-col gap-2 flex-start mt-[4rem] w-full">
                <div class="flex">
                  <p class="font-FourthHead text-subPara">
                    {#if $applicationData.propertyIdentified == "No"}
                      <!-- Are you planning to purchase the property in the same city
                      you reside? -->
                      {$_(
                        "home-loan.property-identification.is_property_purchase_same_city"
                      )}
                    {:else}
                      <!-- Are you residing in the same city where the selected
                      property is located? -->
                      {$_(
                        "home-loan.property-identification.is_residing_in_same_city"
                      )}
                    {/if}
                  </p>
                </div>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- For an NRI applicant, this question should be addressed from
                    the perspective of the GPA (Power of Attorney). -->
                    {$_("home-loan.property-identification.for_nri_applicant")}
                  </p>
                </div>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="residenceOptionSame"
                    showValue={$_(
                      "home-loan.property-identification.yes_same_residence"
                    )}
                    groupValue="Yes"
                    groupId="residenceOptionSameY"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName =
                        $applicationData.propertyStateName;
                      $applicationData.residenceCityName =
                        $applicationData.propertyCityName;
                    }}
                  />
                  <Radio
                    groupName="residenceOptionSame"
                    showValue={$_(
                      "home-loan.property-identification.not_same_residence"
                    )}
                    groupValue="No"
                    groupId="residenceOptionSameN"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName = "";
                      $applicationData.residenceCityName = "Select a City";
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.residenceOptionSame == "No"}
              <p class="mt-[4rem] font-FourthHead text-subPara">
                <!-- Location for residence verification ? -->
                {$_("home-loan.property-identification.location_verification")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-leastPara italic">
                  <!-- Where would you like to process your loan application from? <br
                  /> Select the location that’s most convenient for you, ensuring
                  smooth coordination with the bank for residence and office verifications,
                  and completing loan formalities without disrupting your schedule. -->
                  {@html $_(
                    "home-loan.property-identification.location_verification_desc"
                  )}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>

              <div class=" grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4">
                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-FourthHead text-subPara pt-3">
                    <!-- State Name -->
                    {$_("home-loan.property-identification.state_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="redidenceStateName"
                      on:change={residenceCityName}
                      bind:value={$applicationData.residenceStateName}
                      class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      ><option value="" class="font-Paragraph text-subPara"
                        > Select Residence State
                       </option
                      >

                      {#each newState as item}
                        <option
                          value={item}
                          class="font-Paragraph text-subPara cursor-pointer"
                          >{item}</option
                        >
                      {/each}
                    </select>
                  </div>
                </div>

                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-FourthHead text-subPara pt-3">
                    <!-- City Name -->
                    {$_("home-loan.property-identification.city_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="city"
                      class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                          class="font-Paragraph text-subPara cursor-pointer"
                        >
                           Select a City
                        </option>
                      {/if}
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
                      {$_("home-loan.property-identification.same_city_error")}
                    </p>
                  </div>
                </div>
              {/if}
            {/if}

            {#if $applicationData.residenceOptionSame == "Yes" || ($applicationData.residenceOptionSame == "No" && $applicationData.residenceCityName != "Select a City")}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    <!-- If the registry has been done in the name of property
                    owner(s)? -->
                    {$_("home-loan.property-identification.registry_property")}
                  </p>
                </div>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="RegisteredProperty"
                    showValue={$_(
                      "home-loan.property-identification.yes_registry_property"
                    )}
                    groupValue="Yes"
                    groupId="RegisteredPropertyY"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.possessionValue,
                        delete $applicationData.disbursementFuture,
                        delete $applicationData.sixMonthsPassedAfterRegistry;
                    }}
                  />
                  <Radio
                    groupName="RegisteredProperty"
                    showValue={$_(
                      "home-loan.property-identification.not_registry_property"
                    )}
                    groupValue="No"
                    groupId="RegisteredPropertyN"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.possessionValue,
                        delete $applicationData.disbursementFuture,
                        delete $applicationData.sixMonthsPassedAfterRegistry;
                    }}
                  />
                </div>
              </div>

              {#if $applicationData.ifPropertyRegistered == "No" && $applicationData.propertyCityName != "Select a City"}
                {#if $applicationData.LoanType != "Balance Transfer Only"}
                  <div
                    class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <p class="font-Paragraph text-leastPara italic">
                      <!-- If the property hasn't been registered, a Top-up is
                      currently not feasible. To qualify for a Top-up, the
                      property must be registered in the name of the owner(s),
                      and six months must have elapsed since the registry. <br
                      />We suggest you to either go for "Balance Transfer Only"
                      or get the registry done as soon as possible and wait for
                      atleast 6 months for your Top-up requirements. -->
                      {@html $_(
                        "home-loan.property-identification.not_registered_property_desc"
                      )}
                    </p>
                  </div>
                {:else}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        <!-- If the possession has been offered by the builder? -->
                        {$_(
                          "home-loan.property-identification.possession_heading"
                        )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          <!-- "Possession offered" refers to the stage when the
                          builder imps over the completed property to the buyer.
                          It signifies that the buyer has made full payment to
                          the builder and can now take possession of the
                          property and start using it. -->
                          {$_(
                            "home-loan.property-identification.possession_desc"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    </div>

                    <div
                      class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                    >
                      <Radio
                        groupName="PossessionValue"
                        showValue={$_(
                          "home-loan.property-identification.yes_possession_offered"
                        )}
                        groupValue="Yes"
                        groupId="possessionYes"
                        bind:groupVal={$applicationData.possessionValue}
                        onClick={() => {
                          ($applicationData.demandPendingAmount = null),
                            delete $applicationData.disbursementFuture;
                        }}
                      />
                      <Radio
                        groupName="PossessionValue"
                        showValue={$_(
                          "home-loan.property-identification.no_possession_offered"
                        )}
                        groupValue="No"
                        groupId="possessionNo"
                        bind:groupVal={$applicationData.possessionValue}
                      />
                    </div>
                  </div>
                  {#if $applicationData.possessionValue == "Yes"}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                      ></div>

                      <p class="font-Paragraph text-leastPara italic">
                        <!-- In cases where construction is completed but registry is
                        pending, lenders typically require an 'Occupancy
                        Certificate' for approving Balance Transfer application. <br
                        />It's important to note that since your property isn't
                        registered yet, there will be variations in legal
                        requirements and disbursement procedures compared to
                        registered property cases. -->
                        {@html $_(
                          "home-loan.property-identification.pending_registry_desc"
                        )}
                      </p>
                    </div>
                  {:else if $applicationData.possessionValue == "No"}
                    <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p class="font-FourthHead text-subPara">
                          <!-- Is there any outstanding demand from the builder that
                          remains to be disbursed in the future? -->
                          {$_(
                            "home-loan.property-identification.outstanding_demand"
                          )}
                        </p>
                      </div>

                      <div class="grid md:grid-cols-2 md:gap-2 cursor-pointer">
                        <Radio
                          groupName="disbursedFuture"
                          showValue={$_(
                            "home-loan.property-identification.yes_amt_demanded"
                          )}
                          groupValue="Yes"
                          groupId="disbursedFutureYes"
                          bind:groupVal={$applicationData.disbursementFuture}
                        />
                        <Radio
                          groupName="disbursedFuture"
                          showValue={$_(
                            "home-loan.property-identification.no_amt_demanded"
                          )}
                          groupValue="No"
                          groupId="disbursedFutureNo"
                          bind:groupVal={$applicationData.disbursementFuture}
                          onClick={() =>
                            ($applicationData.demandPendingAmount = null)}
                        />
                      </div>
                    </div>
                  {/if}
                {/if}
              {:else if $applicationData.ifPropertyRegistered && $applicationData.LoanType == "Top-up Only"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- If the 6 month's tenure has been passed from the registry
                      date? -->
                      {$_("home-loan.property-identification.is_tenure_passed")}
                    </p>
                  </div>

                  <div
                    class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                  >
                    <Radio
                      groupName="sixMonthsPassedAfterRegistry"
                      showValue={$_(
                        "home-loan.property-identification.yes_tenure_passed"
                      )}
                      groupValue="Yes"
                      groupId="sixMonthsPassedAfterRegistryY"
                      bind:groupVal={
                        $applicationData.sixMonthsPassedAfterRegistry
                      }
                    />
                    <Radio
                      groupName="sixMonthsPassedAfterRegistry"
                      showValue={$_(
                        "home-loan.property-identification.no_tenure_passed"
                      )}
                      groupValue="No"
                      groupId="sixMonthsPassedAfterRegistryN"
                      bind:groupVal={
                        $applicationData.sixMonthsPassedAfterRegistry
                      }
                    />
                  </div>
                </div>
                {#if $applicationData.sixMonthsPassedAfterRegistry == "No"}
                  <div
                    class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <p class="font-Paragraph text-leastPara italic">
                      <!-- To qualify for a Top-up, the property must be registered
                      in the name of the owner(s), and six months must have
                      elapsed since the registry. -->
                      {$_(
                        "home-loan.property-identification.qualify_for_topup"
                      )}
                    </p>
                  </div>
                {/if}
              {/if}
            {/if}
          {/if}

          <!-- btn  -->
          <div>
            {#if $applicationData.LoanType == "New Loan" && !sameCityError && $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.residenceOptionSame}
              <NavigationButton bind:loaderValue />
            {:else if ($applicationData.LoanType == "Balance Transfer Only" || $applicationData.LoanType == "Balance Transfer With Top-up") && ($applicationData.ifPropertyRegistered == "Yes" || $applicationData.possessionValue == "Yes" || $applicationData.disbursementFuture) && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.LoanType == "Top-up Only" && $applicationData.sixMonthsPassedAfterRegistry == "Yes" && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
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
                    window.history.back();
                  }}
                >
                  {$_(
                    "back_btn"
                  )}</button
                >
                <!-- </div> -->
              </div>
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <!-- Above Mobile Screen -->

      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2 flex-start w-full">
          <h2 class="font-FirstHead text-minSubHead md:text-headFont">
            {$_("home-loan.property-identification.title")}
          </h2>

          {#if $applicationData.LoanType == "New Loan"}
            {#if !$applicationData.pathLink}
              <div class="flex flex-col gap-4 mt-[2rem]">
                <div class="flex">
                  <p
                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                  >
                    <!-- If the property has been identified? -->
                    {$_(
                      "home-loan.property-identification.is_property_identified"
                    )}
                  </p>
                </div>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    onClick={() => (
                      ($applicationData.propertyCityName = "Select a City"),
                      ($applicationData.propertyStateName = ""),
                      delete $applicationData.loanRange,
                      delete $applicationData.approvedByAuthority,
                      delete $applicationData.asPerMap,
                      delete $applicationData.checkDefaulter,
                      delete $applicationData.MadeLatePayments,
                      delete $applicationData.CibilLessThan700,
                      delete $applicationData.ApplicantIsPEP,
                      delete $applicationData.ApplicantIsNRI,
                      delete $applicationData.residenceOptionSame,
                      ($applicationData.residenceCityName = ""),
                      ($applicationData.residenceStateName = ""),
                      ($applicationData.showRedMsg = []),
                      ($applicationData.showYellowMsg = [])
                    )}
                    groupName="propertyIdentified"
                    showValue={$_(
                      "home-loan.property-identification.yes_property_identified"
                    )}
                    groupValue="Yes"
                    groupId="propertyIdentifiedY"
                    bind:groupVal={$applicationData.propertyIdentified}
                  />
                  <Radio
                    onClick={() => (
                      ($applicationData.propertyCityName = "Select a City"),
                      ($applicationData.propertyStateName = ""),
                      delete $applicationData.loanRange,
                      delete $applicationData.approvedByAuthority,
                      delete $applicationData.asPerMap,
                      delete $applicationData.checkDefaulter,
                      delete $applicationData.MadeLatePayments,
                      delete $applicationData.CibilLessThan700,
                      delete $applicationData.ApplicantIsPEP,
                      delete $applicationData.ApplicantIsNRI,
                      delete $applicationData.residenceOptionSame,
                      ($applicationData.residenceCityName = ""),
                      ($applicationData.residenceStateName = ""),
                      ($applicationData.showRedMsg = []),
                      ($applicationData.showYellowMsg = [])
                    )}
                    groupName="propertyIdentified"
                    showValue={$_(
                      "home-loan.property-identification.no_property_identified"
                    )}
                    groupValue="No"
                    groupId="propertyIdentifiedN"
                    bind:groupVal={$applicationData.propertyIdentified}
                  />
                </div>
              </div>
            {/if}
            {#if $applicationData.propertyIdentified}
              {#if $applicationData.propertyIdentified == "Yes"}
                <p
                  class="mt-[4rem] font-FourthHead text-subParaFont lg:text-paraFont"
                >
                  <!-- Where your property is located ? -->
                  {$_(
                    "home-loan.property-identification.where_property_located"
                  )}
                </p>
              {:else if $applicationData.propertyIdentified == "No"}
                <p
                  class="mt-[4rem] font-FourthHead text-subParaFont lg:text-paraFont"
                >
                  <!-- Where are you planning to purchase your property ? -->
                  {$_(
                    "home-loan.property-identification.planning_to_purchase_property"
                  )}
                </p>
              {/if}
              <div class=" grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4">
                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-Paragraph text-subParaFont">
                    <!-- State Name -->
                    {$_("home-loan.property-identification.state_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="state"
                      name="state"
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      on:change={propertyCityName}
                      bind:value={$applicationData.propertyStateName}
                      on:click={() => {
                        delete $applicationData.residenceOptionSame;
                      }}
                    >
                      <option value="" class="font-Paragraph text-paraFont">
                        Select Property State 
                    
                      </option>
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
                  <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
                  <p class="font-Paragraph text-subParaFont">
                    <!-- City Name -->
                    {$_("home-loan.property-identification.city_name")}
                  </p>
                  <!-- {/if} -->
                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="city"
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      bind:value={$applicationData.propertyCityName}
                    >
                      {#if $applicationData.cityOptions}
                        {#each $applicationData.cityOptions as item}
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
                        >
                          Select a City
                        </option>
                      {/if}
                    </select>
                  </div>
                </div>
              </div>
            {/if}
            {#if $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName}
              <div class="flex flex-col gap-2 flex-start mt-[5rem] w-full">
                <div class="flex">
                  <p
                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                  >
                    {#if $applicationData.propertyIdentified == "No"}
                      <!-- Are you planning to purchase the property in the same city
                      you reside? -->
                      {$_(
                        "home-loan.property-identification.is_property_purchase_same_city"
                      )}
                    {:else}
                      <!-- Are you residing in the same city where the selected
                      property is located? -->
                      {$_(
                        "home-loan.property-identification.is_residing_in_same_city"
                      )}
                    {/if}
                  </p>
                </div>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- For an NRI applicant, this question should be addressed from
                    the perspective of the GPA (Power of Attorney). -->
                    {$_("home-loan.property-identification.for_nri_applicant")}
                  </p>
                </div>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="residenceOptionSame"
                    showValue={$_(
                      "home-loan.property-identification.yes_same_residence"
                    )}
                    groupValue="Yes"
                    groupId="residenceOptionSameY"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName =
                        $applicationData.propertyStateName;
                      $applicationData.residenceCityName =
                        $applicationData.propertyCityName;
                    }}
                  />
                  <Radio
                    groupName="residenceOptionSame"
                    showValue={$_(
                      "home-loan.property-identification.not_same_residence"
                    )}
                    groupValue="No"
                    groupId="residenceOptionSameN"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName = "";
                      $applicationData.residenceCityName = "Select a City";
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.residenceOptionSame == "No"}
              <p
                class="mt-[5rem] font-FourthHead text-subParaFont lg:text-paraFont"
              >
                <!-- Location for residence verification ? -->
                {$_("home-loan.property-identification.location_verification")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  <!-- Where would you like to process your loan application from? <br
                  /> Select the location that’s most convenient for you, ensuring
                  smooth coordination with the bank for residence and office verifications,
                  and completing loan formalities without disrupting your schedule. -->
                  {@html $_(
                    "home-loan.property-identification.location_verification_desc"
                  )}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>

              <div class=" grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4">
                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-Paragraph text-subParaFont">
                    <!-- State Name -->
                    {$_("home-loan.property-identification.state_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="redidenceStateName"
                      on:change={residenceCityName}
                      bind:value={$applicationData.residenceStateName}
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      ><option value="" class="font-Paragraph text-paraFont"
                        >Select Residence State
                        </option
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
                  <p class="font-Paragraph text-subParaFont">
                    <!-- City Name -->
                    {$_("home-loan.property-identification.city_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="city"
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                        >
                          Select a City
                        </option>
                      {/if}
                    </select>
                  </div>
                </div>
              </div>
              {#if sameCityError}
                <div class=" grid md:grid-cols-2 md:gap-8">
                  <div></div>
                  <div class=" ">
                    <p class="text-dangerColor text-minParaFont mt-2">
                      <!-- Kindly select a different city or update your earlier
                      answer. -->
                      {$_("home-loan.property-identification.same_city_error")}
                    </p>
                  </div>
                </div>
              {/if}
            {/if}
          {/if}

          {#if $applicationData.LoanType != "New Loan"}
            <p
              class="mt-[2rem] font-FourthHead text-subParaFont lg:text-paraFont"
            >
              <!-- Where your property is located ? -->
              {$_("home-loan.property-identification.where_property_located")}
            </p>

            <div class=" grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4">
              <div
                class="relative flex flex-col justify-between gap-2 cursor-pointer"
              >
                <p class="font-Paragraph text-subParaFont">
                  <!-- State Name -->
                  {$_("home-loan.property-identification.state_name")}
                </p>

                <div class="flex gap-3 justify-between relative">
                  <div class="absolute top-2 right-2 z-20">
                    <i class="fa-solid fa-angle-down"></i>
                  </div>
                  <select
                    id="state"
                    name="state"
                    class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    on:change={propertyCityName}
                    bind:value={$applicationData.propertyStateName}
                  >
                    <option
                      value=""
                      class="font-Paragraph text-minParaFont md:text-subParaFont"
                    >
                      Select Property State
                      
                    </option>
                    {#each newState as item}
                      <option
                        value={item}
                        class="font-Paragraph text-minParaFont md:text-subParaFont cursor-pointer"
                        >{item}</option
                      >
                    {/each}
                  </select>
                </div>
              </div>

              <div
                class="relative flex flex-col justify-between gap-2 cursor-pointer"
              >
                <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
                <p class="font-Paragraph text-subParaFont">
                  <!-- City Name -->
                  {$_("home-loan.property-identification.city_name")}
                </p>
                <!-- {/if} -->
                <div class="flex gap-3 justify-between relative">
                  <div class="absolute top-2 right-2 z-20">
                    <i class="fa-solid fa-angle-down"></i>
                  </div>
                  <select
                    id="city"
                    class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    bind:value={$applicationData.propertyCityName}
                  >
                    {#if $applicationData.cityOptions}
                      {#each $applicationData.cityOptions as item}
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
                      >
                        Select a City
                      </option>
                    {/if}
                  </select>
                </div>
              </div>
            </div>
            {#if $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName}
              <div class="flex flex-col gap-2 flex-start mt-[4rem] w-full">
                <div class="flex">
                  <p
                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                  >
                    {#if $applicationData.propertyIdentified == "No"}
                      <!-- Are you planning to purchase the property in the same city
                      you reside? -->
                      {$_(
                        "home-loan.property-identification.is_property_purchase_same_city"
                      )}
                    {:else}
                      <!-- Are you residing in the same city where the selected
                      property is located? -->
                      {$_(
                        "home-loan.property-identification.is_residing_in_same_city"
                      )}
                    {/if}
                  </p>
                </div>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- For an NRI applicant, this question should be addressed from
                    the perspective of the GPA (Power of Attorney). -->
                    {$_("home-loan.property-identification.for_nri_applicant")}
                  </p>
                </div>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="residenceOptionSame"
                    showValue={$_(
                      "home-loan.property-identification.yes_same_residence"
                    )}
                    groupValue="Yes"
                    groupId="residenceOptionSameY"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName =
                        $applicationData.propertyStateName;
                      $applicationData.residenceCityName =
                        $applicationData.propertyCityName;
                    }}
                  />
                  <Radio
                    groupName="residenceOptionSame"
                    showValue={$_(
                      "home-loan.property-identification.not_same_residence"
                    )}
                    groupValue="No"
                    groupId="residenceOptionSameN"
                    bind:groupVal={$applicationData.residenceOptionSame}
                    onClick={() => {
                      $applicationData.residenceStateName = "";
                      $applicationData.residenceCityName = "Select a City";
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.residenceOptionSame == "No"}
              <p
                class="mt-[5rem] font-FourthHead text-subParaFont lg:text-paraFont"
              >
                <!-- Location for residence verification ? -->
                {$_("home-loan.property-identification.location_verification")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  <!-- Where would you like to process your loan application from? <br
                  /> Select the location that’s most convenient for you, ensuring
                  smooth coordination with the bank for residence and office verifications,
                  and completing loan formalities without disrupting your schedule. -->
                  {@html $_(
                    "home-loan.property-identification.location_verification_desc"
                  )}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>

              <div class=" grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4">
                <div
                  class="relative flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <p class="font-Paragraph text-subParaFont">
                    <!-- State Name -->
                    {$_("home-loan.property-identification.state_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="redidenceStateName"
                      on:change={residenceCityName}
                      bind:value={$applicationData.residenceStateName}
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      ><option value="" class="font-Paragraph text-paraFont"
                        >Select Residence State
                        </option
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
                  <p class="font-Paragraph text-subParaFont">
                    <!-- City Name -->
                    {$_("home-loan.property-identification.city_name")}
                  </p>

                  <div class="flex gap-3 justify-between relative">
                    <div class="absolute top-2 right-2 z-20">
                      <i class="fa-solid fa-angle-down"></i>
                    </div>
                    <select
                      id="city"
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                        >
                          Select a City
                        </option>
                      {/if}
                    </select>
                  </div>
                </div>
              </div>
              {#if sameCityError}
                <div class=" grid md:grid-cols-2 md:gap-8">
                  <div></div>
                  <div class=" ">
                    <p
                      class="text-dangerColor font-Paragraph text-minParaFont md:text-subParaFont mt-2"
                    >
                      <!-- Kindly select a different city or update your earlier
                      answer. -->
                      {$_("home-loan.property-identification.same_city_error")}
                    </p>
                  </div>
                </div>
              {/if}
            {/if}

            {#if $applicationData.residenceOptionSame == "Yes" || ($applicationData.residenceOptionSame == "No" && $applicationData.residenceCityName != "Select a City")}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p
                    class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                  >
                    <!-- If the registry has been done in the name of property
                    owner(s)? -->
                    {$_("home-loan.property-identification.registry_property")}
                  </p>
                </div>

                <div
                  class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName="RegisteredProperty"
                    showValue={$_(
                      "home-loan.property-identification.yes_registry_property"
                    )}
                    groupValue="Yes"
                    groupId="RegisteredPropertyY"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.possessionValue,
                        delete $applicationData.disbursementFuture,
                        delete $applicationData.sixMonthsPassedAfterRegistry;
                    }}
                  />
                  <Radio
                    groupName="RegisteredProperty"
                    showValue={$_(
                      "home-loan.property-identification.not_registry_property"
                    )}
                    groupValue="No"
                    groupId="RegisteredPropertyN"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.possessionValue,
                        delete $applicationData.disbursementFuture,
                        delete $applicationData.sixMonthsPassedAfterRegistry;
                    }}
                  />
                </div>
              </div>

              {#if $applicationData.ifPropertyRegistered == "No" && $applicationData.propertyCityName != "Select a City"}
                {#if $applicationData.LoanType != "Balance Transfer Only"}
                  <div
                    class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <p class="font-Paragraph text-minParaFont italic">
                      <!-- If the property hasn't been registered, a Top-up is
                      currently not feasible. To qualify for a Top-up, the
                      property must be registered in the name of the owner(s),
                      and six months must have elapsed since the registry. <br
                      />We suggest you to either go for "Balance Transfer Only"
                      or get the registry done as soon as possible and wait for
                      atleast 6 months for your Top-up requirements. -->
                      {@html $_(
                        "home-loan.property-identification.not_registered_property_desc"
                      )}
                    </p>
                  </div>
                {:else}
                  <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-2">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                      >
                        <!-- If the possession has been offered by the builder? -->
                        {$_(
                          "home-loan.property-identification.possession_heading"
                        )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                          <!-- "Possession offered" refers to the stage when the
                          builder imps over the completed property to the buyer.
                          It signifies that the buyer has made full payment to
                          the builder and can now take possession of the
                          property and start using it. -->
                          {$_(
                            "home-loan.property-identification.possession_desc"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    </div>

                    <div
                      class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                    >
                      <Radio
                        groupName="PossessionValue"
                        showValue={$_(
                          "home-loan.property-identification.yes_possession_offered"
                        )}
                        groupValue="Yes"
                        groupId="possessionYes"
                        bind:groupVal={$applicationData.possessionValue}
                        onClick={() => {
                          ($applicationData.demandPendingAmount = null),
                            delete $applicationData.disbursementFuture;
                        }}
                      />
                      <Radio
                        groupName="PossessionValue"
                        showValue={$_(
                          "home-loan.property-identification.no_possession_offered"
                        )}
                        groupValue="No"
                        groupId="possessionNo"
                        bind:groupVal={$applicationData.possessionValue}
                      />
                    </div>
                  </div>
                  {#if $applicationData.possessionValue == "Yes"}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                      ></div>

                      <p class="font-Paragraph text-minParaFont italic">
                        <!-- In cases where construction is completed but registry is
                        pending, lenders typically require an 'Occupancy
                        Certificate' for approving Balance Transfer application. <br
                        />It's important to note that since your property isn't
                        registered yet, there will be variations in legal
                        requirements and disbursement procedures compared to
                        registered property cases. -->
                        {@html $_(
                          "home-loan.property-identification.pending_registry_desc"
                        )}
                      </p>
                    </div>
                  {:else if $applicationData.possessionValue == "No"}
                    <div class="flex flex-col mt-[3rem] md:mt-[5rem] gap-4">
                      <div class="flex flex-col gap-2">
                        <p
                          class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                        >
                          <!-- Is there any outstanding demand from the builder that
                          remains to be disbursed in the future? -->
                          {$_(
                            "home-loan.property-identification.outstanding_demand"
                          )}
                        </p>
                      </div>

                      <div class="grid md:grid-cols-2 md:gap-2 cursor-pointer">
                        <Radio
                          groupName="disbursedFuture"
                          showValue={$_(
                            "home-loan.property-identification.yes_amt_demanded"
                          )}
                          groupValue="Yes"
                          groupId="disbursedFutureYes"
                          bind:groupVal={$applicationData.disbursementFuture}
                        />
                        <Radio
                          groupName="disbursedFuture"
                          showValue={$_(
                            "home-loan.property-identification.no_amt_demanded"
                          )}
                          groupValue="No"
                          groupId="disbursedFutureNo"
                          bind:groupVal={$applicationData.disbursementFuture}
                          onClick={() =>
                            ($applicationData.demandPendingAmount = null)}
                        />
                      </div>
                    </div>
                  {/if}
                {/if}
              {:else if $applicationData.ifPropertyRegistered && $applicationData.LoanType == "Top-up Only"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subPara xs:text-subParaFont lg:text-paraFont"
                    >
                      <!-- If the 6 month's tenure has been passed from the registry
                      date? -->
                      {$_("home-loan.property-identification.is_tenure_passed")}
                    </p>
                  </div>

                  <div
                    class="grid md:grid-cols-2 gap-1 md:gap-2 cursor-pointer"
                  >
                    <Radio
                      groupName="sixMonthsPassedAfterRegistry"
                      showValue={$_(
                        "home-loan.property-identification.yes_tenure_passed"
                      )}
                      groupValue="Yes"
                      groupId="sixMonthsPassedAfterRegistryY"
                      bind:groupVal={
                        $applicationData.sixMonthsPassedAfterRegistry
                      }
                    />
                    <Radio
                      groupName="sixMonthsPassedAfterRegistry"
                      showValue={$_(
                        "home-loan.property-identification.no_tenure_passed"
                      )}
                      groupValue="No"
                      groupId="sixMonthsPassedAfterRegistryN"
                      bind:groupVal={
                        $applicationData.sixMonthsPassedAfterRegistry
                      }
                    />
                  </div>
                </div>
                {#if $applicationData.sixMonthsPassedAfterRegistry == "No"}
                  <div
                    class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <p class="font-Paragraph text-minParaFont italic">
                      <!-- To qualify for a Top-up, the property must be registered
                      in the name of the owner(s), and six months must have
                      elapsed since the registry. -->
                      {$_(
                        "home-loan.property-identification.qualify_for_topup"
                      )}
                    </p>
                  </div>
                {/if}
              {/if}
            {/if}
          {/if}

          <!-- btn  -->
          <div>
            {#if $applicationData.LoanType == "New Loan" && !sameCityError && $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName && $applicationData.residenceOptionSame}
              <NavigationButton bind:loaderValue />
            {:else if ($applicationData.LoanType == "Balance Transfer Only" || $applicationData.LoanType == "Balance Transfer With Top-up") && ($applicationData.ifPropertyRegistered == "Yes" || $applicationData.possessionValue == "Yes" || $applicationData.disbursementFuture) && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.LoanType == "Top-up Only" && $applicationData.sixMonthsPassedAfterRegistry == "Yes" && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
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
                    window.history.back();
                  }}>{$_(
                    "back_btn"
                  )}</button
                >
                <!-- </div> -->
              </div>
            {/if}
          </div>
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

  select {
    -webkit-appearance: none;
    -moz-appearance: none;
  }
</style>
