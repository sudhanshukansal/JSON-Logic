<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { applicationData } from "$lib/store/stores";
  import Data1 from "$lib/pincode_IN_Selected.json";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import BankSelection from "$lib/components/BankSelection.svelte";
  import { bankData } from "$lib/data/classificationWiseBankData";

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
  //   $: {
  //     if ($applicationData.residenceStateName == "") {
  //       $applicationData.residenceCityOptions = $applicationData.residenceCityOptions?.length === 0 ? [] : $applicationData.residenceCityOptions?.slice(0, 1)
  //       $applicationData.residenceCityName = "Select a City";
  //     }
  //   }
  let loaderValue = false;
</script>

<div class="flex justify-center w-full px-4">
  <div class="flex flex-col w-full lg:w-11/12 gap-2 pt-[1rem] justify-center">
    <div class="flex flex-col gap-2 flex-start w-full">
      <h3 class="font-FirstHead text-title">Residence Location</h3>
    </div>

    <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
      <div class="flex flex-col gap-2 relative">
        <p class="font-FourthHead text-subPara">
          Location for residence verification ?
        </p>
        <p class="font-Paragraph text-leastPara italic">
          Where would you like to process your loan application from? Select the
          location that’s most convenient for you, ensuring smooth coordination
          with the bank for residence and office verifications, and completing
          loan formalities without disrupting your schedule.
        </p>
        <div
          class="relative flex flex-col justify-between gap-2 cursor-pointer"
        >
          <p class="font-FourthHead text-leastPara">State Name</p>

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
                  class="font-Paragraph text-leastPara cursor-pointer"
                  >{item}</option
                >
              {/each}
            </select>
          </div>
        </div>

        {#if $applicationData.residenceCityOptions}
          <div
            class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
          >
            <!-- {#if $applicationData.propertyCityName != 'Select a City'} -->
            <p class="font-FourthHead text-leastPara">City Name</p>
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
      </div>

      {#if $applicationData.residenceStateName && $applicationData.residenceCityName != "Select a City"}
        {#if $applicationData.LoanName == "Personal Loan"}
          <div class="flex flex-col gap-2 mt-2 md:mt-[2rem]">
            <p class="font-FourthHead text-subPara">
              Please select the bank associated with your active salary account.
            </p>
            <div class="flex gap-2 relative">
              <p class="font-Paragraph text-leastPara italic">
                Please select the bank where you have an active salary account
                that has been open for at least 12 months.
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
          <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subPara">
           Which of these banks have you used for a Current Account, Overdraft (OD), or Cash Credit (CC) ?
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-leastPara italic">
                  Select the banks which you use to receive the payments from your customers. Bank statements of these will verify your business income and cash flow.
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
          class="flex flex-row pt-[2rem] w-full md:pb-0 pb-[1.5rem] justify-between gap-4"
        >
          <!-- <div
            class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
          > -->
          <button
            type="button"
            id="backBtn"
            class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
            on:click={() => history.back()}>Back</button
          >
          <!-- </div> -->
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }
</style>
