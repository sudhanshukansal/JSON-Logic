<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData } from "$lib/store/stores";
  import { Banks } from "$lib/data/BankName.js";
  import { ToWords } from "to-words";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import AlertModal from "$lib/components/AlertModal.svelte";

  let modal = false;
  let previousDataIsAvailable= false;
  let dataLost=false;
  
   let loaderValue = true;

  $:{
    if($applicationData?.LoanName){
      loaderValue = false;
    }

  }
  onMount(() => {
     const currentValue = $applicationData?.LoanName;

    const timeout = setTimeout(() => {
      if (!currentValue) {
       if (window.history.length > 3) {
          modal=true;
          previousDataIsAvailable = true;
        } else {
          modal=true;
          dataLost = true;
        }
      }
    }, 6000); // 6seconds

    return () => {
      clearTimeout(timeout);
    };
  });


  let bankNameArray = [
    "Select bank name",
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "Kotak Bank",
    "SBI",
    "Bank of Baroda",
    "Bajaj Housing Finance",
    "LIC Housing",
    "PNB Housing",
    "Piramal Housing Finance ",
    "L & T Housing Finance",
  ];
  const toWords = new ToWords();
  const minForClosureAmount = 500000;
  const maxForClosureAmount = 50000000;
  if (!$applicationData.approvedBankForSelectedByUser) {
    $applicationData.approvedBankForSelectedByUser = [];
  }

  $: {
    if ($applicationData.foreclosureAmount > maxForClosureAmount) {
      $applicationData.foreclosureAmount = maxForClosureAmount;
    }
  }
  
