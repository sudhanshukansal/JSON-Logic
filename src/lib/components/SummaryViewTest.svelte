<script lang="ts">
  import {
    Building2,
    User,
    ChevronDown,
    ChevronUp,
    Award,
    Trash2,
    Pencil,
    Eye,
    EyeOff,
  } from "lucide-svelte";
  import BusinessIncomeForm from "$lib/components/BusinessIncomeFormTest.svelte";
  import SalariedIncomeForm from "$lib/components/SalariedIncomeFormTest.svelte";
  import { clickOutside } from "$lib/actions/clickOutside.js";
  import { createEventDispatcher } from "svelte";

  interface BusinessIncome {
    year: string;
    turnover: string;
    profit: string;
    depreciation: string;
    interestOnLoan: string;
    monthlyAvgBalance: string;
    cibilScore: string;
  }

  interface SalariedIncome {
    grossIncome: string;
    netIncome: string;
    otherIncome: string;
    cibilScore: string;
  }

  interface Applicant {
    id: string;
    name: string;
    type: "salaried" | "business";
    businessIncome?: BusinessIncome;
    salariedIncome?: SalariedIncome;
    isExpanded: boolean;
  }

  export let applicants: Applicant[] = [];

  

  const dispatch = createEventDispatcher();

  // function handleOutsideClick() {
  //   applicant.isEditingName = false;
  // }

  function update(updated: Applicant) {
    dispatch("updateApplicant", updated);
  }

  function toggleApplicant(index: number) {
    applicants[index].isExpanded = !applicants[index].isExpanded;
    applicants = [...applicants]; // trigger reactivity
  }

  function handleBusinessIncomeChange(
    index: number,
    businessIncome: BusinessIncome
  ) {
    applicants[index].businessIncome = businessIncome;
    update(applicants[index]);
  }

  function handleSalariedIncomeChange(
    index: number,
    salariedIncome: SalariedIncome
  ) {
    applicants[index].salariedIncome = salariedIncome;
    update(applicants[index]);
  }

  function deleteApplicant(index: number) {
    applicants.splice(index, 1);
    applicants = [...applicants]; // Trigger reactivity
    dispatch("deleteApplicant", { index });
  }

  function handleNameChange(name: string) {
    update({ ...applicant, name });
  }
</script>

<div class="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 w-full">
  <div class="gap-3">
    {#each applicants as applicant, index (applicant.id)}
      <div class="bg-gray-50 rounded-xl flex flex-col w-full">
        <div class="flex items-center justify-between p-3 w-full">
          <div class="flex items-start gap-3">
            <div
              class={`w-6 h-6 rounded-full flex items-center justify-center text-white font-FourthHead text-para ${
                applicant.type === "business" ? "bg-blue-600" : "bg-emerald-600"
              }`}
            >
              {index + 1}
            </div>
            <div class="flex flex-col gap-2">
              {#if applicant.isEditingName}
                <input
                  type="text"
                  bind:value={applicant.name}
                  use:clickOutside={() => {
                    applicant.isEditingName = false;
                    applicants = [...applicants]; // trigger reactivity
                  }}
                  placeholder={`Applicant ${index + 1} Name`}
                  class="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 {applicant.type ===
                  'business'
                    ? 'ring-blue-600'
                    : 'ring-emerald-600'} outline-none focus:border-transparent font-Paragraph text-para"
                />
              {:else}
                <button
                  class=" font-FourthHead text-para text-gray-900 cursor-pointer flex items-center gap-2"
                  on:click={() => {
                    applicant.isEditingName = true;
                    applicants = [...applicants]; // trigger reactivity
                  }}
                >
                  {applicant.name || `Applicant ${index + 1} `}
                  <Pencil size={15} />
                </button>
              {/if}

              <div
                class="flex items-center gap-1 font-Paragraph text-leastMiniFont"
              >
                {#if applicant.type === "business"}
                  <Building2 class="w-3 h-3 text-blue-600" />
                  <span class="text-blue-700">Business</span>
                {:else}
                  <User class="w-3 h-3 text-emerald-600" />
                  <span class="text-emerald-700">Salaried</span>
                {/if}
              </div>
            </div>
          </div>
          <div class="flex items-center">
            <button
              on:click={() => deleteApplicant(index)}
              class="flex items-center gap-2 px-2 py-1 text-dangerColor hover:bg-dangerColor/20 rounded-lg transition-colors"
              title="Delete Applicant"
            >
              <Trash2 class="w-5 h-5" />
            </button>

            <button
              on:click={() => toggleApplicant(index)}
              class="flex items-center gap-2 px-2 py-1 {applicant.type ===
              'business'
                ? 'text-blue-600'
                : 'text-emerald-600'} hover:bg-blue-100 rounded-lg transition-colors"
            >
              {#if applicant.isExpanded}
                <ChevronUp class="w-5 h-5" />
              {:else}
                <ChevronDown class="w-5 h-5" />
              {/if}
            </button>
          </div>
        </div>

        {#if applicant.isExpanded}
          <div class="p-6">
            {#if applicant.type === "business"}
              <BusinessIncomeForm
                data={applicant.businessIncome}
                on:change={(e) => handleBusinessIncomeChange(index, e.detail)}
              />
            {:else if applicant.type === "salaried"}
              <SalariedIncomeForm
                data={applicant.salariedIncome}
                on:change={(e) => handleSalariedIncomeChange(index, e.detail)}
              />
            {/if}
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>
