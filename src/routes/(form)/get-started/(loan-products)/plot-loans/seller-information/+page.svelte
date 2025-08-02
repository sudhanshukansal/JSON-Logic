<script lang="ts">
  import PlotNavigationButton from "$lib/components/PlotNavigationButton.svelte";
  import Radio from "$lib/components/Radio.svelte";
  import { bankData } from "$lib/data/classificationWiseBankData";
  import Loader from "$lib/components/Loader.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import { ToWords } from "to-words";
  import BankSelection from "$lib/components/BankSelection.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import AlertModal from "$lib/components/AlertModal.svelte";
  import { _ } from "svelte-i18n";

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
              <h3
                class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
              >
                {$_("plot-loan.seller-information.title")}
              </h3>

              <div class="flex flex-col gap-4 mt-2 md:mt-[2rem] item">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                     {$_("plot-loan.seller-information.purchase_source_question")}
                  </p>
                </div>

                <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                  <Radio
                    groupName="PurchasedFrom"
                    groupValue="Builder"
                     showValue = {$_("plot-loan.seller-information.purchase_source_option_builder")}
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
                    groupValue="Authority"
                      showValue =  {$_("plot-loan.seller-information.purchase_source_option_authority")}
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
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.seller-information.authority_name_question")}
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
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                      {$_("plot-loan.seller-information.builder_name_question")}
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
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                       {$_("plot-loan.seller-information.approved_lenders_question_builder")}
                    </p>

                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                       {$_("plot-loan.seller-information.approved_lenders_description_builder")}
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
                 {$_("plot-loan.seller-information.title")}
                </h3>
              </div>

              <div class="flex flex-col gap-4 mt-2">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {$_("plot-loan.seller-information.seller_loan_question")}
                  </p>

                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                       {$_("plot-loan.seller-information.seller_loan_description")}
                    </p>
                  </div>
                </div>

                <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                  <Radio
                    groupName={"ifSellerOnLoan"}
                    groupValue="Yes"
                     showValue =  {$_("plot-loan.seller-information.seller_loan_option_yes")}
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
                    groupValue="No"
                     showValue =  {$_("plot-loan.seller-information.seller_loan_option_no")}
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
                      {@html $_("plot-loan.seller-information.approved_lenders_question_resale")}
                    </p>

                    <div class="flex gap-2 relative">
                      <p class="font-Paragraph text-leastPara italic">
                        {@html $_("plot-loan.seller-information.approved_lenders_description_resale")}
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
                        {$_("plot-loan.seller-information.seller_lender_question")}
                      </p>
                    </div>

                    <div class="flex w-full gap-3 justify-between">
                      <select
                        name="banks"
                        bind:value={$applicationData.selectSingleBank}
                        id=""
                        class="w-full font-Paragraph text-leastPara border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                      >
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
                      {$_("plot-loan.seller-information.unlisted_bank_warning")}
                    </p>
                  </div>
                {/if}

                {#if $applicationData.ifSellerOnLoan == "Yes" && $applicationData.selectSingleBank != "Select bank name" && $applicationData.selectSingleBank != "Other"}
                  <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                    <div class="flex flex-col gap-2">
                      <p class="font-FourthHead text-subPara">
                       {$_("plot-loan.seller-information.foreclosure_amount_question")}
                      </p>
                      <div class="flex gap-2 relative">
                        <p class="font-Paragraph text-leastPara italic">
                         {$_("plot-loan.seller-information.foreclosure_amount_description")}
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
                          <p
                            class="font-Paragraph text-leastPara md:text-minParaFont italic"
                          >
                            {$_("plot-loan.seller-information.low_foreclosure_warning")}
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
                      {$_("plot-loan.seller-information.seller_nri_question")}
                    </p>
                  </div>

                  <div
                    class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer"
                  >
                    <Radio
                      groupName={"issellerNri"}
                      groupValue="Yes"
                       showValue =  {$_("plot-loan.seller-information.seller_nri_option_yes")}
                      groupId={"issellerNriYes"}
                      bind:groupVal={$applicationData.ifSellerNri}
                    />
                    <Radio
                      groupName={"issellerNri"}
                      groupValue="No"
                       showValue =  {$_("plot-loan.seller-information.seller_nri_option_no")}
                      groupId={"issellerNriNo"}
                      bind:groupVal={$applicationData.ifSellerNri}
                    />
                  </div>
                </div>
              {/if}
            {/if}
            {#if ($applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No") && $applicationData.unauthorizedPurchaseType == "Direct From Builder"}
              <div>
                <h3 class="font-FirstHead text-title">
                  {$_("plot-loan.seller-information.title")}
                </h3>
              </div>
              <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subPara">
                    {$_("plot-loan.seller-information.approved_lenders_question_builder")}
                  </p>

                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                      {@html $_("plot-loan.seller-information.approved_lenders_description_resale")}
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
              <PlotNavigationButton bind:loaderValue />
            {:else if $applicationData.purchaseType == "Resale" && (($applicationData.ifSellerOnLoan == "Yes" && $applicationData.approvedBankForSelectedByUser.length > 0 && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri) || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri))}
              <PlotNavigationButton bind:loaderValue />
            {:else}
              <div
                class="flex flex-row w-full py-[1.5rem] justify-between gap-4"
              >
                <button
                  type="button"
                  id="backBtn"
                  class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                  on:click={() => history.back()}>{$_("back_btn")}</button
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
        <div class="flex flex-col gap-2 flex-start w-full">
          {#if $applicationData.purchaseType == "Direct Sale"}
            <h3
              class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
            >
            {$_("plot-loan.seller-information.title")}
           
            </h3>

            <div class="flex flex-col gap-4 mt-[2rem] item">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara md:text-paraFont">
                   {$_("plot-loan.seller-information.purchase_source_question")}
                
                </p>
              </div>

              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="PurchasedFrom"
                  groupValue="Builder"
                  showValue = {$_("plot-loan.seller-information.purchase_source_option_builder")}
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
                  groupValue="Authority"
                  showValue =  {$_("plot-loan.seller-information.purchase_source_option_authority")}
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
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                     {$_("plot-loan.seller-information.authority_name_question")}
                   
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
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                     {$_("plot-loan.seller-information.builder_name_question")}
                   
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
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                     {$_("plot-loan.seller-information.approved_lenders_question_builder")}
                    
                  </p>

                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                     {$_("plot-loan.seller-information.approved_lenders_description_builder")}
                     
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
              <h3
                class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
              >
               {$_("plot-loan.seller-information.title")}
               
              </h3>
            </div>

            <div class="flex flex-col gap-4 mt-2 md:mt-[2rem] item">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara md:text-paraFont">
                   {$_("plot-loan.seller-information.seller_loan_question")}
                 
                </p>

                <div class="flex gap-2 relative">
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                   {$_("plot-loan.seller-information.seller_loan_description")}
                    
                  </p>
                </div>
              </div>

              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName={"ifSellerOnLoan"}
                  groupValue="Yes"
                  showValue =  {$_("plot-loan.seller-information.seller_loan_option_yes")}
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
                  groupValue="No"
                  showValue =  {$_("plot-loan.seller-information.seller_loan_option_no")}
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
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                     {@html $_("plot-loan.seller-information.approved_lenders_question_resale")}
                   
                  </p>

                  <div class="flex gap-2 relative">
                    <p
                      class="font-Paragraph text-leastPara md:text-minParaFont italic"
                    >
                     {@html $_("plot-loan.seller-information.approved_lenders_description_resale")}
                      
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
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                       {$_("plot-loan.seller-information.seller_lender_question")}
                     
                    </p>
                  </div>

                  <div class="flex w-full gap-3 justify-between">
                    <select
                      name="banks"
                      bind:value={$applicationData.selectSingleBank}
                      id=""
                      class="w-full font-Paragraph text-minParaFont md:text-subParaFont border focus:ring-2 outline-none border-iconColor p-[0.7rem] rounded-md focus:ring-btnBg bg-white relative z-10"
                    >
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
                     {$_("plot-loan.seller-information.unlisted_bank_warning")}
                   
                  </p>
                </div>
              {/if}

              {#if $applicationData.ifSellerOnLoan == "Yes" && $applicationData.selectSingleBank != "Select bank name" && $applicationData.selectSingleBank != "Other"}
                <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara md:text-paraFont">
                       {$_("plot-loan.seller-information.foreclosure_amount_question")}
                    
                    </p>
                    <div class="flex gap-2 relative">
                      <p
                        class="font-Paragraph text-leastPara md:text-minParaFont italic"
                      >
                       {$_("plot-loan.seller-information.foreclosure_amount_description")}
                       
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
                        <p
                          class="font-Paragraph text-leastPara md:text-minParaFont italic"
                        >
                         {$_("plot-loan.seller-information.low_foreclosure_warning")}
                         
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
                  <p class="font-FourthHead text-subPara md:text-paraFont">
                     {$_("plot-loan.seller-information.seller_nri_question")}
                   
                  </p>
                </div>

                <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                  <Radio
                    groupName={"issellerNri"}
                    groupValue="Yes"
                    showValue =  {$_("plot-loan.seller-information.seller_nri_option_yes")}
                    groupId={"issellerNriYes"}
                    bind:groupVal={$applicationData.ifSellerNri}
                  />
                  <Radio
                    groupName={"issellerNri"}
                    groupValue="No"
                    showValue =  {$_("plot-loan.seller-information.seller_nri_option_no")}
                    groupId={"issellerNriNo"}
                    bind:groupVal={$applicationData.ifSellerNri}
                  />
                </div>
              </div>
            {/if}
          {/if}
          {#if ($applicationData.approvedByAuthority == "No" || $applicationData.asPerMap == "No") && $applicationData.unauthorizedPurchaseType == "Direct From Builder"}
            <div>
              <h3
                class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]"
              >
               {$_("plot-loan.seller-information.title")}
                
              </h3>
            </div>
            <div class="flex flex-col gap-4 mt-[2rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara md:text-paraFont">
                   {$_("plot-loan.seller-information.approved_lenders_question_builder")}
                
                </p>

                <div class="flex gap-2 relative">
                  <p
                    class="font-Paragraph text-leastPara md:text-minParaFont italic"
                  >
                   {@html $_("plot-loan.seller-information.approved_lenders_description_resale")}
                   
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
            <PlotNavigationButton bind:loaderValue />
          {:else if $applicationData.purchaseType == "Resale" && (($applicationData.ifSellerOnLoan == "Yes" && $applicationData.approvedBankForSelectedByUser.length > 0 && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri) || ($applicationData.ifSellerOnLoan == "No" && $applicationData.ifSellerNri != " " && $applicationData.ifSellerNri))}
            <PlotNavigationButton bind:loaderValue />
          {:else}
            <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
              <button
                type="button"
                id="backBtn"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md back-button test"
                on:click={() => history.back()}>  {$_("back_btn")} </button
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
