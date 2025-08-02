<script>
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { PLRoutes } from "$lib/path/PLPath";
  import { Routes } from "$lib/path/path";
  import { LAPRoutes } from "$lib/path/lapPath";
  import { applicationData } from "$lib/store/stores";
  import { onMount } from "svelte";
  import { _ } from "svelte-i18n";

  let followRoutes = Routes.newLoanRoutes;
  export let backURL = "";
  export let nextURL = "";
  export let loaderValue = false;
  let nextBtn;

  let currentUrl;

  onMount(() => {
    currentUrl = window.location.pathname;

    const handleKeyPress = (e) => {
      if (e.key === "Enter") {
        if (nextBtn && nextBtn.offsetParent !== null) {
          loaderValue = true;
          toggleNext();
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  });

  $: {
    if ($applicationData?.LoanName == "Home Loan") {
      followRoutes = Routes.homeLoanRoutes;
      const pathname = page.url.pathname;
      let data = pathname.split("/");
      let pageName = data[data.length - 1];
      let currentPageIndex = followRoutes.indexOf(pageName);
      let back = followRoutes[currentPageIndex - 1];
      let next = followRoutes[currentPageIndex + 1];
      data.pop();
      backURL = `${data.join("/") + "/" + back}`;
      nextURL = `${data.join("/") + "/" + next}`;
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
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        nextURL = `${data.join("/") + "/" + next}`;
      }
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
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        nextURL = `${data.join("/") + "/" + next}`;
      }
      if (
        $applicationData?.LoanType == "Top-up Only" ||
        ($applicationData?.LoanType == "Balance Transfer Only" &&
          $applicationData.ifPropertyRegistered == "No") ||
        ($applicationData?.LoanType == "Balance Transfer With Top-up" &&
          $applicationData.balanceTransferDetails.changeInLoanStructure == "No")
      ) {
        followRoutes = Routes.TopUpOnlyRoutes;

        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        let currentPageIndex = followRoutes.indexOf(pageName);
        let back = followRoutes[currentPageIndex - 1];
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        nextURL = `${data.join("/") + "/" + next}`;
      } else if ($applicationData?.LoanType == "New Loan") {
        if ($applicationData.propertyIdentified == "No") {
          followRoutes = Routes.newLoanRoutesWhenPropertyNotIdentified;
          const pathname = page.url.pathname;
          let data = pathname.split("/");
          let pageName = data[data.length - 1];
          let currentPageIndex = followRoutes.indexOf(pageName);
          let back = followRoutes[currentPageIndex - 1];
          let next = followRoutes[currentPageIndex + 1];
          data.pop();
          backURL = `${data.join("/") + "/" + back}`;
          nextURL = `${data.join("/") + "/" + next}`;
        } else {
          followRoutes = Routes.newLoanRoutes;
          const pathname = page.url.pathname;
          let data = pathname.split("/");
          let pageName = data[data.length - 1];
          let currentPageIndex = followRoutes.indexOf(pageName);
          let back = followRoutes[currentPageIndex - 1];
          let next = followRoutes[currentPageIndex + 1];
          data.pop();
          backURL = `${data.join("/") + "/" + back}`;
          nextURL = `${data.join("/") + "/" + next}`;
        }
      }
      if (
        nextURL == "/get-started/home-loans/revised-loan-structure" &&
        ($applicationData?.LoanType == "Balance Transfer Only" ||
          $applicationData?.LoanType == "Balance Transfer With Top-up" ||
          $applicationData?.balanceTransferDetails.changeInLoanStructure ==
            "Yes")
      ) {
        $applicationData.allApplicantDetails = JSON.parse(
          JSON.stringify($applicationData.allExistingApplicantDetails)
        );
      } else if (
        nextURL == "/get-started/home-loans/basic-information-of-applicants" &&
        ($applicationData?.LoanType == "New Loan" ||
          $applicationData?.LoanType == "Top-up Only" ||
          $applicationData?.LoanType == "Balance Transfer Only" ||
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
      nextURL = `${data.join("/") + "/" + next}`;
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
        nextURL = `${data.join("/") + "/" + next}`;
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
        nextURL = `${data.join("/") + "/" + next}`;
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
        nextURL = `${data.join("/") + "/" + next}`;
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
        nextURL = `${data.join("/") + "/" + next}`;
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
        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        if (
          pageName == "basic-information-of-applicants" &&
          $applicationData.existingLoan != "No, I don’t have any"
        ) {
          let currentPageIndex = followRoutes.indexOf(pageName);
          let back = followRoutes[currentPageIndex - 1];
          let next = followRoutes[currentPageIndex + 1];
          data.pop();
          backURL = `${data.join("/") + "/" + back}`;
          nextURL = `${data.join("/") + "/" + next}`;
        } else if (
          pageName == "basic-information-of-applicants" &&
          $applicationData.existingLoan == "No, I don’t have any"
        ) {
          pageName = "newLoan-Of-ExistingLoan";
          let currentPageIndex = followRoutes.indexOf(pageName);
          let back = followRoutes[currentPageIndex - 2];
          let next = followRoutes[currentPageIndex + 1];
          data.pop();
          backURL = `${data.join("/") + "/" + back}`;
          nextURL = `${data.join("/") + "/" + next}`;
        } else {
          let currentPageIndex = followRoutes.indexOf(pageName);
          let back;
          if (
            currentPageIndex == 5 &&
            $applicationData.existingLoan == "No, I don’t have any"
          ) {
            back = followRoutes[currentPageIndex - 2];
          } else {
            back = followRoutes[currentPageIndex - 1];
          }

          let next = followRoutes[currentPageIndex + 1];
          data.pop();
          backURL = `${data.join("/") + "/" + back}`;
          nextURL = `${data.join("/") + "/" + next}`;
        }
      } else {
        followRoutes = PLRoutes.balanceTransferRoutesPL;
        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];

        let currentPageIndex = followRoutes.indexOf(pageName);

        let back = followRoutes[currentPageIndex - 1];
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        nextURL = `${data.join("/") + "/" + next}`;
      }
    }
    if ($applicationData?.LoanName == "Business Loan") {
      if ($applicationData.LoanType == "New Loan") {
        followRoutes = PLRoutes.newLoanRoutesBL;
        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        if (
          pageName == "basic-information-of-applicants" &&
          $applicationData.existingLoan != "No, I don’t have any"
        ) {
          let currentPageIndex = followRoutes.indexOf(pageName);
          let back = followRoutes[currentPageIndex - 1];
          let next = followRoutes[currentPageIndex + 1];
          data.pop();
          backURL = `${data.join("/") + "/" + back}`;
          nextURL = `${data.join("/") + "/" + next}`;
        } else if (
          pageName == "basic-information-of-applicants" &&
          $applicationData.existingLoan == "No, I don’t have any"
        ) {
          pageName = "newLoan-Of-ExistingLoan";
          let currentPageIndex = followRoutes.indexOf(pageName);
          let back = followRoutes[currentPageIndex - 2];
          let next = followRoutes[currentPageIndex + 1];
          data.pop();
          backURL = `${data.join("/") + "/" + back}`;
          nextURL = `${data.join("/") + "/" + next}`;
        } else {
          let currentPageIndex = followRoutes.indexOf(pageName);
          let back;
          if (
            currentPageIndex == 6 &&
            $applicationData.existingLoan == "No, I don’t have any"
          ) {
            back = followRoutes[currentPageIndex - 2];
          } else {
            back = followRoutes[currentPageIndex - 1];
          }

          let next = followRoutes[currentPageIndex + 1];
          data.pop();
          backURL = `${data.join("/") + "/" + back}`;
          nextURL = `${data.join("/") + "/" + next}`;
        }
      } else {
        followRoutes = PLRoutes.balanceTransferRoutesBL;
        const pathname = page.url.pathname;
        let data = pathname.split("/");
        let pageName = data[data.length - 1];
        let currentPageIndex = followRoutes.indexOf(pageName);
        let back = followRoutes[currentPageIndex - 1];
        let next = followRoutes[currentPageIndex + 1];
        data.pop();
        backURL = `${data.join("/") + "/" + back}`;
        nextURL = `${data.join("/") + "/" + next}`;
      }
    }
  }
  let checkedNext = false;
  let checkBack = false;

  function toggleBack() {
    checkBack = !checkBack;
    if (checkBack) {
      checkedNext = false;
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
  function toggleNext() {
    checkedNext = !checkedNext;

    if (checkedNext) {
      checkBack = false;

      setTimeout(() => {
        setTimeout(() => {
          let nextBtn = document.getElementById("nextBtn");
          nextBtn?.classList.add("bg-[#FCB650]");
        }, 250);

        setTimeout(() => {
          goto(nextURL);
        }, 500);
      }, 0);
    }
  }
</script>

<div
  class="flex flex-row w-full py-[1.5rem] md:py-[2rem] xs:justify-between items-center gap-4 cursor-pointer"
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
      }}>{$_("back_btn")}</button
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
      }}>{$_("back_btn")}</button
    >
  {/if}
  <button
    type="button"
    bind:this={nextBtn}
    id="nextBtn"
    class="md:w-4/12 font-Paragraph text-[3vw] xs:text-para bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
      ? 'checked'
      : ''}"
    on:click={() => {
      (loaderValue = true), toggleNext();
    }}>{$_("next_btn")}</button
  >
