
<script>
  import { onMount, afterUpdate } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores'; // New page store

  let isConsentGiven = false;
  let showModal = false;
  let dialog;
  let body;
  let hasScrolledToPageHit = false; // Flag to track scroll to the target section

  // Accept cookies and close the modal
  const acceptCookies = () => {
    document.cookie = 'consent=true; path=/; max-age=' + 60 * 60 * 24 * 365;
    isConsentGiven = true;
    showModal = false;
  };

  // Handle scroll event for homepage to check if #PageHit is in view
  const handleScroll = () => {
    if (!isConsentGiven && !hasScrolledToPageHit) {
      const pageHit = document.getElementById('PageHit');
      if (pageHit && pageHit.getBoundingClientRect().top <= window.innerHeight) {
        showModal = true;
        hasScrolledToPageHit = true; // Stop further checks after showing the modal
      }
    }
  };

  // Delay modal show for non-home pages
  const handlePageLoad = () => {
    if (document.readyState === 'complete') {
      setTimeout(() => {
        if (!isConsentGiven) showModal = true;
      }, 2000); // Delay for 2 seconds
    }
  };

  // Check the current route and trigger modal logic
  const checkRoute = () => {
    const currentRoute = page.url.pathname;

    // For homepage, show modal when scrolling to a specific section
    if (currentRoute === '/') {
      window.addEventListener('scroll', handleScroll);
    }

    // For other pages, show modal with a delay
    if (currentRoute !== '/') {
      handlePageLoad();
    }
  };

  // Runs after page updates (for page navigation)
  afterUpdate(() => {
    checkRoute();
  });

  onMount(() => {
    body = document.body;
    isConsentGiven = document.cookie.includes('consent=true');

    checkRoute(); // Initial route check on page load

    return () => {
      window.removeEventListener('scroll', handleScroll); // Clean up scroll event listener
    };
  });

  // Reactive for dialog display and body overflow handling
  $: {
    if (dialog && showModal && body) {
      dialog.showModal();
      body.style.overflow = 'hidden'; // Disable scroll when modal is open
    } else if (body) {
      body.style.overflow = 'auto'; // Enable scroll when modal is closed
    }
  }
</script>

<main>
  <slot></slot>

  {#if !isConsentGiven && showModal}
    <dialog
      bind:this={dialog}
      class="overflow-auto p-0 shadow-lg backdrop:bg-black/70 lg:max-w-5xl"
    >
      <div class="animate-zoom bg-white p-2 lg:p-6 shadow-md flex flex-col gap-8">
        <div class="flex flex-col gap-4">
          <div class="flex flex-col justify-center items-center">
            <img src="/logo/logoBlack.svg" alt="logo-DDSA" class="h-[3rem]" />
            <p class="font-FifthHead text-minParaFont">Digital DSA</p>
            <p class="font-SubPara text-[0.6rem]">powered by Eyantrik</p>
          </div>
          <div class="border p-4 border-borderColor flex flex-col gap-2">
            <div class="flex gap-2 items-center">
              <img src="/icons/warning.svg" alt="warning-icon" class="h-[1.4rem]" />
              <h2 class="font-ThirdHead text-miniSubHead flex items-end gap-2">Disclaimer:</h2>
            </div>
           
            <ul class="list-disc font-Paragraph text-subParaFont pl-4 space-y-4">
              <li>Digital DSA is a loan and financial product comparison platform.</li>
              <li>We help users explore and choose better options from banks and NBFCs.</li>
              <li><span class="underline underline-offset-4 decoration-underlineBg">We do not provide loans directly.</span></li>
              <li>Digital DSA operates as an independent, user-focused platform.</li>
              <li>We are not affiliated with any bank or financial institution.</li>
              <li>Our goal is to provide transparent and unbiased financial information.</li>
          </ul>
          </div>
        </div>
        <div class=" border p-4 border-borderColor flex flex-col gap-2">
          <h2 class="font-ThirdHead text-miniSubHead ">🍪 Cookie Notice</h2>
          <p class="mt-2 mb-0 font-ThirdHead">We use cookies to:</p>
          <ul class="list-disc font-Paragraph text-subParaFont pl-4 space-y-4">
            <li>Keep our website running</li>
            <li>Identify you and remember your preferences</li>
            <li>Make our website more relevant to you</li>
            <li>Analyze how people use our website to improve it</li>
          </ul>

          <div class="flex items-center justify-between mt-4 gap-x-4 shrink-0">
            <button on:click={() => goto('/cookies')} class="text-linkColor underline underline-offset-4 font-Paragraph text-minParaFont hover:no-underline">
              Learn About Cookies
            </button>

            <button on:click={acceptCookies} class="font-FifthHead text-subParaFont bg-btnBg hover:bg-btnBg/70 px-4 py-1 rounded-full">
              Accept
            </button>
          </div>
        </div>
      </div>
    </dialog>
  {/if}
</main>

<style>
  @keyframes zoom {
    from {
      transform: scale(0.95);
    }
    to {
      transform: scale(1);
    }
  }
</style>
