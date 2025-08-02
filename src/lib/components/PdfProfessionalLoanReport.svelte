<script>
  // import { downloadPDF } from "$lib/actions/downloadPDF";
  import { applicationData, printElem } from "$lib/store/stores";
  import { onMount } from "svelte";
  import { tick } from "svelte";

  const PAGE_HEIGHT = 1123; // A4 in px at 96 DPI



  function getCibilImage() {
    if ($applicationData.allApplicantDetails[0].creditScore == 1)
      return "/icons/credit-score-v-poor.svg";
    if ($applicationData.allApplicantDetails[0].creditScore == 2)
      return "/icons/credit-score-poor.svg";
    if ($applicationData.allApplicantDetails[0].creditScore == 3)
      return "/icons/credit-score-fair.svg";
    if ($applicationData.allApplicantDetails[0].creditScore == 4)
      return "/icons/credit-score-good.svg";
    if ($applicationData.allApplicantDetails[0].creditScore == 5)
      return "/icons/credit-score-v-good.svg";
    if ($applicationData.allApplicantDetails[0].creditScore == 6)
      return "/icons/credit-score-excellent.svg";
    return "/icons/credit-score-fair.svg";
  }

  $: cibilImage = getCibilImage();

 

  onMount(async () => {
    await tick();

    const contentBlocks = document.querySelectorAll(".content-block");
    const pages = [];
    const indexEntries = [];

    let currentPage = document.createElement("div");
    currentPage.classList.add("pdf-page");
    let currentHeight = 0;
    let pageIndex = 1;
    let currentMainTitle = null;

    let specialSectionPageIndex = -1;

    contentBlocks.forEach((block) => {
      const clone = block.cloneNode(true);
      const blockHeight = block.offsetHeight;

      const title = block.getAttribute("data-title");
      // const subtitle = block.getAttribute("data-subtitle");

      // else if (subtitle && currentMainTitle) {
      //   indexEntries.push({
      //     type: "subtitle",
      //     title: subtitle,
      //     page: pageIndex,
      //   });
      // }
      if (currentHeight + blockHeight > PAGE_HEIGHT) {
        addFooter(currentPage, pageIndex);

        if (!shouldSkipWatermark(currentPage)) {
          addWatermark(currentPage);
        }

        if (shouldSkipWatermark(currentPage)) {
          specialSectionPageIndex = pages.length;
        }

        pages.push(currentPage);
        currentPage = document.createElement("div");
        currentPage.classList.add("pdf-page");
        pageIndex++;
        currentHeight = 0;
      }
      if (title) {
        currentMainTitle = title;
        indexEntries.push({ type: "title", title, page: pageIndex });
      }
      currentPage.appendChild(clone);
      currentHeight += blockHeight;
    });

    // Final page
    addFooter(currentPage, pageIndex);
    if (!shouldSkipWatermark(currentPage)) addWatermark(currentPage);
    if (shouldSkipWatermark(currentPage))
      specialSectionPageIndex = pages.length;
    pages.push(currentPage);

    // Optional blank page for annexure
    if (specialSectionPageIndex !== -1) {
      const isEven = (specialSectionPageIndex + 1) % 2 === 0;
      if (!isEven) {
        const blankPageBefore = document.createElement("div");
        blankPageBefore.classList.add("pdf-page", "blank-page");
        pages.splice(specialSectionPageIndex, 0, blankPageBefore);
      }
    }

    // ➕ Add Index page
    const indexPage = createIndexPage(indexEntries);
    pages.splice(3, 0, indexPage);
    // console.log(pages, "pagee");

    // Because index page shifts everything after page 2
    indexEntries.forEach((entry) => {
      if (entry.page > 3) {
        entry.page += 1;
      }
    });
    // console.log(pages, "afer");
    const correctedIndexPage = createIndexPage(indexEntries);
    pages[3] = correctedIndexPage; // Replace old one with updated numbers
    // 🧾 Update footers & render
    let printSection = document.getElementById("print-section");
    if (!printSection) {
      console.error("Error: #print-section element not found!");
      return;
    }

    printSection.innerHTML = "";

    pages.forEach((page, i) => {
      const footer = page.querySelector(".pdf-footer");
      if (footer) footer.innerText = `Page ${i + 1}`;
      else addFooter(page, i + 1);

      printSection.appendChild(page);
    });
  });

  // --- Utilities

  function shouldSkipWatermark(pageElement) {
    return pageElement.querySelector("#special-section") !== null;
  }

  function addFooter(pageElement, pageNum) {
    const footer = document.createElement("div");
    footer.classList.add("pdf-footer");
    footer.innerText = `Page ${pageNum}`;
    pageElement.appendChild(footer);
  }

  function addWatermark(pageElement) {
    const watermark = document.createElement("img");
    watermark.classList.add("pdf-watermark");
    watermark.src = "/logo/newLogo.png";
    watermark.alt = "Watermark";
    pageElement.appendChild(watermark);
  }

  function createIndexPage(entries) {
    const indexPage = document.createElement("div");
    indexPage.classList.add("pdf-page", "index-page");

    const heading = document.createElement("div");
    heading.innerHTML = `<h1 class="index-heading "> Table of Contents</h1>`;
    indexPage.appendChild(heading);

    const listContainer = document.createElement("div");
    listContainer.classList.add("index-container");

    entries.forEach(({ type, title, page }) => {
      const item = document.createElement("div");
      item.classList.add(
        "index-item",
        type === "title" ? "main-title" : "sub-title"
      );
      // Structured innerHTML
      item.innerHTML = `
      <span class="index-text">${title}</span>
      <span class="index-dots"></span>
      <span class="index-page-number"> ${page}</span>
    `;

      listContainer.appendChild(item);
    });
    addWatermark(indexPage);
    indexPage.appendChild(listContainer);
    return indexPage;
  }

  export let downloadPDF = async () => {
    try {
      await tick(); // Wait for DOM updates in Svelte

      const html2pdf = (await import("html2pdf.js")).default;
      const $printElem = document.getElementById("print-section");

      if (!$printElem) {
        console.error("Element with ID 'print-section' not found.");
        return;
      }

      // Wait for all images inside the print section to load
      await new Promise((resolve) => {
        const imgs = $printElem.querySelectorAll("img");
        if (imgs.length === 0) return resolve();

        let loaded = 0;
        imgs.forEach((img) => {
          if (img.complete) {
            loaded++;
            if (loaded === imgs.length) resolve();
          } else {
            img.onload = img.onerror = () => {
              loaded++;
              if (loaded === imgs.length) resolve();
            };
          }
        });
      });

    

      html2pdf()
        .from($printElem)
        .set({
          filename: "BusinessLoan.pdf",
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 0.7,
            useCORS: true,
          },
          jsPDF: {
            format: "a4",
            orientation: "portrait",
          },
          pagebreak: {
            mode: ["css", "legacy"],
          },
        })
        .save();
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  };


  const professionalLoanChecklist = {
    "Professional Identity Proof": [
      "PAN Card of the Professional or Entity (mandatory)",
      "Registration Certificate with Relevant Regulatory Body (e.g., Medical Council, Bar Council, ICAI, etc.)",
      "Practice License / Professional Qualification Certificate",
    ],
    "KYC of the Applicant / Partners": [
      "PAN Card (mandatory)",
      "Aadhaar Card (mandatory)",
      "Passport (Optional)",
      "Voter ID (Optional)",
    ],
    "Office Address Proof ": [
      "Electricity Bill / Property Tax Receipt (not older than 3 months)",
      "Rent Agreement (if rented)",
      "Clinic Registration / Office Lease Agreement",
    ],
    "Income-Proof": [
      "ITR for last 2–3 years with computation",
      "GST Returns (last 12 months)",
      "3 year's Profit & Loss Statement / Balance Sheet (CA-certified)",
    ],
    "Bank-Statements": [
      "Last 6–12 months of all current and operational accounts used for professional income/expenses",
    ],
  };

  const personalLoanRecommendations = [
    {
      bankName: "HDFC Bank",
      interestRate: "10.9% p.a. onwards",
      maxLoan: 4000000,
      processingTime: "Within 24–48 hrs",
    },
    {
      bankName: "ICICI Bank",
      interestRate: "11.5% p.a. onwards",
      maxLoan: 5000000,
      processingTime: "Within 24–48 hrs",
    },
    {
      bankName: "Bajaj Finserv",
      interestRate: "12.5% p.a. onwards",
      maxLoan: 5500000,
      processingTime: "Within  24 hrs",
    },
  ];



  let selectedBank;

  $: selectedBank = $applicationData.selectedBank.BankName;

  const topBanksName = personalLoanRecommendations.map((b) => b.bankName);
  $: filteredBanks = topBanksName.includes(selectedBank)
    ? personalLoanRecommendations.filter((b) => b.bankName !== selectedBank)
    : personalLoanRecommendations;

  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }

  let userScore = $applicationData.allApplicantDetails[0].creditScore;

  let userReportKey = "";

  if (userScore <= 3 && userScore > 0) {
    userReportKey = "belowStandard";
  } else if (userScore == 4) {
    userReportKey = "atStandard";
  } else if (userScore == 5 || userScore == 6) {
    userReportKey = "atPar";
  } else {
    userReportKey = "noCreditHistory";
  }

  const creditAssessmentReport = {
    belowStandard: [
      {
        page: 1,
        title: `"Below Standard" Score Means`,
        score: "[Score]",
        userName: "[User Name]",
        sections: [
          {
            // heading: `Impacts of "below standard" credit score`,
            content: [
              {
                icon: "/icons/features.svg",
                altName: "features icon",
                title: "Loan Defaults or Settlements",
                text: "Such issues, even if old, heavily impact your credit score.",
              },
              {
                icon: "/icons/inte.svg",
                altName: "interest icon",
                title: "Credit Utilization is High",
                text: "May be you're using more than 60% of your total available credit limit regularly, it  negatively impacts your score.",
              },
              {
                icon: "/icons/calender.svg",
                altName: "calender icon",
                title: "Late or Missed Payments",
                text: "One or two delayed EMIs or credit card payments  drag your score down. This is the biggest factor hampering your credit score.",
              },
              {
                icon: "/icons/rainyDay.svg",
                altName: "rainyDay icon",
                title: "Too Many Loans or Credit Cards",
                text: "Having multiple open credit lines are risky in lenders' eyes, even if you’re managing them.",
              },
              {
                icon: "/icons/interestRate.svg",
                altName: "interestRate icon",
                title: "Too Many Recent Loan Inquiries",
                text: `Applying for several loans or credit cards within a short period can lead to multiple "hard inquiries."`,
              },
            ],
          },
        ],
      },
      {
        page: 2,
        title: `Impacts of "Below Standard" Credit Score`,
        score: "[Score]",
        userName: "[User Name]",
        sections: [
          {
            // heading: `Impacts of "below standard" credit score`,
            content: [
              {
                icon: "/icons/inte.svg",
                altName: "interest icon",
                title: "Higher interest rates",
                text: "You may face higher interest rates due to a lower credit score, but this is an opportunity to take strategic steps toward improvement.",
              },
              {
                icon: "/icons/calender.svg",
                altName: "calender icon",
                title: "Strict loan terms",
                text: "Loan terms may be stricter—smaller amounts or shorter durations—but they're structured to support your credit rebuilding process.",
              },
              {
                icon: "/icons/features.svg",
                altName: "features icon",
                title: "Lower approval chances",
                text: "Approval is still possible with additional documentation like income and employment verification.",
              },
            ],
          },
        ],
      },
      {
        page: 3,
        title: "Strategic Steps to Improve Your Score",
        sections: [
          {
            heading: "Key Actions",
            content: [
              {
                icon: "/icons/validDoc.svg",
                altName: "valid doc icon",
                title: "Repay Settled/Defaulted Loans",
                text: "Clear any previously settled or defaulted loans fully to improve your credit status.",
              },
              {
                icon: "/icons/interestIcon.svg",
                altName: "interest icon",
                title: "On-Time Payments",
                text: "Ensure all bills are paid on time. Just one missed payment can affect your score for months.",
              },
              {
                icon: "/icons/overDraft.svg",
                altName: "overdraft icon",
                title: "Reduce Existing Debt",
                text: "Pay off high-interest loans to lower your credit utilization ratio and boost your score.",
              },
              {
                icon: "/icons/eye.svg",
                altName: "icons-eye",
                title: "Review Your Credit Report",
                text: "Check regularly for errors or inaccuracies and dispute any mistakes immediately.",
              },
            ],
          },
        ],
      },
    ],
    atStandard: [
      {
        page: 1,
        title: "At Standard (Credit Score Between 750 - 780)",
        score: "[Score]",
        userName: "[User Name]",
        sections: [
          {
            heading: "What This Means for You",
            content: [
              {
                icon: "/icons/inte.svg",
                altName: "interest icon",
                title: "Interest Rates",
                text: "You qualify for competitive interest rates due to your history of responsible credit use.",
              },
              {
                icon: "/icons/calender.svg",
                altName: "calender icon",
                title: "Loan Terms",
                text: "Expect flexible loan options, including larger loan amounts and longer repayment periods.",
              },
              {
                icon: "/icons/features.svg",
                altName: "features icon",
                title: "Approval Chances",
                text: "Your chances of loan approval are high. Your financial history shows strong reliability.",
              },
            ],
          },
        ],
      },
      {
        page: 2,
        title: "Maintaining Your Strong Position",
        sections: [
          {
            heading: "Personalized Recommendations",
            content: [
              {
                icon: "/icons/interestIcon.svg",
                altName: "interest icon",
                title: "Consistent Payments",
                text: "Keep making all payments on time to sustain your credit score.",
              },
              {
                icon: "/icons/overDraft.svg",
                altName: "overdraft icon",
                title: "Manage Debt Levels",
                text: "Keep credit usage below 30% of your available limit to maintain a healthy score.",
              },
              {
                icon: "/icons/validDoc.svg",
                altName: "valid doc icon",
                title: "Monitor Credit Report",
                text: "Check your credit report regularly and dispute any inaccuracies immediately.",
              },
            ],
          },
        ],
      },
      {
        page: 3,
        title: "Preparing for Future Opportunities",
        sections: [
          {
            heading: "Next Steps in Your Financial Journey",
            content: [
              {
                icon: "/icons/accessEnergy.svg",
                altName: "energy icon",
                title: "Access Better Loan Terms",
                text: "Leverage your score to secure favorable financing for home, car, or business needs.",
              },
              {
                icon: "/icons/emiIcon.svg",
                altName: "emi icon",
                title: "Build Toward Bigger Goals",
                text: "Use your credit standing to plan long-term goals like investments and expansion.",
              },
            ],
          },
        ],
      },
      {
        page: 4,
        title: "Long-Term Credit Strategy",
        sections: [
          {
            heading: "Key Takeaways",
            content: [
              {
                icon: "/icons/personalLoan.svg",
                altName: "person loan icon",
                title: "Timely Payments",
                text: "Stay disciplined with your payment schedule—it’s the foundation of credit health.",
              },
              {
                icon: "/icons/investmentScam.svg",
                altName: "investment scam icon",
                title: "Low Utilization",
                text: "Avoid overextending your credit. Keep usage minimal and balanced.",
              },
              {
                icon: "/icons/financialProfile.svg",
                altName: "financial profile icon",
                title: "Leverage Your Strength",
                text: "Take advantage of your credit strength to unlock better financial opportunities.",
              },
            ],
          },
        ],
      },
    ],

    atPar: [
      {
        page: 1,
        title: "At Par / Excellent (Credit Score Above 780)",
        score: "[Score]",
        userName: "[User Name]",
        sections: [
          {
            heading: "What This Means for You",
            content: [
              {
                icon: "/icons/inte.svg",
                altName: "interest icon",
                title: "Interest Rates",
                text: "With an excellent score, you will be offered the lowest possible interest rates, saving you money over the life of any loan.",
              },
              {
                icon: "/icons/calender.svg",
                altName: "calender icon",
                title: "Loan Terms",
                text: "You will be eligible for the most favorable loan terms, including larger amounts, lower rates, and longer repayment periods.",
              },
              {
                icon: "/icons/features.svg",
                altName: "features icon",
                title: "Approval Chances",
                text: "Your approval chances for any loan are virtually guaranteed. You’ve earned the trust of lenders.",
              },
            ],
          },
        ],
      },
      {
        page: 2,
        title: "Maintaining Your Excellent Status",
        sections: [
          {
            heading: "Smart Habits to Sustain Excellence",
            content: [
              {
                icon: "/icons/interestIcon.svg",
                altName: "interest icon",
                title: "Timely Payments",
                text: "Continue making on-time payments to preserve your high score.",
              },
              {
                icon: "/icons/overDraft.svg",
                altName: "overdraft icon",
                title: "Keep Credit Utilization Low",
                text: "Maintaining a low utilization ratio (under 30%) keeps your score elevated.",
              },
              {
                icon: "/icons/validDoc.svg",
                altName: "valid doc icon",
                title: "Monitor Your Credit",
                text: "Check your credit report regularly and correct any inaccuracies to protect your score.",
              },
            ],
          },
        ],
      },
      {
        page: 3,
        title: "Leveraging Your Credit for Future Goals",
        sections: [
          {
            heading: "Make Your Credit Work for You",
            content: [
              {
                icon: "/icons/accessEnergy.svg",
                altName: "energy icon",
                title: "Leverage for Larger Loans",
                text: "Confidently apply for bigger loans or mortgages, thanks to your excellent standing.",
              },
              {
                icon: "/icons/emiIcon.svg",
                altName: "emi icon",
                title: "Invest Wisely",
                text: "Use favorable credit to pursue high-value opportunities like real estate or long-term investments.",
              },
            ],
          },
        ],
      },
      {
        page: 4,
        title: "Your Financial Future",
        sections: [
          {
            heading: "Key Takeaways",
            content: [
              {
                icon: "/icons/personalLoan.svg",
                altName: "person loan icon",
                title: "Stay Consistent",
                text: "Keep paying on time and managing debt to maintain your excellent credit.",
              },
              {
                icon: "/icons/investmentScam.svg",
                altName: "investment scam icon",
                title: "Grow Your Wealth",
                text: "Use your credit strength to work toward real estate, retirement, and portfolio expansion.",
              },
              {
                icon: "/icons/financialProfile.svg",
                altName: "financial profile icon",
                title: "Keep Leading",
                text: "You’ve done an excellent job—continue building your financial legacy with smart decisions.",
              },
            ],
          },
        ],
      },
    ],
    noCreditHistory: [
      {
        page: 1,
        title: "Loan Application Conditions Impact",
        sections: [
          {
            heading: "Key Factors that May Affect Your Loan Application:",
            content: [
              {
                icon: "/icons/investmentScam.svg",
                altName: "investment scam icon",
                title: "Loan EMI Settlement History",
                text: "Loan Settlements – If you’ve previously settled any loans, this may raise a red flag. Settlements can indicate financial difficulty and may affect lenders' perception of your ability to repay in the future.",
                action:
                  "If you have a loan settlement, it's crucial to provide any supporting documents or explain the circumstances to increase your chances of approval.",
              },
              {
                icon: "/icons/overDraft.svg",
                altName: "overdraft icon",
                title: "Non-Payment of Loan EMIs",
                text: "Non-Payment – Failing to make regular loan EMI payments can severely affect your creditworthiness and result in loan rejection.",
                action:
                  "Ensure all past dues are cleared and make regular payments on time to build trust with lenders.",
              },
              {
                icon: "/icons/incorrectAppli.svg",
                altName: "incorrect application icon",
                title: "Delayed Payments ",
                text: "Delayed Payments – Having 1 delayed payment in the past 6 months or 2 delayed payments in the past year could be acceptable for some lenders but may still negatively impact your application.",
                action:
                  "While this may not automatically disqualify you, it's important to avoid further delays. A history of timely payments strengthens your application.",
              },
            ],
          },
        ],
      },

      {
        page: 3,
        title: "Steps You Can Take",
        sections: [
          {
            heading: "How to Strengthen Your Loan Application",
            content: [
              {
                icon: "/icons/mutualFund.svg",
                altName: "mutual fund icon",
                title: "Clear Outstanding Dues",
                text: "Settle any missed or pending payments.",
              },
              {
                icon: "/icons/emiIcon.svg",
                altName: "emi icon",
                title: "Maintain On-Time Payments",
                text: "Keep your record clean moving forward.",
              },
              {
                icon: "/icons/validDoc.svg",
                altName: "valid doc icon",
                title: "Document Your History",
                text: "If settlements occurred due to unforeseen circumstances, provide documentation to clarify.",
              },
            ],
          },
        ],
      },
      {
        page: 4,
        title: "Loan Approval Tips",
        sections: [
          {
            heading: "Navigating Past Payment Issues",
            content: [
              {
                icon: "/icons/problem.svg",
                altName: "problem icon",
                title: "One-Time Missed Payment",
                text: "If you’ve missed only one EMI in the last 6 months or two in a year, be prepared to explain the situation.",
              },
              {
                icon: "/icons/unsecuredLoan.svg",
                altName: "unsecured loan icon",
                title: "Frequent Delays",
                text: "Repeated delayed payments may cause rejection, so it’s vital to address these issues promptly.",
              },
            ],
          },
        ],
      },
    ],
  };

  let creditAssessmentReportDescription = {
    belowStandard: ` falls into the "Below Standard" category, indicating that while you've made some efforts to manage credit, there may be factors that have impacted your overall score. This situation is not uncommon, and with the right guidance, you can improve your score significantly in the coming months.`,
    atStandard: ` places you in the “At Standard” range. This indicates that you have demonstrated good financial behavior, with timely payments and manageable debt. Your credit history reflects a stable and responsible approach to borrowing.`,
    atPar: ` an excellent credit score! This is a remarkable accomplishment, reflecting years of responsible financial management. You’ve demonstrated exceptional credit habits, and your financial future is looking very bright.`,
    noCreditHistory:
      "As a first-time loan seeker, we’ve assigned you an estimated score between 730 and 750. This score represents individuals who are in the process of establishing a credit history. While you may not have an official credit score yet, we take a holistic view of your financial standing to provide you with the most favorable loan opportunities.",
  };
