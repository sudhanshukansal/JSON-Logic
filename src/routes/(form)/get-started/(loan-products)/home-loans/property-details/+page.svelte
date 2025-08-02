<script lang="ts">
  import { applicationData, isMobile } from "$lib/store/stores";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { ToWords } from "to-words";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import BankSelection from "$lib/components/BankSelection.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { _ } from "svelte-i18n";

  import AlertModal from "$lib/components/AlertModal.svelte";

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

  $: {
    if (
      $applicationData.purchaseType == "Direct Sale" &&
      $applicationData.LoanType == "New Loan"
    ) {
      delete $applicationData.ifPropertyRegistered;
      delete $applicationData.builderDemandDueAmount;
      delete $applicationData.builderPaymentPending;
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
            <!-- Property Details -->
            {$_("home-loan.property-details.title")}
          </h3>

          {#if $applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "Yes"}
            <div class="flex flex-col gap-4 mt-[1rem] md:mt-[2rem] item">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  <!-- Please indicate the type of ownership for the property? -->
                  {$_("home-loan.property-details.type_of_ownership")}
                </p>

                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- Lenders need to ensure that the property meets legal
                    requirements and compliances related to ownership rights,
                    land tenure, and property transfer. -->
                    {$_("home-loan.property-details.ownership_desc")}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>

              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="propertyType"
                  showValue={$_("home-loan.property-details.lease_hold")}
                  groupValue="Lease Hold"
                  groupId="LeaseHold"
                  bind:groupVal={$applicationData.propertyType}
                  onClick={() => {
                    $applicationData.constructionType = "";
                  }}
                />
                <Radio
                  groupName="propertyType"
                  showValue={$_("home-loan.property-details.free_hold")}
                  groupValue="Free Hold"
                  groupId="FreeHold"
                  bind:groupVal={$applicationData.propertyType}
                  onClick={() => {
                    $applicationData.constructionType = "";
                  }}
                />
              </div>
            </div>
          {/if}

          {#if $applicationData.propertyIdentified == "Yes" && $applicationData.LoanType === "New Loan" && $applicationData.propertyType && $applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "Yes"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  <!-- Please specify the nature of property purchase? -->
                  {$_("home-loan.property-details.property_purchase")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- The loan process differ based on how you're buying the
                    property—especially when it comes to disbursing funds and
                    providing the right documents. This mainly depends on
                    whether you're buying <span class="font-bold"
                      >directly from a builder or authority</span
                    >, or through a
                    <span class="font-bold"
                      >resale from an individual owner</span
                    > . -->
                    {@html $_(
                      "home-loan.property-details.property_from_authority"
                    )}
                  </p>
                  <!-- <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div> -->
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="purchaseType"
                  showValue={$_("home-loan.property-details.direct_sale")}
                  groupValue="Direct Sale"
                  groupId="purchaseTypeDirect"
                  bind:groupVal={$applicationData.purchaseType}
                  onClick={() => {
                    delete $applicationData.builderDemandDueAmount;
                    delete $applicationData.PropertyStage;
                    delete $applicationData.ifSellerOnLoan;
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.ifSellerNri;
                  }}
                />
                <Radio
                  groupName="purchaseType"
                  showValue={$_("home-loan.property-details.resale")}
                  groupValue="Resale"
                  groupId="purchaseTypeResale"
                  bind:groupVal={$applicationData.purchaseType}
                  onClick={() => {
                    delete $applicationData.PropertyStage;
                    delete $applicationData.builderDemandDueAmount;
                    delete $applicationData.ifSellerOnLoan;
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.ifSellerNri;
                  }}
                />
              </div>
            </div>
          {/if}

          {#if $applicationData.purchaseType || $applicationData.propertyType || $applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subPara">
                <!-- What type of construction is it? -->
                {$_("home-loan.property-details.construction_type")}
              </p>
              <div class="flex gap-3 justify-between relative">
                <div class="absolute top-2 right-2 z-20">
                  <i class="fa-solid fa-angle-down"></i>
                </div>
                <select
                  name="constructionType"
                  id=""
                  on:change={() => {
                    if ($applicationData.LoanType == "New Loan") {
                      delete $applicationData.PropertyStage;
                      delete $applicationData.ifPropertyRegistered;
                      delete $applicationData.unauthorizedPurchaseType;
                    }
                    delete $applicationData.buildingType;
                  }}
                  class="w-full font-Paragraph text-subPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  bind:value={$applicationData.constructionType}
                >
                  <option value=""
                    >Select construction type
                  </option>
                  <option value="House"
                    >House / Villa</option
                  >
                  <option value="Flat"
                    >Flat</option
                  >
                  <option value="Floor"
                    >Floor</option
                  >
                </select>
              </div>
            </div>
          {/if}

          <!---deleted by prashant sir and nishant sir-->

          <!-- {#if $applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                Please specify the type of building?<sup class="bg-btnBg"
                  >Read carefully</sup
                >
              </p>

              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  If you’re planning to buy a flat or floor in a building under
                  15 meters tall (yep, that’s ‘Low Rise’ living!), here’s the
                  lowdown: If a local builder (think your friendly neighborhood
                  contractor) is behind the project, banks will only offer loans
                  for Ready-to-Move properties. They’ll treat it like a "Resale"
                  deal and release the funds at the time of registry. So, before
                  you dive in, make sure to check whether your future home is
                  built by a local builder or a big-shot developer or Government
                  body.
                  <br />If it’s the local builder, choose "Resale" under
                  purchase type and "Ready To Move" under construction stage to
                  get the right results.
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>

            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="buildingtype"
                groupValue="High rise"
                groupId="highrise"
                bind:groupVal={$applicationData.buildingType}
                onClick={() => {
                  delete $applicationData.lowRiseFlatType,
                    ($applicationData.PropertyStage = ""),
                    delete $applicationData.propertyIsSituatedOnFloor,
                    delete $applicationData.BuilderType;
                   
                    
                }}
              />
              <Radio
                groupName="buildingtype"
                groupValue="Low rise"
                groupId="lowRise"
                bind:groupVal={$applicationData.buildingType}
                onClick={() => {
                  ($applicationData.PropertyStage = ""),
                    delete $applicationData.propertyIsSituatedOnFloor;
                    
                    
                }}
              />
            </div>
          </div>
        {/if}

        {#if ($applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor") && $applicationData.buildingType == "Low rise"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                In continuation of last question, who has developed the project
                ?
              </p>
            </div>

            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="builderType"
                groupValue="Local Builder"
                groupId="builderTypeLocalBuilder"
                bind:groupVal={$applicationData.BuilderType}
              />
              <Radio
                groupName="builderType"
                groupValue="Big Developer / Authority"
                groupId="builderTypeBigDeveloper"
                bind:groupVal={$applicationData.BuilderType}
              />
            </div>
          </div>
        {/if}

        {#if ($applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor") && $applicationData.buildingType == "Low rise"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                On which floor your property is situated?
              </p>

              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  Lenders count floors based on the external structure of the
                  building and not according to the builder's naming conventions
                  like "upper ground" or "lower ground".
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>

            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="propertyIsSituatedOnFloor"
                groupValue="Ground Floor"
                groupId="propertyIsSituatedOnFloorGround"
                bind:groupVal={$applicationData.propertyIsSituatedOnFloor}
              />
              <Radio
                groupName="propertyIsSituatedOnFloor"
                groupValue="First Floor"
                groupId="propertyIsSituatedOnFloorFirst"
                bind:groupVal={$applicationData.propertyIsSituatedOnFloor}
              />

              <Radio
                groupName="propertyIsSituatedOnFloor"
                groupValue="Second Floor"
                groupId="propertyIsSituatedOnFloorSecond"
                bind:groupVal={$applicationData.propertyIsSituatedOnFloor}
              />
              <Radio
                groupName="propertyIsSituatedOnFloor"
                groupValue="Third Floor & above"
                groupId="propertyIsSituatedOnFloorThirdAndAbove"
                bind:groupVal={$applicationData.propertyIsSituatedOnFloor}
              />
            </div>
          </div>

          {#if $applicationData.propertyIsSituatedOnFloor && $applicationData.constructionType == "Flat"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  How many flats are situated on this floor of the building?
                </p>
              </div>

              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="lowRiseFlatType"
                  groupValue="One"
                  groupId="lowRiseFlatTypeOne"
                  bind:groupVal={$applicationData.lowRiseFlatType}
                />
                <Radio
                  groupName="lowRiseFlatType"
                  groupValue="Two"
                  groupId="lowRiseFlatTypeTwo"
                  bind:groupVal={$applicationData.lowRiseFlatType}
                />

                <Radio
                  groupName="lowRiseFlatType"
                  groupValue="Three"
                  groupId="lowRiseFlatTypeThree"
                  bind:groupVal={$applicationData.lowRiseFlatType}
                />
                <Radio
                  groupName="lowRiseFlatType"
                  groupValue="More Than Three"
                  groupId="lowRiseFlatTypeMoreThanThree"
                  bind:groupVal={$applicationData.lowRiseFlatType}
                />
              </div>
            </div>
          {/if}
        {/if} -->
          {#if $applicationData.LoanType === "New Loan" && $applicationData.constructionType != "" && ($applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No")}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  <!-- Please specify the nature of property purchase? -->
                  {$_("home-loan.property-details.property_purchase")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    <!-- The loan process differ based on how you're buying the
                    property—especially when it comes to disbursing funds and
                    providing the right documents. This mainly depends on
                    whether you're buying <span class="font-bold"
                      >directly from a builder
                    </span>, or through a
                    <span class="font-bold"
                      >resale from an individual owner</span
                    > . -->
                    {@html $_(
                      "home-loan.property-details.property_from_builder"
                    )}
                  </p>
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="unauthorizedPurchaseType"
                  showValue={$_(
                    "home-loan.property-details.direct_from_builder"
                  )}
                  groupValue="Direct From Builder"
                  groupId="purchaseTypeDirect"
                  bind:groupVal={$applicationData.unauthorizedPurchaseType}
                  onClick={() => {
                    delete $applicationData.ifSellerOnLoan;
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.ifPropertyRegistered;
                    delete $applicationData.purchaseType;
                    delete $applicationData.builderDemandDueAmount;
                    delete $applicationData.PropertyStage;
                    delete $applicationData.ifSellerNri;
                  }}
                />
                <Radio
                  groupName="unauthorizedPurchaseType"
                  showValue={$_("home-loan.property-details.in_resale")}
                  groupValue="In Resale"
                  groupId="purchaseTypeResale"
                  bind:groupVal={$applicationData.unauthorizedPurchaseType}
                  onClick={() => {
                    delete $applicationData.ifPropertyRegistered;
                    delete $applicationData.ifSellerOnLoan;
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.purchaseType;
                    delete $applicationData.PropertyStage;
                    delete $applicationData.builderDemandDueAmount;
                    delete $applicationData.ifSellerNri;
                  }}
                />
              </div>
            </div>
          {/if}
          {#if $applicationData.LoanType == "New Loan" || ($applicationData.LoanType == "Balance Transfer Only" && $applicationData.ifPropertyRegistered == "No")}
            {#if $applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor" || $applicationData.constructionType == "House"}
              {#if $applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "Yes" && $applicationData.propertyType}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- Please specify the construction stage of the property? -->
                      {$_("home-loan.property-details.construction_stage")}
                    </p>

                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        <!-- The loan criteria, documentation, and disbursal process
                        differ based on the property's stage. For
                        under-construction properties, banks release funds to
                        builders according to the Construction Linked Plan or
                        Time Linked Plan (CLP/TLP). For Ready-to-Move
                        properties, banks disburse the entire loan amount at
                        once. -->
                        {$_(
                          "home-loan.property-details.construction_stage_desc"
                        )}
                      </p>
                    </div>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="PropertyStage"
                      showValue={$_(
                        "home-loan.property-details.under_construction"
                      )}
                      groupValue="Under Construction"
                      groupId="UnderConstruction"
                      bind:groupVal={$applicationData.PropertyStage}
                      onClick={() => {
                        if (
                          $applicationData.LoanType != "Balance Transfer Only"
                        ) {
                          $applicationData.ifPropertyRegistered = "No";
                        }

                        $applicationData.builderPaymentPending = "";

                        delete $applicationData.builderDemandDueAmount;
                        delete $applicationData.builderPaymentPending;
                      }}
                    />

                    <Radio
                      groupName="PropertyStage"
                      showValue={$_("home-loan.property-details.ready_to_move")}
                      groupValue="Ready To Move"
                      groupId="ReadyToMove"
                      bind:groupVal={$applicationData.PropertyStage}
                      onClick={() => {
                        if (
                          $applicationData.LoanType != "Balance Transfer Only"
                        ) {
                          $applicationData.ifPropertyRegistered = "";
                        }

                        delete $applicationData.builderDemandDueAmount;
                        delete $applicationData.builderPaymentPending;
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.PropertyStage == "Under Construction" && $applicationData.BuilderType == "Local Builder" && ($applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor")}
                  <div
                    class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>
                    <p class="font-Paragraph text-leastPara italic">
                      <!-- Unfortunately, as explained above, we are unable to assist
                      you in processing your loan application due to the lending
                      constraints. As per your property selection, lenders fund
                      only on "Ready-To-Move" properties. -->
                      {$_("home-loan.property-details.unable_to_assist")}
                    </p>
                  </div>
                {/if}
              {/if}
            {/if}

            {#if $applicationData.LoanType == "New Loan"}
              {#if $applicationData.purchaseType == "Resale" && $applicationData.PropertyStage == "Ready To Move"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    {#if $applicationData.asPerMap == "No" || $applicationData.approvedByAuthority == "No"}
                      <p class="font-FourthHead text-subPara">
                        <!-- Please specify if the selected property is registered in
                        the name of seller(s)?<sup class="bg-btnBg"
                          >Read carefully</sup
                        > -->
                        {@html $_(
                          "home-loan.property-details.is_registered_on_seller"
                        )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          <!-- Lenders count floors based on the external structure
                          of the building and not according to the builder's
                          naming conventions like "upper ground" or "lower
                          ground". -->
                          {$_("home-loan.property-details.count_floors_desc")}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                      <div class="relative">
                        <ol
                          class="font-Heading text-subPara text-formParaColor italic list-inside"
                        >
                          <li class="px-1 list-decimal">
                            <!-- If you are purchasing the property from a builder
                            (means you are going to be the First Allottee), you
                            need to ensure that the plot on which he is
                            constructing this property is registered in the
                            builder's name. -->
                            {$_(
                              "home-loan.property-details.purchase_from_builder"
                            )}
                          </li>
                          <li class="px-1 list-decimal">
                            <!-- And, if you are purchasing the property from an
                            individual (means you are not the First Allottee),
                            you need to confirm with the seller whether the
                            registry is done in his/her name. -->
                            {$_(
                              "home-loan.property-details.purchase_from_individual"
                            )}
                          </li>
                          <li class="px-1 list-decimal">
                            <!-- In both the cases, the bank will handover the cheque
                            of your loan amount on <span class="underline"
                              >the day of registry only</span
                            > . -->
                            {@html $_(
                              "home-loan.property-details.purchase_info"
                            )}
                          </li>
                        </ol>
                      </div>
                    {:else}
                      <p class="font-FourthHead text-subPara">
                        <!-- Please specify if the selected property is registered in
                        the name of seller(s)?<sup class="bg-btnBg"
                          >Read carefully</sup
                        > -->
                        {@html $_(
                          "home-loan.property-details.is_registered_on_seller"
                        )}
                      </p>

                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          <!-- If the property hasn't been registered, the
                          transaction is termed as 'Endorsement' or 'Builder
                          Transfer'. Legal requirements and disbursement
                          procedures differ from registered property cases. If
                          the seller hasn't completed registration and the
                          construction is Ready to Move-in, ensure to check for
                          an Occupancy Certificate. Without it, only select
                          lenders may approve your loan application. -->
                          {$_(
                            "home-loan.property-details.not_registered_property_desc"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    {/if}
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="RegisteredProperty"
                      showValue={$_(
                        "home-loan.property-details.yes_registered"
                      )}
                      groupValue="Yes"
                      groupId="RegisteredPropertyY"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.builderDemandDueAmount,
                          delete $applicationData.builderPaymentPending;
                      }}
                    />
                    <Radio
                      groupName="RegisteredProperty"
                      showValue={$_(
                        "home-loan.property-details.not_registered"
                      )}
                      groupValue="No"
                      groupId="RegisteredPropertyN"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.builderDemandDueAmount,
                          delete $applicationData.builderPaymentPending;
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.unauthorizedPurchaseType == "In Resale"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- Please specify if the selected property is registered in
                      the name of seller(s)? -->
                      {$_(
                        "home-loan.property-details.is_selected_property_registered"
                      )}
                    </p>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="RegisteredProperty"
                      showValue={$_(
                        "home-loan.property-details.yes_registered"
                      )}
                      groupValue="Yes"
                      groupId="RegisteredPropertyY"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.builderDemandDueAmount,
                          delete $applicationData.builderPaymentPending;
                      }}
                    />
                    <Radio
                      groupName="RegisteredProperty"
                      showValue={$_(
                        "home-loan.property-details.not_registered"
                      )}
                      groupValue="No"
                      groupId="RegisteredPropertyN"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.builderDemandDueAmount,
                          delete $applicationData.builderPaymentPending;
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.ifPropertyRegistered == "No" && $applicationData.unauthorizedPurchaseType == "In Resale"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <div class="flex gap-2 relative items-center">
                    <p
                      class="font-Heading text-subPara text-formParaColor italic pl-[2rem]"
                    >
                      <!-- We regret to inform you that we are currently unable to
                      proceed with your request due to our service constraints. -->
                      {$_("home-loan.property-details.unable_to_proceed")}
                    </p>
                    <div class="absolute -left-[1.4rem]">
                      <img src="/gif/reject.gif" alt="" class="h-[4rem]" />
                    </div>
                  </div>
                </div>
              {/if}

              {#if $applicationData.ifPropertyRegistered == "No" && $applicationData.PropertyStage == "Ready To Move" && $applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "Yes"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- If any demand from the builder is due? -->
                      {$_("home-loan.property-details.demand")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        <!-- There might be outstanding or upcoming demands according
                        to the payment schedule. Seller must settle any
                        outstanding demand to obtain a No Dues certificate from
                        the builder before Transfer/Endorsement. The lender will
                        disburse upcoming demands only after receiving the
                        property papers at their end. -->
                        {$_("home-loan.property-details.demand_desc")}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="builderPaymentPending"
                      showValue={$_("home-loan.property-details.yes_pending")}
                      groupValue="Yes"
                      groupId="builderPaymentPendingY"
                      bind:groupVal={$applicationData.builderPaymentPending}
                      onClick={() =>
                        delete $applicationData.builderDemandDueAmount}
                    />
                    <Radio
                      groupName="builderPaymentPending"
                      showValue={$_("home-loan.property-details.not_pending")}
                      groupValue="No"
                      groupId="builderPaymentPendingN"
                      bind:groupVal={$applicationData.builderPaymentPending}
                      onClick={() =>
                        delete $applicationData.builderDemandDueAmount}
                    />
                  </div>
                </div>
                {#if $applicationData.builderPaymentPending == "Yes"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        <!-- What is the total amount outstanding according to the
                        payment plan? -->
                        {$_("home-loan.property-details.total_amt_outstanding")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          <!-- This amount represents what needs to be paid later
                          according to the builder's payment schedule.
                          <br />
                          Amounts under ₹12,000 are not considered significant. In
                          such cases, kindly select “No builder demand. -->
                          {@html $_(
                            "home-loan.property-details.total_amt_outstanding_desc"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    </div>
                    <div class="w-full relative">
                      <div
                        class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                      >
                        <i class="fa-solid fa-indian-rupee-sign"></i>
                      </div>
                      <div>
                        <input
                          type="number"
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="area"
                          placeholder="Enter demanded amount "
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.builderDemandDueAmount}
                          on:input={() => {
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.builderDemandDueAmount
                              )
                            ) {
                              $applicationData.builderDemandDueAmount = null;
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.builderDemandDueAmount > 0 && $applicationData.builderDemandDueAmount <= 1_00_00_000}
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.builderDemandDueAmount
                        )}</span
                      >
                    {:else if $applicationData.builderDemandDueAmount > 1_00_00_000}
                      <p class=" text-dangerColor text-leastPara">
                        <!-- Please enter the amount less than ₹ 1 Cr. -->
                        {$_("home-loan.property-details.please_enter_amount")}
                      </p>
                    {/if}
                  </div>
                {/if}
              {/if}
              {#if $applicationData.purchaseType == "Resale" && $applicationData.PropertyStage == "Under Construction"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- If any demand from the builder is due? -->
                      {$_("home-loan.property-details.demand")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        <!-- There might be outstanding or upcoming demands according
                        to the payment schedule. Seller must settle any
                        outstanding demand to obtain a No Dues certificate from
                        the builder before Transfer/Endorsement. The lender will
                        disburse upcoming demands only after receiving the
                        property papers at their end. -->
                        {$_("home-loan.property-details.demand_desc")}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="builderPaymentPending"
                      showValue={$_("home-loan.property-details.yes_pending")}
                      groupValue="Yes"
                      groupId="builderPaymentPendingY"
                      bind:groupVal={$applicationData.builderPaymentPending}
                      onClick={() =>
                        delete $applicationData.builderDemandDueAmount}
                    />
                    <Radio
                      groupName="builderPaymentPending"
                      showValue={$_("home-loan.property-details.not_pending")}
                      groupValue="No"
                      groupId="builderPaymentPendingN"
                      bind:groupVal={$applicationData.builderPaymentPending}
                      onClick={() =>
                        delete $applicationData.builderDemandDueAmount}
                    />
                  </div>
                </div>
                {#if $applicationData.builderPaymentPending == "Yes"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        <!-- What is the total amount outstanding according to the
                        payment plan? -->
                        {$_("home-loan.property-details.total_amt_outstanding")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          <!-- This amount represents what needs to be paid later
                          according to the builder's payment schedule.
                          <br />
                          Amounts under ₹12,000 are not considered significant. In
                          such cases, kindly select “No builder demand. -->
                          {@html $_(
                            "home-loan.property-details.total_amt_outstanding_desc"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    </div>
                    <div class="w-full relative">
                      <div
                        class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                      >
                        <i class="fa-solid fa-indian-rupee-sign"></i>
                      </div>
                      <div>
                        <input
                          type="number"
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="area"
                          placeholder="Enter demanded amount "
                          class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.builderDemandDueAmount}
                          on:input={() => {
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.builderDemandDueAmount
                              )
                            ) {
                              $applicationData.builderDemandDueAmount = null;
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.builderDemandDueAmount > 0 && $applicationData.builderDemandDueAmount <= 1_00_00_000}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.builderDemandDueAmount
                        )}</span
                      >
                    {:else if $applicationData.builderDemandDueAmount > 1_00_00_000}
                      <p class=" text-dangerColor text-leastPara">
                        <!-- Please enter the amount less than ₹ 1 Cr. -->
                        {$_("home-loan.property-details.please_enter_amount")}
                      </p>
                    {/if}
                  </div>
                {/if}
              {/if}
            {/if}
          {/if}

          {#if $applicationData.LoanType != "New Loan" && $applicationData.asPerMap == "No"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">
                  <!-- Choose from the lenders available in your region offering
                  loans. -->
                  {$_("home-loan.property-details.choose")}
                </p>

                <!-- <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  We will show offers from all the banks/lenders, but final
                  approval depends on whether the project is approved by the
                  respective bank/lender. We recommend checking with the
                  builder or your property broker, as the approved lenders
                  list frequently changes.
                </p>
              </div> -->
              </div>

              <div class="">
                <BankSelection
                  bind:selectedBank={
                    $applicationData.approvedBankForSelectedByUser
                  }
                  filteredBank="NBFC"
                />
              </div>
            </div>
          {/if}

          <!-- btn  -->
          <div>
            <!-- {#if ($applicationData.purchaseType == 'Resale' && )} -->
            {#if $applicationData.purchaseType == "Direct Sale" && ($applicationData.PropertyStage == "Under Construction" || $applicationData.PropertyStage == "Ready To Move")}
              <NavigationButton bind:loaderValue />
            {:else if ($applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No") && $applicationData.constructionType != "" && ($applicationData.unauthorizedPurchaseType == "Direct From Builder" || ($applicationData.unauthorizedPurchaseType == "In Resale" && $applicationData.ifPropertyRegistered == "Yes"))}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.purchaseType == "Resale" && $applicationData.errorMsgOfLocalBuilder != "Yes" && ($applicationData.ifPropertyRegistered == "yes" || ($applicationData.PropertyStage == "Ready To Move" && ($applicationData.ifPropertyRegistered == "Yes" || ($applicationData.builderPaymentPending == "Yes" && $applicationData.builderDemandDueAmount > 12000 && $applicationData.builderDemandDueAmount < 1_00_00_000) || $applicationData.builderPaymentPending == "No")))}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.purchaseType == "Resale" && $applicationData.PropertyStage == "Under Construction" && (($applicationData.builderPaymentPending == "Yes" && $applicationData.builderDemandDueAmount > 12000 && $applicationData.builderDemandDueAmount < 1_00_00_000) || $applicationData.builderPaymentPending == "No")}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.LoanType == "Balance Transfer Only" && (($applicationData.PropertyStage && $applicationData.ifPropertyRegistered == "No") || ($applicationData.ifPropertyRegistered == "Yes" && ($applicationData.asPerMap == "Yes" || ($applicationData.asPerMap == "No" && $applicationData.approvedBankForSelectedByUser?.length > 0)) && ($applicationData.constructionType == "House" || $applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor")))}
              <NavigationButton bind:loaderValue />
            {:else if ($applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only") && ($applicationData.asPerMap == "Yes" || ($applicationData.asPerMap == "No" && $applicationData.approvedBankForSelectedByUser?.length > 0)) && ($applicationData.constructionType == "House" || $applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor")}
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
      </div>
    {:else}
      <!-- Above Mobile Screen -->
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2 flex-start w-full">
          <h3 class="font-FirstHead text-minSubHead md:text-headFont">
            <!-- Property Details -->
            {$_("home-loan.property-details.title")}
          </h3>

          {#if $applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "Yes"}
            <div class="flex flex-col gap-4 mt-[2rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Please indicate the type of ownership for the property? -->
                  {$_("home-loan.property-details.type_of_ownership")}
                </p>

                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- Lenders need to ensure that the property meets legal
                    requirements and compliances related to ownership rights,
                    land tenure, and property transfer. -->
                    {$_("home-loan.property-details.ownership_desc")}
                  </p>
                  <!-- <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div> -->
                </div>
              </div>

              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="propertyType"
                  showValue={$_("home-loan.property-details.lease_hold")}
                  groupValue="Lease Hold"
                  groupId="LeaseHold"
                  bind:groupVal={$applicationData.propertyType}
                  onClick={() => {
                    $applicationData.constructionType = "";
                  }}
                />
                <Radio
                  groupName="propertyType"
                  showValue={$_("home-loan.property-details.free_hold")}
                  groupValue="Free Hold"
                  groupId="FreeHold"
                  bind:groupVal={$applicationData.propertyType}
                  onClick={() => {
                    $applicationData.constructionType = "";
                  }}
                />
              </div>
            </div>
          {/if}

          {#if $applicationData.propertyIdentified == "Yes" && $applicationData.LoanType === "New Loan" && $applicationData.propertyType && $applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "Yes"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Please specify the nature of property purchase? -->
                  {$_("home-loan.property-details.property_purchase")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- The loan process differ based on how you're buying the
                    property—especially when it comes to disbursing funds and
                    providing the right documents. This mainly depends on
                    whether you're buying <span class="font-bold"
                      >directly from a builder or authority</span
                    >, or through a
                    <span class="font-bold"
                      >resale from an individual owner</span
                    > . -->
                    {@html $_(
                      "home-loan.property-details.property_from_authority"
                    )}
                  </p>
                  <!-- <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div> -->
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="purchaseType"
                  showValue={$_("home-loan.property-details.direct_sale")}
                  groupValue="Direct Sale"
                  groupId="purchaseTypeDirect"
                  bind:groupVal={$applicationData.purchaseType}
                  onClick={() => {
                    delete $applicationData.builderDemandDueAmount;
                    delete $applicationData.PropertyStage;
                    delete $applicationData.ifSellerOnLoan;
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.ifSellerNri;
                  }}
                />
                <Radio
                  groupName="purchaseType"
                  showValue={$_("home-loan.property-details.resale")}
                  groupValue="Resale"
                  groupId="purchaseTypeResale"
                  bind:groupVal={$applicationData.purchaseType}
                  onClick={() => {
                    delete $applicationData.PropertyStage;
                    delete $applicationData.builderDemandDueAmount;
                    delete $applicationData.ifSellerOnLoan;
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.ifSellerNri;
                  }}
                />
              </div>
            </div>
          {/if}

          {#if $applicationData.purchaseType || $applicationData.propertyType || $applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                <!-- What type of construction is it? -->
                {$_("home-loan.property-details.construction_type")}
              </p>
              <div class="flex gap-3 justify-between relative">
                <div class="absolute top-2 right-2 z-20">
                  <i class="fa-solid fa-angle-down"></i>
                </div>
                <select
                  name="constructionType"
                  id=""
                  on:change={() => {
                    if ($applicationData.LoanType == "New Loan") {
                      delete $applicationData.PropertyStage;
                      delete $applicationData.ifPropertyRegistered;
                      delete $applicationData.unauthorizedPurchaseType;
                    }
                    delete $applicationData.buildingType;
                  }}
                  class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  bind:value={$applicationData.constructionType}
                >
                  <option value=""
                    >Select construction type
                  </option>
                  <option value="House"
                    >House / Villa</option
                  >
                  <option value="Flat"
                    >Flat</option
                  >
                  <option value="Floor"
                    >Floor</option
                  >
                </select>
              </div>
            </div>
          {/if}

          <!---deleted by prashant sir and nishant sir-->

          <!-- {#if $applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                Please specify the type of building?<sup class="bg-btnBg"
                  >Read carefully</sup
                >
              </p>

              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  If you’re planning to buy a flat or floor in a building under
                  15 meters tall (yep, that’s ‘Low Rise’ living!), here’s the
                  lowdown: If a local builder (think your friendly neighborhood
                  contractor) is behind the project, banks will only offer loans
                  for Ready-to-Move properties. They’ll treat it like a "Resale"
                  deal and release the funds at the time of registry. So, before
                  you dive in, make sure to check whether your future home is
                  built by a local builder or a big-shot developer or Government
                  body.
                  <br />If it’s the local builder, choose "Resale" under
                  purchase type and "Ready To Move" under construction stage to
                  get the right results.
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>

            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="buildingtype"
                groupValue="High rise"
                groupId="highrise"
                bind:groupVal={$applicationData.buildingType}
                onClick={() => {
                  delete $applicationData.lowRiseFlatType,
                    ($applicationData.PropertyStage = ""),
                    delete $applicationData.propertyIsSituatedOnFloor,
                    delete $applicationData.BuilderType;
                   
                    
                }}
              />
              <Radio
                groupName="buildingtype"
                groupValue="Low rise"
                groupId="lowRise"
                bind:groupVal={$applicationData.buildingType}
                onClick={() => {
                  ($applicationData.PropertyStage = ""),
                    delete $applicationData.propertyIsSituatedOnFloor;
                    
                    
                }}
              />
            </div>
          </div>
        {/if}

        {#if ($applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor") && $applicationData.buildingType == "Low rise"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                In continuation of last question, who has developed the project
                ?
              </p>
            </div>

            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="builderType"
                groupValue="Local Builder"
                groupId="builderTypeLocalBuilder"
                bind:groupVal={$applicationData.BuilderType}
              />
              <Radio
                groupName="builderType"
                groupValue="Big Developer / Authority"
                groupId="builderTypeBigDeveloper"
                bind:groupVal={$applicationData.BuilderType}
              />
            </div>
          </div>
        {/if}

        {#if ($applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor") && $applicationData.buildingType == "Low rise"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                On which floor your property is situated?
              </p>

              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                  Lenders count floors based on the external structure of the
                  building and not according to the builder's naming conventions
                  like "upper ground" or "lower ground".
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>

            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="propertyIsSituatedOnFloor"
                groupValue="Ground Floor"
                groupId="propertyIsSituatedOnFloorGround"
                bind:groupVal={$applicationData.propertyIsSituatedOnFloor}
              />
              <Radio
                groupName="propertyIsSituatedOnFloor"
                groupValue="First Floor"
                groupId="propertyIsSituatedOnFloorFirst"
                bind:groupVal={$applicationData.propertyIsSituatedOnFloor}
              />

              <Radio
                groupName="propertyIsSituatedOnFloor"
                groupValue="Second Floor"
                groupId="propertyIsSituatedOnFloorSecond"
                bind:groupVal={$applicationData.propertyIsSituatedOnFloor}
              />
              <Radio
                groupName="propertyIsSituatedOnFloor"
                groupValue="Third Floor & above"
                groupId="propertyIsSituatedOnFloorThirdAndAbove"
                bind:groupVal={$applicationData.propertyIsSituatedOnFloor}
              />
            </div>
          </div>

          {#if $applicationData.propertyIsSituatedOnFloor && $applicationData.constructionType == "Flat"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  How many flats are situated on this floor of the building?
                </p>
              </div>

              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="lowRiseFlatType"
                  groupValue="One"
                  groupId="lowRiseFlatTypeOne"
                  bind:groupVal={$applicationData.lowRiseFlatType}
                />
                <Radio
                  groupName="lowRiseFlatType"
                  groupValue="Two"
                  groupId="lowRiseFlatTypeTwo"
                  bind:groupVal={$applicationData.lowRiseFlatType}
                />

                <Radio
                  groupName="lowRiseFlatType"
                  groupValue="Three"
                  groupId="lowRiseFlatTypeThree"
                  bind:groupVal={$applicationData.lowRiseFlatType}
                />
                <Radio
                  groupName="lowRiseFlatType"
                  groupValue="More Than Three"
                  groupId="lowRiseFlatTypeMoreThanThree"
                  bind:groupVal={$applicationData.lowRiseFlatType}
                />
              </div>
            </div>
          {/if}
        {/if} -->
          {#if $applicationData.LoanType === "New Loan" && $applicationData.constructionType != "" && ($applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No")}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Please specify the nature of property purchase? -->
                  {$_("home-loan.property-details.property_purchase")}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- The loan process differ based on how you're buying the
                    property—especially when it comes to disbursing funds and
                    providing the right documents. This mainly depends on
                    whether you're buying <span class="font-bold"
                      >directly from a builder
                    </span>, or through a
                    <span class="font-bold"
                      >resale from an individual owner</span
                    > . -->
                    {@html $_(
                      "home-loan.property-details.property_from_builder"
                    )}
                  </p>
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="unauthorizedPurchaseType"
                  showValue={$_(
                    "home-loan.property-details.direct_from_builder"
                  )}
                  groupValue="Direct From Builder"
                  groupId="purchaseTypeDirect"
                  bind:groupVal={$applicationData.unauthorizedPurchaseType}
                  onClick={() => {
                    delete $applicationData.ifSellerOnLoan;
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.ifPropertyRegistered;
                    delete $applicationData.purchaseType;
                    delete $applicationData.builderDemandDueAmount;
                    delete $applicationData.PropertyStage;
                    delete $applicationData.ifSellerNri;
                  }}
                />
                <Radio
                  groupName="unauthorizedPurchaseType"
                  showValue={$_("home-loan.property-details.in_resale")}
                  groupValue="In Resale"
                  groupId="purchaseTypeResale"
                  bind:groupVal={$applicationData.unauthorizedPurchaseType}
                  onClick={() => {
                    delete $applicationData.ifPropertyRegistered;
                    delete $applicationData.ifSellerOnLoan;
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.purchaseType;
                    delete $applicationData.PropertyStage;
                    delete $applicationData.builderDemandDueAmount;
                    delete $applicationData.ifSellerNri;
                  }}
                />
              </div>
            </div>
          {/if}
          {#if $applicationData.LoanType == "New Loan" || ($applicationData.LoanType == "Balance Transfer Only" && $applicationData.ifPropertyRegistered == "No")}
            {#if $applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor" || $applicationData.constructionType == "House"}
              {#if $applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "Yes" && $applicationData.propertyType}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- Please specify the construction stage of the property? -->
                      {$_("home-loan.property-details.construction_stage")}
                    </p>

                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-minParaFont italic">
                        <!-- The loan criteria, documentation, and disbursal process
                        differ based on the property's stage. For
                        under-construction properties, banks release funds to
                        builders according to the Construction Linked Plan or
                        Time Linked Plan (CLP/TLP). For Ready-to-Move
                        properties, banks disburse the entire loan amount at
                        once. -->
                        {$_(
                          "home-loan.property-details.construction_stage_desc"
                        )}
                      </p>
                    </div>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="PropertyStage"
                      showValue={$_(
                        "home-loan.property-details.under_construction"
                      )}
                      groupValue="Under Construction"
                      groupId="UnderConstruction"
                      bind:groupVal={$applicationData.PropertyStage}
                      onClick={() => {
                        if (
                          $applicationData.LoanType != "Balance Transfer Only"
                        ) {
                          $applicationData.ifPropertyRegistered = "No";
                        }

                        $applicationData.builderPaymentPending = "";

                        delete $applicationData.builderDemandDueAmount;
                        delete $applicationData.builderPaymentPending;
                      }}
                    />

                    <Radio
                      groupName="PropertyStage"
                      showValue={$_("home-loan.property-details.ready_to_move")}
                      groupValue="Ready To Move"
                      groupId="ReadyToMove"
                      bind:groupVal={$applicationData.PropertyStage}
                      onClick={() => {
                        if (
                          $applicationData.LoanType != "Balance Transfer Only"
                        ) {
                          $applicationData.ifPropertyRegistered = "";
                        }

                        delete $applicationData.builderDemandDueAmount;
                        delete $applicationData.builderPaymentPending;
                      }}
                    />
                  </div>
                </div>
                {#if $applicationData.PropertyStage == "Under Construction" && $applicationData.BuilderType == "Local Builder" && ($applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor")}
                  <div
                    class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>
                    <p class="font-Paragraph text-minParaFont italic">
                      <!-- Unfortunately, as explained above, we are unable to assist
                      you in processing your loan application due to the lending
                      constraints. As per your property selection, lenders fund
                      only on "Ready-To-Move" properties. -->
                      {$_("home-loan.property-details.unable_to_assist")}
                    </p>
                  </div>
                {/if}
              {/if}
            {/if}

            {#if $applicationData.LoanType == "New Loan"}
              {#if $applicationData.purchaseType == "Resale" && $applicationData.PropertyStage == "Ready To Move"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    {#if $applicationData.asPerMap == "No" || $applicationData.approvedByAuthority == "No"}
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                        <!-- Please specify if the selected property is registered in
                        the name of seller(s)?<sup class="bg-btnBg"
                          >Read carefully</sup
                        > -->
                        {@html $_(
                          "home-loan.property-details.is_registered_on_seller"
                        )}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                          <!-- Lenders count floors based on the external structure
                          of the building and not according to the builder's
                          naming conventions like "upper ground" or "lower
                          ground". -->
                          {$_("home-loan.property-details.count_floors_desc")}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                      <div class="relative">
                        <ol
                          class="font-Heading text-subHeadingForm lg:text-subHeadingForm-md text-formParaColor italic list-inside"
                        >
                          <li class="px-1 list-decimal">
                            <!-- If you are purchasing the property from a builder
                            (means you are going to be the First Allottee), you
                            need to ensure that the plot on which he is
                            constructing this property is registered in the
                            builder's name. -->
                            {$_(
                              "home-loan.property-details.purchase_from_builder"
                            )}
                          </li>
                          <li class="px-1 list-decimal">
                            <!-- And, if you are purchasing the property from an
                            individual (means you are not the First Allottee),
                            you need to confirm with the seller whether the
                            registry is done in his/her name. -->
                            {$_(
                              "home-loan.property-details.purchase_from_individual"
                            )}
                          </li>
                          <li class="px-1 list-decimal">
                            <!-- In both the cases, the bank will handover the cheque
                            of your loan amount on <span class="underline"
                              >the day of registry only</span
                            > . -->
                            {@html $_(
                              "home-loan.property-details.purchase_info"
                            )}
                          </li>
                        </ol>
                      </div>
                    {:else}
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                        <!-- Please specify if the selected property is registered in
                        the name of seller(s)?<sup class="bg-btnBg"
                          >Read carefully</sup
                        > -->
                        {@html $_(
                          "home-loan.property-details.is_registered_on_seller"
                        )}
                      </p>

                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                          <!-- If the property hasn't been registered, the
                          transaction is termed as 'Endorsement' or 'Builder
                          Transfer'. Legal requirements and disbursement
                          procedures differ from registered property cases. If
                          the seller hasn't completed registration and the
                          construction is Ready to Move-in, ensure to check for
                          an Occupancy Certificate. Without it, only select
                          lenders may approve your loan application. -->
                          {$_(
                            "home-loan.property-details.not_registered_property_desc"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    {/if}
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="RegisteredProperty"
                      showValue={$_(
                        "home-loan.property-details.yes_registered"
                      )}
                      groupValue="Yes"
                      groupId="RegisteredPropertyY"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.builderDemandDueAmount,
                          delete $applicationData.builderPaymentPending;
                      }}
                    />
                    <Radio
                      groupName="RegisteredProperty"
                      showValue={$_(
                        "home-loan.property-details.not_registered"
                      )}
                      groupValue="No"
                      groupId="RegisteredPropertyN"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.builderDemandDueAmount,
                          delete $applicationData.builderPaymentPending;
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.unauthorizedPurchaseType == "In Resale"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- Please specify if the selected property is registered in
                    the name of seller(s)? -->
                      {$_(
                        "home-loan.property-details.is_selected_property_registered"
                      )}
                    </p>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="RegisteredProperty"
                      showValue={$_(
                        "home-loan.property-details.yes_registered"
                      )}
                      groupValue="Yes"
                      groupId="RegisteredPropertyY"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.builderDemandDueAmount,
                          delete $applicationData.builderPaymentPending;
                      }}
                    />
                    <Radio
                      groupName="RegisteredProperty"
                      showValue={$_(
                        "home-loan.property-details.not_registered"
                      )}
                      groupValue="No"
                      groupId="RegisteredPropertyN"
                      bind:groupVal={$applicationData.ifPropertyRegistered}
                      onClick={() => {
                        delete $applicationData.builderDemandDueAmount,
                          delete $applicationData.builderPaymentPending;
                      }}
                    />
                  </div>
                </div>
              {/if}
              {#if $applicationData.ifPropertyRegistered == "No" && $applicationData.unauthorizedPurchaseType == "In Resale"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <div class="flex gap-2 relative items-center">
                    <p
                      class="font-Paragraph text-minParaFont text-formParaColor italic pl-[2rem]"
                    >
                      <!-- We regret to inform you that we are currently unable to
                      proceed with your request due to our service constraints. -->
                      {$_("home-loan.property-details.unable_to_proceed")}
                    </p>
                    <div class="absolute -left-[1.4rem]">
                      <img src="/gif/reject.gif" alt="" class="h-[4rem]" />
                    </div>
                  </div>
                </div>
              {/if}

              {#if $applicationData.ifPropertyRegistered == "No" && $applicationData.PropertyStage == "Ready To Move" && $applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "Yes"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- If any demand from the builder is due? -->
                      {$_("home-loan.property-details.demand")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-minParaFont italic">
                        <!-- There might be outstanding or upcoming demands according
                        to the payment schedule. Seller must settle any
                        outstanding demand to obtain a No Dues certificate from
                        the builder before Transfer/Endorsement. The lender will
                        disburse upcoming demands only after receiving the
                        property papers at their end. -->
                        {$_("home-loan.property-details.demand_desc")}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="builderPaymentPending"
                      showValue={$_("home-loan.property-details.yes_pending")}
                      groupValue="Yes"
                      groupId="builderPaymentPendingY"
                      bind:groupVal={$applicationData.builderPaymentPending}
                      onClick={() =>
                        delete $applicationData.builderDemandDueAmount}
                    />
                    <Radio
                      groupName="builderPaymentPending"
                      showValue={$_("home-loan.property-details.not_pending")}
                      groupValue="No"
                      groupId="builderPaymentPendingN"
                      bind:groupVal={$applicationData.builderPaymentPending}
                      onClick={() =>
                        delete $applicationData.builderDemandDueAmount}
                    />
                  </div>
                </div>
                {#if $applicationData.builderPaymentPending == "Yes"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                        <!-- What is the total amount outstanding according to the
                        payment plan? -->
                        {$_("home-loan.property-details.total_amt_outstanding")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                          <!-- This amount represents what needs to be paid later
                          according to the builder's payment schedule.
                          <br />
                          Amounts under ₹12,000 are not considered significant. In
                          such cases, kindly select “No builder demand. -->
                          {@html $_(
                            "home-loan.property-details.total_amt_outstanding_desc"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    </div>
                    <div class="w-full relative">
                      <div
                        class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                      >
                        <i class="fa-solid fa-indian-rupee-sign"></i>
                      </div>
                      <div>
                        <input
                          type="number"
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="area"
                          placeholder="Enter demanded amount "
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.builderDemandDueAmount}
                          on:input={() => {
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.builderDemandDueAmount
                              )
                            ) {
                              $applicationData.builderDemandDueAmount = null;
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.builderDemandDueAmount > 0 && $applicationData.builderDemandDueAmount <= 1_00_00_000}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.builderDemandDueAmount
                        )}</span
                      >
                    {:else if $applicationData.builderDemandDueAmount > 1_00_00_000}
                      <p class=" text-dangerColor text-xs">
                        <!-- Please enter the amount less than ₹ 1 Cr. -->
                        {$_("home-loan.property-details.please_enter_amount")}
                      </p>
                    {/if}
                  </div>
                {/if}
              {/if}
              {#if $applicationData.purchaseType == "Resale" && $applicationData.PropertyStage == "Under Construction"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- If any demand from the builder is due? -->
                      {$_("home-loan.property-details.demand")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-minParaFont italic">
                        <!-- There might be outstanding or upcoming demands according
                        to the payment schedule. Seller must settle any
                        outstanding demand to obtain a No Dues certificate from
                        the builder before Transfer/Endorsement. The lender will
                        disburse upcoming demands only after receiving the
                        property papers at their end. -->
                        {$_("home-loan.property-details.demand_desc")}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName="builderPaymentPending"
                      showValue={$_("home-loan.property-details.yes_pending")}
                      groupValue="Yes"
                      groupId="builderPaymentPendingY"
                      bind:groupVal={$applicationData.builderPaymentPending}
                      onClick={() =>
                        delete $applicationData.builderDemandDueAmount}
                    />
                    <Radio
                      groupName="builderPaymentPending"
                      showValue={$_("home-loan.property-details.not_pending")}
                      groupValue="No"
                      groupId="builderPaymentPendingN"
                      bind:groupVal={$applicationData.builderPaymentPending}
                      onClick={() =>
                        delete $applicationData.builderDemandDueAmount}
                    />
                  </div>
                </div>
                {#if $applicationData.builderPaymentPending == "Yes"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p
                        class="font-FourthHead text-subParaFont lg:text-paraFont"
                      >
                        <!-- What is the total amount outstanding according to the
                        payment plan? -->
                        {$_("home-loan.property-details.total_amt_outstanding")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-minParaFont italic">
                          <!-- This amount represents what needs to be paid later
                          according to the builder's payment schedule.
                          <br />
                          Amounts under ₹12,000 are not considered significant. In
                          such cases, kindly select “No builder demand. -->
                          {@html $_(
                            "home-loan.property-details.total_amt_outstanding_desc"
                          )}
                        </p>
                        <div class=" absolute -left-[2.2rem]">
                          <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                        </div>
                      </div>
                    </div>
                    <div class="w-full relative">
                      <div
                        class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
                      >
                        <i class="fa-solid fa-indian-rupee-sign"></i>
                      </div>
                      <div>
                        <input
                          type="number"
                          on:wheel={(event) => event.currentTarget.blur()}
                          name=""
                          id="area"
                          placeholder="Enter demanded amount "
                          class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                          bind:value={$applicationData.builderDemandDueAmount}
                          on:input={() => {
                            if (
                              !/^(null|(?=.*[1-9])\d{0,12}(?:\.\d+)?)$/.test(
                                $applicationData.builderDemandDueAmount
                              )
                            ) {
                              $applicationData.builderDemandDueAmount = null;
                            }
                          }}
                        />
                      </div>
                    </div>
                    {#if $applicationData.builderDemandDueAmount > 0 && $applicationData.builderDemandDueAmount <= 1_00_00_000}
                      <span class="font-Paragraph text-minParaFont pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.builderDemandDueAmount
                        )}</span
                      >
                    {:else if $applicationData.builderDemandDueAmount > 1_00_00_000}
                      <p class=" text-dangerColor text-xs">
                        <!-- Please enter the amount less than ₹ 1 Cr. -->
                        {$_("home-loan.property-details.please_enter_amount")}
                      </p>
                    {/if}
                  </div>
                {/if}
              {/if}
            {/if}
          {/if}

          {#if $applicationData.LoanType != "New Loan" && $applicationData.asPerMap == "No"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Choose from the lenders available in your region offering
                  loans. -->
                  {$_("home-loan.property-details.choose")}
                </p>
              </div>

              <div class="">
                <BankSelection
                  bind:selectedBank={
                    $applicationData.approvedBankForSelectedByUser
                  }
                  filteredBank="NBFC"
                />
              </div>
            </div>
          {/if}

          <!-- btn  -->
          <div>
            <!-- {#if ($applicationData.purchaseType == 'Resale' && )} -->
            {#if $applicationData.purchaseType == "Direct Sale" && ($applicationData.PropertyStage == "Under Construction" || $applicationData.PropertyStage == "Ready To Move")}
              <NavigationButton bind:loaderValue />
            {:else if ($applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No") && $applicationData.constructionType != "" && ($applicationData.unauthorizedPurchaseType == "Direct From Builder" || ($applicationData.unauthorizedPurchaseType == "In Resale" && $applicationData.ifPropertyRegistered == "Yes"))}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.purchaseType == "Resale" && $applicationData.errorMsgOfLocalBuilder != "Yes" && ($applicationData.ifPropertyRegistered == "yes" || ($applicationData.PropertyStage == "Ready To Move" && ($applicationData.ifPropertyRegistered == "Yes" || ($applicationData.builderPaymentPending == "Yes" && $applicationData.builderDemandDueAmount > 12000 && $applicationData.builderDemandDueAmount < 1_00_00_000) || $applicationData.builderPaymentPending == "No")))}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.purchaseType == "Resale" && $applicationData.PropertyStage == "Under Construction" && (($applicationData.builderPaymentPending == "Yes" && $applicationData.builderDemandDueAmount > 12000 && $applicationData.builderDemandDueAmount < 1_00_00_000) || $applicationData.builderPaymentPending == "No")}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.LoanType == "Balance Transfer Only" && (($applicationData.PropertyStage && $applicationData.ifPropertyRegistered == "No") || ($applicationData.ifPropertyRegistered == "Yes" && ($applicationData.asPerMap == "Yes" || ($applicationData.asPerMap == "No" && $applicationData.approvedBankForSelectedByUser?.length > 0)) && ($applicationData.constructionType == "House" || $applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor")))}
              <NavigationButton bind:loaderValue />
            {:else if ($applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only") && ($applicationData.asPerMap == "Yes" || ($applicationData.asPerMap == "No" && $applicationData.approvedBankForSelectedByUser?.length > 0)) && ($applicationData.constructionType == "House" || $applicationData.constructionType == "Flat" || $applicationData.constructionType == "Floor")}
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
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subParaFont lg:text-paraFont rounded-md back-button test"
                  on:click={() => history.back()}>{$_("back_btn")}</button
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
  /* .back-button.checked {
		background-color: rgba(0, 0, 0, 0.05);
	} */

  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    margin: 0;
  }

  select::-ms-expand {
    display: none; /* Hide default dropdown arrow in IE */
  }

  select {
    -webkit-appearance: none;
    -moz-appearance: none;
  }
</style>
