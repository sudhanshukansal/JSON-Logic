<script lang="ts">
  import "@fortawesome/fontawesome-free/css/all.min.css";
  import "../app.css";
  import CookieConsent from "$lib/components/CookieConsent.svelte";
  import { onMount } from "svelte";
  import Loader from "$lib/components/Loader.svelte";
  import "../lib/i18n"; // important!
  import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";
  import { browser } from "$app/environment";
  import { fade, fly } from "svelte/transition";
  import { registerServiceWorker } from "$lib/registerServiceWorker";


  
  if (browser) {
    registerServiceWorker();
  }
  // Props and state
  export let data;

  // Page state
  let isPageLoaded = false;

  // Turnstile state
  let isTurnstileVerified = true;
  let turnstileError = false;
  let widgetId: string | null = null;
  let isVerifying = false;

  /**
   * Handles the Turnstile callback after verification
   * @param token The verification token from Turnstile
   */
  async function handleTurnstileCallback(token: string) {
    if (!token) {
      turnstileError = true;
      return;
    }

    isVerifying = true;
    try {
      const response = await fetch("/api/verify-turnstile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const result = await response.json();
      isTurnstileVerified = result.success;

      if (result.success) {
        sessionStorage.setItem("turnstile_verified", "true");
      } else {
        turnstileError = true;
        console.error("Turnstile verification failed:", result);
      }
    } catch (error) {
      console.error("Turnstile Verification Error:", error);
      turnstileError = true;
    } finally {
      isVerifying = false;
    }
  }

  /**
   * Initializes the Cloudflare Turnstile widget
   */
  function initTurnstile() {
    // Skip if not in browser, already verified, or script already loaded
    if (
      !browser ||
      isTurnstileVerified ||
      document.getElementById("cf-turnstile-script")
    )
      return;

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.id = "cf-turnstile-script";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.turnstile) {
        const container = document.getElementById("turnstile-container");
        if (container) {
          widgetId = window.turnstile.render("#turnstile-container", {
            sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY,
            theme: "light",
            callback: handleTurnstileCallback,
            "error-callback": () => {
              turnstileError = true;
              console.error("Turnstile widget error");
            },
          });
        }
      } else {
        turnstileError = true;
        console.error("Turnstile not available");
      }
    };

    script.onerror = () => {
      console.error("Failed to load Turnstile script.");
      turnstileError = true;
    };

    document.head.appendChild(script);
  }

  // Initialize on component mount
  onMount(() => {
    isPageLoaded = true;

    if (browser) {
      // Check if already verified in this session
      if (sessionStorage.getItem("turnstile_verified") === "true") {
        isTurnstileVerified = true;
      } else {
        initTurnstile();
      }
    }
  });
</script>

<main class="min-h-screen">
  {#if isPageLoaded}
    {#if !isTurnstileVerified}
      <div
        class="fixed inset-0 backdrop-blur-sm"
        transition:fade={{ duration: 300 }}
      >
        <div
          class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-md"
          in:fly={{ y: 20, duration: 600, delay: 300 }}
        >
          <div class=" rounded-xl p-8 mx-4 md:mx-0">
            <div class="flex flex-col items-center space-y-6">
              <div
                class="w-16 h-16 rounded-full flex items-center justify-center"
              >
                <img src="/logo/logoBlack.png" alt="Logo" />
              </div>

              <div class="text-center">
                <h2 class="text-2xl font-bold mb-2">Security Check</h2>
                <p class="text-gray-600 dark:text-gray-300">
                  Let's complete this quick verification to continue
                </p>
              </div>

              <div
                id="turnstile-container"
                class="w-full flex justify-center"
                class:opacity-50={isVerifying}
              ></div>

              {#if turnstileError}
                <div
                  class=" p-4 rounded-lg text-sm text-center"
                  transition:fade
                >
                  <i class="fas fa-exclamation-circle mr-2"></i>
                  Verification failed. Please refresh and try again.
                </div>
              {/if}

              {#if isVerifying}
                <div class="flex items-center space-x-2 text-blue-600">
                  <div
                    class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
                  ></div>
                  <span>Verifying...</span>
                </div>
              {/if}
            </div>
          </div>
        </div>
      </div>
    {:else}
      <div in:fade={{ duration: 300, delay: 300 }}>
      
        <slot />
        {#if !data.consentGiven}
          <CookieConsent />
        {/if}
      </div>
    {/if}
  {:else}
    <div class="fixed inset-0 flex items-center justify-center">
      <Loader />
    </div>
  {/if}
</main>

<style>
  :global(body) {
    @apply antialiased;
  }
</style>
