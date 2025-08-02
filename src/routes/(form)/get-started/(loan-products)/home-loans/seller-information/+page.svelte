<script lang="ts">
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { bankData } from "$lib/data/classificationWiseBankData";
  import Loader from "$lib/components/Loader.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import BankSelection from "$lib/components/BankSelection.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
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
  const minForClosureAmount = 200000;
  const maxForClosureAmount = 50000000;
  if (!$applicationData.approvedBankForSelectedByUser) {
    $applicationData.approvedBankForSelectedByUser = [];
  }

  $: {
    if ($applicationData.foreclosureAmount > maxForClosureAmount) {
      $applicationData.foreclosureAmount = maxForClosureAmount;
    }

    if ($applicationData.ifSellerOnLoan == "No") {
      delete $applicationData.foreclosureAmount;
    }

    if (
      $applicationData.unauthorizedPurchaseType == "In Resale" ||
      $applicationData.purchaseType == "Resale"
    ) {
      delete $applicationData.fullNameOfBuilder;
      delete $applicationData.purchasedFrom;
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
          <div class="flex flex-col gap-2 flex-start w-full">
            {#if $applicationData.purchaseType == "Direct Sale"}
              <h3 class="font-FirstHead text-title">
                <!-- A few details from seller -->
                {$_("home-loan.seller-information.title")}
              </h3>

              <div class="flex flex-col gap-4 mt-[1rem] md:mt-[2rem] item">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    <!-- From where the property is being purchased ? -->
                    {$_("home-loan.seller-information.being_purchased")}
                  </p>
                </div>

                <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                  <Radio
                    groupName="PurchasedFrom"
                    showValue={$_(
                      "home-loan.seller-information.purchased_from_builder"
                    )}
                    groupValue="Builder"
                    groupId="FromBuilder"
                    bind:groupVal={$applicationData.purchasedFrom}
                    onClick={() => {
                      $applicationData.approvedBankForSelectedByUser = [];
                      delete $applicationData.cityAuthority;
                      delete $applicationData.fullNameOfBuilder;
                      $applicationData.selectBank = "Select bank name";
                    }}
                  />
                  <Radio
                    groupName="PurchesedFrom"
                    showValue={$_(
                      "home-loan.seller-information.purchased_from_authority"
                    )}
                    groupValue="Authority"
                    groupId="FromAuthority"
                    bind:groupVal={$applicationData.purchasedFrom}
                    onClick={() => {
                      $applicationData.approvedBankForSelectedByUser = [];
                      delete $applicationData.cityAuthority;
                      delete $applicationData.fullNameOfBuilder;
                      $applicationData.selectBank = "Select bank name";
                    }}
                  />
                </div>
              </div>

              {#if $applicationData.purchasedFrom == "Authority"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- Enter the name of authority. -->
                      {$_("home-loan.seller-information.authority_name")}
                    </p>
                  </div>

                  <div class="w-full">
                    <input
                      type="text"
                      name=""
                      id="area"
                      placeholder="Enter the name of authority "
                      class="outline-none border font-Paragraph text-subPara w-full flex border-iconColor p-[0.7rem] rounded-md focus:ring-2 ring-btnBg"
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
                    <p class="font-FourthHead text-subPara">
                      <!-- Enter the name of builder. -->
                      {$_("home-loan.seller-information.builder_name")}
                    </p>
                  </div>

                  <div class="w-full">
                    <input
                      type="text"
                      name=""
                      id="area"
                      placeholder="Enter the full name "
                      class="outline-none border font-Paragraph text-subPara w-full flex bg-white border-iconColor p-[0.7rem] rounded-md focus:ring-2 ring-btnBg"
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
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- Please select lenders, from where project is approved. -->
                      {$_("home-loan.seller-information.select_lenders")}
                    </p>

                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        <!-- We will show offers from all the banks/lenders, but final
                      approval depends on whether the project is approved by the
                      respective bank/lender. We recommend checking with the
                      builder or your property broker, as the approved lenders
                      list frequently changes. -->
                        {$_("home-loan.seller-information.select_lenders_desc")}
                      </p>
                    </div>
                  </div>

                  <div class="">
                    <BankSelection
                      bind:selectedBank={
                        $applicationData.approvedBankForSelectedByUser
                      }
                      filteredBank="AllBanks"
                    />
                  </div>
                </div>
              {/if}
            {:else if $applicationData.purchaseType == "Resale" || $applicationData.unauthorizedPurchaseType == "In Resale"}
              <div>
                <h3 class="font-FirstHead text-title">
                  <!-- A few details from seller -->
                  {$_("home-loan.seller-information.title")}
                </h3>
              </div>

              <div class="flex flex-col gap-4 mt-[1rem] md:mt-[2rem] item">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    <!-- Please specify if the property is on loan? -->
                    {$_("home-loan.seller-information.is_property_on_loan")}
                  </p>

                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      <!-- You'll have to ensure if the seller has an existing loan
                      on the property you're buying, as it can affect your loan
                      options. You may need to use the seller's bank for the
                      loan or have the seller transfer the balance to your
                      chosen bank, which could lead to complications in getting
                      the best terms. -->
                      {$_("home-loan.seller-information.property_on_loan_desc")}
                    </p>
                  </div>
                </div>

                <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                  <Radio
                    groupName={"ifSellerOnLoan"}
                    showValue={$_("home-loan.seller-information.yes_on_loan")}
                    groupValue="Yes"
                    groupId={"ifSellerOnLoanYes"}
                    bind:groupVal={$applicationData.ifSellerOnLoan}
                    onClick={() => {
                      ($applicationData.approvedBankForSelectedByUser = []),
                        ($applicationData.selectSingleBank =
                          "Select bank name"),
                        delete $applicationData.foreclosureAmount,
                        ($applicationData.ifSellerNri = "");
                    }}
                  />
                  <Radio
                    groupName={"ifSellerOnLoan"}
                    showValue={$_("home-loan.seller-information.not_on_loan")}
                    groupValue="No"
                    groupId={"ifSellerOnLoanNo"}
                    bind:groupVal={$applicationData.ifSellerOnLoan}
                    onClick={() => {
                      ($applicationData.approvedBankForSelectedByUser = []),
                        ($applicationData.selectSingleBank =
                          "Select bank name"),
                        delete $applicationData.foreclosureAmount,
                        ($applicationData.ifSellerNri = "");
                    }}
                  />
                </div>
              </div>

              {#if ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "Yes") || ($applicationData.ifPropertyRegistered == "No" && $applicationData.ifSellerOnLoan == "Yes") || ($applicationData.ifPropertyRegistered == "No" && $applicationData.ifSellerOnLoan == "No")}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- Please select <span class="font-bold">all </span>the
                      lenders, from where project is approved. -->
                      {@html $_(
                        "home-loan.seller-information.lenders_from_approved_project"
                      )}
                    </p>

                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        <!-- If any of approved <span class=" font-bold"
                      >banks aren’t listed here
                    </span>, we're really sorry — we currently don’t have enough
                    data to provide accurate loan or affordability details for
                    those lenders. As a result,
                    <span class=" font-bold">we're unable to proceed</span> further
                    with the calculation at this time. -->
                        {@html $_(
                          "home-loan.seller-information.unable_to_proceed"
                        )}
                      </p>
                      <div class=" absolute -left-[2.2rem]">
                        <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                      </div>
                    </div>
                  </div>

                  <div class="">
                    <BankSelection
                      bind:selectedBank={
                        $applicationData.approvedBankForSelectedByUser
                      }
                      filteredBank="AllBanks"
                    />
                  </div>
                </div>

                {#if ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "Yes") || ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "No")}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        <!-- Select the lender from where seller's loan is running. -->
                        {$_(
                          "home-loan.seller-information.lender_from_sellers_loan"
                        )}
                      </p>
                    </div>

                    <div class="flex w-full gap-3 justify-between">
                      <select
                        name="banks"
                        bind:value={$applicationData.selectSingleBank}
                        id=""
                        class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      >
                        <!-- {#each bankData as item}
                        {#if $applicationData.asPerMap == "No" || $applicationData.approvedByAuthority == "No"}
                          {#if item.Classification == "NBFC" || item.Classification == "firstIndex"}
                            <option value={item.Name}>{item.Name}</option>
                          {/if}
                        {:else}
                          <option value={item.Name}>{item.Name}</option>
                        {/if}
                      {/each} -->
                        {#each bankData as item}
                          <option value={item.Name}>{item.Name}</option>
                        {/each}
                      </select>
                    </div>
                  </div>
                {/if}
                {#if $applicationData.selectSingleBank == "Other"}
                  <div
                    class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                  >
                    <div
                      class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                    ></div>

                    <p class="font-Paragraph text-leastPara">
                      <!-- We regret to inform you that we are unable to process you
                    request, as our services are currently exclusive to this
                    bank. -->
                      {$_("home-loan.seller-information.regret_msg")}
                    </p>
                  </div>
                {/if}

                {#if $applicationData.ifSellerOnLoan == "Yes" && $applicationData.selectSingleBank != "Select bank name" && $applicationData.selectSingleBank != "Other"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                        <!-- What is the foreclosure Amount? -->
                        {$_("home-loan.seller-information.foreclosure_amt")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                          <!-- This Amount will be paid to the seller's Bank. -->
                          {$_(
                            "home-loan.seller-information.foreclosure_amt_desc"
                          )}
                        </p>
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
                          id="foreclosureAmt"
                          placeholder="Enter the amount"
                          class="border outline-none font-Paragraph text-subPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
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
                      <span class="font-Paragraph text-leastPara pl-[3rem]"
                        >{toWords.convert(
                          $applicationData.foreclosureAmount
                        )}</span
                      >
                    {/if}
                    {#if $applicationData.foreclosureAmount <= minForClosureAmount}
                      <div
                        class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-2"
                      >
                        <div
                          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                        ></div>
                        <div>
                          <p class="font-Paragraph text-leastPara italic">
                            <!-- Any amount less than 2 lakhs should be paid through
                            self-funding. Lenders typically prefer to repay the
                            foreclosure amount directly to the seller's bank if
                            it is 2 lakhs or more. You can check with your
                            lender to see if they are willing to foreclose a
                            lesser amount. -->
                            {$_("home-loan.seller-information.amt_to_be_paid")}
                          </p>
                        </div>
                      </div>
                    {/if}
                  </div>
                {/if}
              {/if}

              {#if ($applicationData.foreclosureAmount >= minForClosureAmount || ($applicationData.selectSingleBank != "Select bank name" && $applicationData.selectSingleBank != "Other") || $applicationData.approvedBankForSelectedByUser.length > 0 || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifPropertyRegistered == "Yes")) && $applicationData.ifSellerOnLoan}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                      <!-- If seller / any of the seller's is NRI? -->
                      {$_("home-loan.seller-information.is_seller_nri")}
                    </p>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName={"issellerNri"}
                      showValue={$_("home-loan.seller-information.yes_nri")}
                      groupValue="Yes"
                      groupId={"issellerNriYes"}
                      bind:groupVal={$applicationData.ifSellerNri}
                    />
                    <Radio
                      groupName={"issellerNri"}
                      showValue={$_("home-loan.seller-information.not_nri")}
                      groupValue="No"
                      groupId={"issellerNriNo"}
                      bind:groupVal={$applicationData.ifSellerNri}
                    />
                  </div>
                </div>

                <!-- {#if $applicationData.ifSellerNri == "Yes"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-2"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>
                  <div>
                    <p class="font-Paragraph text-minParaFont italic">
                      If seller(s) or any of the property sellers are NRIs
                      (Non-Resident Indians), it's important to know that
                      approximately 20% or 30% of the sale consideration value
                      will be deducted as tax (TDS) according to Income Tax
                      regulations (section 195). However, this deduction will
                      specifically apply to the NRI seller's portion, not to the
                      share of the other sellers. As the buyer, it's your
                      responsibility to ensure this deduction is made and
                      submitted to government immediately. <br />If there are
                      multiple sellers, your lender will distribute the loan
                      amount equally among them.
                    </p>
                  </div>
                </div>
              {/if}

              {#if $applicationData.ifSellerNri == "No"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-2"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>
                  <div>
                    <p class="font-Paragraph text-minParaFont italic">
                      1% TDS is applicable if sale consideration value is equal
                      to or more than 50 Lakh.
                      <br />
                      If there are multiple sellers, your lender will distribute
                      the loan amount equally among them.
                    </p>
                  </div>
                </div>
              {/if} -->
              {/if}
            {/if}
            {#if ($applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No") && $applicationData.unauthorizedPurchaseType == "Direct From Builder"}
              <div>
                <h3 class="font-FirstHead text-title">
                  <!-- A few details from seller -->
                  {$_("home-loan.seller-information.title")}
                </h3>
              </div>
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    <!-- Please select <span class="font-bold">all </span>the
                      lenders, from where project is approved. -->
                    {@html $_(
                      "home-loan.seller-information.lenders_from_approved_project"
                    )}
                  </p>

                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      <!-- If any of approved <span class=" font-bold"
                      >banks aren’t listed here
                    </span>, we're really sorry — we currently don’t have enough
                    data to provide accurate loan or affordability details for
                    those lenders. As a result,
                    <span class=" font-bold">we're unable to proceed</span> further
                    with the calculation at this time. -->
                      {@html $_(
                        "home-loan.seller-information.unable_to_proceed"
                      )}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>

                <div class="">
                  <BankSelection
                    bind:selectedBank={
                      $applicationData.approvedBankForSelectedByUser
                    }
                    filteredBank="AllBanks"
                  />
                </div>
              </div>
            {/if}
          </div>

          <!-- btn  -->
          <div>
            {#if $applicationData.purchaseType == "Direct Sale" && (($applicationData.purchasedFrom == "Authority" && $applicationData.cityAuthority) || ($applicationData.purchasedFrom == "Builder" && $applicationData.approvedBankForSelectedByUser.length > 0 && $applicationData.fullNameOfBuilder))}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.purchaseType == "Resale" && (($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri) || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri))}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.unauthorizedPurchaseType == "Direct From Builder" && $applicationData.approvedBankForSelectedByUser.length > 0}
              <NavigationButton bind:loaderValue />
            {:else if $applicationData.unauthorizedPurchaseType == "In Resale" && (($applicationData.ifSellerOnLoan == "Yes" && $applicationData.foreclosureAmount > 0) || $applicationData.ifSellerOnLoan == "No") && ($applicationData.ifSellerNri == "Yes" || $applicationData.ifSellerNri == "No")}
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
                    >showValue={$_("back_btn")}</button
                  >
                </div>
              </div>
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <!-- Above mobile Screen -->

      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>

        <div class="flex flex-col gap-2 flex-start w-full">
          {#if $applicationData.purchaseType == "Direct Sale"}
            <h3 class="font-FirstHead text-minSubHead md:text-headFont">
              <!-- A few details from seller -->
              {$_("home-loan.seller-information.title")}
            </h3>

            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem] item">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- From where the property is being purchased ? -->
                  {$_("home-loan.seller-information.being_purchased")}
                </p>
              </div>

              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="PurchasedFrom"
                  showValue={$_(
                    "home-loan.seller-information.purchased_from_builder"
                  )}
                  groupValue="Builder"
                  groupId="FromBuilder"
                  bind:groupVal={$applicationData.purchasedFrom}
                  onClick={() => {
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.cityAuthority;
                    delete $applicationData.fullNameOfBuilder;
                    $applicationData.selectBank = "Select bank name";
                  }}
                />
                <Radio
                  groupName="PurchesedFrom"
                  showValue={$_(
                    "home-loan.seller-information.purchased_from_authority"
                  )}
                  groupValue="Authority"
                  groupId="FromAuthority"
                  bind:groupVal={$applicationData.purchasedFrom}
                  onClick={() => {
                    $applicationData.approvedBankForSelectedByUser = [];
                    delete $applicationData.cityAuthority;
                    delete $applicationData.fullNameOfBuilder;
                    $applicationData.selectBank = "Select bank name";
                  }}
                />
              </div>
            </div>

            {#if $applicationData.purchasedFrom == "Authority"}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- Enter the name of authority. -->
                    {$_("home-loan.seller-information.authority_name")}
                  </p>
                </div>

                <div class="w-full">
                  <input
                    type="text"
                    name=""
                    id="area"
                    placeholder="Enter the name of authority "
                    class="outline-none border font-Paragraph text-minParaFont md:text-subParaFont w-full flex border-iconColor p-[0.7rem] rounded-md focus:ring-2 ring-btnBg"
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
                    <!-- Enter the name of builder. -->
                    {$_("home-loan.seller-information.builder_name")}
                  </p>
                </div>

                <div class="w-full">
                  <input
                    type="text"
                    name=""
                    id="area"
                    placeholder="Enter the full name "
                    class="outline-none border font-Paragraph text-minParaFont md:text-subParaFont w-full flex bg-white border-iconColor p-[0.7rem] rounded-md focus:ring-2 ring-btnBg"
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
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- Please select lenders, from where project is approved. -->
                    {$_("home-loan.seller-information.select_lenders")}
                  </p>

                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                      <!-- We will show offers from all the banks/lenders, but final
                      approval depends on whether the project is approved by the
                      respective bank/lender. We recommend checking with the
                      builder or your property broker, as the approved lenders
                      list frequently changes. -->
                      {$_("home-loan.seller-information.select_lenders_desc")}
                    </p>
                  </div>
                </div>

                <div class="">
                  <BankSelection
                    bind:selectedBank={
                      $applicationData.approvedBankForSelectedByUser
                    }
                    filteredBank="AllBanks"
                  />
                </div>
              </div>
            {/if}
          {:else if $applicationData.purchaseType == "Resale" || $applicationData.unauthorizedPurchaseType == "In Resale"}
            <div>
              <h3 class="font-FirstHead text-minSubHead md:text-headFont">
                <!-- A few details from seller -->
                {$_("home-loan.seller-information.title")}
              </h3>
            </div>

            <div class="flex flex-col gap-4 mt-2 md:mt-[2rem] item">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Please specify if the property is on loan? -->
                  {$_("home-loan.seller-information.is_property_on_loan")}
                </p>

                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- You'll have to ensure if the seller has an existing loan
                      on the property you're buying, as it can affect your loan
                      options. You may need to use the seller's bank for the
                      loan or have the seller transfer the balance to your
                      chosen bank, which could lead to complications in getting
                      the best terms. -->
                    {$_("home-loan.seller-information.property_on_loan_desc")}
                  </p>
                </div>
              </div>

              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName={"ifSellerOnLoan"}
                  showValue={$_("home-loan.seller-information.yes_on_loan")}
                  groupValue="Yes"
                  groupId={"ifSellerOnLoanYes"}
                  bind:groupVal={$applicationData.ifSellerOnLoan}
                  onClick={() => {
                    ($applicationData.approvedBankForSelectedByUser = []),
                      ($applicationData.selectSingleBank = "Select bank name"),
                      delete $applicationData.foreclosureAmount,
                      ($applicationData.ifSellerNri = "");
                  }}
                />
                <Radio
                  groupName={"ifSellerOnLoan"}
                  showValue={$_("home-loan.seller-information.not_on_loan")}
                  groupValue="No"
                  groupId={"ifSellerOnLoanNo"}
                  bind:groupVal={$applicationData.ifSellerOnLoan}
                  onClick={() => {
                    ($applicationData.approvedBankForSelectedByUser = []),
                      ($applicationData.selectSingleBank = "Select bank name"),
                      delete $applicationData.foreclosureAmount,
                      ($applicationData.ifSellerNri = "");
                  }}
                />
              </div>
            </div>

            {#if ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "Yes") || ($applicationData.ifPropertyRegistered == "No" && $applicationData.ifSellerOnLoan == "Yes") || ($applicationData.ifPropertyRegistered == "No" && $applicationData.ifSellerOnLoan == "No")}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- Please select <span class="font-bold">all </span>the
                      lenders, from where project is approved. -->
                    {@html $_(
                      "home-loan.seller-information.lenders_from_approved_project"
                    )}
                  </p>

                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                      <!-- If any of approved <span class=" font-bold"
                      >banks aren’t listed here
                    </span>, we're really sorry — we currently don’t have enough
                    data to provide accurate loan or affordability details for
                    those lenders. As a result,
                    <span class=" font-bold">we're unable to proceed</span> further
                    with the calculation at this time. -->
                      {@html $_(
                        "home-loan.seller-information.unable_to_proceed"
                      )}
                    </p>
                    <div class=" absolute -left-[2.2rem]">
                      <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                    </div>
                  </div>
                </div>

                <div class="">
                  <BankSelection
                    bind:selectedBank={
                      $applicationData.approvedBankForSelectedByUser
                    }
                    filteredBank="AllBanks"
                  />
                </div>
              </div>

              {#if ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "Yes") || ($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifPropertyRegistered == "No")}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- Select the lender from where seller's loan is running. -->
                      {$_(
                        "home-loan.seller-information.lender_from_sellers_loan"
                      )}
                    </p>
                  </div>

                  <div class="flex w-full gap-3 justify-between">
                    <select
                      name="banks"
                      bind:value={$applicationData.selectSingleBank}
                      id=""
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    >
                      <!-- {#each bankData as item}
                        {#if $applicationData.asPerMap == "No" || $applicationData.approvedByAuthority == "No"}
                          {#if item.Classification == "NBFC" || item.Classification == "firstIndex"}
                            <option value={item.Name}>{item.Name}</option>
                          {/if}
                        {:else}
                          <option value={item.Name}>{item.Name}</option>
                        {/if}
                      {/each} -->
                      {#each bankData as item}
                        <option value={item.Name}>{item.Name}</option>
                      {/each}
                    </select>
                  </div>
                </div>
              {/if}
              {#if $applicationData.selectSingleBank == "Other"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>

                  <p class="font-Paragraph text-minParaFont">
                    <!-- We regret to inform you that we are unable to process you
                    request, as our services are currently exclusive to this
                    bank. -->
                    {$_("home-loan.seller-information.regret_msg")}
                  </p>
                </div>
              {/if}

              {#if $applicationData.ifSellerOnLoan == "Yes" && $applicationData.selectSingleBank != "Select bank name" && $applicationData.selectSingleBank != "Other"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                      <!-- What is the foreclosure Amount? -->
                      {$_("home-loan.seller-information.foreclosure_amt")}
                    </p>
                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-minParaFont italic">
                        <!-- This Amount will be paid to the seller's Bank. -->
                        {$_(
                          "home-loan.seller-information.foreclosure_amt_desc"
                        )}
                      </p>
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
                        id="foreclosureAmt"
                        placeholder="Enter the amount"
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
                      class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-2"
                    >
                      <div
                        class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                      ></div>
                      <div>
                        <p class="font-Paragraph text-minParaFont italic">
                          <!-- Any amount less than 2 lakhs should be paid through
                            self-funding. Lenders typically prefer to repay the
                            foreclosure amount directly to the seller's bank if
                            it is 2 lakhs or more. You can check with your
                            lender to see if they are willing to foreclose a
                            lesser amount. -->
                          {$_("home-loan.seller-information.amt_to_be_paid")}
                        </p>
                      </div>
                    </div>
                  {/if}
                </div>
              {/if}
            {/if}

            {#if ($applicationData.foreclosureAmount >= minForClosureAmount || ($applicationData.selectSingleBank != "Select bank name" && $applicationData.selectSingleBank != "Other") || $applicationData.approvedBankForSelectedByUser.length > 0 || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifPropertyRegistered == "Yes")) && $applicationData.ifSellerOnLoan}
              <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    <!-- If seller / any of the seller's is NRI? -->
                    {$_("home-loan.seller-information.is_seller_nri")}
                  </p>
                </div>

                <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                  <Radio
                    groupName={"issellerNri"}
                    showValue={$_("home-loan.seller-information.yes_nri")}
                    groupValue="Yes"
                    groupId={"issellerNriYes"}
                    bind:groupVal={$applicationData.ifSellerNri}
                  />
                  <Radio
                    groupName={"issellerNri"}
                    showValue={$_("home-loan.seller-information.not_nri")}
                    groupValue="No"
                    groupId={"issellerNriNo"}
                    bind:groupVal={$applicationData.ifSellerNri}
                  />
                </div>
              </div>

              <!-- {#if $applicationData.ifSellerNri == "Yes"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-2"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>
                  <div>
                    <p class="font-Paragraph text-minParaFont italic">
                      If seller(s) or any of the property sellers are NRIs
                      (Non-Resident Indians), it's important to know that
                      approximately 20% or 30% of the sale consideration value
                      will be deducted as tax (TDS) according to Income Tax
                      regulations (section 195). However, this deduction will
                      specifically apply to the NRI seller's portion, not to the
                      share of the other sellers. As the buyer, it's your
                      responsibility to ensure this deduction is made and
                      submitted to government immediately. <br />If there are
                      multiple sellers, your lender will distribute the loan
                      amount equally among them.
                    </p>
                  </div>
                </div>
              {/if}

              {#if $applicationData.ifSellerNri == "No"}
                <div
                  class="border border-iconColor rounded-md p-[0.7rem] w-full relative mt-2"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                  ></div>
                  <div>
                    <p class="font-Paragraph text-minParaFont italic">
                      1% TDS is applicable if sale consideration value is equal
                      to or more than 50 Lakh.
                      <br />
                      If there are multiple sellers, your lender will distribute
                      the loan amount equally among them.
                    </p>
                  </div>
                </div>
              {/if} -->
            {/if}
          {/if}
          {#if ($applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No") && $applicationData.unauthorizedPurchaseType == "Direct From Builder"}
            <div>
              <h3 class="font-FirstHead text-minSubHead md:text-headFont">
                <!-- A few details from seller -->
                {$_("home-loan.seller-information.title")}
              </h3>
            </div>
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  <!-- Please select <span class="font-bold">all </span>the
                      lenders, from where project is approved. -->
                  {@html $_(
                    "home-loan.seller-information.lenders_from_approved_project"
                  )}
                </p>

                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    <!-- If any of approved <span class=" font-bold"
                      >banks aren’t listed here
                    </span>, we're really sorry — we currently don’t have enough
                    data to provide accurate loan or affordability details for
                    those lenders. As a result,
                    <span class=" font-bold">we're unable to proceed</span> further
                    with the calculation at this time. -->
                    {@html $_("home-loan.seller-information.unable_to_proceed")}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>

              <div class="">
                <BankSelection
                  bind:selectedBank={
                    $applicationData.approvedBankForSelectedByUser
                  }
                  filteredBank="AllBanks"
                />
              </div>
            </div>
          {/if}
        </div>

        <!-- btn  -->
        <div>
          {#if $applicationData.purchaseType == "Direct Sale" && (($applicationData.purchasedFrom == "Authority" && $applicationData.cityAuthority) || ($applicationData.purchasedFrom == "Builder" && $applicationData.approvedBankForSelectedByUser.length > 0 && $applicationData.fullNameOfBuilder))}
            <NavigationButton bind:loaderValue />
          {:else if $applicationData.purchaseType == "Resale" && (($applicationData.ifSellerOnLoan == "Yes" && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri) || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri))}
            <NavigationButton bind:loaderValue />
          {:else if $applicationData.unauthorizedPurchaseType == "Direct From Builder" && $applicationData.approvedBankForSelectedByUser.length > 0}
            <NavigationButton bind:loaderValue />
          {:else if $applicationData.unauthorizedPurchaseType == "In Resale" && (($applicationData.ifSellerOnLoan == "Yes" && $applicationData.foreclosureAmount > 0) || $applicationData.ifSellerOnLoan == "No") && ($applicationData.ifSellerNri == "Yes" || $applicationData.ifSellerNri == "No")}
            <NavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full pb-[1.5rem] justify-between gap-4">
              <div
                class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={() => history.back()}>{$_("back_btn")}</button
                >
              </div>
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

  select::-ms-expand {
    display: none;
  }

  @media only screen and (max-device-width: 480px) {
    select {
      border: 1px solid #ccc;
      border-radius: 5px;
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
