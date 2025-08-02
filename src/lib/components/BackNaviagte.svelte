<!-- <script>
  import { goto } from "$app/navigation";
  import { applicationData } from "$lib/store/stores";
  import { onMount } from "svelte";

  export let backURL = "";
  export let loaderValue = false;

  let currentUrl;
  let checkBack = false;

  onMount(() => {
    currentUrl = window.location.pathname;

    const handleKeyPress = (e) => {
      if (e.key === "Enter") {
        let backBtn = document.getElementById("backBtn");
        if (backBtn && backBtn.offsetParent !== null) {
          loaderValue = true;
          toggleBack();
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  });

  function toggleBack() {
    checkBack = !checkBack;
    if (checkBack) {
      setTimeout(() => {
        let backBtn = document.getElementById("backBtn");
        if (backBtn) {
          setTimeout(() => {}, 250);
        }
        setTimeout(() => {
          goto(backURL);
        }, 500);
      }, 0);
    }
  }
</script>

<div class="flex w-full py-[1.5rem] md:py-[2rem] items-center cursor-pointer">
  {#if currentUrl == $applicationData.nextUrlLink}
    <button
      type="button"
      id="backBtn"
      class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md bg-white shadow-md shadow-spanColor test {checkBack
        ? 'checked'
        : ''}"
      on:click={() => {
        goto(`${$applicationData.pathLink}`);
      }}
    >
      Back
    </button>
  {:else}
    <button
      type="button"
      id="backBtn"
      class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md bg-white shadow-md shadow-spanColor test {checkBack
        ? 'checked'
        : ''}"
      on:click={() => {
        (loaderValue = true), toggleBack();
      }}
    >
      Back
    </button>
  {/if}
</div>

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }
</style> -->
<script>
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { PLRoutes } from "$lib/path/PLPath";
  import { Routes } from "$lib/path/path";
  import { LAPRoutes } from "$lib/path/lapPath";
  import { applicationData } from "$lib/store/stores";
  import { onMount } from "svelte";

  let followRoutes = Routes.newLoanRoutes;
  export let backURL = "";
  export let loaderValue = false;

  let currentUrl;

  onMount(() => {
    currentUrl = window.location.pathname;
  });

  $: {
    if ($applicationData?.LoanName == "Home Loan") {
      followRoutes = Routes.homeLoanRoutes;
      const pathname = page.url.pathname;
      let data = pathname.split("/");
      let pageName = data[data.length - 1];
      let currentPageIndex = followRoutes.indexOf(pageName);
      let back = followRoutes[currentPageIndex - 1];
      data.pop();
      backURL = `${data.join("/") + "/" + back}`;

      // Handle Balance Transfer routes
      if (
        $applicationData?.LoanType == "Balance Transfer Only" ||
        $applicationData?.LoanType == "Balance Transfer With Top-up"
      ) {
        followRoutes = Routes.balanceTransferRoutes;
        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        let currentPageIndex = followRoutes.indexOf(pageName);
        let back = followRoutes[currentPageIndex - 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
      }

      // Handle Top-up routes
      if (
        ($applicationData?.LoanType == "Balance Transfer Only" ||
          $applicationData?.LoanType == "Balance Transfer With Top-up") &&
        $applicationData.balanceTransferDetails.changeInLoanStructure == "No"
      ) {
        followRoutes = Routes.TopUpOnlyRoutes;
        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        let currentPageIndex = followRoutes.indexOf(pageName);
        let back = followRoutes[currentPageIndex - 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
      }

      // Handle other loan types
      // ... existing code ...
    }

    // Handle LAP routes
    if ($applicationData?.LoanName == "Loan Against Property") {
      followRoutes = LAPRoutes.homeLoanRoutes;
      const pathname = page.url.pathname;
      let data = pathname.split("/");
      let pageName = data[data.length - 1];
      let currentPageIndex = followRoutes.indexOf(pageName);
      let back = followRoutes[currentPageIndex - 1];
      let next = followRoutes[currentPageIndex + 1];
      data.pop();
      backURL = `${data.join("/") + "/" + back}`;
      
      if (
        $applicationData?.LoanType == "Balance Transfer Only" ||
        $applicationData?.LoanType == "Balance Transfer With Top-up"
      ) {
        followRoutes = LAPRoutes.balanceTransferRoutes;
        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        let currentPageIndex = followRoutes.indexOf(pageName);
        let back = followRoutes[currentPageIndex - 1];
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        
      }
      if (
        ($applicationData?.LoanType == "Balance Transfer Only" ||
          $applicationData?.LoanType == "Balance Transfer With Top-up") &&
        $applicationData.balanceTransferDetails.changeInLoanStructure == "No"
      ) {
        followRoutes = LAPRoutes.TopUpOnlyRoutes;

        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        let currentPageIndex = followRoutes.indexOf(pageName);
        let back = followRoutes[currentPageIndex - 1];
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        
      }
      if (
        $applicationData?.LoanType == "Top-up Only" ||
        ($applicationData?.LoanType == "Balance Transfer Only" &&
          $applicationData.ifPropertyRegistered == "No") ||
        ($applicationData?.LoanType == "Balance Transfer With Top-up" &&
          $applicationData.balanceTransferDetails.changeInLoanStructure == "No")
      ) {
        followRoutes = LAPRoutes.TopUpOnlyRoutes;

        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        let currentPageIndex = followRoutes.indexOf(pageName);
        let back = followRoutes[currentPageIndex - 1];
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        
      } else if ($applicationData?.LoanType == "New Loan") {
        followRoutes = LAPRoutes.newLoanRoutes;
        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        let currentPageIndex = followRoutes.indexOf(pageName);
        let back = followRoutes[currentPageIndex - 1];
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        
      }
      if (
        nextURL == "/get-started/lap/revised-loan-structure" &&
        ($applicationData?.LoanType == "Balance Transfer Only" ||
          $applicationData?.LoanType == "Balance Transfer With Top-up" ||
          $applicationData?.balanceTransferDetails.changeInLoanStructure ==
            "Yes")
      ) {
        $applicationData.allApplicantDetails = JSON.parse(
          JSON.stringify($applicationData.allExistingApplicantDetails)
        );
      } else if (
        nextURL == "/get-started/lap/basic-information-of-applicants" &&
        ($applicationData?.LoanType == "New Loan" ||
          $applicationData?.LoanType == "Top-up Only" ||
          $applicationData?.balanceTransferDetails.changeInLoanStructure ==
            "No")
      ) {
        if (
          $applicationData.allApplicantDetails.length !=
          $applicationData.allExistingApplicantDetails.length
        ) {
          $applicationData.allApplicantDetails = JSON.parse(
            JSON.stringify($applicationData.allExistingApplicantDetails)
          );
        } else if (
          $applicationData.allApplicantDetails.length ==
          $applicationData.allExistingApplicantDetails.length
        ) {
          for (
            let i = 0;
            i < $applicationData.allExistingApplicantDetails.length;
            i++
          ) {
            $applicationData.allApplicantDetails[i].fullNameOfApplicant =
              $applicationData.allExistingApplicantDetails[
                i
              ].fullNameOfApplicant;
            $applicationData.allApplicantDetails[i].title =
              $applicationData.allExistingApplicantDetails[i].title;
            $applicationData.allApplicantDetails[i].existingRoleOfPerson =
              $applicationData.allExistingApplicantDetails[
                i
              ].existingRoleOfPerson;
          }
        }
      }
    }

    if (
      $applicationData?.LoanName == "Personal Loan" ||
      $applicationData?.LoanName == "Professional Loan"
    ) {
      if ($applicationData.LoanType == "New Loan") {
        followRoutes = PLRoutes.newLoanRoutesPL;
      } else {
        followRoutes = PLRoutes.balanceTransferRoutesPL;
      }
      const pathname = page.url.pathname;
      let data = pathname.split("/");
      let pageName = data[data.length - 1];

      let currentPageIndex = followRoutes.indexOf(pageName);

      let back = followRoutes[currentPageIndex - 1];
      let next = followRoutes[currentPageIndex + 1];
      data.pop();
      backURL = `${data.join("/") + "/" + back}`;
      
    }

    // Handle Business Loan routes
    if ($applicationData?.LoanName == "Business Loan") {
      if ($applicationData.LoanType == "New Loan") {
        followRoutes = PLRoutes.newLoanRoutesBL;
      } else {
        followRoutes = PLRoutes.balanceTransferRoutesBL;
      }
      const pathname = page.url.pathname;
      let data = pathname.split("/");
      let pageName = data[data.length - 1];
      let currentPageIndex = followRoutes.indexOf(pageName);
      let back = followRoutes[currentPageIndex - 1];
      let next = followRoutes[currentPageIndex + 1];
      data.pop();
      backURL = `${data.join("/") + "/" + back}`;
      
    }
  }

  let checkBack = false;

  function toggleBack() {
    checkBack = !checkBack;
    if (checkBack) {
      setTimeout(() => {
        // Ensure the element exists before accessing it
        let backBtn = document.getElementById("backBtn");
        if (backBtn) {
          setTimeout(() => {
            // backBtn.style.backgroundColor = 'white';
          }, 250);
        }

        setTimeout(() => {
          goto(backURL);
        }, 500);
      }, 0);
    }
  }
</script>

<div
  class="flex flex-row w-full py-[1.5rem] md:py-[2rem] xs:justify-start items-center cursor-pointer"
>
  {#if currentUrl == $applicationData.nextUrlLink}
    <button
      type="button"
      id="backBtn"
      class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md bg-white shadow-md shadow-spanColor test {checkBack
        ? 'checked'
        : ''}"
      on:click={() => {
        goto(`${$applicationData.pathLink}`);
      }}>Back</button
    >
  {:else}
    <button
      type="button"
      id="backBtn"
      class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md bg-white shadow-md shadow-spanColor test {checkBack
        ? 'checked'
        : ''}"
      on:click={() => {
        (loaderValue = true), toggleBack();
      }}>Back</button
    >
  {/if}
</div>

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }
</style>
