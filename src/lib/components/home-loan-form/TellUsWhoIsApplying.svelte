<script lang="ts">
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData , isMobile } from "$lib/store/stores";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import ModalPopUp from "$lib/components/ModalPopUp.svelte";
  import { appointmentData } from "$lib/store/stores";
  import { goto } from "$app/navigation";
  import FormModel from "$lib/components/FormModel.svelte";
 
  let companyNameArray = [
    "Select Company Type",
    "Partnership",
    "Limited Liability Partnership (LLP)",
    "Limited Liability Company (LLC)",
    "Private Limited Company (Pvt. Ltd.)",
  ];
  $: {
    if ($applicationData.numberOfDirectorOrApplicant > 8) {
      $applicationData.numberOfDirectorOrApplicant = 8;
    }
  }
  $: {
    if (
      $applicationData.tellUsApplying == "Company (Non-individual entity)" &&
      $applicationData.numberOfDirectorOrApplicant &&
      $applicationData.LoanType != "New Loan"
    ) {
      $applicationData.changeInApplicantsMsg = true;
      $applicationData.balanceTransferDetails.changeInLoanStructure = "No";
    } else if (
      $applicationData.tellUsApplying == "Company (Non-individual entity)" &&
      $applicationData.numberOfDirectorOrApplicant == null &&
      $applicationData.LoanType != "New Loan"
    ) {
      delete $applicationData.changeInApplicantsMsg;
      delete $applicationData.balanceTransferDetails.changeInLoanStructure;
    }
  }

  let dialog;
  let showModal = false;
  $: if (dialog && showModal) dialog.showModal();
  let isModalOpen = false;
  function openModal() {
    isModalOpen = true;
  }

  function closeModal() {
    isModalOpen = false;
  }

  let loaderValue = false;

   
   let showModel=false;

</script>

