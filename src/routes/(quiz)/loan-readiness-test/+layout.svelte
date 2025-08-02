<script>
  import Loader from "$lib/components/Loader.svelte";
  import { onMount } from "svelte";

  let loading = true;

  onMount(() => {
    setTimeout(() => {
      loading = false;
    }, 1000);
  });
</script>

<div
  class="bg-mainBg -z-10 h-full min-h-screen flex flex-col justify-center items-center py-[2rem] mx-auto w-full"
>
  {#if loading}
    <div class="flex flex-col justify-center items-center w-full mx-auto">
      <Loader />
    </div>
  {:else}
    <div
      class="flex flex-col justify-center items-center mx-auto relative w-full"
    >
      <slot />
    </div>
  {/if}
</div>
