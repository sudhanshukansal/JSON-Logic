<script>
  import { goto } from "$app/navigation";
  import { page } from "$app/stores";
  import { Routes } from "$lib/path/path";
  import { PlotRoutes } from "$lib/path/plotPath";
  import { applicationData } from "$lib/store/stores";
  import { _ } from "svelte-i18n";

  let followRoutes = Routes.newLoanRoutes;
  let nextBtn;
  export let backURL = "";
  export let nextURL = "";
  export let loaderValue = false;

  $: {
    if (
      $applicationData?.LoanName == "Plot Loan" &&
      $applicationData?.PlotLoanActivity == "New Loan"
    ) {
      followRoutes = PlotRoutes.newLoanRoutes;
      const pathname = $page.url.pathname;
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
      $applicationData?.LoanName == "Plot Loan" &&
      $applicationData?.LoanType != "Construction Loan Only" &&
      $applicationData?.PlotLoanActivity == "Balance Transfer"
    ) {
      followRoutes = PlotRoutes.balanceTransferRoutes;
      const pathname = $page.url.pathname;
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
      $applicationData?.PlotLoanActivity == "Balance Transfer" &&
      $applicationData.balanceTransferDetails?.changeInLoanStructure == "No"
    ) {
      followRoutes = PlotRoutes.ConstructionLoan;
      const pathname = $page.url.pathname;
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
      $applicationData?.LoanType == "Construction Loan Only" &&
      ($applicationData.ifSellerOnLoan == "Yes" ||
        $applicationData.anyLoanIsActive == "Yes" ||
        $applicationData?.PlotLoanActivity == "Balance Transfer")
    ) {
      followRoutes = PlotRoutes.ConstructionOnlyPlotOnLoan;
      const pathname = $page.url.pathname;
      let data = pathname.split("/");
      let pageName = data[data.length - 1];
      let currentPageIndex = followRoutes.indexOf(pageName);
      let back = followRoutes[currentPageIndex - 1];
      let next = followRoutes[currentPageIndex + 1];
      data.pop();
      backURL = `${data.join("/") + "/" + back}`;
      nextURL = `${data.join("/") + "/" + next}`;
    } else if (
      $applicationData?.LoanType == "Construction Loan Only" &&
      ($applicationData.ifSellerOnLoan == "No" ||
        $applicationData.anyLoanIsActive == "No")
    ) {
      followRoutes = PlotRoutes.ConstructionOnlyPlotNotOnLoan;

      const pathname = $page.url.pathname;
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

  let checkedNext = false;
  let checkBack = false;

  function toggleBack() {
    checkBack = !checkBack;
    if (checkBack) {
      checkedNext = false;
      setTimeout(() => {
        setTimeout(() => {
          let backBtn = document.getElementById("backBtn");
          // 					// backBtn.style.backgroundColor = 'white';
        }, 250);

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
          // let nextBtn = document.getElementById('nextBtn');
          // nextBtn.style.backgroundColor = '#FCB650';
        }, 250);

        setTimeout(() => {
          goto(nextURL);
        }, 500);
      }, 0);
    }

    if (
      nextURL == "/get-started/plot-loans/revised-loan-structure" &&
      $applicationData.PlotLoanActivity == "Balance Transfer" &&
      $applicationData?.balanceTransferDetails.changeInLoanStructure == "Yes"
    ) {
      $applicationData.allApplicantDetails = JSON.parse(
        JSON.stringify($applicationData.allExistingApplicantDetails)
      );
    } else if (
      nextURL == "/get-started/plot-loans/basic-information-of-applicants"
    ) {
      if (
        $applicationData.allApplicantDetails.length !=
        $applicationData.allExistingApplicantDetails.length
      ) {
        $applicationData.allApplicantDetails = JSON.parse(
          JSON.stringify($applicationData.allExistingApplicantDetails)
        );
      } else {
        for (
          let i = 0;
          i < $applicationData.allExistingApplicantDetails.length;
          i++
        ) {
          $applicationData.allApplicantDetails[i].fullNameOfApplicant =
            $applicationData.allExistingApplicantDetails[i].fullNameOfApplicant;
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
</script>

<div
  class="flex flex-row w-full py-[1.5rem] md:py-[2rem] xs:justify-between items-center gap-4 cursor-pointer"
>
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

  @keyframes radiation {
    0% {
      border-color: rgb(182, 10, 1); /* Semi-transparent yellow */
      box-shadow: 0 0 5px rgba(191, 7, 182, 0.852);
    }
    50% {
      border-color: rgba(255, 255, 0, 1); /* Fully opaque yellow */
      box-shadow: 0 0 15px rgba(255, 255, 0, 0.8);
    }
    100% {
      border-color: rgba(234, 154, 25, 0.963); /* Semi-transparent yellow */
      box-shadow: 0 0 5px rgba(169, 79, 27, 0.337);
    }
  }

  .glowEffect {
    width: 220px;
    height: 50px;
    border: none;
    outline: none;
    color: #fff;
    background: #111;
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
