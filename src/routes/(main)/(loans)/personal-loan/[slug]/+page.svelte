<script>
  import { page } from "$app/stores";
  import PageNotFound from "$lib/components/PageNotFound.svelte";
 import PoliceLawyersLoanArticle from "$lib/components/PoliceLawyersLoanArticle.svelte";

  $: slug = $page.params.slug;

  // Mapping of slugs to components
  const componentMap = {
    "why-banks-avoid-loans-to-police-lawyers-politicians": PoliceLawyersLoanArticle,
   
  };

  $: Component = componentMap[slug] || PageNotFound;
</script>

<svelte:component this={Component} {slug} />
