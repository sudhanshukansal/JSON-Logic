<script lang="ts">
  import PlotNavigationButton from "$lib/components/PlotNavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import Data1 from "$lib/pincode_IN_Selected.json";
  import { ToWords } from "to-words";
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

  const toWords = new ToWords();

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
  }

  $: {
    if (!$applicationData.propertyType) {
      delete $applicationData.ifPropertyRegistered;

      delete $applicationData.PlotArea;
      $applicationData.propertyStateName = "";
      $applicationData.propertyCityName = "Select a City";
    }
  }
  $: {
    if (
      $applicationData.approvedByAuthority == "No" ||
      $applicationData.asPerMap == "No"
    ) {
      if ($applicationData.PlotLoanActivity == "New Loan") {
        $applicationData.purchaseType = "Resale";
      }

      if ($applicationData.approvedByAuthority == "No") {
        $applicationData.propertyType = "Lease Hold";
      }
    }
    if ($applicationData.LoanType == "Plot + Equity Loan") {
      $applicationData.purchaseType = "Resale";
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
          <div class="flex flex-col flex-start w-full">
            <h3 class="font-FirstHead text-title">
              {$_("plot-loan.property-identification.title")}
            </h3>
          </div>

          {#if $applicationData.PlotLoanActivity == "New Loan"}
            {#if $applicationData.approvedByAuthority == "Yes"}
              <div class="flex flex-col gap-4 mt-2 item">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {$_(
                      "plot-loan.property-identification.property_type_question"
                    )}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {$_(
                        "plot-loan.property-identification.property_type_description"
                      )}
                    </p>
                  </div>
                </div>

                <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                  <Radio
                    groupName="propertyType"
                    groupValue="Lease Hold"
                    showValue={$_(
                      "plot-loan.property-identification.property_type_option_lease_hold"
                    )}
                    groupId="LeaseHold"
                    bind:groupVal={$applicationData.propertyType}
                  />
                  <Radio
                    groupName="propertyType"
                    groupValue="Free Hold"
                    showValue={$_(
                      "plot-loan.property-identification.property_type_option_free_hold"
                    )}
                    groupId="FreeHold"
                    bind:groupVal={$applicationData.propertyType}
                  />
                </div>
              </div>
            {/if}
            {#if $applicationData.propertyType}
              {#if $applicationData.LoanType != "Construction Loan Only" && $applicationData.LoanType != "Plot + Equity Loan" && ($applicationData.approvedByAuthority == "Yes" || $applicationData.asPerMap == "Yes") && $applicationData.asPerMap != "No"}
                <div class="flex flex-col gap-4 mt-2">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      {$_(
                        "plot-loan.property-identification.purchase_type_question"
                      )}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        {$_(
                          "plot-loan.property-identification.purchase_type_description"
                        )}
                      </p>
                    </div>
                  </div>
                  <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                    <Radio
                      groupName="purchaseType"
                      groupValue="Direct Sale"
                      showValue={$_(
                        "plot-loan.property-identification.purchase_type_option_direct_sale"
                      )}
                      groupId="purchaseTypeDirect"
                      bind:groupVal={$applicationData.purchaseType}
                      onClick={() => {
                        delete $applicationData.ifPropertyRegistered;
                        delete $applicationData.PlotArea;
                        $applicationData.propertyStateName = "";
                        $applicationData.propertyCityName = "Select a City";
                      }}
                    />
                    <Radio
                      groupName="purchaseType"
                      groupValue="Resale"
                      showValue={$_(
                        "plot-loan.property-identification.purchase_type_option_resale"
                      )}
                      groupId="purchaseTypeResale"
                      bind:groupVal={$applicationData.purchaseType}
                      onClick={() => {
                        delete $applicationData.ifPropertyRegistered;
                        delete $applicationData.PlotArea;
                        $applicationData.propertyStateName = "";
                        $applicationData.propertyCityName = "Select a City";
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.purchaseType == "Resale"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      {$_(
                        "plot-loan.property-identification.registered_property_question"
                      )}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        {@html $_(
                          "plot-loan.property-identification.registered_property_description"
                        )}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>

                  <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                    <Radio
                      groupName="RegisteredProperty"
                      groupValue="Yes"
                      showValue={$_(
                        "plot-loan.property-identification.registered_property_option_yes"
                      )}
                      groupId="RegisteredPropertyY"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.PlotArea;
                        $applicationData.propertyStateName = "";
                        $applicationData.propertyCityName = "Select a City";
                      }}
                    />
                    <Radio
                      groupName="RegisteredProperty"
                      groupValue="No"
                      showValue={$_(
                        "plot-loan.property-identification.registered_property_option_no"
                      )}
                      groupId="RegisteredPropertyN"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.PlotArea;
                        $applicationData.propertyStateName = "";
                        $applicationData.propertyCityName = "Select a City";
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.ifPropertyRegistered == "No"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara italic">
                    {$_(
                      "plot-loan.property-identification.unregistered_property_warning"
                    )}
                  </p>
                </div>
              {/if}
              {#if $applicationData.purchaseType == "Direct Sale" || $applicationData.ifPropertyRegistered == "Yes"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subParat">
                      {$_(
                        "plot-loan.property-identification.plot_area_question"
                      )}
                    </p>
                  </div>
                  <div
                    class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                  >
                    <select
                      name=""
                      id=""
                      bind:value={$applicationData.PlotAreaUnit}
                      class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white font-Paragraph text-leastPara"
                    >
                      <option value="Feet">Sq. Ft.</option>
                      <option value="meter">Sq. Mt.</option>
                      <option value="yard">Sq. Yd.</option>
                    </select>

                    <input
                      type="number"
                      on:wheel={(event) => event.currentTarget.blur()}
                      name=""
                      id="area"
                      placeholder="Enter total area of plot"
                      class="outline-none w-full py-[0.7rem] pl-[4rem] font-Paragraph text-leastPara bg-white"
                      bind:value={$applicationData.PlotArea}
                      on:input={() => {
                        if ($applicationData.PlotArea > 9999999999) {
                          $applicationData.PlotArea = "";
                        }
                      }}
                    />
                  </div>
                  {#if $applicationData.PlotArea}
                    <span class="font-Paragraph text-leastPara pl-[3rem]"
                      >{toWords.convert($applicationData.PlotArea)}</span
                    >
                  {/if}
                </div>

                {#if $applicationData.PlotArea}
                  <div
                    class="flex flex-col gap-2 flex-start md:mt-[5rem] mt-[3rem] w-full"
                  >
                    <p class="font-FourthHead text-subPara">
                      {$_(
                        "plot-loan.property-identification.property_location_question"
                      )}
                    </p>

                    <div class=" grid md:grid-cols-2 gap-3">
                      <div
                        class="relative flex flex-col justify-between gap-2 cursor-pointer"
                      >
                        <p class="font-FourthHead text-leastPara">
                          {$_(
                            "plot-loan.property-identification.residence_state_label"
                          )}
                        </p>

                        <div class="flex gap-3 justify-between">
                          <select
                            id="state"
                            on:change={populateCities}
                            bind:value={$applicationData.propertyStateName}
                            class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            ><option
                              value=""
                              class="font-Paragraph text-leastPara"
                              >Select Property State</option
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
                        class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
                      >
                        <p class="font-FourthHead text-leastPara">
                          {$_(
                            "plot-loan.property-identification.residence_city_label"
                          )}
                        </p>

                        <div class="flex gap-3 justify-between">
                          <select
                            id="city"
                            class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            bind:value={$applicationData.propertyCityName}
                          >
                            {#if $applicationData.cityOptions}
                              {#each $applicationData.cityOptions as item}
                                <option
                                  value={item}
                                  class="font-Paragraph text-leastPara"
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
                    {#if $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName}
                      <div
                        class="flex flex-col gap-4 flex-start mt-[4rem] w-full"
                      >
                        <div class="flex">
                          <p class="font-FourthHead text-subPara">
                            {$_(
                              "plot-loan.property-identification.residence_same_question"
                            )}
                          </p>
                        </div>
                        {#if $applicationData.ApplicantIsNRI == "Yes"}
                          <p class="font-Paragraph text-leastPara italic">
                            {$_(
                              "plot-loan.property-identification.residence_same_description_nri"
                            )}
                          </p>
                        {/if}
                        <div
                          class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                        >
                          <Radio
                            groupName="residenceOptionSame"
                            groupValue="Yes"
                            showValue={$_(
                              "plot-loan.property-identification.residence_same_option_yes"
                            )}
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
                            groupValue="No"
                            showValue={$_(
                              "plot-loan.property-identification.residence_same_option_no"
                            )}
                            groupId="residenceOptionSameN"
                            bind:groupVal={$applicationData.residenceOptionSame}
                            onClick={() => {
                              $applicationData.residenceStateName = "";
                              $applicationData.residenceCityName =
                                "Select a City";
                            }}
                          />
                        </div>
                      </div>
                    {/if}

                    {#if $applicationData.residenceOptionSame == "No"}
                      <p class="mt-[4rem] font-FourthHead text-subPara">
                        {$_(
                          "plot-loan.property-identification.residence_verification_question"
                        )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {$_(
                            "plot-loan.property-identification.residence_verification_description"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>

                      <div class=" grid md:grid-cols-2 gap-3">
                        <div
                          class="relative flex flex-col justify-between gap-2 cursor-pointer"
                        >
                          <p class="font-Paragraph text-leastPara">
                            {$_(
                              "plot-loan.property-identification.residence_state_label"
                            )}
                          </p>

                          <div class="flex gap-3 justify-between">
                            <select
                              id="redidenceStateName"
                              on:change={residenceCityName}
                              bind:value={$applicationData.residenceStateName}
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
                          <p class="font-Paragraph text-leastPara">
                            {$_(
                              "plot-loan.property-identification.residence_city_label"
                            )}
                          </p>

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
                      {#if sameCityError}
                        <div class=" grid md:grid-cols-2 md:gap-8">
                          <div></div>
                          <div class=" ">
                            <p class="text-dangerColor text-minParaFont mt-2">
                              {$_(
                                "plot-loan.property-identification.same_city_error"
                              )}
                            </p>
                          </div>
                        </div>
                      {/if}
                    {/if}
                  </div>
                {/if}
              {/if}
            {/if}
          {/if}
          {#if $applicationData.PlotLoanActivity == "Balance Transfer"}
            {#if $applicationData.approvedByAuthority == "Yes"}
              <div class="flex flex-col gap-4 mt-[2rem] item">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {$_(
                      "plot-loan.property-identification.property_type_question"
                    )}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {$_(
                        "plot-loan.property-identification.property_type_description"
                      )}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>

                <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                  <Radio
                    groupName="propertyType"
                    groupValue="Lease Hold"
                    showValue={$_(
                      "plot-loan.property-identification.property_type_option_lease_hold"
                    )}
                    groupId="LeaseHold"
                    bind:groupVal={$applicationData.propertyType}
                    onClick={() => {
                      delete $applicationData.purchaseType;
                    }}
                  />
                  <Radio
                    groupName="propertyType"
                    groupValue="Free Hold"
                    showValue={$_(
                      "plot-loan.property-identification.property_type_option_free_hold"
                    )}
                    groupId="FreeHold"
                    bind:groupVal={$applicationData.propertyType}
                    onClick={() => {
                      delete $applicationData.purchaseType;
                    }}
                  />
                </div>
              </div>
            {/if}
            {#if $applicationData.propertyType}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {$_(
                      "plot-loan.property-identification.purchase_type_question"
                    )}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {@html $_(
                        "plot-loan.property-identification.registered_property_description"
                      )}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>

                <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                  <Radio
                    groupName="RegisteredProperty"
                    groupValue="Yes"
                    showValue={$_(
                      "plot-loan.property-identification.registered_property_option_yes"
                    )}
                    groupId="RegisteredPropertyY"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.PlotArea;
                      $applicationData.propertyStateName = "";
                      $applicationData.propertyCityName = "Select a City";
                    }}
                  />
                  <Radio
                    groupName="RegisteredProperty"
                    groupValue="No"
                    showValue={$_(
                      "plot-loan.property-identification.registered_property_option_no"
                    )}
                    groupId="RegisteredPropertyN"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.PlotArea;
                      $applicationData.propertyStateName = "";
                      $applicationData.propertyCityName = "Select a City";
                    }}
                  />
                </div>
              </div>

              {#if $applicationData.ifPropertyRegistered == "No"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-leastPara italic">
                    {$_(
                      "plot-loan.property-identification.unregistered_property_warning"
                    )}
                  </p>
                </div>
              {/if}
              {#if $applicationData.ifPropertyRegistered == "Yes"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      {$_(
                        "plot-loan.property-identification.plot_area_question"
                      )}
                    </p>
                  </div>
                  <div
                    class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                  >
                    <select
                      name=""
                      id=""
                      class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white font-Paragraph text-minParaFont md:text-subParaFont"
                    >
                      <option value="Feet">Sq. Ft.</option>
                      <option value="meter">Sq. Mt.</option>
                      <option value="yard">Sq. Yd.</option>
                    </select>

                    <input
                      type="number"
                      on:wheel={(event) => event.currentTarget.blur()}
                      name=""
                      id="area"
                      placeholder="Enter total area of plot"
                      class="border outline-none font-Paragraph text-leastPara w-full p-[0.7rem] rounded-md pl-[5rem] focus:ring-2 ring-btnBg"
                      bind:value={$applicationData.PlotArea}
                      on:input={() => {
                        if ($applicationData.PlotArea > 9999999999) {
                          $applicationData.PlotArea = "";
                        }
                      }}
                    />
                  </div>
                </div>

                {#if $applicationData.PlotArea}
                  <div
                    class="flex flex-col gap-4 flex-start md:mt-[5rem] mt-[3rem] w-full"
                  >
                    <p class="font-FourthHead text-subPara">
                      {$_(
                        "plot-loan.property-identification.property_location_question"
                      )}
                    </p>

                    <div class=" grid md:grid-cols-2 gap-3">
                      <div
                        class="relative flex flex-col justify-between gap-2 cursor-pointer"
                      >
                        <p class="font-FourthHead text-leastPara">
                          {$_(
                            "plot-loan.property-identification.property_state_label_alt"
                          )}
                        </p>

                        <div class="flex gap-3 justify-between">
                          <select
                            id="state"
                            on:change={populateCities}
                            bind:value={$applicationData.propertyStateName}
                            class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            ><option
                              value=""
                              class="font-Paragraph text-leastPara"
                              >Select Property State</option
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
                        class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
                      >
                        <p class="font-FourthHead text-leastPara">
                          {$_(
                            "plot-loan.property-identification.residence_city_label"
                          )}
                        </p>

                        <div class="flex gap-3 justify-between">
                          <select
                            id="city"
                            class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            bind:value={$applicationData.propertyCityName}
                          >
                            {#if $applicationData.cityOptions}
                              {#each $applicationData.cityOptions as item}
                                <option
                                  value={item}
                                  class="font-Paragraph text-leastPara"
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
                    {#if $applicationData.propertyCityName != "Select a City" && $applicationData.propertyCityName}
                      <div
                        class="flex flex-col gap-4 flex-start mt-[4rem] w-full"
                      >
                        <div class="flex">
                          <p
                            class="font-FourthHead text-subParaFont text-subPara"
                          >
                            {$_(
                              "plot-loan.property-identification.residence_same_question"
                            )}
                          </p>
                        </div>
                        <div class="flex gap-2 relative">
                          <p class="font-Paragraph text-leastPara italic">
                            {$_(
                              "plot-loan.property-identification.residence_same_description_nri"
                            )}
                          </p>
                        </div>

                        <div
                          class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                        >
                          <Radio
                            groupName="residenceOptionSame"
                            groupValue="Yes"
                            showValue={$_(
                              "plot-loan.property-identification.residence_same_option_yes"
                            )}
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
                            groupValue="No"
                            showValue={$_(
                              "plot-loan.property-identification.residence_same_option_no"
                            )}
                            groupId="residenceOptionSameN"
                            bind:groupVal={$applicationData.residenceOptionSame}
                            onClick={() => {
                              $applicationData.residenceStateName = "";
                              $applicationData.residenceCityName =
                                "Select a City";
                            }}
                          />
                        </div>
                      </div>
                    {/if}

                    {#if $applicationData.residenceOptionSame == "No"}
                      <p class="mt-[4rem] font-FourthHead text-subPara">
                        {$_(
                          "plot-loan.property-identification.residence_verification_question"
                        )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          {$_(
                            "plot-loan.property-identification.residence_verification_description"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>

                      <div class=" grid md:grid-cols-2 gap-3">
                        <div
                          class="relative flex flex-col justify-between gap-2 cursor-pointer"
                        >
                          <p class="font-Paragraph text-leastPara">
                            {$_(
                              "plot-loan.property-identification.residence_state_label"
                            )}
                          </p>

                          <div class="flex gap-3 justify-between">
                            <select
                              id="redidenceStateName"
                              on:change={residenceCityName}
                              bind:value={$applicationData.residenceStateName}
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
                          <p class="font-FourthHead text-leastPara">
                            {$_(
                              "plot-loan.property-identification.residence_city_label"
                            )}
                          </p>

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
                      {#if sameCityError}
                        <div class=" grid md:grid-cols-2 md:gap-8">
                          <div></div>
                          <div class=" ">
                            <p class="text-dangerColor text-leastPara mt-2">
                              {$_(
                                "plot-loan.property-identification.same_city_error"
                              )}
                            </p>
                          </div>
                        </div>
                      {/if}
                    {/if}
                  </div>
                {/if}
              {/if}
            {/if}
          {/if}
          <div>
            {#if $applicationData.propertyCityName != "Select a City" && !sameCityError && $applicationData.propertyCityName && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
              <PlotNavigationButton bind:loaderValue />
            {:else if $applicationData.propertyCityName != "Select a City" && !sameCityError && $applicationData.propertyCityName && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
              <PlotNavigationButton bind:loaderValue />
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
                    history.back();
                  }}
                >
                  {$_("back_btn")}</button
                >
                <!-- </div> -->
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
        <div class="flex flex-col flex-start w-full">
          <h3
            class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
          >
            {$_("plot-loan.property-identification.title")}
          </h3>
        </div>
        {#if $applicationData.PlotLoanActivity == "New Loan"}
          {#if $applicationData.approvedByAuthority == "Yes"}
            <div class="flex flex-col gap-4 mt-[2rem] item">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_(
                    "plot-loan.property-identification.property_type_question"
                  )}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    {$_(
                      "plot-loan.property-identification.property_type_description"
                    )}
                  </p>
                </div>
              </div>

              <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                <Radio
                  groupName="propertyType"
                  groupValue="Lease Hold"
                  showValue={$_(
                    "plot-loan.property-identification.property_type_option_lease_hold"
                  )}
                  groupId="LeaseHold"
                  bind:groupVal={$applicationData.propertyType}
                />
                <Radio
                  groupName="propertyType"
                  groupValue="Free Hold"
                  showValue={$_(
                    "plot-loan.property-identification.property_type_option_free_hold"
                  )}
                  groupId="FreeHold"
                  bind:groupVal={$applicationData.propertyType}
                />
              </div>
            </div>
          {/if}
          {#if $applicationData.propertyType}
            {#if $applicationData.LoanType != "Construction Loan Only" && $applicationData.LoanType != "Plot + Equity Loan" && ($applicationData.approvedByAuthority == "Yes" || $applicationData.asPerMap == "Yes") && $applicationData.asPerMap != "No"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_(
                      "plot-loan.property-identification.purchase_type_question"
                    )}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                      {$_(
                        "plot-loan.property-identification.purchase_type_description"
                      )}
                    </p>
                  </div>
                </div>
                <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                  <Radio
                    groupName="purchaseType"
                    groupValue="Direct Sale"
                    showValue={$_(
                      "plot-loan.property-identification.purchase_type_option_direct_sale"
                    )}
                    groupId="purchaseTypeDirect"
                    bind:groupVal={$applicationData.purchaseType}
                    onClick={() => {
                      delete $applicationData.ifPropertyRegistered;
                      delete $applicationData.PlotArea;
                      $applicationData.propertyStateName = "";
                      $applicationData.propertyCityName = "Select a City";
                    }}
                  />
                  <Radio
                    groupName="purchaseType"
                    groupValue="Resale"
                    showValue={$_(
                      "plot-loan.property-identification.purchase_type_option_resale"
                    )}
                    groupId="purchaseTypeResale"
                    bind:groupVal={$applicationData.purchaseType}
                    onClick={() => {
                      delete $applicationData.ifPropertyRegistered;
                      delete $applicationData.PlotArea;
                      $applicationData.propertyStateName = "";
                      $applicationData.propertyCityName = "Select a City";
                    }}
                  />
                </div>
              </div>
            {/if}
            {#if $applicationData.purchaseType == "Resale"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_(
                      "plot-loan.property-identification.registered_property_question"
                    )}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                      {@html $_(
                        "plot-loan.property-identification.registered_property_description"
                      )}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>

                <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                  <Radio
                    groupName="RegisteredProperty"
                    groupValue="Yes"
                    showValue={$_(
                      "plot-loan.property-identification.registered_property_option_yes"
                    )}
                    groupId="RegisteredPropertyY"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.PlotArea;
                      $applicationData.propertyStateName = "";
                      $applicationData.propertyCityName = "Select a City";
                    }}
                  />
                  <Radio
                    groupName="RegisteredProperty"
                    groupValue="No"
                    showValue={$_(
                      "plot-loan.property-identification.registered_property_option_no"
                    )}
                    groupId="RegisteredPropertyN"
                    bind:groupVal={$applicationData.ifPropertyRegistered}
                    onClick={() => {
                      delete $applicationData.PlotArea;
                      $applicationData.propertyStateName = "";
                      $applicationData.propertyCityName = "Select a City";
                    }}
                  />
                </div>
              </div>
            {/if}
            {#if $applicationData.ifPropertyRegistered == "No"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-minParaFont italic">
                  {$_(
                    "plot-loan.property-identification.unregistered_property_warning"
                  )}
                </p>
              </div>
            {/if}
            {#if $applicationData.purchaseType == "Direct Sale" || $applicationData.ifPropertyRegistered == "Yes"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_("plot-loan.property-identification.plot_area_question")}
                  </p>
                </div>
                <div
                  class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                >
                  <select
                    name=""
                    id=""
                    bind:value={$applicationData.PlotAreaUnit}
                    class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white font-Paragraph text-minParaFont md:text-subParaFont"
                  >
                    <option value="Feet">Sq. Ft.</option>
                    <option value="meter">Sq. Mt.</option>
                    <option value="yard">Sq. Yd.</option>
                  </select>

                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    placeholder="Enter total area of plot"
                    class="outline-none w-full py-[0.7rem] pl-[5rem] font-Paragraph text-minParaFont md:text-subParaFont bg-white"
                    bind:value={$applicationData.PlotArea}
                    on:input={() => {
                      if ($applicationData.PlotArea > 9999999999) {
                        $applicationData.PlotArea = "";
                      }
                    }}
                  />
                </div>
                {#if $applicationData.PlotArea}
                  <span class="font-Paragraph text-minParaFont pl-[3rem]"
                    >{toWords.convert($applicationData.PlotArea)}</span
                  >
                {/if}
              </div>

              {#if $applicationData.PlotArea}
                <div
                  class="flex flex-col gap-2 flex-start md:mt-[5rem] mt-[3rem] w-full"
                >
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_(
                      "plot-loan.property-identification.property_location_question"
                    )}
                  </p>

                  <div class=" grid md:grid-cols-2 gap-3">
                    <div
                      class="relative flex flex-col justify-between gap-2 cursor-pointer"
                    >
                      <p class="font-Paragraph text-minParaFont">
                        {$_(
                          "plot-loan.property-identification.residence_state_label"
                        )}
                      </p>

                      <div class="flex gap-3 justify-between">
                        <select
                          id="state"
                          on:change={populateCities}
                          bind:value={$applicationData.propertyStateName}
                          class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                      <p class="font-Paragraph text-minParaFont">
                        {$_(
                          "plot-loan.property-identification.residence_city_label"
                        )}
                      </p>

                      <div class="flex gap-3 justify-between">
                        <select
                          id="city"
                          class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                    <div
                      class="flex flex-col gap-4 flex-start mt-[4rem] w-full"
                    >
                      <div class="flex">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                          {$_(
                            "plot-loan.property-identification.residence_same_question"
                          )}
                        </p>
                      </div>
                      {#if $applicationData.ApplicantIsNRI == "Yes"}
                        <p class="font-Paragraph text-minParaFont italic">
                          {$_(
                            "plot-loan.property-identification.residence_same_description_nri"
                          )}
                        </p>
                      {/if}
                      <div
                        class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                      >
                        <Radio
                          groupName="residenceOptionSame"
                          groupValue="Yes"
                          showValue={$_(
                            "plot-loan.property-identification.residence_same_option_yes"
                          )}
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
                          groupValue="No"
                          showValue={$_(
                            "plot-loan.property-identification.residence_same_option_no"
                          )}
                          groupId="residenceOptionSameN"
                          bind:groupVal={$applicationData.residenceOptionSame}
                          onClick={() => {
                            $applicationData.residenceStateName = "";
                            $applicationData.residenceCityName =
                              "Select a City";
                          }}
                        />
                      </div>
                    </div>
                  {/if}

                  {#if $applicationData.residenceOptionSame == "No"}
                    <p
                      class="mt-[4rem] font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      {$_(
                        "plot-loan.property-identification.residence_verification_question"
                      )}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-minParaFont italic">
                        {$_(
                          "plot-loan.property-identification.residence_verification_description"
                        )}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>

                    <div class=" grid md:grid-cols-2 gap-3">
                      <div
                        class="relative flex flex-col justify-between gap-2 cursor-pointer"
                      >
                        <p class="font-Paragraph text-minParaFont">
                          {$_(
                            "plot-loan.property-identification.residence_state_label"
                          )}
                        </p>

                        <div class="flex gap-3 justify-between">
                          <select
                            id="redidenceStateName"
                            on:change={residenceCityName}
                            bind:value={$applicationData.residenceStateName}
                            class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            ><option
                              value=""
                              class="font-Paragraph text-paraFont"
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
                        <p class="font-Paragraph text-minParaFont">
                          {$_(
                            "plot-loan.property-identification.residence_city_label"
                          )}
                        </p>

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
                    {#if sameCityError}
                      <div class=" grid md:grid-cols-2 md:gap-8">
                        <div></div>
                        <div class=" ">
                          <p class="text-dangerColor text-minParaFont mt-2">
                            {$_(
                              "plot-loan.property-identification.same_city_error"
                            )}
                          </p>
                        </div>
                      </div>
                    {/if}
                  {/if}
                </div>
              {/if}
            {/if}
          {/if}
        {/if}
        {#if $applicationData.PlotLoanActivity == "Balance Transfer"}
          {#if $applicationData.approvedByAuthority == "Yes"}
            <div class="flex flex-col gap-4 mt-[2rem] item">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_(
                    "plot-loan.property-identification.property_type_question"
                  )}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    {$_(
                      "plot-loan.property-identification.property_type_description"
                    )}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>

              <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                <Radio
                  groupName="propertyType"
                  groupValue="Lease Hold"
                  showValue={$_(
                    "plot-loan.property-identification.property_type_option_lease_hold"
                  )}
                  groupId="LeaseHold"
                  bind:groupVal={$applicationData.propertyType}
                  onClick={() => {
                    delete $applicationData.purchaseType;
                  }}
                />
                <Radio
                  groupName="propertyType"
                  groupValue="Free Hold"
                  showValue={$_(
                    "plot-loan.property-identification.property_type_option_free_hold"
                  )}
                  groupId="FreeHold"
                  bind:groupVal={$applicationData.propertyType}
                  onClick={() => {
                    delete $applicationData.purchaseType;
                  }}
                />
              </div>
            </div>
          {/if}
          {#if $applicationData.propertyType}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {$_(
                    "plot-loan.property-identification.purchase_type_question"
                  )}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    {@html $_(
                      "plot-loan.property-identification.registered_property_description"
                    )}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>

              <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                <Radio
                  groupName="RegisteredProperty"
                  groupValue="Yes"
                  showValue={$_(
                    "plot-loan.property-identification.registered_property_option_yes"
                  )}
                  groupId="RegisteredPropertyY"
                  bind:groupVal={$applicationData.ifPropertyRegistered}
                  onClick={() => {
                    delete $applicationData.PlotArea;
                    $applicationData.propertyStateName = "";
                    $applicationData.propertyCityName = "Select a City";
                  }}
                />
                <Radio
                  groupName="RegisteredProperty"
                  groupValue="No"
                  showValue={$_(
                    "plot-loan.property-identification.registered_property_option_no"
                  )}
                  groupId="RegisteredPropertyN"
                  bind:groupVal={$applicationData.ifPropertyRegistered}
                  onClick={() => {
                    delete $applicationData.PlotArea;
                    $applicationData.propertyStateName = "";
                    $applicationData.propertyCityName = "Select a City";
                  }}
                />
              </div>
            </div>

            {#if $applicationData.ifPropertyRegistered == "No"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-subParaFont italic">
                  {$_(
                    "plot-loan.property-identification.unregistered_property_warning"
                  )}
                </p>
              </div>
            {/if}
            {#if $applicationData.ifPropertyRegistered == "Yes"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_("plot-loan.property-identification.plot_area_question")}
                  </p>
                </div>
                <div
                  class="flex w-full flex-row justify-between cursor-pointer border border-iconColor rounded-md relative overflow-hidden"
                >
                  <select
                    name=""
                    id=""
                    class="outline-none absolute top-0 h-full bg-black text-[0.8rem] rounded-bl-md rounded-tl-md text-white font-Paragraph text-minParaFont md:text-subParaFont"
                  >
                    <option value="Feet">Sq. Ft.</option>
                    <option value="meter">Sq. Mt.</option>
                    <option value="yard">Sq. Yd.</option>
                  </select>

                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    placeholder="Enter total area of plot"
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full p-[0.7rem] rounded-md pl-[5rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.PlotArea}
                    on:input={() => {
                      if ($applicationData.PlotArea > 9999999999) {
                        $applicationData.PlotArea = "";
                      }
                    }}
                  />
                </div>
              </div>

              {#if $applicationData.PlotArea}
                <div
                  class="flex flex-col gap-4 flex-start md:mt-[5rem] mt-[3rem] w-full"
                >
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_(
                      "plot-loan.property-identification.property_location_question"
                    )}
                  </p>

                  <div class=" grid md:grid-cols-2 gap-3">
                    <div
                      class="relative flex flex-col justify-between gap-2 cursor-pointer"
                    >
                      <p class="font-Paragraph text-minParaFont">
                        {$_(
                          "plot-loan.property-identification.property_state_label_alt"
                        )}
                      </p>

                      <div class="flex gap-3 justify-between">
                        <select
                          id="state"
                          on:change={populateCities}
                          bind:value={$applicationData.propertyStateName}
                          class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                          ><option value="">Select Property State</option>

                          {#each newState as item}
                            <option value={item}>{item}</option>
                          {/each}
                        </select>
                      </div>
                    </div>

                    <div
                      class="relative flex flex-col mt-2 justify-between gap-2 cursor-pointer"
                    >
                      <p class="font-Paragraph text-minParaFont">
                        {$_(
                          "plot-loan.property-identification.residence_city_label"
                        )}
                      </p>

                      <div class="flex gap-3 justify-between">
                        <select
                          id="city"
                          class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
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
                    <div
                      class="flex flex-col gap-4 flex-start mt-[4rem] w-full"
                    >
                      <div class="flex">
                        <p
                          class="font-FourthHead text-subParaFont lg:text-paraFont"
                        >
                          {$_(
                            "plot-loan.property-identification.residence_same_question"
                          )}
                        </p>
                      </div>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                          {$_(
                            "plot-loan.property-identification.residence_same_description_nri"
                          )}
                        </p>
                      </div>

                      <div
                        class="grid md:grid-cols-2 gap-1 md:gap-2 xl:gap-4 cursor-pointer"
                      >
                        <Radio
                          groupName="residenceOptionSame"
                          groupValue="Yes"
                          showValue={$_(
                            "plot-loan.property-identification.residence_same_option_yes"
                          )}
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
                          groupValue="No"
                          showValue={$_(
                            "plot-loan.property-identification.residence_same_option_no"
                          )}
                          groupId="residenceOptionSameN"
                          bind:groupVal={$applicationData.residenceOptionSame}
                          onClick={() => {
                            $applicationData.residenceStateName = "";
                            $applicationData.residenceCityName =
                              "Select a City";
                          }}
                        />
                      </div>
                    </div>
                  {/if}

                  {#if $applicationData.residenceOptionSame == "No"}
                    <p
                      class="mt-[4rem] font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      {$_(
                        "plot-loan.property-identification.residence_verification_question"
                      )}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-minParaFont italic">
                        {$_(
                          "plot-loan.property-identification.residence_verification_description"
                        )}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>

                    <div class=" grid md:grid-cols-2 gap-3">
                      <div
                        class="relative flex flex-col justify-between gap-2 cursor-pointer"
                      >
                        <p class="font-Paragraph text-minParaFont">
                          {$_(
                            "plot-loan.property-identification.residence_state_label"
                          )}
                        </p>

                        <div class="flex gap-3 justify-between">
                          <select
                            id="redidenceStateName"
                            on:change={residenceCityName}
                            bind:value={$applicationData.residenceStateName}
                            class="w-full font-Paragraph text-paraFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                            ><option
                              value=""
                              class="font-Paragraph text-paraFont"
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
                        <p
                          class="font-Paragraph text-minParaFont md:text-subParaFont text-headingForm"
                        >
                          {$_(
                            "plot-loan.property-identification.residence_city_label"
                          )}
                        </p>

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
                    {#if sameCityError}
                      <div class=" grid md:grid-cols-2 md:gap-8">
                        <div></div>
                        <div class=" ">
                          <p class="text-dangerColor text-minParaFont mt-2">
                            {$_(
                              "plot-loan.property-identification.same_city_error"
                            )}
                          </p>
                        </div>
                      </div>
                    {/if}
                  {/if}
                </div>
              {/if}
            {/if}
          {/if}
        {/if}
        <div>
          {#if $applicationData.propertyCityName != "Select a City" && !sameCityError && $applicationData.propertyCityName && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
            <PlotNavigationButton bind:loaderValue />
          {:else if $applicationData.propertyCityName != "Select a City" && !sameCityError && $applicationData.propertyCityName && $applicationData.residenceCityName != "Select a City" && $applicationData.residenceCityName}
            <PlotNavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
              <!-- <div
                    class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
                  > -->
              <button
                type="button"
                id="backBtn"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md back-button test"
                on:click={() => {
                  history.back();
                }}
              >
                {$_("back_btn")}
              </button>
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

  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    margin: 0;
  }
</style>
