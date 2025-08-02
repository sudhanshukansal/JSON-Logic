<script>
  import { page } from "$app/state";
  import AdjustYourBudget from "$lib/components/AdjustYourBudget.svelte";
  import BehavioralScienceBehindBudgeting from "$lib/components/BehavioralScienceBehindBudgeting.svelte";
  import BudgetingTips from "$lib/components/BudgetingTips.svelte";
  import CostOfLiving from "$lib/components/CostOfLiving.svelte";
  import FinancialHardship from "$lib/components/FinancialHardship.svelte";
  import MakeBudget from "$lib/components/MakeBudget.svelte";

  export let data;
  let slug = page.params.slug;
</script>

{#if data.title === "cost-of-living"}
  <CostOfLiving {slug} />
{:else if data.title === "financial-hardship"}
  <FinancialHardship {slug} />
{:else if data.title === "how-to-make-budget"}
  <MakeBudget {slug} />
{:else if data.title === "budgeting-tips"}
  <BudgetingTips {slug} />
  {:else if data.title === "behavioral-science-behind-budgeting"}
  <BehavioralScienceBehindBudgeting {slug}/>
  {:else if data.title === "adjust-your-budget"}
  <AdjustYourBudget {slug} />
{/if}
