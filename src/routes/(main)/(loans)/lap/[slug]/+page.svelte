<script>
  import { page } from "$app/state";
  import LapBt from "$lib/components/LapBT.svelte";
  import LapBtWithTopUp from "$lib/components/LapBTWithTopUp.svelte";
  import LapNewLoan from "$lib/components/LapNewLoan.svelte";
  import TopUpPlot from "$lib/components/TopUpPlot.svelte";
  import UnlockingPowerCollateralArticle from "$lib/components/UnlockingPowerCollateralArticle.svelte";
  import BusinessFinancialHealth from "$lib/components/BusinessFinancialHealth.svelte";
  import LapvsDOD from "$lib/components/LapvsDOD.svelte";
  import DodArticle from "$lib/components/DodArticle.svelte";
  import DataConsolidation from "$lib/components/DataConsolidation.svelte";
  import PageNotFound from "$lib/components/PageNotFound.svelte";

  $: slug = page.params.slug;
  const componentMap = {
    "new-loan": LapNewLoan,
    "balance-transfer": LapBt,
    "top-up": TopUpPlot,
    "balance-transfer-with-top-up": LapBtWithTopUp,
    "business-financial-health": BusinessFinancialHealth,
    "unlocking-power-of-collateral": UnlockingPowerCollateralArticle,
    "LAPvsDOD": LapvsDOD,
    "dropline-overdraft": DodArticle,
    "what-is-debt-consolidation": DataConsolidation,
  };

  $: Component = componentMap[slug] || PageNotFound;
</script>

<svelte:component this={Component} {slug} />
