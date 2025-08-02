<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores.js";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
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

  $: {
    if (!$applicationData.propertyType) {
      delete $applicationData.buildingType;
      delete $applicationData.propertyIsSituatedOnFloor;
      delete $applicationData.lowRiseFlatType;
      delete $applicationData.typeOfOccupationProperty;
    }
    if ($applicationData.constructionType == "Plot") {
      $applicationData.buildingType = "";
      $applicationData.PropertyStage = " ";
      $applicationData.ConstructionStage = "Select the construction stage";
      if ($applicationData.lowRiseFlatType) {
        delete $applicationData.lowRiseFlatType;
      }
    }
    if ($applicationData.constructionType == "Plot") {
      $applicationData.LAPLTV = 0.4;
    } else if ($applicationData.typeOfOccupationProperty == "Self-occupied") {
      if ($applicationData.categoryOfProperty == "Residential") {
        $applicationData.LAPLTV = 0.7;
      } else if ($applicationData.categoryOfProperty == "Commercial") {
        $applicationData.LAPLTV = 0.6;
      } else if ($applicationData.categoryOfProperty == "Industrial") {
        $applicationData.LAPLTV = 0.5;
      }
    } else if ($applicationData.typeOfOccupationProperty == "Rent-out") {
      if ($applicationData.categoryOfProperty == "Residential") {
        $applicationData.LAPLTV = 0.65;
      } else if ($applicationData.categoryOfProperty == "Commercial") {
        $applicationData.LAPLTV = 0.5;
      } else if ($applicationData.categoryOfProperty == "Industrial") {
        $applicationData.LAPLTV = 0.4;
      }
    } else if ($applicationData.typeOfOccupationProperty == "Vacant") {
      if ($applicationData.categoryOfProperty == "Residential") {
        $applicationData.LAPLTV = 0.5;
      } else if ($applicationData.categoryOfProperty == "Commercial") {
        $applicationData.LAPLTV = 0.4;
      } else if ($applicationData.categoryOfProperty == "Industrial") {
        delete $applicationData.LAPLTV;
      }
    }
  }

  $: {
    if ($applicationData.approvedByAuthority == "No") {
      $applicationData.propertyType = "Free Hold";
    }
  }

  let residentialData = ["Plot", "House / Villa", "Floor", "Flat"];
  let commercialData = ["Plot", "Building", "Floor", "shop / Office space"];
  let industrialData = ["Plot", "Built-Up"];

  function categoryDataFunction() {
    if ($applicationData.categoryOfProperty == "Industrial") {
      $applicationData.selectedDataOfCategories = industrialData;
      $applicationData.constructionType = "Select value";
    } else if ($applicationData.categoryOfProperty == "Residential") {
      $applicationData.selectedDataOfCategories = residentialData;
      $applicationData.constructionType = "Select value";
    } else if ($applicationData.categoryOfProperty == "Commercial") {
      $applicationData.selectedDataOfCategories = commercialData;
      $applicationData.constructionType = "Select value";
    } else {
      $applicationData.selectedDataOfCategories = [];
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
          <div class="flex flex-col w-full gap-4 justify-center">
            <h3
              class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
            >
              {$_("lap.property_details.title")}
            </h3>
          </div>
          {#if $applicationData.approvedByAuthority == "Yes"}
            <div class="flex flex-col gap-4 mt-2">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  {$_("lap.property_details.ownership_type")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- Lenders need to ensure that the property meets legal
                    requirements and compliances related to ownership rights,
                    land tenure, and property transfer. -->
                    {$_("lap.property_details.desc_ownership_type")}
                  </p>
                </div>
              </div>

              <div
                class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
              >
                <Radio
                  groupName="propertyType"
                  groupValue="Lease Hold"
                  showValue={$_("lap.property_details.type_lease")}
                  groupId="LeaseHold"
                  bind:groupVal={$applicationData.propertyType}
                />
                <Radio
                  groupName="propertyType"
                  groupValue="Free Hold"
                  showValue={$_("lap.property_details.type_free")}
                  groupId="FreeHold"
                  bind:groupVal={$applicationData.propertyType}
                />
              </div>
            </div>
          {/if}
          {#if $applicationData.purchaseType || $applicationData.propertyType}
            <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subPara">
                {$_("lap.property_details.property_category")}
              </p>
              <div
                class="flex font-Paragraph text-leastPara md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
              >
                <select
                  class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  bind:value={$applicationData.categoryOfProperty}
                  on:change={() => {
                    categoryDataFunction();
                    if ($applicationData?.LoanType == "New Loan") {
                      delete $applicationData.PropertyStage;
                    }
                    delete $applicationData.typeOfOccupationProperty;
                    delete $applicationData.buildingType;
                    delete $applicationData.LAPLTV;
                  }}
                >
                  <option value=" " disabled selected>Select value</option>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </div>
            </div>
          {/if}

          {#if $applicationData.selectedDataOfCategories?.length > 0}
            <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subPara">
                {$_("lap.property_details.construction_type")}
              </p>
              <div
                class="flex font-Paragraph text-leastPara md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
              >
                <select
                  name="city"
                  id=""
                  on:change={() => {
                    if ($applicationData?.LoanType == "New Loan") {
                      delete $applicationData.PropertyStage;
                    }
                    delete $applicationData.typeOfOccupationProperty;
                    delete $applicationData.buildingType;
                    delete $applicationData.LAPLTV;
                  }}
                  class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  bind:value={$applicationData.constructionType}
                >
                  <option value="Select value" disabled>Select value</option>

                  {#each $applicationData.selectedDataOfCategories as item}
                    <option value={item}>{item}</option>
                  {/each}
                </select>
              </div>
            </div>
          {/if}

          {#if $applicationData.constructionType != "Select value" && $applicationData.constructionType != "Plot" && $applicationData.constructionType}
            <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  {$_("lap.property_details.property_occupation_type")}
                </p>
              </div>

              <div class="grid md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="typeOfOccupationProperty"
                  groupValue="Self-occupied"
                  showValue={$_("lap.property_details.type_self_occupied")}
                  groupId="typeOfOccupationPropertySelfOccupied"
                  bind:groupVal={$applicationData.typeOfOccupationProperty}
                />

                <Radio
                  groupName="typeOfOccupationProperty"
                  groupValue="Rent-out"
                  showValue={$_("lap.property_details.type_rent_out")}
                  groupId="typeOfOccupationPropertyRentout"
                  bind:groupVal={$applicationData.typeOfOccupationProperty}
                />

                <Radio
                  groupName="typeOfOccupationProperty"
                  groupValue="Vacant"
                  showValue={$_("lap.property_details.type_vacant")}
                  groupId="typeOfOccupationPropertyVacant"
                  bind:groupVal={$applicationData.typeOfOccupationProperty}
                />
              </div>
            </div>
          {/if}

          {#if $applicationData.categoryOfProperty == "Industrial" && $applicationData.typeOfOccupationProperty == "Vacant"}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-red-500"
              ></div>
              <p class=" font-Paragraph text-leastPara italic">
                <!-- We regret to inform you that we are unable to process your
                request at this time due to the following reason: <br />
                You have selected the construction type as 'Build-Up' and the property's
                occupation type as 'Vacant', which is not currently eligible for
                processing. -->
                 {$_("lap.property_details.error_type_vacant")}
              </p>
            </div>
          {/if}

          {#if ($applicationData.constructionType && $applicationData.typeOfOccupationProperty && $applicationData.LAPLTV) || $applicationData.constructionType == "Plot"}
            <NavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
              <button
                type="button"
                id="backBtn"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                on:click={() => {
                  history.back();
                }}>{$_("back_btn")}</button
              >
            </div>
          {/if}
        </div>
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>

        <div class="flex flex-col w-full gap-4 justify-center">
          <h3
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("lap.property_details.title")}
          </h3>
        </div>
        {#if $applicationData.approvedByAuthority == "Yes"}
          <div class="flex flex-col gap-4 mt-[2rem] item">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("lap.property_details.ownership_type")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  {$_("lap.property_details.desc_ownership_type")}
                </p>
              </div>
            </div>

            <div
              class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
            >
              <Radio
                groupName="propertyType"
                groupValue="Lease Hold"
                showValue={$_("lap.property_details.type_lease")}
                groupId="LeaseHold"
                bind:groupVal={$applicationData.propertyType}
              />
              <Radio
                groupName="propertyType"
                groupValue="Free Hold"
                showValue={$_("lap.property_details.type_free")}
                groupId="FreeHold"
                bind:groupVal={$applicationData.propertyType}
              />
            </div>
          </div>
        {/if}

        {#if $applicationData.purchaseType || $applicationData.propertyType}
          <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              {$_("lap.property_details.property_category")}
            </p>
            <div
              class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
            >
              <select
                class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                bind:value={$applicationData.categoryOfProperty}
                on:change={() => {
                  categoryDataFunction();
                  if ($applicationData?.LoanType == "New Loan") {
                    delete $applicationData.PropertyStage;
                  }
                  delete $applicationData.typeOfOccupationProperty;
                  delete $applicationData.buildingType;
                  delete $applicationData.LAPLTV;
                }}
              >
                <option value="" disabled selected>Select value</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
              </select>
            </div>
          </div>
        {/if}

        {#if $applicationData.selectedDataOfCategories?.length > 0}
          <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              {$_("lap.property_details.construction_type")}
            </p>
            <div
              class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
            >
              <select
                name="city"
                id=""
                on:change={() => {
                  if ($applicationData?.LoanType == "New Loan") {
                    delete $applicationData.PropertyStage;
                  }
                  delete $applicationData.typeOfOccupationProperty;
                  delete $applicationData.buildingType;
                  delete $applicationData.LAPLTV;
                }}
                class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                bind:value={$applicationData.constructionType}
              >
                <option value="Select value" disabled>Select value</option>

                {#each $applicationData.selectedDataOfCategories as item}
                  <option value={item}>{item}</option>
                {/each}
              </select>
            </div>
          </div>
        {/if}

        {#if $applicationData.constructionType != "Select value" && $applicationData.constructionType != "Plot" && $applicationData.constructionType}
          <div class="flex flex-col gap-4 mt-[2rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("lap.property_details.property_occupation_type")}
              </p>
            </div>

            <div class="grid md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="typeOfOccupationProperty"
                groupValue="Self-occupied"
                showValue={$_("lap.property_details.type_self_occupied")}
                groupId="typeOfOccupationPropertySelfOccupied"
                bind:groupVal={$applicationData.typeOfOccupationProperty}
              />

              <Radio
                groupName="typeOfOccupationProperty"
                groupValue="Rent-out"
                showValue={$_("lap.property_details.type_rent_out")}
                groupId="typeOfOccupationPropertyRentout"
                bind:groupVal={$applicationData.typeOfOccupationProperty}
              />

              <Radio
                groupName="typeOfOccupationProperty"
                groupValue="Vacant"
                showValue={$_("lap.property_details.type_vacant")}
                groupId="typeOfOccupationPropertyVacant"
                bind:groupVal={$applicationData.typeOfOccupationProperty}
              />
            </div>
          </div>
        {/if}

        {#if $applicationData.categoryOfProperty == "Industrial" && $applicationData.typeOfOccupationProperty == "Vacant"}
          <div
            class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
          >
            <div
              class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-red-500"
            ></div>
            <p class=" font-Paragraph text-minParaFont italic">
              <!-- We regret to inform you that we are unable to process your request
              at this time due to the following reason: <br />
              You have selected the construction type as 'Build-Up' and the property's
              occupation type as 'Vacant', which is not currently eligible for processing. -->
              {$_("lap.property_details.error_type_vacant")}
            </p>
          </div>
        {/if}

        {#if ($applicationData.constructionType && $applicationData.typeOfOccupationProperty && $applicationData.LAPLTV) || $applicationData.constructionType == "Plot"}
          <NavigationButton bind:loaderValue />
        {:else}
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
            <button
              type="button"
              id="backBtn"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
              on:click={() => {
                history.back();
              }}>{$_("back_btn")}</button
            >
          </div>
        {/if}

        <!-- </div> -->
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
