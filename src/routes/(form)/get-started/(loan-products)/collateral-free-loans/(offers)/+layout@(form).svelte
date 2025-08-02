<script>
  import { onMount } from "svelte";
  import Loader from "$lib/components/Loader.svelte";
  import Modal from "$lib/components/OfferModal.svelte";
  import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";

  let showModal = false;
  let dialogBox;

  function gotoHomePage() {
    window.location.href = "/";
  }

  function handleClick(event) {
    event.preventDefault();
    showModal = false;
    enableScroll();
  }

  function enableScroll() {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }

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
    class="flex items-center justify-between h-16 md:h-[6rem] px-4 w-full bg-white sticky top-0 relative z-40"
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

    <div>
      <LanguageSwitcher />
      <button
        class="px-6 py-2 text-leastPara font-FifthHead border-2 rounded-lg border-btnBg transition-all duration-150 hover:bg-brand active:bg-brand-pressed disabled:pointer-events-none disabled:border-secondary disabled:text-disabled"
        on:click={() => history.back()}
      >
        Go back
      </button>
    </div>
  </header>
  <div
    class="bg-mainBg z-10 min-h-[calc(100vh-6rem)] flex flex-col w-full relative"
  >
    {#if loading}
      <div
        class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
      >
        <Loader />
      </div>
    {:else}
      <div
        class="flex w-full md:w-11/12 lg:w-10/12 xl:w-8/12 2xl:w-7/12 flex-col lg:flex-row px-1 md:px-0 mx-auto h-full relative z-30"
      >
        <slot />
      </div>
    {/if}
  </div>
</div>

{#if showModal}
  <Modal bind:showModal bind:dialog={dialogBox}>
    <div class="flex flex-col gap-6 w-full">
      <!-- Modal Header -->
      <h2 class="text-minSubHead font-FourthHead text-gray-800">
        Are you sure you want to leave?
      </h2>

      <!-- Modal Body -->
      <p class="font-Paragraph text-subParaFont text-gray-600">
        If you go back to the homepage, all your form data will be lost. This
        action cannot be undone.
      </p>

      <!-- Modal Actions -->
      <div class="flex justify-end items-center gap-4 mt-4">
        <button
          type="button"
          class="w-full rounded-full border px-[2rem] py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto bg-btnBg text-black"
          on:click={handleClick}>Stay</button
        >

        <button
          type="button"
          class="w-full rounded-full border px-[2rem] py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto border-iconColor text-black"
          on:click={gotoHomePage}>Leave</button
        >
      </div>
    </div>
  </Modal>
{/if}
