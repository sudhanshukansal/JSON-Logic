<script lang="ts">
  import Radio from "$lib/components/Radio.svelte";
  import { fade } from "svelte/transition";
  import { applicationData, isMobile } from "$lib/store/stores";
  import PlotNavigationButton from "$lib/components/PlotNavigationButton.svelte";
  import { browser } from "$app/environment";
  import Loader from "$lib/components/Loader.svelte";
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

  
  if (browser) {
    delete $applicationData.gstRegistration,
      delete $applicationData.ITRAvailable,
      delete $applicationData.Form16Available,
      delete $applicationData.payslips;
  }

  //function for auto scroll the all another div
  if (!$applicationData.showRedMsg) {
    $applicationData.showRedMsg = [];
  }
  if (!$applicationData.showYellowMsg) {
    $applicationData.showYellowMsg = [];
  }
  $: {
    $applicationData.showRedMsg = [...new Set($applicationData.showRedMsg)];
    $applicationData.showYellowMsg = [
      ...new Set($applicationData.showYellowMsg),
    ];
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
        <div class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl">
          <FormLogo />
        </div>
        <div
          class="flex flex-col w-full lg:w-11/12 gap-2 px-4 pt-[1rem] justify-center"
        >
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-title"> {$_("plot-loan.selection.title")} </h3>
          </div>

          <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-subPara">
               {$_("plot-loan.selection.approved_by_authority_question")}
              </p>
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-leastPara italic">
                  {$_("plot-loan.selection.approved_by_authority_description")}
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="approvedByAuthority"
                groupValue="Yes"
                  showValue =   {$_("plot-loan.selection.approved_by_authority_option_yes")}
                groupId="approvedByAuthorityY"
                bind:groupVal={$applicationData.approvedByAuthority}
                onClick={() => {
                  delete $applicationData.ApplicantIsNRI;
                  if (
                    $applicationData.showYellowMsg.indexOf(
                      "approvedByAuthority"
                    ) !== -1
                  ) {
                    $applicationData.showYellowMsg.splice(
                      $applicationData.showYellowMsg.indexOf(
                        "approvedByAuthority"
                      ),
                      1
                    );
                  }

                  $applicationData.showYellowMsg = [
                    ...$applicationData.showYellowMsg,
                  ];
                }}
              />
              <Radio
                groupName="approvedByAuthority"
                groupValue="No"
                showValue =   {$_("plot-loan.selection.approved_by_authority_option_no")}
                groupId="approvedByAuthorityN"
                bind:groupVal={$applicationData.approvedByAuthority}
                onClick={() => {
                  $applicationData.showYellowMsg = [
                    ...$applicationData.showYellowMsg,
                    "approvedByAuthority",
                  ];
                  delete $applicationData.asPerMap;

                  if (
                    $applicationData.showYellowMsg.indexOf("asPerMap") !== -1
                  ) {
                    $applicationData.showYellowMsg.splice(
                      $applicationData.showYellowMsg.indexOf("asPerMap"),
                      1
                    );
                  }
                  $applicationData.showYellowMsg = [
                    ...$applicationData.showYellowMsg,
                  ];
                }}
              />
            </div>
          </div>

          {#if $applicationData.approvedByAuthority == "Yes" && ($applicationData.LoanType == "Plot + Construction Loan" || $applicationData.LoanType == "Construction Loan Only" || $applicationData.PlotLoanActivity == "Balance Transfer")}
            <div
              class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
              transition:fade={{ delay: 300, duration: 100 }}
            >
              <div class="flex flex-col gap-2 flex-start w-full">
                {#if $applicationData.LoanType == "Plot Loan Only"}
                  <p class="font-FourthHead text-subPara">
                    {$_("plot-loan.selection.as_per_map_question_plot_loan")}
                  </p>
                {:else}
                  <p class="font-FourthHead text-subPara">
                   {$_("plot-loan.selection.as_per_map_question_plot_loan")}
                  </p>
                {/if}
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-leastPara italic">
                    {$_("plot-loan.selection.as_per_map_description")}
                  </p>
                  <div class=" absolute -left-[2.2rem]">
                    <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                  </div>
                </div>
              </div>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="asPerMap"
                  groupValue="Yes"
                   showValue =   {$_("plot-loan.selection.as_per_map_option_yes")}
                  groupId="asPerMapY"
                  bind:groupVal={$applicationData.asPerMap}
                  onClick={() => {
                    if (
                      $applicationData.showYellowMsg.indexOf("asPerMap") !== -1
                    ) {
                      $applicationData.showYellowMsg.splice(
                        $applicationData.showYellowMsg.indexOf("asPerMap"),
                        1
                      );
                    }
                    $applicationData.showYellowMsg = [
                      ...$applicationData.showYellowMsg,
                    ];
                  }}
                />
                <Radio
                  groupName="asPerMap"
                  groupValue="No"
                  showValue =   {$_("plot-loan.selection.as_per_map_option_no")}
                  groupId="asPerMapN"
                  bind:groupVal={$applicationData.asPerMap}
                  onClick={() => {
                    $applicationData.showYellowMsg = [
                      ...$applicationData.showYellowMsg,
                      "asPerMap",
                    ];
                  }}
                />
              </div>
            </div>
          {/if}
          {#if ($applicationData.approvedByAuthority && $applicationData.LoanType != "Plot + Construction Loan" && $applicationData.LoanType != "Construction Loan Only" && $applicationData.PlotLoanActivity != "Balance Transfer") || (($applicationData.asPerMap || $applicationData.approvedByAuthority == "No") && ($applicationData.LoanType == "Plot + Construction Loan" || $applicationData.LoanType == "Construction Loan Only" || $applicationData.PlotLoanActivity == "Balance Transfer"))}
            {#if $applicationData.showYellowMsg.length > 0}
              <div
                class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>
                <ol class="">
                  {#if $applicationData.approvedByAuthority == "No" || ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "No")}
                    <li class="font-Paragraph text-leastPara italic">
                        {$_("plot-loan.selection.not_as_per_map_warning")}
                    </li>
                  {/if}
                </ol>
              </div>
            {/if}

            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <p class="font-FourthHead text-subPara">
                {$_("plot-loan.selection.applicant_is_nri_question")}
              </p>
              <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
                <Radio
                  groupName="ApplicantIsNRI"
                  groupValue="Yes"
                  showValue =   {$_("plot-loan.selection.approved_by_authority_option_yes")}
                  groupId="ApplicantIsNRIY"
                  bind:groupVal={$applicationData.ApplicantIsNRI}
                  onClick={() => {
                    $applicationData.UnstableCountries = "No";
                  }}
                />
                <Radio
                  groupName="ApplicantIsNRI"
                  groupValue="No"
                  groupId="ApplicantIsNRIN"
                    showValue =   {$_("plot-loan.selection.approved_by_authority_option_no")}
                  bind:groupVal={$applicationData.ApplicantIsNRI}
                  onClick={() => {
                    delete $applicationData.UnstableCountries;
                    if (
                      $applicationData.showRedMsg.indexOf(
                        "Being the resident of politically or socially unstable country."
                      ) !== -1
                    ) {
                      $applicationData.showRedMsg.splice(
                        $applicationData.showRedMsg.indexOf(
                          "Being the resident of politically or socially unstable country."
                        ),
                        1
                      );
                    }
                    $applicationData.showRedMsg = [
                      ...$applicationData.showRedMsg,
                    ];
                  }}
                />
              </div>
            </div>
          {/if}

          {#if (($applicationData.ApplicantIsNRI == "Yes" && $applicationData.UnstableCountries == "No") || $applicationData.ApplicantIsNRI == "No") && $applicationData.showRedMsg.length == 0}
            <PlotNavigationButton bind:loaderValue />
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
                  }}>{$_("back_btn")}</button
                >
              </div>
            </div>
          {/if}
        </div>
      </div>
    {:else}
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2 flex-start w-full">
          <h3 class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]">
            {$_("plot-loan.selection.title")}
          
          </h3>
        </div>

        <div class="flex flex-col gap-4 mt-[2rem]">
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("plot-loan.selection.approved_by_authority_question")}
              
            </p>
            <div class="flex gap-2 relative">
              <p class="font-Paragraph text-minParaFont italic">
                  {$_("plot-loan.selection.approved_by_authority_description")}
               
              </p>
              <div class=" absolute -left-[2.2rem]">
                <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
              </div>
            </div>
          </div>
          <div class="grid md:grid-cols-2 gap-2  cursor-pointer">
            <Radio
              groupName="approvedByAuthority"
              groupValue="Yes"
              showValue =   {$_("plot-loan.selection.approved_by_authority_option_yes")}
              groupId="approvedByAuthorityY"
              bind:groupVal={$applicationData.approvedByAuthority}
              onClick={() => {
                delete $applicationData.ApplicantIsNRI;
                if (
                  $applicationData.showYellowMsg.indexOf(
                    "approvedByAuthority"
                  ) !== -1
                ) {
                  $applicationData.showYellowMsg.splice(
                    $applicationData.showYellowMsg.indexOf(
                      "approvedByAuthority"
                    ),
                    1
                  );
                }

                $applicationData.showYellowMsg = [
                  ...$applicationData.showYellowMsg,
                ];
              }}
            />
            <Radio
              groupName="approvedByAuthority"
              groupValue="No"
              showValue =   {$_("plot-loan.selection.approved_by_authority_option_no")}
              groupId="approvedByAuthorityN"
              bind:groupVal={$applicationData.approvedByAuthority}
              onClick={() => {
                $applicationData.showYellowMsg = [
                  ...$applicationData.showYellowMsg,
                  "approvedByAuthority",
                ];
                delete $applicationData.asPerMap;

                if ($applicationData.showYellowMsg.indexOf("asPerMap") !== -1) {
                  $applicationData.showYellowMsg.splice(
                    $applicationData.showYellowMsg.indexOf("asPerMap"),
                    1
                  );
                }
                $applicationData.showYellowMsg = [
                  ...$applicationData.showYellowMsg,
                ];
              }}
            />
          </div>
        </div>

        {#if $applicationData.approvedByAuthority == "Yes" && ($applicationData.LoanType == "Plot + Construction Loan" || $applicationData.LoanType == "Construction Loan Only" || $applicationData.PlotLoanActivity == "Balance Transfer")}
          <div
            class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"
            transition:fade={{ delay: 300, duration: 100 }}
          >
            <div class="flex flex-col gap-2 flex-start w-full">
              {#if $applicationData.LoanType == "Plot Loan Only"}
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_("plot-loan.selection.as_per_map_question_plot_loan")}
                
                </p>
              {:else}
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {$_("plot-loan.selection.as_per_map_question_plot_loan")}
                  
                </p>
              {/if}
              <div class="flex gap-2 relative">
                <p class="font-Paragraph text-minParaFont italic">
                    {$_("plot-loan.selection.as_per_map_description")}
                 
                </p>
                <div class=" absolute -left-[2.2rem]">
                  <img src="/gif/imp.gif" alt="" class="h-[2rem]" />
                </div>
              </div>
            </div>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="asPerMap"
                groupValue="Yes"
                showValue =   {$_("plot-loan.selection.as_per_map_option_yes")}
                groupId="asPerMapY"
                bind:groupVal={$applicationData.asPerMap}
                onClick={() => {
                  if (
                    $applicationData.showYellowMsg.indexOf("asPerMap") !== -1
                  ) {
                    $applicationData.showYellowMsg.splice(
                      $applicationData.showYellowMsg.indexOf("asPerMap"),
                      1
                    );
                  }
                  $applicationData.showYellowMsg = [
                    ...$applicationData.showYellowMsg,
                  ];
                }}
              />
              <Radio
                groupName="asPerMap"
                groupValue="No"
                showValue =   {$_("plot-loan.selection.as_per_map_option_no")}
                groupId="asPerMapN"
                bind:groupVal={$applicationData.asPerMap}
                onClick={() => {
                  $applicationData.showYellowMsg = [
                    ...$applicationData.showYellowMsg,
                    "asPerMap",
                  ];
                }}
              />
            </div>
          </div>
        {/if}
        {#if ($applicationData.approvedByAuthority && $applicationData.LoanType != "Plot + Construction Loan" && $applicationData.LoanType != "Construction Loan Only" && $applicationData.PlotLoanActivity != "Balance Transfer") || (($applicationData.asPerMap || $applicationData.approvedByAuthority == "No") && ($applicationData.LoanType == "Plot + Construction Loan" || $applicationData.LoanType == "Construction Loan Only" || $applicationData.PlotLoanActivity == "Balance Transfer"))}
          {#if $applicationData.showYellowMsg.length > 0}
            <div
              class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
            >
              <div
                class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
              ></div>
              <ol class="px-8">
                {#if $applicationData.approvedByAuthority == "No" || ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "No")}
                  <li class="list-disc font-Paragraph text-subParaFont">
                      {$_("plot-loan.selection.not_as_per_map_warning")}
                  </li>
                {/if}
              </ol>
            </div>
          {/if}

          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                {$_("plot-loan.selection.applicant_is_nri_question")}
             
            </p>
            <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
              <Radio
                groupName="ApplicantIsNRI"
                groupValue="Yes"
                showValue =   {$_("plot-loan.selection.approved_by_authority_option_yes")}
                groupId="ApplicantIsNRIY"
                bind:groupVal={$applicationData.ApplicantIsNRI}
                onClick={() => {
                  $applicationData.UnstableCountries = "No";
                }}
              />
              <Radio
                groupName="ApplicantIsNRI"
                groupValue="No"
                showValue =   {$_("plot-loan.selection.approved_by_authority_option_no")}
                groupId="ApplicantIsNRIN"
                bind:groupVal={$applicationData.ApplicantIsNRI}
                onClick={() => {
                  delete $applicationData.UnstableCountries;
                  if (
                    $applicationData.showRedMsg.indexOf(
                      "Being the resident of politically or socially unstable country."
                    ) !== -1
                  ) {
                    $applicationData.showRedMsg.splice(
                      $applicationData.showRedMsg.indexOf(
                        "Being the resident of politically or socially unstable country."
                      ),
                      1
                    );
                  }
                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                  ];
                }}
              />
            </div>
          </div>
        {/if}

        {#if (($applicationData.ApplicantIsNRI == "Yes" && $applicationData.UnstableCountries == "No") || $applicationData.ApplicantIsNRI == "No") && $applicationData.showRedMsg.length == 0}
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
                }}>  {$_("back_btn")} </button
              >
            <!-- </div> -->
          </div>
        {/if}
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
    box-shadow: rgba(0, 0, 0, 0.5) 0px 2px 2px;
  }
</style>