<ModalPopUp bind:open={isModalOpen}>
  <div
    class="rounded-xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full overflow-auto h-full text-black bg-white p-4 shadow-sm shadow-spanColor"
  >
    <div class="mx-auto relative px-4 lg:px-[3rem] flex flex-col gap-2">
      <button
        on:click={() => closeModal()}
        type="button"
        class="absolute right-2 top-2 lg:top-0"
        ><i class="fa-solid fa-xmark text-[1.4rem] hover:text-btnBg"
        ></i></button
      >

      <h3 class="font-FourthHead text-miniSubHead md:text-minSubHead">
        Adding or Removing Co-Applicants during Balance Transfer
      </h3>

      <div class="mt-2 flex flex-col">
        <div class="flex flex-col gap-1">
          <div class="flex gap-2 items-center">
            <span class="py-[0.1rem]"
              ><i
                class="fa-solid fa-plus text-subHeadingForm lg:text-subHeadingForm-md text-btnBg"
              ></i></span
            >

            <h2
              class="font-Paragraph text-minParaFont md:text-subParaFont text-btnBg text-subHeadingForm-md lg:text-headingForm"
            >
              Adding New Co-Applicants
            </h2>
          </div>

          <div class="flex flex-col gap-1">
            <p
              class="font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md ml-[1rem]"
            >
              You can add new co-applicants who are willing to participate in
              loan repayment. This is a good option if you want to share the
              financial burden or if you need someone to boost your loan
              eligibility.
            </p>
            <h2
              class="font-HeadingBold text-subHeadingForm md:text-subHeadingForm-md ml-[1rem]"
            >
              Important Note for Unmarried Female Applicants
            </h2>
            <p
              class="font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md ml-[1rem]"
            >
              Lenders often require unmarried female co-applicants to have their
              names on the property documents. This is because changes in family
              dynamics, like marriage, can affect their interest in loan
              repayment. Therefore, they can't be added solely for the purpose
              of loan repayment.
            </p>
          </div>
        </div>
      </div>

      <div class="flex flex-col">
        <div class="flex flex-col gap-1">
          <div class="flex gap-2 items-center">
            <span class="py-[0.1rem]"
              ><i
                class="fa-solid fa-minus text-subHeadingForm lg:text-subHeadingForm-md text-btnBg"
              ></i></span
            >

            <h2
              class="font-Paragraph text-minParaFont md:text-subParaFont text-btnBg text-subHeadingForm-md lg:text-headingForm"
            >
              Removing Co-Applicants
            </h2>
          </div>
          <div class="flex flex-col gap-1">
            <p
              class="font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md ml-[1rem]"
            >
              Removing a co-applicant is a bit more restrictive and can only
              happen in specific scenarios:
            </p>

            <ul
              class="font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md ml-[1rem] list-disc list-inside"
            >
              <li>
                <span class="font-Paragraph text-minParaFont md:text-subParaFont">Death of a Co-Applicant:</span>
                If a co-applicant passes away, they can be removed from the loan.
              </li>
              <li>
                <span class="font-Paragraph text-minParaFont md:text-subParaFont">Legal Separation:</span> In cases
                of legal separation or divorce, a co-applicant can be removed.
              </li>
            </ul>
            <p
              class="font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md ml-[1rem]"
            >
              <span class="font-HeadingBold">Note:</span> These changes must be processed
              through your current bank before you initiate the balance transfer.
              This ensures compliance with all regulatory and legal requirements.
            </p>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-1 ml-[1rem]">
        <h2
          class="font-HeadingBold text-subHeadingForm md:text-subHeadingForm-md"
        >
          Limitations on Property Ownership
        </h2>
        <p
          class="font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md"
        >
          It's important to note that anyone whose name is on the property
          documents cannot be removed during a balance transfer. This rule is
          under the jurisdiction of relevant government authorities and not
          within the lender's control. They can only choose to participate or
          not in loan repayment, but their name will remain on the property
          documents.
        </p>
      </div>

      <div class="flex flex-col gap-1 ml-[1rem]">
        <h2
          class="font-HeadingBold text-subHeadingForm md:text-subHeadingForm-md"
        >
          Why These Rules?
        </h2>
        <p
          class="font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md"
        >
          These rules are in place to protect all parties involved, including
          the lenders and the borrowers. They ensure that the loan repayment
          responsibilities are clear and that the property ownership is not
          disputed.
        </p>
      </div>

      <div class="flex flex-col gap-1 ml-[1rem]">
        <h2
          class="font-HeadingBold text-subHeadingForm md:text-subHeadingForm-md"
        >
          Procedure for Making Changes
        </h2>
        <ol
          class="list-decimal list-inside font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md"
        >
          <li>
            <span class="font-Paragraph text-minParaFont md:text-subParaFont">Initiate the Process Early:</span> Any
            changes regarding co-applicants must be done at your existing bank before
            you start the balance transfer process.
          </li>
          <li>
            <span class="font-Paragraph text-minParaFont md:text-subParaFont">Gather Necessary Documents:</span> Ensure
            you have all the required legal documents, such as death certificates
            or divorce decrees, to facilitate the removal of a co-applicant.
          </li>
          <li>
            <span class="font-Paragraph text-minParaFont md:text-subParaFont">Consult Your Bank:</span> Speak with
            your current bank to understand their specific procedures and ensure
            all changes are compliant with regulatory and legal requirements.
          </li>
        </ol>
      </div>

      <div class="flex flex-col gap-1 ml-[1rem]">
        <h2
          class="font-HeadingBold text-subHeadingForm md:text-subHeadingForm-md"
        >
          Final Thoughts
        </h2>
        <p
          class="font-HeadingRegular text-subHeadingForm md:text-subHeadingForm-md"
        >
          Navigating the balance transfer process and making changes to
          co-applicants can seem daunting, but understanding these rules and
          following the proper procedures can make it much smoother. Always
          consult with your bank and seek professional advice to ensure
          everything is handled correctly.
        </p>
      </div>

      <div class="mx-auto">
        <button
          type="button"
          on:click={() => closeModal()}
          class="bg-black text-white px-3 py-1 md:py-2 md:px-4 rounded-md"
          >Close</button
        >
      </div>
    </div>
  </div>
</ModalPopUp>

