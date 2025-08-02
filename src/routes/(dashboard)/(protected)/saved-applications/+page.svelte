<script>
  import { onMount } from "svelte";
  import { applicationData } from "$lib/store/stores";
  import { goto } from "$app/navigation";
  export let data;

  $: Applications = data.Application;
  // $: console.log(data.Application, "saved data");

  let ongoingApplications = [];
  let isLoading = true;

  // Group applications by loan type
  $: groupedByLoanType = Applications.reduce((acc, app) => {
    const loanType = app.LoanName || "Unknown";
    if (!acc[loanType]) acc[loanType] = [];
    acc[loanType].push(app);
    return acc;
  }, {});

  onMount(async () => {
    try {
      isLoading = true;
      applicationData.set(Applications);
    } catch (error) {
      console.error("Error fetching ongoing applications:", error);
    } finally {
      isLoading = false;
    }
  });
  function sendToTheOffer(app, loanType) {
    // console.log(app, "sendToTheOffer");
    delete app.ApplicationId;
    $applicationData = app;
    // console.log(app, "after delete");
    if (loanType === "Personal Loan") {
      goto("/get-started/collateral-free-loans/our-offers");
    }
    // if(loanType === "Home Loan"){
    //   window.location.href = "/homeLoan";
    // }
    // if(loanType === "Business Loan"){
    //   window.location.href = "/businessLoan";
    // }
  }
</script>

<main>
  <h2 class="text-2xl font-bold mb-6">Ongoing Applications</h2>

  {#if isLoading}
    <p class="text-gray-500">Loading applications...</p>
  {:else if Object.keys(groupedByLoanType).length > 0}
    {#each Object.entries(groupedByLoanType) as [loanType, applications]}
      <!-- {JSON.stringify(applications)} -->

      <div class="loan-type-section">
        <!-- <h3 class="text-lg font-semibold my-4">{loanType}</h3> -->
        <div class="overflow-x-auto">
          <table class="table-auto w-full text-left border-collapse">
            <thead class="bg-gray-200 text-gray-600">
              <tr class="text-sm">
                <th class="py-2 px-2">Bank Name</th>
                <th class="py-2 px-2">Loan ID</th>
                <th class="py-2 px-2">Loan Type</th>
                <th class="py-2 px-2">Applicant</th>
                <th class="py-2 px-2">Sanction Amount</th>
                <th class="py-2 px-2">Submitted</th>
                <th class="py-2 px-2">Actions</th>
              </tr>
            </thead>
            <tbody class="text-sm">
              {#each applications as app}
                {#each app.banksAddedToCart as item}
                  {#if item && item.BankName}
                    <tr class="border-b hover:bg-gray-50">
                      <td class="py-3 px-2">{item.BankName || "--"}</td>
                      <td class="py-3 px-2">{app.ApplicationId || "--"}</td>
                      <td class="py-3 px-2">{loanType || "--"}</td>
                      <td class="py-3 px-2">
                        {#if app.allApplicantDetails && app.allApplicantDetails.length > 0}
                          {app.allApplicantDetails[0].fullNameOfApplicant ||
                            "--"}
                        {:else}
                          --
                        {/if}
                      </td>
                      <td class="py-3 px-2">
                        ₹{item.SanctionAmount?.toLocaleString("en-IN") ||
                          "--"}/-
                      </td>
                      <td class="py-3 px-2">{app.submittedAt || "--"}</td>
                      <td class="py-3 px-2">
                        <div class="flex gap-2">
                          <button
                            class="bg-transparent text-blue-500 hover:bg-blue-100 rounded-full p-2"
                            title="View"
                            on:click={() => {
                              sendToTheOffer(app, loanType);
                            }}
                          >
                            See Offer
                          </button>
                        </div>
                      </td>
                    </tr>
                  {/if}
                {/each}
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    {/each}
  {:else}
    <p class="text-gray-500">No ongoing applications found.</p>
  {/if}
</main>

<style>
  .loan-type-section {
    margin-bottom: 2rem;
  }
  .table-auto th,
  .table-auto td {
    min-width: 120px;
  }
  .table-auto {
    border: 1px solid #e5e7eb;
  }
  .table-auto th {
    font-weight: 600;
  }
  .table-auto td {
    vertical-align: middle;
  }
</style>