</script>
{#if modal}
    <AlertModal bind:showModal={modal} bind:previousDataIsAvailable={previousDataIsAvailable} bind:dataLost={dataLost} >
      {#if previousDataIsAvailable }
      <p class=" font-Paragraph text-paraFont py-1">Your data has been lost on this page. Please go back. </p>
        <button class=" font-Paragraph text-paraFont px-6 py-1 rounded-full bg-btnBg text-black mt-2" on:click={() => {window.history.back()}}>
            Go Back
        </button>
      {:else if dataLost}
      <p class=" font-Paragraph text-paraFont py-1">Your data has been lost. Redirecting to the home page. </p>
        <button class=" font-Paragraph text-paraFont px-6 py-1  rounded-full bg-btnBg text-black mt-2" on:click={()=> {goto("/")}}>
          Go To Home
        </button>
      {/if}
       
    </AlertModal>
{/if}

{#if !loaderValue}
  <section
    class="w-full bg-white text-black rounded-3xl z-10 shadow-md shadow-firstBg/50 border relative"
    id="first"
  >
    <div
      class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
    >
      <div
        class="flex flex-col w-full lg:w-11/12 gap-2 pt-[1rem] justify-center"
      >
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col flex-start w-full">
          {#if $applicationData.purchaseType == "Direct Sale"}
            <div>
              <h3 class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]">
                A few details from seller
              </h3>
            </div>

            <div class="flex flex-col gap-4 mt-2 md:mt-[2rem] item">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  From where the property is being purchased ?
                </p>
              </div>

              <div
                class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
              >
                <Radio
                  groupName="PurchasedFrom"
                  groupValue="Builder"
                  groupId="FromBuilder"
                  bind:groupVal={$applicationData.purchasedFrom}
                  onClick={() => {
                    ($applicationData.approvedBankForSelectedByUser = []),
                      delete $applicationData.cityAuthority,
                      delete $applicationData.fullNameOfBuilder,
                      ($applicationData.selectBank = "Select bank name");
                  }}
                />
                <Radio
                  groupName="PurchesedFrom"
                  groupValue="Authority"
                  groupId="FromAuthority"
                  bind:groupVal={$applicationData.purchasedFrom}
                  onClick={() => {
                    ($applicationData.approvedBankForSelectedByUser = []),
                      delete $applicationData.cityAuthority,
                      delete $applicationData.fullNameOfBuilder,
                      ($applicationData.selectBank = "Select bank name");
                  }}
                />
              </div>
            </div>

            {#if $applicationData.purchasedFrom == "Authority"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    Enter the name of authority.
                  </p>
                </div>

                <div class="w-full">
                  <input
                    type="text"
                    name=""
                    id="area"
                    placeholder="Enter the name of authority "
                     class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    bind:value={$applicationData.cityAuthority}
                    on:input={() => {
                      if (
                        !/^[a-zA-Z0-9\s]{0,29}$/.test(
                          $applicationData.cityAuthority
                        )
                      ) {
                        $applicationData.cityAuthority = "";
                      }
                    }}
                  />
                </div>
              </div>
            {:else if $applicationData.purchasedFrom == "Builder"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    Enter the name of builder.
                  </p>
                </div>

                <div class="w-full">
                  <input
                    type="text"
                    name=""
                    id="area"
                    placeholder="Enter the full name "
                     class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    bind:value={$applicationData.fullNameOfBuilder}
                    on:input={() => {
                      if (
                        !/^[a-zA-Z0-9\s]{0,29}$/.test(
                          $applicationData.fullNameOfBuilder
                        )
                      ) {
                        $applicationData.fullNameOfBuilder = "";
                      }
                    }}
                  />
                </div>
              </div>
            {/if}

            {#if $applicationData.purchasedFrom == "Builder" && $applicationData.fullNameOfBuilder}
              <div class="flex flex-col gap-2 md:gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    Please select all the lenders, from where project is
                    approved.
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    You can add multiple lenders one by one
                  </p>
                </div>

                <div
                  class="flex font-Paragraph text-minParaFont md:text-subParaFont md:w-full flex-col xl:flex-row justify-between gap-2 xl:gap-4 cursor-pointer"
                >
                  <select
                    name="banks"
                    bind:value={$applicationData.selectBank}
                    id=""
                    on:change={() => {
                      if ($applicationData.selectBank != "Select bank name") {
                        ($applicationData.approvedBankForSelectedByUser = [
                          ...$applicationData.approvedBankForSelectedByUser,
                          $applicationData.selectBank,
                        ]),
                          ($applicationData.approvedBankForSelectedByUser = [
                            ...new Set(
                              $applicationData.approvedBankForSelectedByUser
                            ),
                          ]);
                      }
                    }}
                     class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                  >
                    {#each bankNameArray as bank}
                      <option value={bank}>{bank}</option>
                    {/each}
                  </select>
                </div>
              </div>
              {#if $applicationData.approvedBankForSelectedByUser.length > 0}
                <div class="flex flex-col gap-4 mt-[2rem] relative">
                  {#each $applicationData.approvedBankForSelectedByUser as item, i}
                    <div
                      class="absolute h-full bg-btnBg top-0 left-0 w-1"
                    ></div>
                    <div
                      class="py-1 font-FourthHead text-subParaFont lg:text-paraFont ml-2 px-2 border border-black rounded-md flex justify-between"
                    >
                      <p class="font-Paragraph text-minParaFont">
                        {item}
                      </p>
                      {#if $applicationData.approvedBankForSelectedByUser.length > 1}
                        <button
                          type="button"
                          on:click={() => {
                            $applicationData.approvedBankForSelectedByUser.splice(
                              i,
                              1
                            ),
                              ($applicationData.approvedBankForSelectedByUser =
                                [
                                  ...$applicationData.approvedBankForSelectedByUser,
                                ]);
                          }}
                        >
                          <i class="fa-solid fa-trash text-btnBg"></i>
                        </button>
                      {/if}
                    </div>
                  {/each}
                </div>
              {/if}
            {/if}
          {:else if $applicationData.purchaseType == "Resale"}
            <div>
              <h3 class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]">
                A few details from seller
              </h3>
            </div>

            <div
              class="flex flex-col w-full md:w-full mt-2 md:mt-[2rem] justify-between gap-4 cursor-pointer"
            >
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  Please specify if the property is on loan?
                </p>
                <p class="font-Paragraph text-minParaFont">
                  You'll have to ensure if the seller has an existing loan on
                  the property you're buying, as it can affect your loan
                  options. You may need to use the seller's bank for the loan or
                  have the seller transfer the balance to your chosen bank,
                  which could lead to complications in getting the best terms.
                </p>
              </div>

              <div
                class="flex md:w-full font-Paragraph text-minParaFont md:text-subParaFont flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer"
              >
                <Radio
                  groupName={"ifSellerOnLoan"}
                  groupValue="Yes"
                  groupId={"ifSellerOnLoanYes"}
                  bind:groupVal={$applicationData.ifSellerOnLoan}
                  onClick={() => {
                    ($applicationData.approvedBankForSelectedByUser = []),
                      ($applicationData.selectBank = "Select bank name"),
                      delete $applicationData.foreclosureAmount,
                      ($applicationData.ifSellerNri = "");
                  }}
                />
                <Radio
                  groupName={"ifSellerOnLoan"}
                  groupValue="No"
                  groupId={"ifSellerOnLoanNo"}
                  bind:groupVal={$applicationData.ifSellerOnLoan}
                  onClick={() => {
                    ($applicationData.approvedBankForSelectedByUser = []),
                      ($applicationData.selectBank = "Select bank name"),
                      delete $applicationData.foreclosureAmount,
                      ($applicationData.ifSellerNri = "");
                  }}
                />
              </div>
            </div>

            {#if ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "Yes") || ($applicationData.ifPropertyRegistered == "No" && $applicationData.ifSellerOnLoan == "Yes") || ($applicationData.ifPropertyRegistered == "No" && $applicationData.ifSellerOnLoan == "No")}
              {#if ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "No") || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifPropertyRegistered == "No")}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      Please select all the lenders, from where project is
                      approved.
                    </p>
                    <p class="font-Paragraph text-minParaFont">
                      You can add multiple lenders one by one
                    </p>
                  </div>

                  <div class="flex w-full gap-3 justify-between">
                    <select
                      name="banks"
                      bind:value={$applicationData.selectBank}
                      id=""
                      on:change={() => {
                        if (
                          $applicationData.selectBank != "Select bank name" &&
                          $applicationData.ifSellerOnLoan == "No" &&
                          $applicationData.ifPropertyRegistered == "No"
                        ) {
                          ($applicationData.approvedBankForSelectedByUser = [
                            ...$applicationData.approvedBankForSelectedByUser,
                            $applicationData.selectBank,
                          ]),
                            ($applicationData.approvedBankForSelectedByUser = [
                              ...new Set(
                                $applicationData.approvedBankForSelectedByUser
                              ),
                            ]),
                            ($applicationData.ifSellerNri = "");
                          $applicationData.selectSingleBank =
                            "Select bank name";
                        } else if (
                          $applicationData.selectBank != "Select bank name" &&
                          $applicationData.ifSellerOnLoan == "Yes" &&
                          $applicationData.ifPropertyRegistered == "No"
                        ) {
                          ($applicationData.approvedBankForSelectedByUser = [
                            ...$applicationData.approvedBankForSelectedByUser,
                            $applicationData.selectBank,
                          ]),
                            ($applicationData.approvedBankForSelectedByUser = [
                              ...new Set(
                                $applicationData.approvedBankForSelectedByUser
                              ),
                            ]),
                            ($applicationData.ifSellerNri = ""),
                            ($applicationData.selectSingleBank =
                              "Select bank name");
                        }
                      }}
                       class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    >
                      {#each bankNameArray as bank}
                        <option value={bank}>{bank}</option>
                      {/each}
                    </select>
                  </div>
                </div>
                {#if $applicationData.approvedBankForSelectedByUser.length > 0}
                  <div
                    class="flex flex-col gap-2 md:gap-4 mt-2 md:mt-[2rem] relative"
                  >
                    {#each $applicationData.approvedBankForSelectedByUser as item, i}
                      <div
                        class="absolute h-full bg-btnBg top-0 left-0 w-1"
                      ></div>
                      <div
                        class="py-1 font-FourthHead text-subParaFont lg:text-paraFont ml-2 px-2 border border-black rounded-md flex justify-between"
                      >
                        <p class="font-Paragraph text-minParaFont">
                          {item}
                        </p>
                        {#if $applicationData.approvedBankForSelectedByUser.length > 1}
                          <button
                            type="button"
                            on:click={() => {
                              $applicationData.approvedBankForSelectedByUser.splice(
                                i,
                                1
                              ),
                                ($applicationData.approvedBankForSelectedByUser =
                                  [
                                    ...$applicationData.approvedBankForSelectedByUser,
                                  ]);
                            }}
                            ><i class="fa-solid fa-trash text-btnBg"></i>
                          </button>
                        {/if}
                      </div>
                    {/each}
                  </div>
                {/if}
              {/if}
              {#if ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "Yes") || ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "No")}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      Select the lender from where seller's loan is running.
                    </p>
                  </div>

                  <div class="flex w-full gap-3 justify-between">
                    <select
                      name="banks"
                      bind:value={$applicationData.selectSingleBank}
                      id=""
                       class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    >
                      {#each Banks as bank}
                        <option value={bank}>{bank}</option>
                      {/each}
                    </select>
                  </div>
                </div>
              {/if}
              {#if $applicationData.approvedBankForSelectedByUser.length > 0 && $applicationData.ifSellerOnLoan == "Yes" && (($applicationData.ifPropertyRegistered == "No" && $applicationData.selectSingleBank != "Select bank name") || $applicationData.ifPropertyRegistered == "Yes")}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      What is the foreclosure Amount?
                    </p>
                    <p class="font-Paragraph text-minParaFont">
                      This Amount will be paid to the seller's Bank.
                    </p>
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
                        placeholder="Property market value"
                        class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                        bind:value={$applicationData.foreclosureAmount}
                        on:input={() => {
                          if (
                            $applicationData.foreclosureAmount >
                            maxForClosureAmount
                          ) {
                            $applicationData.foreclosureAmount = 0;
                          }
                          $applicationData.ifSellerNri = " ";
                        }}
                      />
                    </div>
                  </div>

                  {#if $applicationData.foreclosureAmount}
                    <span class="font-Paragraph text-minParaFont pl-[3rem]"
                      >{toWords.convert(
                        $applicationData.foreclosureAmount
                      )}</span
                    >
                  {/if}
                  {#if $applicationData.foreclosureAmount <= minForClosureAmount}
                    <div
                      class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                      ></div>

                      <p class="font-Paragraph text-minParaFont">
                        <span
                          class="font-HeadingBold text-mbSubHead leading-[1.2rem]"
                          >IMPORTANT Information !!
                        </span><br />
                        Any amount less than 5 lakhs should be paid through self-funding.
                        Lenders typically prefer to repay the foreclosure amount
                        directly to the seller's bank if it is 5 lakhs or more. You
                        can check with your lender to see if they are willing to
                        foreclose a lesser amount.
                      </p>

                      <br />
                    </div>
                  {/if}
                </div>
              {/if}
            {/if}
            {#if ($applicationData.foreclosureAmount >= minForClosureAmount || $applicationData.selectSingleBank != "Select bank name" || $applicationData.approvedBankForSelectedByUser.length > 0 || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifPropertyRegistered == "Yes")) && $applicationData.ifSellerOnLoan}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    If seller / any of the seller's is NRI?
                  </p>
                </div>

                <div
                  class="flex md:w-full font-Paragraph text-minParaFont md:text-subParaFont flex-col md:flex-row justify-between gap-2 md:gap-4 cursor-pointer"
                >
                  <Radio
                    groupName={"issellerNri"}
                    groupValue="Yes"
                    groupId={"issellerNriYes"}
                    bind:groupVal={$applicationData.ifSellerNri}
                  />
                  <Radio
                    groupName={"issellerNri"}
                    groupValue="No"
                    groupId={"issellerNriNo"}
                    bind:groupVal={$applicationData.ifSellerNri}
                  />
                </div>
              </div>

              {#if $applicationData.ifSellerNri == "Yes"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>

                  <p class="font-Paragraph text-minParaFont">
                    <span
                      class="font-HeadingBold text-mbSubHead leading-[1.2rem]"
                      >IMPORTANT Information !!
                    </span><br />
                    If seller(s) or any of the property sellers are NRIs (Non-Resident
                    Indians), it's important to know that approximately 30% of the
                    sale amount will be deducted as tax (TDS) according to Income
                    Tax regulations. However, this deduction will specifically apply
                    to the NRI seller's portion, not to the share of the other sellers.
                    As the buyer, it's your responsibility to ensure this deduction
                    is made and submitted to government immediately. <br />If
                    there are multiple sellers, your lender will distribute the
                    loan amount equally among them, but the TDS will be deducted
                    from the NRI seller's share only. If seller(s) or any of the
                    property sellers are NRIs (Non-Resident Indians), it's
                    important to know that approximately 30% of the sale amount
                    will be deducted as tax (TDS) according to Income Tax
                    regulations. However, this deduction will specifically apply
                    to the NRI seller's portion, not to the share of the other
                    sellers. As the buyer, it's your responsibility to ensure
                    this deduction is made and submitted to government
                    immediately. <br />If there are multiple sellers, your
                    lender will distribute the loan amount equally among them,
                    but the TDS will be deducted from the NRI seller's share
                    only.
                  </p>

                  <br />
                </div>
              {/if}
            {/if}
          {/if}
        </div>
        <div>
          {#if $applicationData.purchaseType == "Direct Sale" && (($applicationData.purchasedFrom == "Authority" && $applicationData.cityAuthority) || ($applicationData.purchasedFrom == "Builder" && $applicationData.approvedBankForSelectedByUser.length > 0 && $applicationData.fullNameOfBuilder))}
            <NavigationButton bind:loaderValue />
          {:else if $applicationData.purchaseType == "Resale" && (($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri) || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri))}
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
                  on:click={() => {
                    history.back();
                  }}>Back</button
                >

                
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </section>
{:else}
  <div class="flex flex-col items-center justify-center h-screen">
    <Loader />
  </div>
{/if}

<style>
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    margin: 0;
  }
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }
  
</style>
