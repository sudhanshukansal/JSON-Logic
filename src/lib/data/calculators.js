
import EmiCalc from "$lib/components/EmiCalc.svelte";
import EligibilityCalculator from "$lib/components/EligibilityCalculator.svelte";
import AffordabilityCalculator from "$lib/components/AffordabilityCalculator.svelte";
import BalanceTransferCalculator from "$lib/components/BalanceTransferCalculator.svelte";
import StampDuty from "$lib/components/StampDuty.svelte";

export const basicCalculators = [
  { slug: "emi-calculator", name: "EMI Calculator", component: EmiCalc },
  {
    slug: "eligibility-calculator",
    name: "Eligibility Calculator",
    component: EligibilityCalculator,
  },
  {
    slug: "affordability-calculator",
    name: "Affordability Calculator",
    component: AffordabilityCalculator,
  },
  {
    slug: "balance-transfer-calculator",
    name: "Balance Transfer Calculator",
    component: BalanceTransferCalculator,
  },
  {
    slug: "stampDuty-calculator",
    name: "Stamp Duty Calculator",
    component: StampDuty,
  },
];

export const defaultCalculatorId = "emi-calculator";
