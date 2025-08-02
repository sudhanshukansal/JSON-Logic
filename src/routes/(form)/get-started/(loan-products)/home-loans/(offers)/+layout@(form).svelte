<script>
  import { onMount } from "svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { goto } from "$app/navigation";

  let loading = true;
  async function updater() {
    loading = true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    loading = false;
  }
  onMount(async () => {
    updater();
  });
</script>

<div>
  <header
    class="flex items-center justify-between h-16 md:h-[6rem] px-4 w-full bg-white"
  >
    <a aria-label="Home" href="/" class="no-underline hover:text-link-hover">
      <button type="button" class="flex flex-col items-center">
        <img
          src="/logo/logoBlack.svg"
          alt="digital-dsa-logo"
          class="h-[2rem] md:h-[2.5rem] lg:h-[3rem]"
        />
        <div class="hidden sm:block text-black">
          <p class="text-center font-FifthHead text-subParaFont">Digital DSA</p>
          <p class="font-SubPara text-minParaFont hidden lg:flex">
            powered by EYantrik
          </p>
        </div>
      </button>
    </a>

    <button
      class="px-6 py-2 text-sm font-FifthHead border-2 rounded-lg border-btnBg transition-all duration-150 hover:bg-brand active:bg-brand-pressed disabled:pointer-events-none disabled:border-secondary disabled:text-disabled"
      on:click={() => history.back()}
    >
      Go back
    </button>
  </header>
  <div class="bg-mainBg z-10 min-h-screen flex flex-col w-full relative">
    <div
      class="flex w-full md:w-11/12 xl:w-8/12 2xl:w-7/12 flex-col lg:flex-row px-1 md:px-0 mx-auto h-full relative z-30"
    >
      <slot />
    </div>
  </div>
</div>
