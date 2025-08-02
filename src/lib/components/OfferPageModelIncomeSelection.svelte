<script>
  import { applicationData } from "$lib/store/stores.js";
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  export let show = false;
  export let title = "Unlock Your Offer";
  export let message = "Choose income type for Self-Employed to update results.";
  export let onClick = () => {};
  export let loaderValue = false;

  let selected = false;

  function toggleSelect(value, index, key) {
    $applicationData.takeHighestIncome = "Self selected by user";
    const length = $applicationData.allApplicantDetails[index].incomeTable.length;
    $applicationData.allApplicantDetails[index].monthlyIncome = Math.round(value / (length * 12));
    $applicationData.allApplicantDetails[index].takeIncomeType = key;
    selected = true;
  }

  function selectCurrentBalance(amount, index) {
    $applicationData.takeHighestIncome = "Self selected by user";
    $applicationData.allApplicantDetails[index].monthlyIncome = amount;
    $applicationData.allApplicantDetails[index].takeIncomeType = "currentAccountBalance";
    selected = true;
  }

  function close() {
    onClick();
    dispatch('close');
    show = false;
    loaderValue = true;
  }

  $: applicantCount = $applicationData.allApplicantDetails?.filter(applicant =>
    applicant.EmploymentType === "Self-employed(Professional)" ||
    applicant.EmploymentType === "Self-employed(Businessman)" ||
    applicant.EmploymentType === "Self-employed(Others)"
  ).length || 0;

  $: modalWidth =
    applicantCount === 1 ? '450px'
    : applicantCount === 2 ? '750px'
    : '1000px';

  $: cardLayoutClass =
    applicantCount === 1 ? 'flex justify-center'
    : applicantCount === 2 ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4';
</script>

{#if show}
  <div class="fixed inset-5 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
    <div
      class="bg-white rounded-2xl shadow-xl w-full p-6 md:p-8 relative animate-fade-in"
      style={`max-width: ${modalWidth}`}
      role="dialog"
      aria-modal="true"
    >
      <!-- Close Button -->
      <button
        class="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-xl"
        on:click={close}
        aria-label="Close modal"
      >
        &times;
      </button>

      <!-- Icon -->
      <div class="flex justify-center mb-4">
        <svg class="w-12 h-12 text-green-500" fill="none" stroke="currentColor" stroke-width="2"
          viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round"
            d="M13 16h-1v-4h-1m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>

      <!-- Title & Message -->
      <div class="text-center mb-6">
        <!-- <h2 class="text-xl md:text-2xl font-bold text-gray-800">{title}</h2> -->
        <p class="text-gray-600 text-sm md:text-base mt-2">{message}</p>
      </div>

      <!-- Dynamic Applicant Details -->
      <div class="space-y-6">
        {#if $applicationData.allApplicantDetails?.length > 0}
          <div class={cardLayoutClass}>
            {#each $applicationData.allApplicantDetails as applicant, index}
              {#if applicant.EmploymentType === "Self-employed(Professional)" || applicant.EmploymentType === "Self-employed(Businessman)" || applicant.EmploymentType === "Self-employed(Others)"}
                <div class="bg-gray-50 p-4 rounded-lg shadow-sm w-full">
                  <p class="text-sm text-gray-600 font-Paragraph text-minParaFont mb-1">
                    Applicant Name: <span class="text-gray-900">{applicant.title} {applicant.fullNameOfApplicant}</span>
                  </p>
                  <p class=" font-Paragraph text-minParaFont text-gray-600 mb-3">Employment Type: {applicant.EmploymentType}</p>

                  <p class=" font-FourthHead text-minParaFont  text-gray-800 mb-2">Select Income Type</p>
                  <div class="flex flex-col gap-2">
                    {#each Object.entries(applicant.totals) as [key, value]}
                      <button
                        type="button"
                        class={`w-full flex justify-between items-center px-4 py-2 rounded-lg border font-Paragraph text-minParaFont
                          transition-all duration-200
                          ${applicant.takeIncomeType === key
                            ? 'bg-green-100 border-green-500 text-green-800 '
                            : 'bg-white border-gray-300 text-gray-700 hover:border-green-500'}`}
                        on:click={() => toggleSelect(value, index, key)}
                      >
                        <span>Total {key}</span>
                        <span>₹ {Math.round(value).toLocaleString('en-IN')}</span>
                      </button>
                    {/each}

                    <button
                      type="button"
                      class={`w-full flex justify-between items-center px-4 py-2 rounded-lg border font-Paragraph text-minParaFont
                        transition-all duration-200
                        ${applicant.takeIncomeType === "currentAccountBalance"
                          ? 'bg-green-100 border-green-500 text-green-800  '
                          : 'bg-white border-gray-300 text-gray-700 hover:border-green-500'}`}
                      on:click={() => selectCurrentBalance(applicant.currentAccountBalance, index)}
                    >
                      <span>Total Current A/C Balance</span>
                      <span>₹ {Math.round(applicant.currentAccountBalance).toLocaleString('en-IN')}</span>
                    </button>
                  </div>
                </div>
              {/if}
            {/each}
          </div>
        {/if}
      </div>

      <!-- CTA Button -->
      {#if selected}
        <button
          on:click={close}
          class="mt-8 w-full py-3 bg-green-600 text-white font-FourthHead text-paraFont rounded-lg hover:bg-green-700 transition duration-200"
        >
          Calculate
        </button>
      {/if}
    </div>
  </div>
{/if}

<style>
  .animate-fade-in {
    animation: fadeIn 0.3s ease-out;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
