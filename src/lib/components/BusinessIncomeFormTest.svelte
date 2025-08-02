<script lang="ts">
  import {
    Building2,
    TrendingUp,
    Calculator,
    CreditCard,
    Banknote,
    Award,
  } from "lucide-svelte";

  export interface BusinessIncome {
    year: string;
    turnover: string;
    profit: string;
    depreciation: string;
    interestOnLoan: string;
    monthlyAvgBalance: string;
    cibilScore: string;
  }

  export let data: BusinessIncome;
  export let onChange: (updated: BusinessIncome) => void;

  function handleChange(field: keyof BusinessIncome, value: string) {
    onChange({ ...data, [field]: value });
  }

  const fields: {
    key: keyof BusinessIncome;
    label: string;
    icon: typeof Building2;
    placeholder: string;
  }[] = [
    { key: "year", label: "Year", icon: Building2, placeholder: "e.g., 2023" },
    {
      key: "turnover",
      label: "Turnover",
      icon: TrendingUp,
      placeholder: "₹ 0",
    },
    { key: "profit", label: "Profit", icon: Calculator, placeholder: "₹ 0" },
    {
      key: "depreciation",
      label: "Depreciation",
      icon: TrendingUp,
      placeholder: "₹ 0",
    },
    {
      key: "interestOnLoan",
      label: "Interest on Loan",
      icon: CreditCard,
      placeholder: "₹ 0",
    },
    {
      key: "monthlyAvgBalance",
      label: "Monthly Average Balance (Last 6 months)",
      icon: Banknote,
      placeholder: "₹ 0",
    },
    {
      key: "cibilScore",
      label: "CIBIL Score",
      icon: Award,
      placeholder: "300–900",
    },
  ];
</script>

<!-- <div class="space-y-6"> -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {#each fields as { key, label, icon: Icon, placeholder }}
    <div class="space-y-2">
      <label
        for=""
        class="flex items-center gap-2 font-Paragraph text-para text-gray-700"
      >
        <Icon class="w-4 h-4 text-blue-600" />
        {label}
      </label>
      <input
        type="text"
        bind:value={data[key]}
        on:input={(e) => handleChange(key, e.target.value)}
        {placeholder}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors outline-none font-Paragraph text-para"
        aria-describedby={`${key}-help`}
      />
    </div>
  {/each}
</div>
<!-- </div> -->
