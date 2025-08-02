<script lang="ts">
  import { fly } from "svelte/transition";
  import { cubicOut } from "svelte/easing";
  import { page } from "$app/state";
  import { applicationData } from "$lib/store/stores";
  import { clickOutside } from "$lib/actions/clickOutside";

  let isOpen = false;
  let showButton = true;
  let isAnimating = false;

  let message = "Need assistance with this product? We're here to help.";
  let hasResponded = false;

  function toggleHelp() {
    if (isOpen) {
      showButton = false;
    }
    isOpen = !isOpen;
    isAnimating = true;
  }

  let isMobileOpen = false;
  let showMobileButton = true;
  let isMobileAnimating = false;
  function mobileToggleHelp() {
    if (isMobileOpen) {
      showMobileButton = false;
    }
    // isMobileOpen = !isMobileOpen;
    isMobileOpen = false;
    isMobileAnimating = true;
  }

  async function handleClick() {
    message = "Please wait while we process your request...";
    const response = await fetchSupportMessage();
    message = response;
    hasResponded = true;
  }

  async function fetchSupportMessage(): Promise<string> {
    try {
      const res = await fetch("/api/helpWidget", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user: page, // make sure this is serializable
          application: $applicationData,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to get response");
      }

      const data = await res.json();
      return (
        data.message || "A support representative will contact you shortly."
      );
    } catch (error) {
      console.error("Support message fetch error:", error);
      return "We're sorry, something went wrong. Please try again later.";
    }
  }
</script>

<div class="relative">
  <div class="hidden lg:block fixed left-0 top-1/2 -translate-y-1/2 z-20">
    {#if isOpen}
      <div
        use:clickOutside={() => toggleHelp()}
        in:fly={{ x: -250, duration: 500, easing: cubicOut }}
        out:fly={{ x: -250, duration: 500, easing: cubicOut }}
        on:introend={() => (isAnimating = false)}
        on:outroend={() => {
          showButton = true;
          isAnimating = false;
        }}
        class="bg-btnBg flex items-center rounded-r-lg w-80 min-h-[120px] shadow-xl"
        role="dialog"
        aria-label="Help Information"
      >
        <div
          class="flex justify-between items-center w-full divide-x-2 divide-slate-400"
        >
          <div class="p-4">
            <h2 class="text-xl font-bold text-gray-800 mb-4">Need Help?</h2>
            <p class="text-gray-600 text-xs mb-2">{message}</p>
            {#if !hasResponded}
              <button
                type="button"
                class="text-xs hover:underline focus:outline-none"
                on:click={handleClick}
              >
                Click here to request support
              </button>
            {/if}
          </div>
          <button
            class="bg-btnBg text-black py-14 rounded-r-lg shadow-lg hover:bg-btnBg transition-colors duration-300 ml-4"
            on:click={toggleHelp}
            aria-expanded={isOpen}
            aria-label="Close Help Section"
          >
            <span class="-rotate-90 block font-semibold tracking-wide"
              >HELP?</span
            >
          </button>
        </div>
      </div>
    {:else if showButton}
      <button
        class="bg-btnBg text-black py-14 rounded-r-lg shadow-lg hover:bg-btnBg transition-colors duration-300"
        on:click={toggleHelp}
        aria-expanded={isOpen}
        aria-label="Open Help Section"
      >
        <span class="-rotate-90 block text-xs md:font-semibold md:tracking-wide"
          >HELP?</span
        >
      </button>
    {/if}
  </div>

  <div class="lg:hidden block fixed left-0 px-2 bottom-0 z-20">
    {#if isMobileOpen}
      <div
        use:clickOutside={() => mobileToggleHelp()}
        in:fly={{ y: 250, duration: 500, easing: cubicOut }}
        out:fly={{ y: 250, duration: 500, easing: cubicOut }}
        on:introend={() => (isMobileAnimating = false)}
        on:outroend={() => {
          showMobileButton = true;
          isMobileAnimating = false;
        }}
        class="bg-btnBg flex items-center rounded-t-lg shadow-xl w-full"
        role="dialog"
        aria-label="Help Information"
      >
        <div
          class="justify-between items-center w-full divide-y-2 divide-slate-400"
        >
          <div class="flex justify-between items-center">
            <button
              class="text-black py-2 px-8 rounded-t-lg transition-colors duration-300"
              aria-label="Close Help Section"
            >
              <span class="block font-semibold tracking-wide">Need Help?</span>
            </button>

            <button
              class="text-dangerColor font-Paragraph text-minParaFont p-4"
              on:click={() => {
                mobileToggleHelp();
              }}>Close</button
            >
          </div>

          <div class="p-4">
            <p class="text-gray-600 text-xs mb-2">{message}</p>
            {#if !hasResponded}
              <button
                type="button"
                class="text-xs hover:underline focus:outline-none"
                on:click={handleClick}
              >
                Click here to request support
              </button>
            {/if}
          </div>
        </div>
      </div>
    {:else if showMobileButton}
      <button
        class="bg-btnBg text-black py-2 px-8 rounded-t-lg shadow-lg hover:bg-btnBg transition-colors duration-300"
        on:click={() => (isMobileOpen = !isMobileOpen)}
        aria-label="Open Help Section"
      >
        <span class="block text-xs md:font-semibold md:tracking-wide"
          >HELP?</span
        >
      </button>
    {/if}
  </div>
</div>
