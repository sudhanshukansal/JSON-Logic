<script lang="ts">
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import PlotNavigationButton from "$lib/components/PlotNavigationButton.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { appointmentData } from "$lib/store/stores";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { goto } from "$app/navigation";
  import FormModel from "$lib/components/FormModel.svelte";
  import { onMount } from "svelte";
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


  let companyNameArray = [
    "select company name",
    "One Person Company (OPC)",
    "Partnership firm",
    "Limited Liability Partnership (LLP)",
    "Private Limited Company (Pvt. Ltd.)",
  ];
  $: {
    if ($applicationData.numberOfDirectorOrApplicant > 8) {
      $applicationData.numberOfDirectorOrApplicant = 8;
    }
  }

  let dialog;
  let showModal = false;
  $: if (dialog && showModal) dialog.showModal();
  let isModalOpen = false;
  let showModel = false;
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
          <h3 class="font-FirstHead text-title">{$_("plot-loan.tell-us-who_is_applying.title")}</h3>
          <div class="flex flex-col gap-2 mt-2 md:mt-[2rem] flex-start w-full">
            <p class="font-FourthHead text-subPara">
              {#if $applicationData.PlotLoanActivity == "Balance Transfer"}
                {$_("plot-loan.tell-us-who_is_applying.applicant_type_question_balance_transfer")} 
              {:else if $applicationData.PlotLoanActivity == "New Loan"}
               {$_("plot-loan.tell-us-who_is_applying.applicant_type_question_new_loan")}
              {/if}
            </p>

            <div class="flex relative gap-2">
              <p class="font-Paragraph text-leastPara italic">
                 {$_("plot-loan.tell-us-who_is_applying.applicant_type_description")}
              </p>
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-1 md:gap-2">
            <Radio
              groupName="applying"
              groupValue="Individual / Sole-Proprietor"
              showValue =  {$_("plot-loan.tell-us-who_is_applying.applicant_type_option_individual")}
              groupId="applyingForIndividual"
              onClick={() => {
                ($applicationData.allExistingApplicantDetails = []),
                  ($applicationData.allApplicantDetails = []),
                  delete $applicationData.typeOfCompany,
                  delete $applicationData.BasedOnITR,
                  delete $applicationData.checkPointOfModel,
                  ($applicationData.dipInProfit = false),
                  ($applicationData.incomeTaxAvailableOneFinancialYear = false),
                  delete $applicationData?.companyContinuouslyProfit,
                  delete $applicationData?.changeInApplicantsMsg,
                  delete $applicationData.balanceTransferDetails
                    ?.changeInLoanStructure,
                  delete $applicationData?.ContinuityProof,
                  delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                  ($applicationData.numberOfDirectorOrApplicant = "");
              }}
              bind:groupVal={$applicationData.tellUsApplying}
            />
            <Radio
              groupName="applying"
              groupValue="Couple"
              showValue =  {$_("plot-loan.tell-us-who_is_applying.applicant_type_option_couple")}
              groupId="applyingForCouple"
              onClick={() => {
                ($applicationData.allExistingApplicantDetails = []),
                  ($applicationData.allApplicantDetails = []),
                  delete $applicationData.typeOfCompany,
                  delete $applicationData.BasedOnITR,
                  delete $applicationData.checkPointOfModel,
                  ($applicationData.dipInProfit = false),
                  ($applicationData.incomeTaxAvailableOneFinancialYear = false),
                  delete $applicationData?.companyContinuouslyProfit,
                  delete $applicationData?.changeInApplicantsMsg,
                  delete $applicationData.balanceTransferDetails
                    ?.changeInLoanStructure,
                  delete $applicationData?.ContinuityProof,
                  delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                  ($applicationData.numberOfDirectorOrApplicant = "");
              }}
              bind:groupVal={$applicationData.tellUsApplying}
            />
            <Radio
              groupName="applying"
              groupValue="Family"
               showValue =  {$_("plot-loan.tell-us-who_is_applying.applicant_type_option_family")}
              onClick={() => {
                ($applicationData.numberOfDirectorOrApplicant = ""),
                  ($applicationData.allExistingApplicantDetails = []),
                  delete $applicationData.typeOfCompany,
                  delete $applicationData.BasedOnITR,
                  delete $applicationData.checkPointOfModel,
                  delete $applicationData?.changeInApplicantsMsg,
                  delete $applicationData.balanceTransferDetails
                    ?.changeInLoanStructure,
                  delete $applicationData?.ContinuityProof,
                  delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                  ($applicationData.allApplicantDetails = []);
              }}
              groupId="applyingForFamily"
              bind:groupVal={$applicationData.tellUsApplying}
            />
            {#if $applicationData.ApplicantIsNRI == "No"}
              <Radio
                groupName="applying"
                groupValue="Company (Non-individual entity)"
                 showValue =  {$_("plot-loan.tell-us-who_is_applying.applicant_type_option_company")}
                groupId="applyingForCompany"
                onClick={() => {
                  ($applicationData.numberOfDirectorOrApplicant = ""),
                    ($applicationData.allExistingApplicantDetails = []),
                    delete $applicationData?.changeInApplicantsMsg,
                    delete $applicationData.balanceTransferDetails
                      ?.changeInLoanStructure,
                    delete $applicationData?.ContinuityProof,
                    delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                    ($applicationData.allApplicantDetails = []);
                }}
                bind:groupVal={$applicationData.tellUsApplying}
              />
            {/if}
          </div>

          {#if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subPara">    {$_("plot-loan.tell-us-who_is_applying.company_type_question")}</p>

                <div class="flex relative gap-2">
                  <p class="font-Paragraph text-leastPara italic">
                   {@html $_("plot-loan.tell-us-who_is_applying.company_type_description")}
                  </p>
                </div>
              </div>

              <select
                name=""
                id="employType"
                class="outline-none w-full border border-iconColor p-[0.7rem] rounded-md font-Paragraph text-leastPara"
                bind:value={$applicationData.typeOfCompany}
                on:change={() => {
                  showModel = true;
                   delete $applicationData.BasedOnITR;
                   $applicationData.checkPointOfModel = false;
                   delete $applicationData.numberOfDirectorOrApplicant;
                }}
              >
                {#each companyNameArray as item}
                  <option value={item} class="font-Paragraph text-leastPara"
                    >{item}</option
                  >
                {/each}
              </select>
            </div>

            {#if $applicationData.typeOfCompany != "Select Company Type"}
              <FormModel
                bind:open={showModel}
                onClose={() => (showModel = false)}
              >
                <div class=" p-5 md:p-8">
                  <div class=" text-gray-700 space-y-3">
                    <p class="font-FourthHead text-subPara">
                        {$_("plot-loan.tell-us-who_is_applying.company_modal_title")}
                    </p>

                    <p class="font-Paragraph text-leastPara">
                       {@html $_("plot-loan.tell-us-who_is_applying.company_modal_itr_description")}
                    </p>

                    <p class="font-Paragraph text-leastPara">
                      {@html $_("plot-loan.tell-us-who_is_applying.company_modal_alternative_description")}
                    </p>

                    <ul
                      class=" font-Paragraph text-leastPara list-disc list-inside space-y-2 ml-4"
                    >
                      <li>
                         {@html $_("plot-loan.tell-us-who_is_applying.company_modal_gst_turnover")}
                      </li>
                      <li>
                        {@html $_("plot-loan.tell-us-who_is_applying.company_modal_gross_profit")}
                      </li>
                      <li>
                       {@html $_("plot-loan.tell-us-who_is_applying.company_modal_bank_activity")}
                      </li>
                      <li>
                        {@html $_("plot-loan.tell-us-who_is_applying.company_modal_cash_business")}
                      </li>
                    </ul>

                    <div
                      class=" font-Paragraph text-leastPara bg-btnBg px-2 py-1 md:w-[70%]"
                    >
                      <span
                        > {$_("plot-loan.tell-us-who_is_applying.company_modal_encouragement")} </span
                      >
                    </div>

                    <p class="font-Paragraph text-leastPara">
                      {@html $_("plot-loan.tell-us-who_is_applying.company_modal_personal_evaluation")}
                    </p>

                    <p class="font-Paragraph text-leastPara">
                      {@html $_("plot-loan.tell-us-who_is_applying.company_modal_service_cost")}
                    </p>
                  </div>

                  <div class="float-right py-2">
                    <label
                      for="PropertyApplicantMessageShown"
                      class="flex items-center gap-2 mt-2 bg-white"
                    >
                      <input
                        id="PropertyApplicantMessageShown"
                        type="checkbox"
                        bind:checked={$applicationData.checkPointOfModel}
                        on:change={() => {
                          setTimeout(() => {
                            if (!$applicationData.checkPointOfModel) {
                              delete $applicationData.BasedOnITR;
                              delete $applicationData.numberOfDirectorOrApplicant;
                            }
                            showModel = false;
                          }, 400);
                        }}
                      />
                      <p class="font-Paragraph text-leastPara">I agree</p>
                    </label>
                  </div>
                </div>
              </FormModel>

              {#if $applicationData.checkPointOfModel}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <div class="flex flex-col gap-2">
                    <p class="font-FourthHead text-subPara">
                     {$_("plot-loan.tell-us-who_is_applying.eligibility_assessment_question")} <span
                        class=" mt-0"
                        on:click={() => {
                          showModel = true;
                        }}
                        ><i class="  text-btnBg fa-solid fa-circle-info"
                        ></i></span
                      >
                    </p>

                    <div class="grid md:grid-cols-2 gap-1 md:gap-2">
                      <Radio
                        groupName="assessYourCompany"
                        groupValue="Based on 3 years of ITRs"
                          showValue =  {$_("plot-loan.tell-us-who_is_applying.eligibility_assessment_option_itr")}
                        groupId="assessYourCompanyITR"
                        bind:groupVal={$applicationData.BasedOnITR}
                        onClick={() => {
                          ($applicationData.incomeTaxAvailableOneFinancialYear = false),
                            ($applicationData.dipInProfit = false),
                            delete $applicationData.ContinuityProof;
                          $applicationData.ContinuityProof = "Yes";
                          $applicationData.incomeTaxAvailableThreeFinancialYear =
                            "Yes";
                            if($applicationData.typeOfCompany == "One Person Company (OPC)"){
                              $applicationData.numberOfDirectorOrApplicant = 1;
                          } 
                        }}
                      />
                      <Radio
                        groupName="assessYourCompany"
                        groupValue="Book my appointment"
                         showValue =  {$_("plot-loan.tell-us-who_is_applying.eligibility_assessment_option_appointment")}
                        groupId="assessYourCompanyAppointment"
                        bind:groupVal={$applicationData.BasedOnITR}
                        onClick={() => {
                          delete $applicationData.numberOfDirectorOrApplicant;
                          delete $applicationData.ContinuityProof;
                          delete $applicationData.incomeTaxAvailableThreeFinancialYear;
                          $appointmentData.ServiceType = "Loan";
                          $appointmentData.LoanName = $applicationData.LoanName;
                          $appointmentData.PlotLoanActivity =
                            $applicationData.PlotLoanActivity;
                          $appointmentData.LoanType = $applicationData.LoanType;

                          goto("/appointment/pick-a-slot");
                        }}
                      />
                    </div>
                  </div>
                </div>
              {/if}
            {/if}
          {/if}

          {#if ($applicationData.BasedOnITR == "Based on 3 years of ITRs" && $applicationData.typeOfCompany != "One Person Company (OPC)") || $applicationData.tellUsApplying == "Family"}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
              <div class="flex flex-col gap-2">
                {#if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                  <p class="font-FourthHead text-subPara">
                   {$_("plot-loan.tell-us-who_is_applying.directors_partners_question")}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                     {$_("plot-loan.tell-us-who_is_applying.directors_partners_description")}
                    </p>
                  </div>
                {:else if $applicationData.tellUsApplying == "Family"}
                  <p class="font-FourthHead text-subPara">
                    {#if $applicationData.PlotLoanActivity == "New Loan"}
                     {@html $_("plot-loan.tell-us-who_is_applying.family_members_question_new_loan")}
                    {:else}
                       {@html $_("plot-loan.tell-us-who_is_applying.family_members_question_balance_transfer")}
                    {/if}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-leastPara italic">
                     {$_("plot-loan.tell-us-who_is_applying.family_members_description")}
                    </p>
                  </div>
                {/if}
              </div>

              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md text-subPara"
                >
                  <i class="fa-solid fa-user-group"></i>
                </div>
                <div>
                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    on:keyup={() => {
                      if ($applicationData.numberOfDirectorOrApplicant < 0) {
                        $applicationData.numberOfDirectorOrApplicant = 0;
                      }
                    }}
                    placeholder="Enter the number "
                    class="border outline-none font-Paragraph text-leastPara w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.numberOfDirectorOrApplicant}
                  />
                </div>
              </div>

              {#if $applicationData.numberOfDirectorOrApplicant == 1}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>
                  <span class="font-FourthHead text-leastPara">
                    {$_("plot-loan.tell-us-who_is_applying.single_director_error_title")}
                  </span>

                  <p class="font-Paragraph text-leastPara italic py-2">
                    {$_("plot-loan.tell-us-who_is_applying.single_director_error")}
                  </p>
                </div>
              {/if}
            </div>
          {/if}

          {#if $applicationData.tellUsApplying == "Company (Non-individual entity)" && $applicationData.incomeTaxAvailableOneFinancialYear && $applicationData.numberOfDirectorOrApplicant}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
              <p class="font-FourthHead text-subPara">
                {$_("plot-loan.tell-us-who_is_applying.continuity_proof_question")}
              </p>

              <p class="font-Paragraph text-leastPara italic">
                {$_("plot-loan.tell-us-who_is_applying.continuity_proof_description")}
              </p>
            </div>

            <div class="grid md:grid-cols-2 gap-1 md:gap-2">
              <Radio
                groupName="ContinuityProof"
                groupValue="Yes"
                 showValue = {$_("plot-loan.tell-us-who_is_applying.continuity_proof_option_yes")}
                groupId="ContinuityProofYes"
                bind:groupVal={$applicationData.ContinuityProof}
              />
              <Radio
                groupName="ContinuityProof"
                groupValue="No"
                showValue =  {$_("plot-loan.tell-us-who_is_applying.continuity_proof_option_no")}
                groupId="ContinuityProofNo"
                bind:groupVal={$applicationData.ContinuityProof}
              />
            </div>
            {#if $applicationData.ContinuityProof == "No"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-leastPara italic">
                  {$_("plot-loan.tell-us-who_is_applying.no_continuity_error")}
                </p>
              </div>
            {/if}
          {/if}

          <!-- btn  -->
          {#if ($applicationData.PlotLoanActivity == "New Loan" || $applicationData.PlotLoanActivity == "Balance Transfer") && ($applicationData.tellUsApplying == "Individual / Sole-Proprietor" || $applicationData.tellUsApplying == "Couple" || (($applicationData.numberOfDirectorOrApplicant > 1 || ($applicationData.typeOfCompany == "One Person Company (OPC)" && $applicationData.BasedOnITR == "Based on 3 years of ITRs")) && (($applicationData.incomeTaxAvailableOneFinancialYear && $applicationData.ContinuityProof == "Yes") || $applicationData.incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.tellUsApplying == "Family")))}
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
                  on:click={() => history.back()}>{$_("back_btn")}</button
                >
              <!-- </div> -->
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
           {$_("plot-loan.tell-us-who_is_applying.title")}
          
          </h3>
          <div class="flex flex-col gap-2 mt-2 md:mt-[2rem] flex-start w-full">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              {#if $applicationData.PlotLoanActivity == "Balance Transfer"}
               {$_("plot-loan.tell-us-who_is_applying.applicant_type_question_balance_transfer")} 
             
              {:else if $applicationData.PlotLoanActivity == "New Loan"}
               {$_("plot-loan.tell-us-who_is_applying.applicant_type_question_new_loan")} 
             
              {/if}
            </p>

            <div class="flex relative gap-2">
              <p class="font-Paragraph text-minParaFont italic">
                {$_("plot-loan.tell-us-who_is_applying.applicant_type_description")}
                
              </p>
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-1 md:gap-2">
            <Radio
              groupName="applying"
              groupValue="Individual / Sole-Proprietor"
              groupId="applyingForIndividual"
              showValue =  {$_("plot-loan.tell-us-who_is_applying.applicant_type_option_individual")}
              onClick={() => {
                ($applicationData.allExistingApplicantDetails = []),
                  ($applicationData.allApplicantDetails = []),
                  delete $applicationData.typeOfCompany,
                  delete $applicationData.BasedOnITR,
                  delete $applicationData.checkPointOfModel,
                  ($applicationData.dipInProfit = false),
                  ($applicationData.incomeTaxAvailableOneFinancialYear = false),
                  delete $applicationData?.companyContinuouslyProfit,
                  delete $applicationData?.changeInApplicantsMsg,
                  delete $applicationData.balanceTransferDetails
                    ?.changeInLoanStructure,
                  delete $applicationData?.ContinuityProof,
                  delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                  ($applicationData.numberOfDirectorOrApplicant = "");
              }}
              bind:groupVal={$applicationData.tellUsApplying}
            />
            <Radio
              groupName="applying"
              groupValue="Couple"
              showValue =  {$_("plot-loan.tell-us-who_is_applying.applicant_type_option_couple")}
              groupId="applyingForCouple"
              onClick={() => {
                ($applicationData.allExistingApplicantDetails = []),
                  ($applicationData.allApplicantDetails = []),
                  delete $applicationData.typeOfCompany,
                  delete $applicationData.BasedOnITR,
                  delete $applicationData.checkPointOfModel,
                  ($applicationData.dipInProfit = false),
                  ($applicationData.incomeTaxAvailableOneFinancialYear = false),
                  delete $applicationData?.companyContinuouslyProfit,
                  delete $applicationData?.changeInApplicantsMsg,
                  delete $applicationData.balanceTransferDetails
                    ?.changeInLoanStructure,
                  delete $applicationData?.ContinuityProof,
                  delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                  ($applicationData.numberOfDirectorOrApplicant = "");
              }}
              bind:groupVal={$applicationData.tellUsApplying}
            />
            <Radio
              groupName="applying"
              groupValue="Family"
              showValue =  {$_("plot-loan.tell-us-who_is_applying.applicant_type_option_family")}
              onClick={() => {
                ($applicationData.numberOfDirectorOrApplicant = ""),
                  ($applicationData.allExistingApplicantDetails = []),
                  delete $applicationData.typeOfCompany,
                  delete $applicationData.BasedOnITR,
                  delete $applicationData.checkPointOfModel,
                  delete $applicationData?.changeInApplicantsMsg,
                  delete $applicationData.balanceTransferDetails
                    ?.changeInLoanStructure,
                  delete $applicationData?.ContinuityProof,
                  delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                  ($applicationData.allApplicantDetails = []);
              }}
              groupId="applyingForFamily"
              bind:groupVal={$applicationData.tellUsApplying}
            />
            {#if $applicationData.ApplicantIsNRI == "No"}
              <Radio
                groupName="applying"
                groupValue="Company (Non-individual entity)"
                showValue =  {$_("plot-loan.tell-us-who_is_applying.applicant_type_option_company")}
                groupId="applyingForCompany"
                onClick={() => {
                  ($applicationData.numberOfDirectorOrApplicant = ""),
                    ($applicationData.allExistingApplicantDetails = []),
                    delete $applicationData?.changeInApplicantsMsg,
                    delete $applicationData.balanceTransferDetails
                      ?.changeInLoanStructure,
                    delete $applicationData?.ContinuityProof,
                    delete $applicationData?.incomeTaxAvailableThreeFinancialYear,
                    ($applicationData.allApplicantDetails = []);
                }}
                bind:groupVal={$applicationData.tellUsApplying}
              />
            {/if}
          </div>

          {#if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
            <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                 {$_("plot-loan.tell-us-who_is_applying.company_type_question")}
                  
                </p>

                <div class="flex relative gap-2">
                  <p class="font-Paragraph text-minParaFont italic">
                    {@html $_("plot-loan.tell-us-who_is_applying.company_type_description")}
                    
                  </p>
                </div>
              </div>

              <select
                name=""
                id="employType"
                class="outline-none w-full border border-iconColor p-[0.7rem] rounded-md font-Paragraph text-paraFont"
                bind:value={$applicationData.typeOfCompany}
                on:change={() => {
                  showModel = true;
                   delete $applicationData.BasedOnITR;
                   $applicationData.checkPointOfModel = false;
                   delete $applicationData.numberOfDirectorOrApplicant;
                }}
              >
                {#each companyNameArray as item}
                  <option value={item} class="font-Paragraph text-paraFont"
                    >{item}</option
                  >
                {/each}
              </select>
            </div>

            {#if $applicationData.typeOfCompany != "Select Company Type"}
              <FormModel
                bind:open={showModel}
                onClose={() => (showModel = false)}
              >
                <div class=" p-5 md:p-8">
                  <div class=" text-gray-700 space-y-3">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >
                     {$_("plot-loan.tell-us-who_is_applying.company_modal_title")}
                      
                    </p>

                    <p class="font-Paragraph text-minParaFont">
                       {@html $_("plot-loan.tell-us-who_is_applying.company_modal_itr_description")}
                      
                    </p>

                    <p class="font-Paragraph text-minParaFont">
                       {@html $_("plot-loan.tell-us-who_is_applying.company_modal_alternative_description")}
                      
                    </p>

                    <ul
                      class=" font-Paragraph text-minParaFont list-disc list-inside space-y-2 ml-4"
                    >
                      <li>
                         {@html $_("plot-loan.tell-us-who_is_applying.company_modal_gst_turnover")}
                       
                      </li>
                      <li>
                         {@html $_("plot-loan.tell-us-who_is_applying.company_modal_gross_profit")}
                       
                      </li>
                      <li>
                         {@html $_("plot-loan.tell-us-who_is_applying.company_modal_bank_activity")}
                        
                      </li>
                      <li>
                         {@html $_("plot-loan.tell-us-who_is_applying.company_modal_cash_business")}
                        
                      </li>
                    </ul>

                    <div
                      class=" font-Paragraph text-minParaFont font-bold bg-btnBg px-2 py-1 md:w-[70%]"
                    >
                    
                      <span
                        >   {$_("plot-loan.tell-us-who_is_applying.company_modal_encouragement")} 
                      </span
                      >
                    </div>

                    <p class="font-Paragraph text-minParaFont">
                       {@html $_("plot-loan.tell-us-who_is_applying.company_modal_personal_evaluation")}
                     
                    </p>

                    <p class="font-Paragraph text-minParaFont">
                       {@html $_("plot-loan.tell-us-who_is_applying.company_modal_service_cost")}
                     
                    </p>
                  </div>

                  <div class="float-right py-2">
                    <label
                      for="PropertyApplicantMessageShown"
                      class="flex items-center gap-2 mt-2 bg-white"
                    >
                      <input
                        id="PropertyApplicantMessageShown"
                        type="checkbox"
                        bind:checked={$applicationData.checkPointOfModel}
                        on:change={() => {
                          setTimeout(() => {
                            if (!$applicationData.checkPointOfModel) {
                              delete $applicationData.BasedOnITR;
                              delete $applicationData.numberOfDirectorOrApplicant;
                            }
                            showModel = false;
                          }, 400);
                        }}
                      />
                      <p class="font-Paragraph text-paraFont">  {$_("plot-loan.tell-us-who_is_applying.title")} I agree</p>
                    </label>
                  </div>
                </div>
              </FormModel>

              {#if $applicationData.checkPointOfModel}
                <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                  <div class="flex flex-col gap-2">
                    <p
                      class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >  {$_("plot-loan.tell-us-who_is_applying.eligibility_assessment_question")}
                      
                      
                      <span
                        class=" mt-0"
                        on:click={() => {
                          showModel = true;
                        }}
                        ><i class="  text-btnBg fa-solid fa-circle-info"
                        ></i></span
                      >
                    </p>

                    <div class="grid md:grid-cols-2 gap-1 md:gap-2">
                      <Radio
                        groupName="assessYourCompany"
                        groupValue="Based on 3 years of ITRs"
                        showValue =  {$_("plot-loan.tell-us-who_is_applying.eligibility_assessment_option_itr")}
                        groupId="assessYourCompanyITR"
                        bind:groupVal={$applicationData.BasedOnITR}
                        onClick={() => {
                          ($applicationData.incomeTaxAvailableOneFinancialYear = false),
                            ($applicationData.dipInProfit = false),
                            delete $applicationData.ContinuityProof;
                          $applicationData.ContinuityProof = "Yes";
                          $applicationData.incomeTaxAvailableThreeFinancialYear =
                            "Yes";
                          if($applicationData.typeOfCompany == "One Person Company (OPC)"){
                              $applicationData.numberOfDirectorOrApplicant = 1;
                          } 
                        }}
                      />
                      <Radio
                        groupName="assessYourCompany"
                        groupValue="Book my appointment"
                        showValue =  {$_("plot-loan.tell-us-who_is_applying.eligibility_assessment_option_appointment")}
                        groupId="assessYourCompanyAppointment"
                        bind:groupVal={$applicationData.BasedOnITR}
                        onClick={() => {
                          delete $applicationData.numberOfDirectorOrApplicant;
                          delete $applicationData.ContinuityProof;
                          delete $applicationData.incomeTaxAvailableThreeFinancialYear;
                          $appointmentData.ServiceType = "Loan";
                          $appointmentData.LoanName = $applicationData.LoanName;
                          $appointmentData.PlotLoanActivity =
                            $applicationData.PlotLoanActivity;
                          $appointmentData.LoanType = $applicationData.LoanType;

                          goto("/appointment/pick-a-slot");
                        }}
                      />
                    </div>
                  </div>
                </div>
              {/if}
            {/if}
          {/if}

          {#if ($applicationData.BasedOnITR == "Based on 3 years of ITRs" && $applicationData.typeOfCompany != "One Person Company (OPC)") || $applicationData.tellUsApplying == "Family"}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
              <div class="flex flex-col gap-2">
                {#if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                     {$_("plot-loan.tell-us-who_is_applying.directors_partners_question")}
                    
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                      {$_("plot-loan.tell-us-who_is_applying.directors_partners_description")}
                      
                    </p>
                  </div>
                {:else if $applicationData.tellUsApplying == "Family"}
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                    {#if $applicationData.PlotLoanActivity == "New Loan"}
                     {@html $_("plot-loan.tell-us-who_is_applying.family_members_question_new_loan")}
                       
                    {:else}
                     {@html $_("plot-loan.tell-us-who_is_applying.family_members_question_balance_transfer")}
                     
                    {/if}
                  </p>
                  <div class="flex gap-2 relative">
                    <p class="font-Paragraph text-minParaFont italic">
                       {$_("plot-loan.tell-us-who_is_applying.family_members_description")}
                      
                    </p>
                  </div>
                {/if}
              </div>

              <div class="w-full relative">
                <div
                  class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md md:text-[0.8rem] text-[1rem]"
                >
                  <i class="fa-solid fa-user-group"></i>
                </div>
                <div>
                  <input
                    type="number"
                    on:wheel={(event) => event.currentTarget.blur()}
                    name=""
                    id="area"
                    on:keyup={() => {
                      if ($applicationData.numberOfDirectorOrApplicant < 0) {
                        $applicationData.numberOfDirectorOrApplicant = 0;
                      }
                    }}
                    placeholder="Enter the number "
                    class="border outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                    bind:value={$applicationData.numberOfDirectorOrApplicant}
                  />
                </div>
              </div>

              {#if $applicationData.numberOfDirectorOrApplicant == 1 && $applicationData.typeOfCompany != "One Person Company (OPC)"}
                <div
                  class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
                >
                  <div
                    class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                  ></div>
                  <span
                    class="font-FourthHead text-subParaFont lg:text-paraFont"
                  >
                   {$_("plot-loan.tell-us-who_is_applying.single_director_error_title")}
                   
                  </span>

                  <p class="font-Paragraph text-subParaFont italic py-2">
                     {$_("plot-loan.tell-us-who_is_applying.single_director_error")}
                   
                  </p>
                </div>
              {/if}
            </div>
          {/if}

          {#if $applicationData.tellUsApplying == "Company (Non-individual entity)" && $applicationData.incomeTaxAvailableOneFinancialYear && $applicationData.numberOfDirectorOrApplicant}
            <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
              <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                 {$_("plot-loan.tell-us-who_is_applying.continuity_proof_question")}
               
              </p>

              <p class="font-Paragraph text-minParaFont italic">
                 {$_("plot-loan.tell-us-who_is_applying.continuity_proof_description")}
               
              </p>
            </div>

            <div class="grid md:grid-cols-2 gap-1 md:gap-2">
              <Radio
                groupName="ContinuityProof"
                groupValue="Yes"
                showValue = {$_("plot-loan.tell-us-who_is_applying.continuity_proof_option_yes")}
                groupId="ContinuityProofYes"
                bind:groupVal={$applicationData.ContinuityProof}
              />
              <Radio
                groupName="ContinuityProof"
                groupValue="No"
                showValue =  {$_("plot-loan.tell-us-who_is_applying.continuity_proof_option_no")}
                groupId="ContinuityProofNo"
                bind:groupVal={$applicationData.ContinuityProof}
              />
            </div>
            {#if $applicationData.ContinuityProof == "No"}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>

                <p class="font-Paragraph text-minParaFont italic">
                   {$_("plot-loan.tell-us-who_is_applying.no_continuity_error")}
                 
                </p>
              </div>
            {/if}
          {/if}

          <!-- btn  -->

          {#if ($applicationData.PlotLoanActivity == "New Loan" || $applicationData.PlotLoanActivity == "Balance Transfer") && ($applicationData.tellUsApplying == "Individual / Sole-Proprietor" || $applicationData.tellUsApplying == "Couple" || (($applicationData.numberOfDirectorOrApplicant > 1 || ($applicationData.typeOfCompany == "One Person Company (OPC)" && $applicationData.BasedOnITR == "Based on 3 years of ITRs")) && (($applicationData.incomeTaxAvailableOneFinancialYear && $applicationData.ContinuityProof == "Yes") || $applicationData.incomeTaxAvailableThreeFinancialYear == "Yes" || $applicationData.tellUsApplying == "Family")))}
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
                on:click={() => history.back()}> {$_("back_btn")} </button
              >
            </div>
            <!-- </div> -->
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

  div.error-label {
    padding: 10px;
    /* color: #fff; */
    background-color: #da362a;
    -webkit-border-radius: 5px;
    -moz-border-radius: 5px;
    border-radius: 5px;
    width: 190px;
    margin: 14px;
  }

  div.error-label:before {
    content: " ";
    height: 0;
    position: absolute;
    width: 0;
    left: 12px;
    border: 10px solid transparent;
    border-right-color: #da362a;
  }

  /* scrollbar css  */
  /* width */
  ::-webkit-scrollbar {
    width: 10px;
  }

  /* Track */
  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  /* Handle */
  ::-webkit-scrollbar-thumb {
    background: #fcb650;
  }

  /* Handle on hover */
  ::-webkit-scrollbar-thumb:hover {
    background: #555;
  }
</style>
