<script>
  import { page } from "$app/stores";
  import ConstructionLoan from "$lib/components/ConstructionLoan.svelte";
  import PlotConstructionLoan from "$lib/components/Plot&ConstructionLoan.svelte";
  import PlotEquityLoan from "$lib/components/Plot&EquityLoan.svelte";
  import PlotLoanOnly from "$lib/components/PlotLoanOnly.svelte";
  import PlotLoanOnlyChallenges from "$lib/components/PlotLoanOnlyChallenges.svelte";
  import PlotLoanSupport from "$lib/components/PlotLoanSupport.svelte";
  import AgriculturalToResidential from "$lib/components/AgriculturalToResidential.svelte";
  import PageNotFound from "$lib/components/PageNotFound.svelte";

  $: slug = $page.params.slug;

  const componentMap = {
    "plot-only-loan": PlotLoanOnly,
    "construction-loan": ConstructionLoan,
    "plot-and-construction-loan": PlotConstructionLoan,
    "plot-and-equity-loan": PlotEquityLoan,
    "plot-only-loan-challenges": PlotLoanOnlyChallenges,
    "plot-loan-support": PlotLoanSupport,
    "agricultural-to-residential": AgriculturalToResidential,
  };

  $: Component = componentMap[slug] || PageNotFound;
</script>

<svelte:component this={Component} {slug} />
