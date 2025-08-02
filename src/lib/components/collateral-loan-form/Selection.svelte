<script lang="ts">
  import Radio from "$lib/components/Radio.svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import Selection from "$lib/components/collateral-loan-form/Selection.svelte";

  if (!$applicationData.showRedMsg) {
    $applicationData.showRedMsg = [];
  }
  if (!$applicationData.showYellowMsg) {
    $applicationData.showYellowMsg = [];
  }
  //   $: {
  //     $applicationData.showRedMsg = [...new Set($applicationData.showRedMsg)];
  //     $applicationData.showYellowMsg = [
  //       ...new Set($applicationData.showYellowMsg),
  //     ];
  //   }

  let isValid = true;

  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  function validateGST() {
    isValid = gstRegex.test($applicationData.gstNumber.trim().toUpperCase());
  }

  let loaderValue = false;
</script>

<!-- <div class="w-[320px]"> -->
<!-- <p>mobile</p> -->
<!-- <div
  class="w-full bg-white text-black rounded-b-3xl z-10 shadow-md shadow-spanColor/50 border relative"
  id="third"
> -->
<div class="flex justify-center w-full px-4">
  <div class="flex flex-col w-full lg:w-11/12 gap-2 pt-[1rem] justify-center">
    <div class="flex flex-col gap-2 flex-start w-full">
      <h3 class="font-FirstHead text-title">A few check points !</h3>
    </div>

    {#if $applicationData.LoanName == "Personal Loan"}
      <div class="flex flex-col gap-4 mt-2 md:mt-[2rem]">
        <p class="font-FourthHead text-subPara">
          If payslips are available for <span class="underline">
            last 6 months</span
          > ?
        </p>
        <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
          <Radio
            groupName="payslips"
            groupValue="Yes"
            groupId="payslipsY"
            bind:groupVal={$applicationData.payslips}
            onClick={() => {
              if (
                $applicationData.showRedMsg.indexOf(
                  "Payslips not available ."
                ) !== -1
              ) {
                $applicationData.showRedMsg.splice(
                  $applicationData.showRedMsg.indexOf(
                    "Payslips not available ."
                  ),
                  1
                );
              }
              $applicationData.showRedMsg = [...$applicationData.showRedMsg];
            }}
          />
          <Radio
            groupName="payslips"
            groupValue="No"
            groupId="payslipsN"
            bind:groupVal={$applicationData.payslips}
            onClick={() => {
              $applicationData.showRedMsg = [
                ...$applicationData.showRedMsg,
                "Payslips not available .",
              ];
            }}
          />
        </div>
      </div>
      {#if $applicationData.payslips}
        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
          <p class="font-FourthHead text-subPara">
            If latest <span class="underline"> Form-16</span> is available ?
          </p>
          <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
            <Radio
              groupName="Form16Available"
              groupValue="Yes"
              groupId="Form16AvailableY"
              bind:groupVal={$applicationData.Form16Available}
              onClick={() => {
                if (
                  $applicationData.showRedMsg.indexOf(
                    "From16 not available."
                  ) !== -1
                ) {
                  $applicationData.showRedMsg.splice(
                    $applicationData.showRedMsg.indexOf(
                      "From16 not available."
                    ),
                    1
                  );
                }
                $applicationData.showRedMsg = [...$applicationData.showRedMsg];
              }}
            />
            <Radio
              groupName="Form16Available"
              groupValue="No"
              groupId="Form16AvailableN"
              bind:groupVal={$applicationData.Form16Available}
              onClick={() => {
                $applicationData.showRedMsg = [
                  ...$applicationData.showRedMsg,
                  "From16 not available.",
                ];
              }}
            />
          </div>
        </div>
      {/if}
    {/if}
    {#if $applicationData.LoanName == "Business Loan" || $applicationData.LoanName == "Professional Loan"}
      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
        <p class="font-FourthHead text-subPara">
          Have you filed Income Tax Returns (ITRs) for <span class="underline"
            >the last 3 financial years</span
          > ?
        </p>
        <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
          <Radio
            groupName="ITRAvailable"
            groupValue="Yes"
            groupId="ITRAvailableY"
            bind:groupVal={$applicationData.ITRAvailable}
            onClick={() => {
              if (
                $applicationData.showRedMsg.indexOf(
                  "ITR for last 3 years not available."
                ) !== -1
              ) {
                $applicationData.showRedMsg.splice(
                  $applicationData.showRedMsg.indexOf(
                    "ITR for last 3 years not available."
                  ),
                  1
                );
              }
              $applicationData.showRedMsg = [...$applicationData.showRedMsg];
            }}
          />
          <Radio
            groupName="ITRAvailable"
            groupValue="No"
            groupId="ITRAvailableN"
            bind:groupVal={$applicationData.ITRAvailable}
            onClick={() => {
              $applicationData.showRedMsg = [
                ...$applicationData.showRedMsg,
                "ITR for last 3 years not available.",
              ];
            }}
          />
        </div>
      </div>
      {#if $applicationData.LoanName == "Business Loan" && $applicationData.ITRAvailable}
        <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
          <p class="font-FourthHead text-subPara">
                     Do you have Current, OD, or CC accounts in any bank with a total active history of 3 years or more?


          </p>
          <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
            <Radio
              groupName="currentAccount"
              groupValue="Yes"
              groupId="currentAccountY"
              bind:groupVal={$applicationData.haveCurrentAccount}
              onClick={() => {
                if (
                  $applicationData.showRedMsg.indexOf(
                    "You have not current Account,Overdraft (OD),Cash Credit (CC)"
                  ) !== -1
                ) {
                  $applicationData.showRedMsg.splice(
                    $applicationData.showRedMsg.indexOf(
                      "You have not current Account,Overdraft (OD),Cash Credit (CC)"
                    ),
                    1
                  );
                }
                $applicationData.showRedMsg = [...$applicationData.showRedMsg];
              }}
            />
            <Radio
              groupName="currentAccount"
              groupValue="No"
              groupId="currentAccountN"
              bind:groupVal={$applicationData.haveCurrentAccount}
              onClick={() => {
                $applicationData.showRedMsg = [
                  ...$applicationData.showRedMsg,
                  "You have not current Account,Overdraft (OD),Cash Credit (CC)",
                ];
              }}
            />
          </div>
        </div>
        {#if $applicationData?.haveCurrentAccount}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <p class="font-FourthHead text-subPara">
              Is the GST registration with the current account <span
                class="underline"
                >three years old
              </span> ?
            </p>
            <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
              <Radio
                groupName="gstRegistration"
                groupValue="Yes"
                groupId="gstRegistrationY"
                bind:groupVal={$applicationData.gstRegistration}
                onClick={() => {
                  if (
                    $applicationData.showRedMsg.indexOf(
                      "GST registration with current account not three year old."
                    ) !== -1
                  ) {
                    $applicationData.showRedMsg.splice(
                      $applicationData.showRedMsg.indexOf(
                        "GST registration with current account not three year old."
                      ),
                      1
                    );
                  }
                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                  ];
                }}
              />
              <Radio
                groupName="gstRegistration"
                groupValue="No"
                groupId="gstRegistrationN"
                bind:groupVal={$applicationData.gstRegistration}
                onClick={() => {
                  $applicationData.showRedMsg = [
                    ...$applicationData.showRedMsg,
                    "GST registration with current account not three year old.",
                  ];
                }}
              />
            </div>
          </div>
        {/if}

        {#if $applicationData.gstRegistration == "Yes"}
          <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
            <!-- <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]"> -->
            <p class="font-FourthHead text-subPara">
              Please enter your GST Number ?
            </p>
            <!-- </div> -->

            <div class="w-full relative">
              <div
                class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-iconColor"
              >
                <i class="fa-solid fa-building"></i>
              </div>
              <div>
                <input
                  type="text"
                  on:wheel={(event) => event.currentTarget.blur()}
                  placeholder="Enter GST Number"
                  bind:value={$applicationData.gstNumber}
                  on:input={() => {
                    isValid = true;
                    $applicationData.ApplicantIsNRI = "";
                  }}
                  on:change={validateGST}
                  class="border outline-none font-Paragraph text-minParaFont w-full border-iconColor p-[0.7rem] rounded-md px-[3rem] focus:ring-2 ring-btnBg"
                />
              </div>
            </div>
          </div>
          {#if !isValid}
            <p
              class="font-Paragraph text-miniParaFont"
              class:text-green-600={isValid}
              class:text-red-600={!isValid}
            >
              {isValid ? "Valid GST Number ✅" : "Invalid GST Number ❌"}
            </p>
          {/if}
        {/if}
      {/if}
    {/if}

    {#if $applicationData.Form16Available || ($applicationData.ITRAvailable && $applicationData.LoanName == "Professional Loan") || $applicationData.gstRegistration}
      <div class="flex flex-col gap-4 mt-[3rem] md:mt-[5rem]">
        <p class="font-FourthHead text-subPara">
          If applicant or any of the co-applicants is NRI?
        </p>
        <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
          <Radio
            groupName="ApplicantIsNRI"
            groupValue="Yes"
            groupId="ApplicantIsNRIY"
            bind:groupVal={$applicationData.ApplicantIsNRI}
            onClick={() => {
              $applicationData.showRedMsg = [
                ...$applicationData.showRedMsg,
                "Applicant is NRI",
              ];
            }}
          />
          <Radio
            groupName="ApplicantIsNRI"
            groupValue="No"
            groupId="ApplicantIsNRIN"
            bind:groupVal={$applicationData.ApplicantIsNRI}
            onClick={() => {
              if (
                $applicationData.showRedMsg.indexOf("Applicant is NRI") !== -1
              ) {
                $applicationData.showRedMsg.splice(
                  $applicationData.showRedMsg.indexOf("Applicant is NRI"),
                  1
                );
              }
              $applicationData.showRedMsg = [...$applicationData.showRedMsg];
            }}
          />
        </div>
      </div>
    {/if}

    {#if $applicationData.showRedMsg.length > 0 && ($applicationData.ApplicantIsNRI == "Yes" || $applicationData.ApplicantIsNRI == "No")}
      <div
        class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
      >
        <div
          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-dangerColor"
        ></div>
        <div>
          <p class="font-Paragraph text-leastPara italic">
            We regret to inform you that we are unable to process you request at
            this time due to the following reasons:
          </p>
          <ol class="pl-2">
            {#each $applicationData.showRedMsg as item, i}
              <li class="list-decimal font-Paragraph text-leastPara italic">
                {item}
              </li>
            {/each}
          </ol>
        </div>
      </div>
    {:else if $applicationData.showYellowMsg.length > 0 && $applicationData.showRedMsg.length == 0 && (($applicationData.ApplicantIsNRI == "Yes" && ($applicationData.UnstableCountries || $applicationData.LoanName != "Personal Loan")) || $applicationData.ApplicantIsNRI == "No")}
      <div
        class="border border-iconColor rounded-md p-[0.7rem] w-full relative"
      >
        <div
          class="absolute h-full top-0 rounded-tl-md rounded-bl-md left-0 border-2 border-yellow-500"
        ></div>
        <ol class="pl-2">
          {#if $applicationData.approvedByAuthority == "No" || ($applicationData.approvedByAuthority == "Yes" && $applicationData.asPerMap == "No")}
            <li class="list-disc font-Paragraph text-leastPara italic">
              As your property is not as per map, only NBFC banks can approve
              your loan. You'll have to search which NBFC working in your
              location.
            </li>
          {/if}
        </ol>
      </div>
    {/if}

    {#if $applicationData.ApplicantIsNRI == "No" && $applicationData.showRedMsg.length == 0 && ((isValid && $applicationData.gstNumber && $applicationData.LoanName == "Business Loan") || $applicationData.LoanName == "Personal Loan" || $applicationData.LoanName == "Professional Loan")}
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

<!-- </div> -->

<!-- </div> -->

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }
</style>
