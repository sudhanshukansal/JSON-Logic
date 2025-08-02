<script>
  import { page } from "$app/state";
  import ApplicationProcess from "$lib/components/ApplicationProcess.svelte";
  import CareerFaq from "$lib/components/CareerFAQ.svelte";
  import WorkingWithUs from "$lib/components/WorkingWithUs.svelte";

  export let data;
  export let userData;

  let slug = page.params.slug;

  // //console.log(slug)
</script>

{#if data.title === "application-process"}
  <ApplicationProcess {slug} />
{:else if data.title === "working-with-us"}
  <WorkingWithUs {slug} />
{:else if data.title === "career-FAQ"}
  <CareerFaq {slug} />
{/if}