{#if !loaderValue}


   

    
    <div
      class="lex justify-center w-full px-4"
    >
      <div
        class="flex flex-col w-full lg:w-11/12 gap-2 justify-center pt-[1rem]"
      >
     
        <h3 class="font-FirstHead text-title">
          Applicant Type
        </h3>
        <div class="flex flex-col gap-2 mt-2 md:mt-[2rem] flex-start w-full">
          <p class="font-FourthHead text-subPara">
            {#if $applicationData.LoanType == "Balance Transfer Only" || $applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Top-up Only"}
              Tell us who's on existing loan
            {:else if $applicationData.LoanType == "New Loan"}
              Tell us who's applying
            {/if}
          </p>

          <div class="flex relative gap-2">
            <p class="font-Paragraph text-leastPara italic">
              The applicants whose names are on the property will be included in
              the loan, as well as those who wish to contribute to loan
              repayments.
            </p>
            
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-1 md:gap-2">
          <Radio
            groupName="applying"
            groupValue="Individual / Sole-Proprietor"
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
              <p class="font-FourthHead text-subPara">
                What's company type?
              </p>

              <div class="flex relative gap-2">
                <p class="font-Paragraph text-leastPara italic">
                  Select the type of company who is applying for the loan. Be
                  informed, the property should be in the name of <span
                    class="underline"
                  >
                    company
                  </span> and not in the name of owner or director.
                </p>
                
              </div>
            </div>

            <select
              name=""
              id="employType"
              class="outline-none w-full border border-iconColor p-[0.7rem] rounded-md font-Paragraph text-paraFont"
              bind:value={$applicationData.typeOfCompany}
              on:change={()=> {
                showModel = true;
                delete $applicationData.BasedOnITR
              }}
            >
              {#each companyNameArray as item, i}
                <option value={item} class="font-Paragraph text-paraFont"
                  >{item}</option
                >
              {/each}
            </select>
          </div>

          {#if $applicationData.typeOfCompany != "Select Company Type"}
           
            <FormModel bind:open={showModel} onClose={() => showModel = false}>
              <div class=" p-5 md:p-8  ">
                <div class=" text-gray-700 space-y-3">
                  <p class="font-FourthHead text-subPara">Company Applicants Must Read & Understand it Carefully</p>
                  
                  <p class="font-Paragraph text-leastPara">
                    <span class="underline decoration-btnBg underline-offset-4">Most banks</span> check your <span class="font-bold">last 3 years of ITRs</span> (Income Tax Returns) to decide how much loan you can get. They mainly look at the net profit shown in those returns.
                  </p>
                
                  <p class="font-Paragraph text-leastPara">
                    <span class="font-bold text-blue-700">But</span> in many small businesses, the actual strength may not show up clearly in ITRs. <br>In such cases, you might be eligible for a higher loan if we look at other things like:
                  </p>
                
                  <ul class=" font-Paragraph text-minParaFont list-disc list-inside space-y-2 ml-4">
                    <li> <span class=" font-FourthHead text-subParaFont ">📈 High GST Turnover </span> – Total business done, as shown in GST returns</li>
                    <li> <span class=" font-FourthHead text-subParaFont ">💰 Better Gross Profit</span> – The actual profit before taxes and expenses</li>
                    <li> <span class=" font-FourthHead text-subParaFont ">🏦 Better Bank Account Activity</span> – Monthly deposits, withdrawals, and balances</li>
                    <li> <span class=" font-FourthHead text-subParaFont ">💵 High Cash Business</span>– Cash sales and other income not always visible in ITRs</li>
                  </ul>
                
                  <div class = " font-Paragraph text-minParaFont font-bold bg-btnBg px-2 py-1 md:w-[70%] "> 
                    <span >If you feel your business is strong but it's not showing up in ITRs, don’t worry!</span>
                  </div>
                
                  <p class="font-Paragraph text-minParaFont">
                    Go for a <span class=" font-FourthHead text-subParaFont ">Personal Evaluation</span> with our expert team.
                      We’ll understand your business and help you explore better loan options.
                  </p>
                
                  <p class="font-Paragraph text-minParaFont">
                    This service is offered @ <span class=" font-FourthHead text-subParaFont ">₹2000</span> and You'll receive offers from the top 3 banks after careful evaluation.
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
                        setTimeout(()=> {
                          if(!$applicationData.checkPointOfModel){
                            delete $applicationData.BasedOnITR;
                            delete $applicationData.numberOfDirectorOrApplicant;
                          }
                          showModel = false;
                          
                        },400)
                        
                      }}
                    />
                    <p class="font-Paragraph text-paraFont">I agree</p>
                  </label>
                </div>
                
              </div>
           
            </FormModel>

            

            {#if $applicationData.checkPointOfModel}

              <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
                <div class="flex flex-col gap-2">
                  <p class="font-FourthHead text-subParaFont lg:text-paraFont ">
                    How would you like to assess your company’s loan eligibility? <span class=" mt-0" on:click={()=> { showModel = true}} ><i class="  text-btnBg fa-solid fa-circle-info"></i></span>
                    </p>
                    
                      <div class="grid md:grid-cols-2 gap-1 md:gap-2">
                        <Radio
                          groupName="assessYourCompany"
                          groupValue="Based on 3 years of ITRs"
                          groupId="assessYourCompanyITR"
                          bind:groupVal={$applicationData.BasedOnITR}
                          onClick={() => {
                            $applicationData.incomeTaxAvailableOneFinancialYear = false,
                            $applicationData.dipInProfit = false,
                            delete $applicationData.ContinuityProof;
                            $applicationData.ContinuityProof = "Yes";
                            $applicationData.incomeTaxAvailableThreeFinancialYear ="Yes";
                          }}
                        />
                        <Radio
                          groupName="assessYourCompany"
                          groupValue="Book my appointment"
                          groupId="assessYourCompanyAppointment"
                          bind:groupVal={$applicationData.BasedOnITR}
                          onClick={() => {
                            delete $applicationData.numberOfDirectorOrApplicant;
                            delete $applicationData.ContinuityProof
                            delete $applicationData.incomeTaxAvailableThreeFinancialYear;
                            $appointmentData.LoanType = $applicationData.LoanType;
                            $appointmentData.ServiceType="Loan";
                            $appointmentData.LoanName = $applicationData.LoanName;
                            goto("/appointment/pick-a-slot")
                          }}
                        />
                      </div>
                </div>
              </div>
            {/if}
            
          {/if}
        {/if}

        {#if $applicationData.BasedOnITR == "Based on 3 years of ITRs" || $applicationData.tellUsApplying == "Family"}
          <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-4">
            <div class="flex flex-col gap-2">
              {#if $applicationData.tellUsApplying == "Company (Non-individual entity)"}
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  How many Directors/Partners are there in the company?
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    As the property is being purchased in the name of the
                    company, it will be the primary applicant and all the
                    Directors/Partners will be co-applicants on the loan.
                  </p>
                  
                </div>
              {:else if $applicationData.tellUsApplying == "Family"}
                <p class="font-FourthHead text-subParaFont lg:text-paraFont">
                  {#if $applicationData.LoanType == "New Loan"}
                    How many family members are applying for the loan? <br />
                    <mark
                      class="font-Paragraph text-minParaFont md:text-subParaFont bg-btnBg mt-4 px-1 text-black text-subHeadingForm"
                      >(including the primary applicant)</mark
                    >
                  {:else}
                    How many family members are on the existing loan? <br />
                    <mark
                      class="font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm bg-btnBg text-black mt-2 p-1"
                      >(including the primary applicant)</mark
                    >
                  {/if}
                </p>
                <div class="flex gap-2 relative">
                  <p class="font-Paragraph text-minParaFont italic">
                    Please include all the members whether their name is on
                    property or they are coming for the loan repayment.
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

            {#if $applicationData.numberOfDirectorOrApplicant == 1}
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
                ></div>
                <span
                    class="font-FourthHead text-subParaFont lg:text-paraFont"
                    > Read carefully
                  </span>

                <p class="font-Paragraph text-subParaFont italic py-2">
                  
                  Enter the number more than one
                </p>

                
              </div>
            {/if}
          </div>
        {/if}

        {#if $applicationData.tellUsApplying == "Company (Non-individual entity)" && $applicationData.incomeTaxAvailableOneFinancialYear && $applicationData.numberOfDirectorOrApplicant}
          <div class="flex mt-[3rem] md:mt-[5rem] flex-col gap-2">
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              Do all Directors/Partners have proof of business continuity for
              the past three years in their roles as director, partner, or
              proprietor individually?
            </p>

            <p class="font-Paragraph text-minParaFont italic">
              GST certificates, current accounts, ITRs etc. could be considered
              as continuity proofs.
            </p>
          </div>

          <div class="grid md:grid-cols-2 gap-1 md:gap-2">
            <Radio
              groupName="ContinuityProof"
              groupValue="Yes"
              groupId="ContinuityProofYes"
              bind:groupVal={$applicationData.ContinuityProof}
            />
            <Radio
              groupName="ContinuityProof"
              groupValue="No"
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
                We regret to inform you that in this case we'll not be able to
                facilitate you.
              </p>
            </div>
          {/if}
        {/if}

        {#if ($applicationData.LoanType == "Balance Transfer With Top-up" || $applicationData.LoanType == "Balance Transfer Only") && $applicationData.ifPropertyRegistered == "Yes"}
          {#if ($applicationData.tellUsApplying == "Couple" || $applicationData.tellUsApplying == "Individual / Sole-Proprietor" || $applicationData.numberOfDirectorOrApplicant) && $applicationData.tellUsApplying != "Company (Non-individual entity)"}
            <div>
              <div
                class="border mt-[1rem] border-iconColor rounded-md p-[0.7rem] w-full relative"
              >
                <div
                  class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
                ></div>

                <p class="font-Paragraph text-minParaFont italic">
                  <span
                    class="font-FourthHead text-subParaFont lg:text-paraFont"
                    >Do You Know ?
                  </span><br />
                  While balance transfer, you can remove or add any applicant who
                  are participating (or willing to participate) in
                  <span class="underline">loan repayment only.</span> <br /><br
                  />
                  Applicants, who are present on property documents, can not be removed;
                  They can only opt to (or not to) participate in loan repayment.
                  <br /> <br />
                  For unmarried female applicants, lenders often require their name
                  on the property due to potential changes in family dynamics, such
                  as marriage, which could affect their interest in loan repayment.
                  <br /><br /><span
                    class="underline font-Paragraph text-minParaFont md:text-subParaFont cursor-pointer text-btnBg"
                    on:click={() => openModal()}>Read More</span
                  > to understand it in a better way.
                </p>

                <div class="float-right">
                  <label
                    for="PropertyApplicantMessageShown"
                    class="flex items-center gap-2 mt-2"
                  >
                    <input
                      id="PropertyApplicantMessageShown"
                      type="checkbox"
                      class=""
                      bind:checked={$applicationData.changeInApplicantsMsg}
                      on:change={() => {
                        if (!$applicationData.changeInApplicantsMsg) {
                        }
                        // delete $applicationData.balanceTransferDetails.changeInLoanStructure;
                        $applicationData.balanceTransferDetails.changeInLoanStructure =
                          "No";
                      }}
                    />
                    <p class="font-Paragraph text-paraFont">Understand</p>
                  </label>
                </div>
                <br />
              </div>

              
            </div>
          {/if}
        {/if}

        <!-- btn  -->
        {#if $applicationData.LoanType == "New Loan" && ($applicationData.tellUsApplying == "Individual / Sole-Proprietor" || $applicationData.tellUsApplying == "Couple" || ($applicationData.numberOfDirectorOrApplicant > 1   && ($applicationData.tellUsApplying == "Family" || $applicationData.tellUsApplying == "Company (Non-individual entity)" )))}
          <NavigationButton bind:loaderValue />
        {:else if $applicationData.LoanType == "Balance Transfer With Top-up" && $applicationData.balanceTransferDetails.changeInLoanStructure && $applicationData.changeInApplicantsMsg}
          
          <NavigationButton bind:loaderValue />
        {:else if $applicationData.LoanType == "Balance Transfer Only" && $applicationData.ifPropertyRegistered == "Yes" && $applicationData.balanceTransferDetails.changeInLoanStructure && $applicationData.changeInApplicantsMsg}
          <NavigationButton bind:loaderValue />
        {:else if $applicationData.LoanType == "Balance Transfer Only" && $applicationData.ifPropertyRegistered == "No" && ($applicationData.tellUsApplying == "Individual / Sole-Proprietor" || $applicationData.tellUsApplying == "Couple" || ($applicationData.numberOfDirectorOrApplicant > 1 && ($applicationData.tellUsApplying == "Family" || ($applicationData.tellUsApplying == "Company (Non-individual entity)" && (($applicationData.incomeTaxAvailableOneFinancialYear && $applicationData.ContinuityProof == "Yes") || $applicationData.incomeTaxAvailableThreeFinancialYear == "Yes")))))}
          <NavigationButton bind:loaderValue />
        {:else if $applicationData.LoanType == "Top-up Only" && $applicationData.ifPropertyRegistered == "Yes" && ($applicationData.tellUsApplying == "Individual / Sole-Proprietor" || $applicationData.tellUsApplying == "Couple" || ($applicationData.numberOfDirectorOrApplicant > 1 && ($applicationData.tellUsApplying == "Family" || ($applicationData.tellUsApplying == "Company (Non-individual entity)" && (($applicationData.incomeTaxAvailableOneFinancialYear && $applicationData.ContinuityProof == "Yes") || $applicationData.incomeTaxAvailableThreeFinancialYear == "Yes")))))}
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
                on:click={() => history.back()}>Back</button
              >
            </div>
          </div>
        {/if}
      </div>
    </div>
 
  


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