</script>

<section id="print-section" class=" mx-auto bg-gray-50 printsize">
  <!-- cover page -->
  <div
    class="content-block relative overflow-hidden h-[1123px]"
    data-title="Cover-page"
  >
    <img
      src="/images/home-buying-refinance-guide.pdf.jpg"
      alt=""
      class=" h-[1123px] w-full"
    />

    <div class="absolute top-5 right-5">
      <img src="/logo/newLogo.svg" alt="" class="w-20" />
    </div>

    <div class="absolute bottom-0 -left-28">
      <img src="/images/fullShield.png" alt="" class="h-auto" />
    </div>
    <div class=" absolute top-[50%] h-full left-10">
      <div class="flex flex-col justify-between h-[35%] w-[50%]">
        <div>
          <p class="text-minHeadFont text-[#3E2A09] font-FirstHead uppercase">
            Borrow-Smart <sup class="text-paraFont">TM</sup>
          </p>
          <p class="text-miniSubHead font-FourthHead">
            Comprehensive Loan Assessment Report
          </p>
        </div>
        <div>
          <p class="font-FifthHead text-mobSubHead w-[90%]">
            Curated after comparing 46+ banks for the best loan match
          </p>
        </div>
        <div class="">
          <p class="font-FifthHead">
            For: {#if $applicationData.allApplicantDetails[0]?.companyName}
              {$applicationData.allApplicantDetails[0].companyName}
            {:else}
              {$applicationData.allApplicantDetails[0].title}
              {$applicationData.allApplicantDetails[0].fullNameOfApplicant.split(
                " "
              )[0]}
            {/if}
          </p>
          <p class="font-FifthHead">
            Report id: {$applicationData.ApplicationId}
          </p>
        </div>
      </div>
    </div>
  </div>



 

  {#if $applicationData.allApplicantDetails[0].creditScore >= 0}
    <div
      class="px-16 pt-20 content-block h-full"
      data-title="Credit Score Assessment Report"
    >
      <div
        class="font-FourthHead text-miniParaFont flex flex-col gap-1 rounded-sm items-center absolute top-4 right-0"
      >
        <p class="bg-btnBg p-2">
          You mentioned that <br /> your CIBIL score is.
        </p>
        <!-- {$applicationData.selectedBank?.PLcredit.split(
      "/"
    )[1]} -->

        <img src={cibilImage} alt="icons-badge" class="h-12 w-12" />
      </div>
      <h2 class="font-FourthHead text-mobHeadFont">Credit Score Assessment</h2>

      <div class="w-full h-1 bg-btnBg my-3"></div>
      <p class="font-FourthHead text-minParaFont mb-4">
        Dear {#if $applicationData.allApplicantDetails[0]?.companyName}
          {$applicationData.allApplicantDetails[0].companyName}
        {:else}
          {$applicationData.allApplicantDetails[0].title}
          {$applicationData.allApplicantDetails[0].fullNameOfApplicant.split(
            " "
          )[0]}
        {/if} ,
      </p>
      <p class="font-Paragraph text-subParaFont mb-10">
        {$applicationData.allApplicantDetails[0].creditScore == 0
          ? `${creditAssessmentReportDescription[userReportKey]}`
          : `
        Your Credit Score is ${
          $applicationData.selectedBank.PLcredit.split("/")[1]
        } ${creditAssessmentReportDescription[userReportKey]}`}
      </p>
      {#each creditAssessmentReport[userReportKey].slice(0, 1) as pageItem, index}
        <div class="">
          <h3 class="font-FourthHead text-minSubHead">{pageItem?.title}</h3>
          <div class="w-full h-[1px] bg-btnBg my-2"></div>
          {#each pageItem.sections as pageSection}
            {#if pageSection.heading}
              <h4 class="font-FourthHead text-minSubHead my-4">
                {pageSection.heading}
              </h4>
            {/if}

            {#each pageSection.content as sectionContent}
              <div class="pb-7">
                <div class="flex gap-4">
                  <img
                    src={sectionContent.icon}
                    alt={sectionContent.altName}
                    class="w-6 h-6 mt-1"
                  />
                  <div>
                    <p class="font-FourthHead text-minParaFont">
                      {sectionContent.title}
                    </p>
                    <p class="font-Paragraph text-minParaFont">
                      {sectionContent.text}
                    </p>
                  </div>
                </div>
              </div>
            {/each}
          {/each}
        </div>
      {/each}
    </div>

    {#each creditAssessmentReport[userReportKey].slice(1) as pageItem, index}
      <div class="content-block px-16 pt-20">
        <h3 class="font-FourthHead text-minSubHead">{pageItem?.title}</h3>
        <div class="w-full h-[1px] bg-btnBg my-2"></div>
        {#each pageItem.sections as pageSection}
          {#if pageSection.heading}
            <h4 class="font-FourthHead text-minSubHead my-4">
              {pageSection.heading}
            </h4>
          {/if}
          {#each pageSection.content as sectionContent}
            <div class="pb-7">
              <div class="flex gap-4">
                <img
                  src={sectionContent.icon}
                  alt={sectionContent.altName}
                  class="w-6 h-6 mt-1"
                />
                <div>
                  <p class="font-FourthHead text-minParaFont">
                    {sectionContent.title}
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    {sectionContent.text}
                  </p>
                </div>
              </div>
            </div>
          {/each}
        {/each}
      </div>
    {/each}
  {/if}

  {#if $applicationData.allApplicantDetails[0].creditScore <= 3}
    <div
      class="flex flex-col gap-[1rem] content-block px-16 pt-20"
      data-subtitle="Our tip to boost your cibil"
    >
      <div>
        <h2 class="font-FourthHead text-mobHeadFont mb-6">
          Exclusive Tips, Especially for You.
        </h2>

        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <div class="">
        <div class="  p-[1rem] space-y-5 flex flex-col gap-[1.5rem]">
          <div>
            <div class="space-y-3">
              <div class="flex gap-3 items-center">
                <img
                  src="/icons/gold-bar.svg"
                  alt="icons-gold-bar"
                  class="h-8"
                />
                <p
                  class="font-FourthHead text-minSubHead text-brown underline underline-offset-4 pb-2"
                >
                  A Small Gold Loan
                </p>
              </div>

              <p class="font-Paragraph text-minParaFont">
                If you've faced delays or defaults in the past, don’t lose hope.
                A small gold loan from a trusted bank or NBFC — repaid
                consistently on time — can be a simple, smart way to show
                lenders you're back on track.
              </p>
              <p class="font-FifthHead text-subParaFont mb-3">
                {#if $applicationData.allApplicantDetails[0]?.companyName}
                  {$applicationData.allApplicantDetails[0].companyName}
                {:else}
                  {$applicationData.allApplicantDetails[0].title}
                  {$applicationData.allApplicantDetails[0].fullNameOfApplicant.split(
                    " "
                  )[0]}
                {/if}
                , please be extra careful about the following points — they can make
                or break your CIBIL journey:
              </p>
              <div class="flex flex-col gap-1 font-Paragraph text-minParaFont">
                <p>
                  <span class="mr-2">✔</span> Never miss EMIs or even a single interest
                  payment.
                </p>
                <p>
                  <span class="mr-2">✔</span> Only borrow what you’re confident
                  you can repay — comfortably.
                </p>
                <p>
                  <span class="mr-2">✔</span> Make sure your lender reports to credit
                  bureaus — not all NBFCs do!
                </p>
              </div>
            </div>
          </div>

          <div class="h-[1px] bg-gray-100 w-full"></div>
          <div class="space-y-4">
            <div class="flex gap-3 items-center py-2">
              <img src="/pngs/cards.png" alt="pngs-cards" class="h-8" />
              <p
                class="font-FourthHead text-minSubHead text-brown underline underline-offset-4"
              >
                Credit Card Against Fixed Deposit (FD)
              </p>
            </div>

            <p class="font-Paragraph text-minParaFont">
              This is a great way to get a credit card even without a good
              credit score. You open a fixed deposit (FD), and the bank issues a
              secured credit card against it—usually 80–90% of the FD amount.
            </p>
            <div class="flex flex-col gap-1 font-Paragraph text-minParaFont">
              <p>
                <span class="mr-2">✔</span> Helps build credit with responsible
                card usage
              </p>
              <p>
                <span class="mr-2">✔</span> Lower risk for banks, so approval is
                easier
              </p>
              <p>
                <span class="mr-2">✔</span> No income proof needed in many cases
              </p>
            </div>
          </div>
          <div class="h-[1px] w-full"></div>
          <div class="bg-btnBg p-8 rounded-lg">
            <div class="flex gap-2">
              <img
                src="/icons/needEnquiry.svg"
                alt="icons-needEnquiry"
                class="h-10 w-10 -mt-1"
              />
              <div class="space-y-4">
                <h3 class=" font-FourthHead text-minSubHead">
                  Need Help Improving Your CIBIL Score?
                </h3>
                <p class="font-Paragraph text-minParaFont">
                  If you’d like personal guidance or support, feel free to reach
                  out to us. We’re here to help you step-by-step on your credit
                  improvement journey.
                </p>

                <div
                  class="font-Paragraph text-minParaFont flex items-end gap-2"
                >
                  <span><img src="/icons/bulb.svg" alt="" class="h-7" /></span>
                  <p>
                    Book an appointment with us <a
                      class="text-linkColor underline underline-offset-4 font-Paragraph"
                      href="https://digitaldsa.com/appointment"
                      >www.digitaldsa.com/appointment</a
                    >
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  {/if}

 

 

  <!-- Required Document -->
  <div class="content-block px-16 pt-20" data-title="Required Document">
    <div class="mb-10">
      <h2 class="font-FourthHead text-mobHeadFont">
        Let’s Get Your Documents Ready, Smoothly and Stress-Free
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
    </div>

    <p class="mb-10 font-Paragraph text-subParaFont">
      Prepare 3 sets of self-attested documents to help speed up your
      professional loan application process for each applicant or professional
      entity.
    </p>

    <div class="border-y border-btnBg grid grid-cols-6 gap-3">
      <div class="bg-btnBg col-span-1 content-center place-items-center">
        <img src="/icons/apply-pen.svg" alt="" class="h-10" />
      </div>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each Object.keys(professionalLoanChecklist) as checkList}
          <div class="flex justify-between items-center">
            <div class="w-[70%]">
              <p class="font-FourthHead text-minParaFont">{checkList} -</p>
              <p class="font-Paragraph text-miniParaFont">
                {professionalLoanChecklist[checkList].join(" , ")}
              </p>
            </div>
            <input type="checkbox" />
          </div>
        {/each}

        <div class="flex justify-between">
          <p class="font-FourthHead text-minParaFont">
            Loan Application Attached with Annexure
          </p>
          <input type="checkbox" />
        </div>
      </div>
    </div>

    <div class="p-[2rem] bg-[#ffffbf] mt-20">
      <p class="font-FourthHead text-minParaFont">
        Need clarity on anything? Just book a quick appointment with us. <br />
        <a
          class="text-linkColor underline underline-offset-4 font-Paragraph"
          href="https://digitaldsa.com/appointment"
        >
          www.digitaldsa.com/appointment
        </a>
      </p>
    </div>
  </div>

  <!-- loan process -->
  <div class="content-block px-16 pt-20 h-[1122px]" data-title="Loan process">
    <h2 class="font-FourthHead text-mobHeadFont">
      {#if $applicationData.allApplicantDetails[0]?.companyName}
        {$applicationData.allApplicantDetails[0].companyName},
      {:else}
        {$applicationData.allApplicantDetails[0].title}
        {$applicationData.allApplicantDetails[0].fullNameOfApplicant.split(
          " "
        )[0]},
      {/if}
      Here’s Your Loan Journey <br />
      <span class="text-minSubHead">From Application to Approval</span>
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <img
      src="/icons/personalLoanProcess.svg"
      alt="icons-personalLoanProcess"
      class=" w-full pt-20"
    />
  </div>

  <!-- loan details  -->
  {#if $applicationData.BankCardData}
    <div class="flex flex-col">
      <div class="bg-white">
        <div class="flex flex-col">
          <div
            class="content-block px-16 pt-20"
            data-title="Loan Assessment Overview"
          >
            <h2 class="font-FourthHead text-headFont">
              Loan Assessment Overview <br />
              {#if $applicationData.allApplicantDetails[0]?.companyName}
                {$applicationData.allApplicantDetails[0].companyName}
              {:else}
                {$applicationData.allApplicantDetails[0].title}
                {$applicationData.allApplicantDetails[0].fullNameOfApplicant.split(
                  " "
                )[0]}
              {/if}
            </h2>
            <div class="w-full h-1 bg-btnBg my-4"></div>
            <div
              class="  flex flex-col gap-4 w-full bg-white border inset-1 rounded-lg shadow-md relative pb-[2rem]"
            >
              <div
                class="shadow-mainBg/50 bg-btnBg absolute left-0 top-0 p-2 border rounded-tl-lg border-white shadow-md flex justify-center items-center"
              >
                <div
                  class="absolute top-0 left-0 h-full w-1 bg-[#17975c]"
                ></div>
                <p class="font-FourthHead text-minParaFont text-black px-2">
                  Basic Loan details
                </p>
              </div>
              <div class="grid grid-cols-3 gap-[1rem] mt-[3rem] px-2">
                <div class="">
                  <div class="grid gap-4">
                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/ownBank.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">Loan Type</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.LoanName}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/icons/emplymentType.svg"
                          alt="icons-emplymentType"
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>

                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Employment Type
                        </p>

                        <p class="font-FourthHead text-minParaFont text-wrap">
                          {$applicationData.allApplicantDetails[0].EmploymentType.split(
                            "("
                          )[0]}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/icons/residential.svg"
                          alt="icons-residential"
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">Category</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.allApplicantDetails[0].EmploymentType.split(
                            /[()]/
                          )[1]}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/icons/residential.svg"
                          alt="icons-residential"
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Type of Residence
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.allApplicantDetails[0]
                            .TypeOfResidence}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="">
                  <div class="grid gap-4">
                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/icons/livesIn.svg"
                          alt="icons-livesIn"
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">Lives In</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.residenceCityName}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/icons/stateLoc.svg"
                          alt="icons-stateLoc"
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">State</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.residenceStateName}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/icons/age.svg"
                          alt="icons-age"
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">Age</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.allApplicantDetails[0].Age.Years} years
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="">
                  <div class="grid gap-4">
                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/icons/monthlyIncome.svg"
                          alt="icons-monthlyIncome"
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Monthly Income
                        </p>

                        <!-- <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.allApplicantDetails[0].netProfitArray.reduce(
                              (acc, val) => acc + val,
                              0
                            ) / 36,
                            100
                          ).toLocaleString("en-IN")}
                        </p> -->
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/icons/grossIncome.svg"
                          alt="icons-grossIncome"
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Gross Income
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.allApplicantDetails[0]
                              .monthlyIncome,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {#if $applicationData.allApplicantDetails[0].monthlyOtherIncome > 0}
                      <div class="flex justify-between items-center gap-3">
                        <div
                          class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                        >
                          <img
                            src="/icons/anotherIncome.svg"
                            alt="icon-anotherIncome"
                            class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                          />
                        </div>
                        <div class="flex flex-col flex-1">
                          <p class="font-Paragraph text-minParaFont">
                            Another Income
                          </p>
                          <p class="font-FourthHead text-minParaFont">
                            ₹ {roundnum(
                              $applicationData.allApplicantDetails[0]
                                .monthlyOtherIncome,
                              100
                            ).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    {/if}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {#if $applicationData.principalOutstanding && $applicationData.LoanType === "Balance Transfer"}
            <div class="content-block px-16 pt-10">
              <div
                class=" flex flex-col gap-4 w-full bg-white border inset-1 rounded-lg shadow-md relative pb-[2rem]"
              >
                <div
                  class="shadow-mainBg/50 bg-btnBg absolute left-0 top-0 p-2 border rounded-tl-lg border-white shadow-md flex justify-center items-center"
                >
                  <div
                    class="absolute top-0 left-0 h-full w-1 bg-[#692caa]"
                  ></div>
                  <p class="font-FourthHead text-minParaFont text-black px-2">
                    Your's Outstanding Amount <span
                      class="font-Paragraph text-minParaFont"
                      >(existing details)</span
                    >
                  </p>
                </div>
                <div class="grid gap-[1rem] mt-[3rem] px-2">
                  <div class="grid grid-cols-2 gap-4">
                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/ownBank.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Lender Name
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.banksName}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/due.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Outstanding Amount
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.principalOutstanding,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/roi.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">ROI</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.existingInterestRate} %
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/tenure.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Remaining Tenure
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.remainingTenure} months
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          {/if}

          <div class="content-block px-16 pt-10">
            {#if $applicationData.allApplicantDetails[0].ODRunning === "Yes"}
              <div
                class=" flex flex-col gap-4 w-full bg-white border inset-1 rounded-lg shadow-md relative pb-[2rem]"
              >
                <div
                  class="shadow-mainBg/50 bg-btnBg absolute left-0 top-0 p-2 border rounded-tl-lg border-white shadow-md flex justify-center items-center"
                >
                  <div
                    class="absolute top-0 left-0 h-full w-1 bg-[#bd554d]"
                  ></div>
                  <p class="font-FourthHead text-minParaFont text-black px-2">
                    As You're having OD
                  </p>
                </div>
                <div class="grid gap-[1rem] mt-[3rem] px-2">
                  <div class="grid grid-cols-2 gap-4">
                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/ownBank.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Lender Name
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.allApplicantDetails[0]
                            .ODfacilityBank}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/roi.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">ROI</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.allApplicantDetails[0].ODROI} %
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/cards.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Limit upto
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.allApplicantDetails[0].ODLimit,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/estimated.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Estimated EMI
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.allApplicantDetails[0].ODEMIs,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/tenure.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Remaining Tenure
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.allApplicantDetails[0].OdTenure}
                          months
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            {/if}
          </div>

          {#if $applicationData.selectedBank?.TopUpDetails && $applicationData.selectedBank.TopUpDetails.TopUpAmount > 0}
            <div class="content-block px-16 pt-10">
              <div
                class="  flex flex-col gap-4 w-full bg-white border inset-1 rounded-lg shadow-md relative pb-[2rem]"
              >
                <div
                  class="shadow-mainBg/50 bg-btnBg absolute left-0 top-0 p-2 border rounded-tl-lg border-white shadow-md flex justify-center items-center"
                >
                  <div
                    class="absolute top-0 left-0 h-full w-1 bg-[#b1703b]"
                  ></div>
                  <p class="font-FourthHead text-minParaFont text-black px-2">
                    Top-Up Requirement
                  </p>
                </div>
                <div class="grid gap-[1rem] mt-[3rem] px-2">
                  <div class="grid grid-cols-2 gap-4">
                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/topup.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Top-Up Amount
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.selectedBank.TopUpDetails
                              .TopUpAmount,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/estimated.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Estimated EMI
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.selectedBank.TopUpDetails.TopUpEmi,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/roi.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">ROI</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.selectedBank.TopUpDetails
                            .TopUpInterst} %
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/tenure.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">Tenure</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.selectedBank.TopUpDetails
                            .TopUpTenure} years
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div
                        class="flex flex-col md:gap-1 w-6 h-6 md:w-10 md:h-10 p-2 bg-gray-100 rounded-full relative"
                      >
                        <img
                          src="/pngs/fees.png"
                          alt={"icon"}
                          class="h-5 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Processing Fees
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.selectedBank.TopUpDetails
                            .processingFeeOfTopUp}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          {/if}

          <div class="pt-10 content-block px-16">
            <div class="relative overflow-hidden mt-[4rem]">
              <div
                class="absolute -top-3 -left-[60px] transform -rotate-45 bg-btnBg py-4 px-12 rounded-sm shadow-lg z-10"
              >
                <p
                  class="font-FourthHead text-minParaFont text-brown pt-3 pl-3"
                >
                  Possible <br />
                  Bank Offer
                </p>
              </div>
              <div
                class="grid grid-cols-12 divide-x-2 divide-btnBg bg-[#ffffbf] p-[2rem] h-full pt-24"
              >
                <div class="col-span-8 flex divide-x-2 divide-btnBg">
                  <div class="col-span-4 flex flex-col gap-4 pr-[1rem]">
                    <div class="flex justify-between items-center gap-3">
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">Bank Name</p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.selectedBank.BankName}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Possible Sanction Amount
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.selectedBank.LoanAmount ||
                              $applicationData.selectedBank.SanctionAmount,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Estimated EMI
                        </p>
                        {#if $applicationData.LoanType === "Balance Transfer" && $applicationData.LoanName === "Personal Loan"}
                          <p class="font-FourthHead text-minParaFont">
                            ₹ {roundnum(
                              $applicationData.selectedBank
                                .EmiOfPrincipalOutstanding +
                                $applicationData.selectedBank.TopUpDetails
                                  .TopUpEmi,
                              100
                            ).toLocaleString("en-IN")}/-
                          </p>
                        {:else}
                          <p class="font-FourthHead text-minParaFont">
                            ₹ {roundnum(
                              $applicationData.selectedBank.LoanEMI,
                              100
                            ).toLocaleString("en-IN")}
                          </p>
                        {/if}
                      </div>
                    </div>
                  </div>
                  <div class="col-span-4 pl-[1rem] flex flex-col gap-4">
                    <div class="flex justify-between items-center gap-3">
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">Tenure</p>
                        <p class="font-FourthHead text-minParaFont">
                          {#if $applicationData.LoanType == "New Loan"}
                            {$applicationData.selectedBank
                              .LoanTenureInYearsandmonths.Years} years
                          {:else if $applicationData.LoanType == "Balance Transfer"}
                            {$applicationData.selectedBank.LoanTenure} years
                          {/if}
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Interest Rate
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          {$applicationData.selectedBank.InterestRate} %
                        </p>
                      </div>
                    </div>

                    <div class="flex justify-between items-center gap-3">
                      <div class="flex flex-col flex-1">
                        <p class="font-Paragraph text-minParaFont">
                          Total Payable
                        </p>
                        <p class="font-Paragraph text-newLeastMiniFont">
                          (Sanctioned Amount + Estimated EMI)
                        </p>
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.selectedBank.TotalPayable ||
                              $applicationData.selectedBank.TotalRepayment,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-span-4 pl-[1rem] flex flex-col gap-4">
                  <div
                    class="bg-white rounded-md flex flex-col gap-2 text-center justify-center items-center p-4"
                  >
                    <img
                      src="/pngs/coins.png"
                      alt="coin-icon"
                      class="h-[4rem]"
                    />
                    <p class="font-Paragraph text-minParaFont">
                      Borrowing Capacity upto:
                    </p>
                    <p class="font-FourthHead text-minParaFont">
                      ₹ {roundnum(
                        $applicationData.selectedBank.LoanEligibility,
                        100
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-[#ffffbf] col-span-8 px-[1rem] pb-4">
              <div class="border-b-2 pb-2 border-btnBg">
                <div class="flex items-center gap-2">
                  <img src="/pngs/cost.png" alt={"icon"} class="h-6" />

                  <p class="font-FourthHead text-minParaFont">Upfront Costs</p>
                </div>
              </div>
              <div class="flex flex-col gap-2 py-2">
                <div
                  class="grid grid-cols-2 gap-[2rem] border-b pb-2 border-btnBg"
                >
                  <p class="font-FourthHead text-miniParaFont">
                    1. Processing Fee (including documentation charges and
                    verification charges):
                  </p>
                  <p class="font-Paragraph text-miniParaFont text-start">
                    Usually 1%–3% of the loan amount
                  </p>
                </div>

                <div
                  class="grid grid-cols-2 gap-[2rem] border-b pb-2 border-btnBg"
                >
                  <p class="font-FourthHead text-miniParaFont">
                    2. Loan Agreement Stamp Duty / Franking Charges:
                  </p>
                  <p class="font-Paragraph text-miniParaFont text-start">
                    Depends on your state’s regulations
                  </p>
                </div>

                <div
                  class="grid grid-cols-2 gap-[2rem] border-b pb-2 border-btnBg"
                >
                  <p class="font-FourthHead text-miniParaFont">
                    3. Login Fee / Application Fee (some lenders)
                  </p>
                  <p class="font-Paragraph text-miniParaFont text-start">
                    Varies as per lender policies and is non-refundable.
                  </p>
                </div>
                <div
                  class="grid grid-cols-2 gap-[2rem] border-b pb-2 border-btnBg"
                >
                  <p class="font-FourthHead text-miniParaFont">
                    4. Insurance Premium (Optional/Forced)
                  </p>
                  <p class="font-Paragraph text-miniParaFont">
                    Personal accident cover or credit insurance
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-[3rem] pt-[3rem] content-block px-16">
            <div class="bg-white rounded-lg inset-1 border shadow-md p-4">
              <div class="flex gap-2 items-center pb-1">
                <img src="/pngs/ownBank.png" alt="own-bank" class="h-6" />
                <p class="font-FourthHead text-subParaFont">
                  Other Bank Offers
                </p>
              </div>
              <div class="w-full h-[1px] bg-black"></div>
              <div class="mt-4 grid sm:grid-cols-2 gap-6">
                <div class="p-4 border inset-1 rounded-md">
                  <ul class="space-y-2">
                    <li class="flex items-center justify-between">
                      <h3 class="font-FourthHead text-minParaFont">
                        HDFC Bank
                      </h3>
                      <span class="block px-2 py-1 bg-green-100 rounded-full">
                        <p
                          class="font-Paragraph text-miniParaFont text-green-500"
                        >
                          Best Rate
                        </p>
                      </span>
                    </li>
                    <li class="flex justify-between items-center">
                      <div class="flex items-center gap-2">
                        <img src="/pngs/roi.png" alt={"icon"} class="h-5" />
                        <p class="font-Paragraph text-minParaFont">
                          Interest Rate
                        </p>
                      </div>
                      <p class="font-FourthHead text-minParaFont">8.5%</p>
                    </li>
                    <li class="flex justify-between items-center">
                      <div class="flex items-center gap-2">
                        <div class="w-5">
                          <img src="/pngs/fees.png" alt={"icon"} class="h-5" />
                        </div>
                        <p class="font-Paragraph text-minParaFont">
                          Processing Fee
                        </p>
                      </div>
                      <p class="font-FourthHead text-minParaFont">0.5%</p>
                    </li>

                    <li class="flex justify-between items-center">
                      <div class="flex items-center gap-2">
                        <div class="w-5">
                          <img
                            src="/pngs/tenure.png"
                            alt={"icon"}
                            class="h-5"
                          />
                        </div>
                        <p class="font-Paragraph text-minParaFont">
                          Max Tenure
                        </p>
                      </div>
                      <p class="font-FourthHead text-minParaFont">20 years</p>
                    </li>
                    <li class="flex justify-between items-center">
                      <div class="flex items-center gap-2">
                        <div class="w-5">
                          <img
                            src="/pngs/tenure.png"
                            alt={"icon"}
                            class="h-5"
                          />
                        </div>
                        <p class="font-Paragraph text-minParaFont">
                          Approval chances
                        </p>
                      </div>
                      <p class="font-FourthHead text-minParaFont">98%</p>
                    </li>
                  </ul>
                </div>
                <div class="p-4 border inset-1 rounded-md">
                  <ul class="space-y-2">
                    <li class="flex items-center justify-between">
                      <h3 class="font-FourthHead text-minParaFont">SBI Bank</h3>
                      <div class="block px-2 py-1 bg-blue-100 rounded-full">
                        <p
                          class="font-Paragraph text-miniParaFont text-blue-500"
                        >
                          Fast Approval
                        </p>
                      </div>
                    </li>
                    <li class="flex justify-between items-center">
                      <div class="flex items-center gap-2">
                        <img src="/pngs/roi.png" alt={"icon"} class="h-5" />
                        <p class="font-Paragraph text-minParaFont">
                          Interest Rate
                        </p>
                      </div>
                      <p class="font-FourthHead text-minParaFont">8.75%</p>
                    </li>
                    <li class="flex justify-between items-center">
                      <div class="flex items-center gap-2">
                        <div class="w-5">
                          <img src="/pngs/fees.png" alt={"icon"} class="h-5" />
                        </div>
                        <p class="font-Paragraph text-minParaFont">
                          Processing Fee
                        </p>
                      </div>
                      <p class="font-FourthHead text-minParaFont">0.75%</p>
                    </li>

                    <li class="flex justify-between items-center">
                      <div class="flex items-center gap-2">
                        <div class="w-5">
                          <img
                            src="/pngs/tenure.png"
                            alt={"icon"}
                            class="h-5"
                          />
                        </div>
                        <p class="font-Paragraph text-minParaFont">
                          Max Tenure
                        </p>
                      </div>
                      <p class="font-FourthHead text-minParaFont">15 years</p>
                    </li>
                    <li class="flex justify-between items-center">
                      <div class="flex items-center gap-2">
                        <div class="w-5">
                          <img
                            src="/pngs/tenure.png"
                            alt={"icon"}
                            class="h-5"
                          />
                        </div>
                        <p class="font-Paragraph text-minParaFont">
                          Approval chances
                        </p>
                      </div>
                      <p class="font-FourthHead text-minParaFont">98%</p>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div
              class="bg-orange-300 bg-opacity-15 rounded-md p-4 border-orange-200 border"
            >
              <div class="flex gap-2 items-center pb-1">
                <img src="/pngs/bulb.png" alt="own-bank" class="h-7" />
                <p class="font-FourthHead text-subParaFont">Keep in Mind</p>
              </div>
              <div class="w-full bg-orange-800 h-[1px]"></div>
              <ul class="space-y-2 mt-4">
                <li class="flex items-center gap-2">
                  <img
                    src="/icons/infoBtn.svg"
                    alt="info-icon"
                    class="h-4 w-4"
                  />
                  <p class="font-Paragraph text-minParaFont text-orange-800">
                    Final loan approval is subject to the bank's verification
                    process
                  </p>
                </li>
                <li class="flex items-center gap-2">
                  <img
                    src="/icons/infoBtn.svg"
                    alt="info-icon"
                    class="h-4 w-4"
                  />
                  <p class="font-Paragraph text-minParaFont text-orange-800">
                    Interest rates may vary based on market conditions
                  </p>
                </li>
                <li class="flex items-center gap-2">
                  <img
                    src="/icons/infoBtn.svg"
                    alt="info-icon"
                    class="h-4 w-4"
                  />
                  <p class="font-Paragraph text-minParaFont text-orange-800">
                    Additional charges may apply based on bank policies
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- how bank calculate your eligibility -->
      <div class="">
        <div
          class="flex flex-col content-block px-16 pt-20"
          data-title="How bank calculate your eligibility"
        >
          <h2 class="font-FourthHead text-headFont">
            How Business Loans Are Sanctioned <br />
            <span class="text-minSubHead"
              >Insider’s Guide: Bank Credit Managers
            </span>
          </h2>
          <div class="w-full h-1 bg-btnBg my-4"></div>
          <p class="mb-4 font-Paragraph text-subParaFont">
            Most business owners in India focus solely on ITR profits when
            applying for a loan — and many underreport profits to save on taxes.
            But in reality, banks and NBFCs today use a combination of income,
            cash flow, GST filings, and banking behavior to assess your business
            loan eligibility — especially for unsecured loans.
            <br /> <br />
            In this article, we decode how lenders actually think, what data they
            rely on beyond your ITR, and how you can optimize your documents and
            finances to qualify for higher loan amounts. Whether you're a trader,
            manufacturer, or service provider, understanding these factors can help
            you plan better, avoid rejection, and get the funding your business deserves.
          </p>
          <div class="flex flex-col gap-[1.5rem]">
            <div class=" flex flex-col">
              <div class="flex items-center gap-3 pt-10 py-4">
                <img
                  src="/icons/oneFineDay.svg"
                  alt="icons-oneFineDay"
                  class="h-8"
                />
                <p class="font-FourthHead text-minSubHead">
                  1. Gross Profit (ITR-Based Assessment)
                </p>
              </div>
              <p class="font-Paragraph text-minParaFont mb-4">
                Approach: Loan eligibility is calculated as a multiple of Net
                Profit or Gross Profit declared in the latest ITRs (usually 2
                years).
              </p>
              <ul class="space-y-3 font-FourthHead text-minParaFont">
                <li>
                  Typical formula: <br /> <br />
                  <span class="bg-[#ffffbf] font-Paragraph"
                    >Eligible Loan = 3x to 6x of average annual gross profit</span
                  >
                </li>
                <li>
                  When Used: <br />
                  <span class="font-Paragraph">
                    Mostly used by private sector banks and traditional NBFCs
                    that focus on profitability.
                  </span>
                </li>
                <li>
                  Advantages: <br />
                  <span class="font-Paragraph">
                    Fairly reliable if ITRs are clean and consistent.
                  </span>
                </li>
                <li>
                  Watch-out: <br />
                  <span class="font-Paragraph">
                    Underreporting in ITRs reduces eligibility, even if business
                    is larger.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="content-block px-16 pt-10">
          <div class=" flex flex-col">
            <div class="flex items-center gap-3 pt-10 py-4">
              <img
                src="/icons/oneFineDay.svg"
                alt="icons-oneFineDay"
                class="h-8"
              />
              <p class="font-FourthHead text-minSubHead">
                2. GST Turnover-Based Model
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              Approach: Uses monthly/annual GST turnover as a proxy for business
              scale.
            </p>
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Typical formula: <br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph"
                  >Eligible Loan = 3x to 6x of average monthly GST turnover</span
                >
              </li>
              <li>
                When Used: <br />
                <span class="font-Paragraph">
                  Common in fintech NBFCs, newer banks, or MSME-targeted
                  lenders.
                </span>
              </li>
              <li>
                Advantages: <br />
                <span class="font-Paragraph">
                  GST data is real-time, digital, and less prone to
                  manipulation.
                </span>
              </li>
              <li>
                Watch-out: <br />
                <span class="font-Paragraph">
                  Seasonal businesses or service-based firms may have low GST
                  but good profits — might be under-assessed.
                </span>
              </li>
            </ul>
          </div>

          <div class=" flex flex-col">
            <div class="flex items-center gap-3 pt-10 py-4">
              <img
                src="/icons/oneFineDay.svg"
                alt="icons-oneFineDay"
                class="h-8"
              />
              <p class="font-FourthHead text-minSubHead">
                3. Banking Surplus / MAB (Monthly Average Balance)
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              Approach: Loan is based on average monthly balance or total
              monthly credits in business account over the past 6–12 months.
            </p>
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Typical formula: <br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph"
                  >Based on MAB: Loan = 4x to 6x of 6-month average balance <br
                  />

                  Based on monthly credits: Loan = 10% to 15% of total monthly
                  credits</span
                >
              </li>
              <li>
                When Used: <br />

                <span class="font-Paragraph">
                  Favored by NBFCs, digital lenders, and banks with cash flow
                  focus.
                </span>
              </li>
              <li>
                Advantages: <br />
                <span class="font-Paragraph">
                  Reflects actual liquidity and cash movement.
                </span>
              </li>
              <li>
                Watch-out: <br />
                <span class="font-Paragraph">
                  Applicants may try to inflate balances temporarily (we watch
                  for this).
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div class="content-block px-16 pt-10">
          <div class=" flex flex-col">
            <div class="flex items-center gap-3 pt-10 py-4">
              <img
                src="/icons/oneFineDay.svg"
                alt="icons-oneFineDay"
                class="h-8"
              />
              <p class="font-FourthHead text-minSubHead">
                4. FOIR-Based Model (Fixed Obligations to Income Ratio)
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              Approach: Focuses on monthly EMI affordability. Checks how much
              EMI the borrower can handle after existing obligations.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Typical formula: <br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph">
                  FOIR = (Existing EMIs + Proposed EMI) ÷ Net Monthly Income<br
                  />
                  Maximum FOIR allowed: 50%–65%
                </span>
              </li>

              <li>
                When Used:<br />
                <span class="font-Paragraph">
                  Typically seen in retail lending arms of banks and credit
                  score-based lending.
                </span>
              </li>

              <li>
                Advantages:<br />
                <span class="font-Paragraph">
                  Useful when there’s a mix of salaried + business income.
                </span>
              </li>

              <li>
                Watch-out:<br />
                <span class="font-Paragraph">
                  Needs accurate income proof and banking trail.
                </span>
              </li>
            </ul>
          </div>
          <div class=" flex flex-col">
            <div class="flex items-center gap-3 pt-10 py-4">
              <img
                src="/icons/oneFineDay.svg"
                alt="icons-oneFineDay"
                class="h-8"
              />
              <p class="font-FourthHead text-minSubHead">
                5. Bureau Score / Credit Behavior-Based
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              Approach: Some fintechs and digital lenders use CIBIL + repayment
              behavior as a primary filter.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Rule:<br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph">
                  High credit score (700+) + clean repayment history = higher
                  eligibility, even if documents are modest.
                </span>
              </li>

              <li>
                When Used:<br />
                <span class="font-Paragraph">
                  Common in small ticket loans (₹1–10 lakh), especially for
                  professionals.
                </span>
              </li>

              <li>
                Watch-out:<br />
                <span class="font-Paragraph">
                  Good score doesn’t replace cash flow — just supports trust.
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div class="content-block px-16 pt-10">
          <div class=" flex flex-col">
            <div class="flex items-center gap-3 pt-10 py-4">
              <img
                src="/icons/oneFineDay.svg"
                alt="icons-oneFineDay"
                class="h-8"
              />
              <p class="font-FourthHead text-minSubHead">
                6. Turnover-Based Model (ITR or GST)
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              Approach: Total business turnover is used, and a fixed % is
              sanctioned as loan.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Typical formula:<br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph">
                  Loan = 10% to 25% of annual turnover
                </span>
              </li>
              <li>
                When Used:<br />
                <span class="font-Paragraph">
                  Seen in small business lending, often under government-backed
                  schemes (like CGTMSE, MUDRA).
                </span>
              </li>
            </ul>
          </div>
          <div class=" flex flex-col">
            <div class="flex items-center gap-3 pt-10 py-4">
              <img
                src="/icons/oneFineDay.svg"
                alt="icons-oneFineDay"
                class="h-8"
              />
              <p class="font-FourthHead text-minSubHead">
                7. Surrogate Lending Models (Non-Financial Parameters)
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              These are innovative models where financials are not the only
              focus.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Typical formula:<br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph">
                  FOIR = (Existing EMIs + Proposed EMI) ÷ Net Monthly Income<br
                  />
                  Maximum FOIR allowed: 50%–65%
                </span>
              </li>
              <li>
                Lenders Using:<br />
                <span class="font-Paragraph">
                  Neo-banks, NBFC fintechs (Lendingkart, Indifi, Flexiloans),
                  etc.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div class=" content-block px-16 pt-10"></div>

        <div class=" content-block px-16 pt-10" data-subtitle="Conclusion">
          <div class="bg-btnBg p-4">
            <!-- <h2 class="font-FourthHead text-minParaFont mb-2">Conclusion</h2>
              <p class="font-FifthHead text-minParaFont mb-2">
                Every bank checks different things before giving a loan, so their rules and calculations may be a little different. <br>
               <span class="font-Paragraph">For example, </span>  {$applicationData.selectedBank.BankName}
                looks at how stable your income is, how easily you can repay the loan, and if the loan amount is right for you.
              </p> -->
            <div class="bg-[#ffffbf] p-5 space-y-5">
              <p
                class="font-FourthHead text-minSubHead flex items-center gap-2"
              >
                How Banks Decide Which Model to Use?
              </p>

              <table class="font-FourthHead text-minParaFont w-full">
                <thead class="bg-btnBg">
                  <tr>
                    <th class="p-2">Bank Type</th>
                    <th class="p-2">Preferred Model(s)</th>
                  </tr>
                </thead>
                <tbody class="">
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">PSU Banks </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      ITR-based, Turnover-based, FOIR</td
                    >
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Private Banks </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      ITR + GST + Banking (combo model), FOIR</td
                    >
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12"
                      >NBFCs (Traditional)
                    </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      GST turnover or ITR-based</td
                    >
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">NBFCs (Fintech) </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      Banking-based, GST-based, Surrogate models
                    </td>
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Digital Lenders </td>
                    <td class=" font-Paragraph px-4 h-12 py-4"
                      >Credit score + bank statements, app behavior</td
                    >
                  </tr>
                </tbody>
              </table>

              <p
                class="font-FourthHead text-minSubHead flex items-center gap-2"
              >
                Final Summary: What You Should Know
              </p>

              <table class="font-FourthHead text-minParaFont w-full">
                <thead class="bg-btnBg">
                  <tr>
                    <th class="p-2">Model </th>
                    <th class="p-2">Best Suited For</th>
                  </tr>
                </thead>
                <tbody class="">
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">PSU Banks </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      ITR-based, Turnover-based, FOIR</td
                    >
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Private Banks </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      ITR + GST + Banking (combo model), FOIR</td
                    >
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12"
                      >NBFCs (Traditional)
                    </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      GST turnover or ITR-based</td
                    >
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">NBFCs (Fintech) </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      Banking-based, GST-based, Surrogate models
                    </td>
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Digital Lenders </td>
                    <td class=" font-Paragraph px-4 h-12 py-4"
                      >Credit score + bank statements, app behavior</td
                    >
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-col pt-2 text-minParaFont">
        <p class="font-FourthHead">KEEP IN MIND:</p>
        <ul class="font-Paragraph list-disc pl-4">
          <li>
            The interest rate shown is an indicative estimate, based on current
            lending trends and typical borrower profiles.
          </li>
          <li>
            Your final rate and sanctioned amount may differ slightly (2–5%) <sup
              ><span class="text-green-500">+</span><span
                class="text-dangerColor">-</span
              ></sup
            > depending on factors like your credit score and eligibility at the
            time of disbursement.
          </li>
        </ul>
      </div>
    </div>
  {/if}

  

  <!-- Feedback -->
  <div class="content-block px-16 pt-20" data-title="FeedBack">
    <div class="flex flex-col">
      <div class="flex flex-col">
        <h2 class="font-FourthHead text-headFont">We Value Your Feedback</h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>
      <div class="flex flex-col gap-[3rem]">
        <p class="font-Paragraph text-subParaFont">
          At Digital DSA, we are committed to delivering personalized and
          precise solutions that meet your unique needs. To continuously enhance
          the quality of our service, we invite you to share your feedback on
          this report.
        </p>

        <div class="flex flex-col gap-[3rem]">
          <div class="flex flex-col gap-4">
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img src="/pngs/msg.png" alt="msg" class="h-[2.5rem]" />
                <h3>Share Your Thoughts</h3>
              </div>
              <div class="w-full h-[2px] bg-btnBg"></div>
            </div>
            <p class="font-Paragraph text-subParaFont">
              Your feedback is important to us. Please visit your dedicated
              feedback page to provide your thoughts and suggestions:
            </p>
            <a
              class="font-Paragraph text-subParaFont underline underline-offset-4 flex items-center gap-1"
              href="https://digitaldsa.com/complaint-compliment"
              ><img src="/pngs/link.png" alt="link-icon" class="h-4" /> https://digitaldsa.com/complaint-compliment</a
            >
          </div>

          <div class="flex flex-col gap-4">
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img src="/pngs/help.png" alt="help" class="h-[2.5rem]" />
                <h3>Help Us Improve</h3>
              </div>
              <div class="w-full h-[2px] bg-btnBg"></div>
            </div>
            <p class="font-Paragraph text-subParaFont">
              We're always looking to improve. If you have suggestions on how we
              can enhance your experience or add new features, <span
                class="font-FourthHead">we'd love to hear from you.</span
              >
            </p>
          </div>

          <div
            class="bg-[#ffffbf] p-[3rem] flex flex-col justify-center items-center gap-2 text-center font-Paragraph text-subParaFont"
          >
            <img src="/pngs/heart.png" alt="heart-icon" class="h-[2rem]" />
            <p>
              Thank you for choosing <span class="font-FourthHead"
                >Digital DSA</span
              >. We appreciate your trust and are here to assist you at every
              step.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!--  Annexure-1-->
  <div class="content-block h-[1120px] pt-20" data-title="Annexure-1 attach">
    <p class="font-FourthHead text-subParaFont absolute right-0 top-10">
      Annexure-1
    </p>
    <div id="special-section">
      <img
        src="/images/insurance-template.png"
        alt="images-insurance-template"
        class=""
      />
    </div>
  </div>
</section>
<button on:click={downloadPDF} class="bg-blue-500 p-4 cursor-pointer text-white"
  >Download PDF</button
>

<style>
  #print-section {
    width: 794px; /* A4 width at 96 DPI */
    background: white;
  }

  .content-block {
    /* Optional: prevent breaking within blocks */
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .page-break {
    page-break-before: always;
    break-before: page;
  }
  :global(.pdf-page) {
    position: relative;
    height: 1121px;
    overflow: hidden;
    box-sizing: border-box;
    padding-bottom: 40px;
  }
  :global(.pdf-watermark) {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 200px; /* Adjust size as needed */
    opacity: 0.05; /* Light transparent effect */
    pointer-events: none; /* Don’t interfere with other content */
    z-index: 10; /* Stay behind text */
  }

  :global(.blank-page) {
    background-color: white;
    min-height: 1000px; /* adjust to PAGE_HEIGHT if needed */
  }

  :global(.index-page) {
    padding: 40px;

    color: #333;
  }

  :global(.index-heading) {
    font-size: 28px;
    margin-bottom: 30px;
    text-align: center;
    color: #ffcc00;
  }

  :global(.index-container) {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  :global(.index-item) {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #ffcc00;
    padding: 5px 0;
  }

  :global(.main-title) {
    font-weight: bold;
    font-size: 16px;
    color: #222;
  }

  :global(.sub-title) {
    font-size: 12px;
    padding-left: 20px;
  }

  :global(.index-text) {
    flex: 1;
    @apply font-FourthHead text-subParaFont;
  }

  :global(.index-page-number) {
    min-width: 80px;
    @apply font-FourthHead text-subParaFont;
    text-align: right;
  }

  :global(.index-dots)::before {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    color: #aaa;
  }

  :global(.pdf-footer) {
    position: absolute;
    bottom: 10px;
    right: 10px;
    font-size: 12px;
    color: #555;
  }
  @media print {
    .page-break {
      page-break-before: always;
    }
  }
</style>
