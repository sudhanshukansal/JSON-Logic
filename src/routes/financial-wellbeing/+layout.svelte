<script>
  import { onMount } from "svelte";
  import { applicationData, isMobile } from "$lib/store/stores";

  let loading = true;

  onMount(() => {
    setTimeout(() => {
      loading = false;
    }, 1000);
  });
  $: {
    //////// implement this when user is coming directly from loan pages//////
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

  function checkIsMobile() {
    isMobile.set(window.innerWidth <= 480);
  }

  onMount(() => {
    checkIsMobile();

    window.addEventListener("resize", checkIsMobile);

    return () => {
      window.removeEventListener("resize", checkIsMobile);
    };
  });

  $: {
    checkIsMobile();
  }
</script>

<div
  class="flex flex-col justify-center items-center mx-auto relative w-full min-h-screen"
>
  <slot />
</div>
