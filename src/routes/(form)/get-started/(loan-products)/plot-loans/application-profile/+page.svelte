<script>
  import NavigationButton from "$lib/components/NavigationButton.svelte";
  import { applicationData } from "$lib/store/stores.js";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";

  let activeTab = "applicants";
  function setActiveTab(tab) {
    activeTab = tab;
  }
  const tabs = [
    { id: "applicants", label: "Applicants Details" },
    { id: "basic", label: "Basic Details" },
    { id: "property", label: "Property Details" },
    { id: "mortgage", label: "Mortgage Details" },
  ];

  let loaderValue = false;
</script>

{#if !loaderValue}
  <section
    class="w-full bg-white text-black rounded-3xl z-10 shadow-md shadow-firstBg/50 border relative"
  >
    <div
      class="flex justify-center px-[1rem] md:px-[2rem] lg:px-0 flex-col gap-8 md:flex-row lg:flex-row mx-auto w-full md:py-10"
    >
      <div class="absolute right-[2rem] top-4 w-full">
        <FormLogo />
      </div>
      <div
        class="sm:w-fit xs:w-[90%] sm:px-4 py-2 rounded-sm flex md:flex-no-wrap xs:flex-wrap md:gap-4 xs:gap-1 justify-center bg-gray-800 text-white cursor-pointer md:text-lg md:font-Paragraph text-minParaFont md:text-subParaFont xs:text-sm"
      >
        {#each tabs as tab}
          <button
            type="button"
            class="px-4 border-b-2 active:border-yellow-600 rounded-b-md"
            class:border-yellow-600={activeTab === tab.id ? "selected" : ""}
            on:click={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        {/each}
      </div>

      <div class=" w-screen">
        {#if activeTab == "applicants"}
          <div class="w-11/12 mx-auto">
            <div class="border-2 p-5 grid w-11/12 mx-auto my-10 gap-4">
              <div class=" p-2 flex w-11/12 mx-auto">
                <div class="w-full">Questions</div>
                <div class="w-full">User Answers</div>
              </div>
              {#each $applicationData.allApplicantDetails as item, i}
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Applicant Type</div>
                  <div class=" w-full">
                    {#if i == 0}
                      : Primary
                    {:else}
                      : Co-Applicant #{i}
                    {/if}
                  </div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Name</div>
                  <div class=" w-full">
                    : {item.title}
                    {item.fullNameOfApplicant}
                  </div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Date Of Birth</div>
                  <div class=" w-full">: {item.dateOfBirth}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Role</div>
                  <div class=" w-full">: {item.existingRoleOfPerson}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Employment Type</div>
                  <div class=" w-full">: {item.EmploymentType}</div>
                </div>
                {#if item.monthlyIncome}
                  <div class=" flex w-11/12 mx-auto">
                    <div class=" w-full">Monthly Income</div>
                    <div class=" w-full">
                      : {item.monthlyIncome.toLocaleString("en-IN", {
                        style: "currency",
                        currency: "INR",
                      })}
                    </div>
                  </div>
                {/if}

                {#if item.totalEMIs}
                  <div class=" flex w-11/12 mx-auto">
                    <div class=" w-full">Running EMIs</div>
                    <div class=" w-full">
                      : {item.totalEMIs.toLocaleString("en-IN", {
                        style: "currency",
                        currency: "INR",
                      })}
                    </div>
                  </div>
                {/if}

                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">credit Score</div>
                  <div class=" w-full">: {item.creditScore}</div>
                </div>
                {#if i != $applicationData.allApplicantDetails.length - 1}
                  <hr />
                {/if}
              {/each}
            </div>
          </div>
        {/if}

        {#if activeTab == "basic"}
          <div class=" w-11/12 mx-auto">
            <div class="border-2 p-5 grid w-11/12 mx-auto my-10 gap-4">
              <div class=" p-2 flex w-11/12 mx-auto">
                <div class="w-full">Questions</div>
                <div class="w-full">User Answers</div>
              </div>
              {#each Array($applicationData) as item, i}
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Loan Name</div>
                  <div class=" w-full">
                    : {item.LoanName}
                  </div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Loan Type</div>
                  <div class=" w-full">: {item.LoanType}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Any Applicant is NRI</div>
                  <div class=" w-full">: {item.ApplicantIsNRI}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">
                    Any Applicant's Cibil is Less Than 650
                  </div>
                  <div class=" w-full">: {item.CibilLessThan650}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">
                    Any Applicant Made Late Payments in any Loan
                  </div>
                  <div class=" w-full">: {item.MadeLatePayments}</div>
                </div>
                {#if i != $applicationData.allApplicantDetails.length - 1}
                  <hr />
                {/if}
              {/each}
            </div>
          </div>
        {/if}

        {#if activeTab == "property"}
          <div class=" w-11/12 mx-auto">
            <div class="border-2 p-5 grid w-11/12 mx-auto my-10 gap-4">
              <div class=" p-2 flex w-11/12 mx-auto">
                <div class="w-full">Questions</div>
                <div class="w-full">User Answers</div>
              </div>
              {#each Array($applicationData) as item, i}
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property approved by Authority</div>
                  <div class=" w-full">: {item.approvedByAuthority}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property as per map</div>
                  <div class=" w-full">: {item.asPerMap}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property Registered</div>
                  <div class=" w-full">: {item.ifPropertyRegistered}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property Stage</div>
                  <div class=" w-full">: {item.PropertyStage}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property Construction Stage</div>
                  <div class=" w-full">: {item.ConstructionStage}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  s
                  <div class=" w-full">Property Type</div>
                  <div class=" w-full">: {item.propertyType}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property construction type</div>
                  <div class=" w-full">: {item.constructionType}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property purchase type</div>
                  <div class=" w-full">: {item.purchaseType}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property State Name</div>
                  <div class=" w-full">: {item.propertyStateName}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Property City Name</div>
                  <div class=" w-full">: {item.propertyCityName}</div>
                </div>
                {#if i != $applicationData.allApplicantDetails.length - 1}
                  <hr />
                {/if}
              {/each}
            </div>
          </div>
        {/if}

        {#if activeTab == "mortgage"}
          <div class=" w-11/12 mx-auto">
            <div class="border-2 p-5 grid w-11/12 mx-auto my-10 gap-4">
              <div class=" p-2 flex w-11/12 mx-auto">
                <div class="w-full">Questions</div>
                <div class="w-full">User Answers</div>
              </div>
              {#each $applicationData.allApplicantDetails as item, i}
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Applicant Type</div>
                  <div class=" w-full">
                    {#if i == 0}
                      : Primary
                    {:else}
                      : Co-Applicant #{i}
                    {/if}
                  </div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Name</div>
                  <div class=" w-full">
                    : {item.title}
                    {item.fullNameOfApplicant}
                  </div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Roll</div>
                  <div class=" w-full">: {item.existingRoleOfPerson}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">Employment Type</div>
                  <div class=" w-full">: {item.EmploymentType}</div>
                </div>
                <div class=" flex w-11/12 mx-auto">
                  <div class=" w-full">credit Score</div>
                  <div class=" w-full">: {item.creditScore}</div>
                </div>
                {#if i != $applicationData.allApplicantDetails.length - 1}
                  <hr />
                {/if}
              {/each}
            </div>
          </div>
        {/if}
        <div class="w-1/3 mx-auto"><NavigationButton bind:loaderValue /></div>
      </div>
    </div>
  </section>
{:else}
  <div class="flex flex-col items-center justify-center h-screen">
    <Loader />
  </div>
{/if}
