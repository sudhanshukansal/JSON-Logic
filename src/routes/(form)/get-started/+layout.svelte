<script>
  import Loader from "$lib/components/Loader.svelte";
  import { onMount } from "svelte";
  import { applicationData, isMobile } from "$lib/store/stores";
  import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";
  import { ArrowRightLeft } from 'lucide-svelte';

  let loading = true;
  // $: isMobile = false;

  onMount(() => {
    setTimeout(() => {
      loading = false;
    }, 1000);
  });

  $: {
    if ($applicationData?.LoanName && !$applicationData.typeOfROI) {
      if (
        $applicationData?.LoanName == "Home Loan" ||
        $applicationData?.LoanName == "Plot Loan"
      ) {
        $applicationData.typeOfROI = "(HL/Construction/Plot+Construction/Plot)";
      } else if ($applicationData.LoanName == "Loan Against Property") {
        $applicationData.typeOfROI = "LAP ";
      } else if ($applicationData.LoanName == "Personal Loan") {
        $applicationData.typeOfROI = "Personal Loan";
      } else if ($applicationData.LoanName == "Professional Loan") {
        $applicationData.typeOfROI = "Professional Loan ";
      } else if ($applicationData.LoanName == "Business Loan") {
        $applicationData.typeOfROI = "Business Loan";
      }
    }
  }

  onMount(() => {
    const updateSize = () => {
      // isMobile.set(window.innerWidth <= 760);
      isMobile.set(window.innerWidth < 480);
    };

    setTimeout(() => {
      updateSize(); // Slight delay to wait out layout shifts
    }, 50);

    window.addEventListener("resize", updateSize);

    return () => {
      window.removeEventListener("resize", updateSize);
    };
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

    <div class="flex items-center gap-2">
    
      <p class=" font-Paragraph text-para"> Language</p>
        <span class=""><ArrowRightLeft size={20}/></span>
      <LanguageSwitcher />
    </div>
  </header>
  <div
    class="bg-mainBg -z-10 h-full min-h-screen flex flex-col justify-center items-center mx-auto w-full"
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
</div>