</div>

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }

  .next-button.checked {
    background-color: rgba(0, 0, 0, 0.05);
    box-shadow: rgba(0, 0, 0, 0.16) 0px 2px 2px;
  }
  /* .back-button.checked {
		background-color: rgba(0, 0, 0, 0.05);
		box-shadow: rgba(0, 0, 0, 0.16) 0px 2px 2px;
	} */

  .glowEffect {
    width: 220px;
    height: 50px;
    border: none;
    outline: none;
    color: #fff;
    /* background: #111; */
    cursor: pointer;
    position: relative;
    z-index: 0;
    border-radius: 10px;
  }

  .glowEffect:before {
    content: "";
    background: linear-gradient(
      45deg,
      #ff0000,
      #ff7300,
      #fffb00,
      #48ff00,
      #00ffd5,
      #002bff,
      #7a00ff,
      #ff00c8,
      #ff0000
    );
    position: absolute;
    top: -2px;
    left: -2px;
    background-size: 400%;
    z-index: -1;
    filter: blur(5px);
    width: calc(100% + 4px);
    height: calc(100% + 4px);
    animation: glowing 20s linear infinite;
    opacity: 1; /* Set the opacity to 1 by default */
    transition: opacity 0.3s ease-in-out;
    border-radius: 10px;
  }

  .glowEffect:active {
    color: #000;
  }

  .glowEffect:active:after {
    background: transparent;
  }

  .glowEffect:after {
    z-index: -1;
    content: "";
    position: absolute;
    width: 100%;
    height: 100%;
    background: #111;
    border: 2px solid #fcb650;
    left: 0;
    top: 0;
    border-radius: 10px;
  }

  @keyframes glowing {
    0% {
      background-position: 0 0;
    }
    50% {
      background-position: 400% 0;
    }
    100% {
      background-position: 0 0;
    }
  }
</style>
