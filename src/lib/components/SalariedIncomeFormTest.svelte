<script lang="ts">
  import { Wallet, PiggyBank, Plus, Award } from "lucide-svelte";

  export interface SalariedIncome {
    grossIncome: string;
    netIncome: string;
    otherIncome: string;
    cibilScore: string;
  }

  export let data: SalariedIncome;
  export let onChange: (updated: SalariedIncome) => void;

  function handleChange(field: keyof SalariedIncome, value: string) {
    onChange({ ...data, [field]: value });
  }

  const fields: {
    key: keyof SalariedIncome;
    label: string;
    icon: typeof Wallet;
    placeholder: string;
  }[] = [
    {
      key: "grossIncome",
      label: "Gross Income",
      icon: Wallet,
      placeholder: "₹ 0 per month",
    },
    {
      key: "netIncome",
      label: "Net Income",
      icon: PiggyBank,
      placeholder: "₹ 0 per month",
    },
    {
      key: "otherIncome",
      label: "Other Income",
      icon: Plus,
      placeholder: "₹ 0 per month",
    },
    {
      key: "cibilScore",
      label: "CIBIL Score",
      icon: Award,
      placeholder: "300-900",
    },
  ];
</script>

<div class="grid grid-cols-1 md:grid-cols-2 gap-4 ">
  {#each fields as { key, label, icon: Icon, placeholder }}
    <div class="flex flex-col space-y-2">
      <label for="" class="flex items-center gap-2 font-Paragraph text-para text-gray-700">
        <Icon class="w-4 h-4 text-emerald-600" />
        {label}
      </label>
      <input
        type="text"
        bind:value={data[key]}
        on:input={(e) => handleChange(key, e.target.value)}
        {placeholder}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors outline-none font-Paragraph text-para"
        aria-describedby={`${key}-help`}
      />
    </div>
  {/each}
</div>
