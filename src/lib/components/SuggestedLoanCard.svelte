<script lang="ts">
  import { CheckCircle2 } from "lucide-svelte";

  export let lender: string;
  export let lenderLogo: string;
  export let type: string;
  export let amount: string;
  export let interest: string;
  export let tenure: string;
  export let processingFee: string;
  export let features: string[];
</script>

<div class="bg-white rounded-xl shadow overflow-hidden card-hover">
  <div class="p-6">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center">
        <div
          class="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden"
        >
          <img src={lenderLogo} alt={lender} class="w-10 h-10 object-contain" />
        </div>
        <div class="ml-3">
          <h3 class="font-semibold text-gray-900">{lender}</h3>
          <p class="text-xs text-gray-500">{type}</p>
        </div>
      </div>
      <span class="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full"
        >Top Offer</span
      >
    </div>

    <div class="mb-4">
      <div class="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p class="text-xs text-gray-500">Loan Amount</p>
          <p class="font-semibold">{amount}</p>
        </div>
        <div>
          <p class="text-xs text-gray-500">Interest Rate</p>
          <p class="font-semibold">{interest}</p>
        </div>
        <div>
          <p class="text-xs text-gray-500">Tenure</p>
          <p class="font-semibold">{tenure}</p>
        </div>
        <div>
          <p class="text-xs text-gray-500">Processing Fee</p>
          <p class="font-semibold">{processingFee}</p>
        </div>
      </div>

      <div class="space-y-2">
        {#each features as feature, index}
          <div class="flex items-center text-sm">
            <CheckCircle2 size={16} class="text-green-500 mr-2" />
            <span>{feature}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <div class="flex border-t border-gray-100">
    <button
      class="flex-1 py-3 bg-white text-blue-600 hover:bg-blue-50 font-medium transition-colors border-r border-gray-100"
    >
      Compare
    </button>
    <button
      class="flex-1 py-3 bg-blue-600 text-white hover:bg-blue-700 font-medium transition-colors"
    >
      Apply Now
    </button>
  </div>
</div>
