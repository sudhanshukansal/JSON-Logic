<script>
  import { onMount } from "svelte";
  import { tick } from "svelte";
  export let application;
  export let bank;
  export let qrCode;
  export let redirectUrl;
  // $: console.log(bank, "bank");
  // $: console.log(application, "application");

  const PAGE_HEIGHT = 1123; // A4 in px at 96 DPI

  // function getCreditScore(application, banksAddedToCart) {
  //   let creditScore = "";

  //   for (const banks of bank.BankName) {
  //     if (banks.BankName === banksAddedToCart.BankName) {
  //       creditScore = banks.PLcredit.split("/")[1];
  //       break; // Exit the loop once we find the matching bank
  //     }
  //   }

  //   return creditScore;
  // }
  function getCreditScore(targetBank) {
    // Directly access PLcredit from the targetBank object
    if (targetBank && targetBank.PLcredit) {
      return targetBank.PLcredit.split("/")[1];
    }
    return ""; // Return empty string if targetBank or PLcredit is missing
  }

  // $: console.log(getCreditScore(bank), "creditScore");

  function getCibilImage() {
    if (application.allApplicantDetails[0].creditScore == 1)
      return "/icons/credit-score-v-poor.svg";
    if (application.allApplicantDetails[0].creditScore == 2)
      return "/icons/credit-score-poor.svg";
    if (application.allApplicantDetails[0].creditScore == 3)
      return "/icons/credit-score-fair.svg";
    if (application.allApplicantDetails[0].creditScore == 4)
      return "/icons/credit-score-good.svg";
    if (application.allApplicantDetails[0].creditScore == 5)
      return "/icons/credit-score-v-good.svg";
    if (application.allApplicantDetails[0].creditScore == 6)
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
    const printSection = document.getElementById("print-section");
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
    heading.innerHTML = `<h1 class="index-heading"> Table of Contents</h1>`;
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

  const comparisonData = [
    {
      feature: "Loan Amount",
      pl: "₹50,000 to ₹10,00,000",
      dod: "	₹1,00,000 to ₹50,00,000",
    },

    {
      feature: "Tenure",
      pl: "1 to 5 years",
      dod: "1 to 7 years",
    },
    {
      feature: "Interest Rate	",
      pl: "10% to 24% p.a.",
      dod: "12% to 18% p.a.",
    },
    {
      feature: "Processing Fees	",
      pl: "1% to 2% of loan amount",
      dod: "0.5% to 2% of loan amount",
    },
    {
      feature: "Repayment Type	",
      pl: "Fixed EMIs over tenure",
      dod: "Interest on drawn amount; flexible principal repayment",
    },
    {
      feature: "Best For	",
      pl: "One-time expenses (e.g. Debt Consolidation, Marriage)",
      dod: "Ongoing or irregular expenses (e.g. home renovation, festive expenses, emergency buffer)",
    },
  ];

  const rohanComparisonData = [
    {
      feature: "Loan Amount",
      pl: "Same",
      dod: "Same",
    },

    {
      feature: "Tenure",
      pl: "Same",
      dod: "Same",
    },
    {
      feature: "Interest Rate	",
      pl: "Same",
      dod: "Same  (slightly higher 0.5 to 1%) ",
    },
    {
      feature: "Processing Fees	",
      pl: "Same",
      dod: "Same",
    },
    {
      feature: "Repayment Type	",
      pl: "Fixed EMIs",
      dod: "✔ Interest on drawn amount only <br> ✔ flexible principal repayment",
    },
    {
      feature: "Best For	",
      pl: `One-time expenses <br> <div class="text-leastMiniFont pl-3">such as  <br> • Debt Consolidation <br> • Marriage etc. </div>`,
      dod: `Unschedule or future expenses <br> <div class="text-leastMiniFont pl-3">such as  <br> • home renovation <br> • emergency buffer etc. </div> `,
    },
  ];

  const personalLoanCriteria = [
    {
      criteria: "Lump sum needed upfront",
      reason:
        "You get the full amount at once, useful for big, one-time expenses (e.g., wedding, medical bills, home renovation).",
    },
    {
      criteria: "Fixed repayment plan",
      reason:
        "EMIs start right away and are predictable — ideal if you like clear schedules and structured repayment.",
    },
    {
      criteria: "You don’t need flexibility",
      reason:
        "You're okay with borrowing once and paying it back on a set timeline.",
    },
    {
      criteria: "Shorter duration or emergency",
      reason: "Good for short- to medium-term needs with a clear purpose.",
    },
  ];

  const dodCriteria = [
    {
      criteria: "Expenses are spread over time",
      reason:
        "You only withdraw as needed — perfect for staggered payments (e.g., house interiors, business needs).",
    },
    {
      criteria: "Interest savings",
      reason: "You pay interest only on the amount used, not the full limit.",
    },
    {
      criteria: "Flexible repayment",
      reason:
        "No EMIs unless you want to repay — great if cash flow is uncertain or seasonal.",
    },
    {
      criteria: "Good for self-employed or variable income",
      reason: "Helps manage cash better without fixed monthly pressure.",
    },
  ];

  const personalLoanGoals = [
    {
      icon: "/icons/home-renovation.svg",
      title: "Home Renovation",
      desc: "Upgrade your home with new interiors, furniture, paint, or plumbing. A personal loan helps cover these costs without breaking into long-term savings.",
    },
    {
      icon: "/icons/gem.svg",
      title: "Wedding Expenses",
      desc: "Weddings can be expensive—venue, outfits, jewelry, and travel. A loan ensures you don’t compromise on your dream wedding or strain your cash flow.",
    },
    {
      icon: "/icons/ambulance.svg",
      title: "Medical Emergencies",
      desc: "Unexpected medical treatments or hospitalizations often exceed insurance coverage. Personal loans offer fast disbursal to handle urgent healthcare needs.",
    },
    {
      icon: "/icons/umbrella-beach.svg",
      title: " Travel or Vacation",
      desc: "Fund international or domestic holidays, including flights, accommodation, and activities",
    },
    {
      icon: "/icons/box.svg",
      title: "Debt Consolidations",
      desc: "Struggling with multiple EMIs or high-interest credit cards? A personal loan merges them into a single, affordable payment, easing financial stress.",
    },
  ];

  const personalLoanChecklist = {
    "Identity-Proof": [
      "PAN Card (mandatory)",
      "Aadhaar Card (mandatory) ",
      "Passport",
      "Voter ID",
      "Driving License",
    ],
    "Address-Proof": [
      "Aadhaar Card (if updated)",
      "Passport",
      "Utility Bill (Electricity, Water, Gas - not older than 3 months)",
      "Rent Agreement (registered)",
      "Ration Card",
    ],
    "Income-Proof": [
      "Last 3–6 Months’ Salary Slips",
      "Latest Form 16 or ITR + 26AS",
      "Salary Account Bank Statement (last 3–6 months)",
    ],
    "Employment-Proof": [
      "Company ID Card or HR Letter",
      "Offer Letter / Appointment Letter",
      "Employment Continuity Certificate (Employee card)",
    ],
  };

  const loanRejectionReasons = [
    {
      icons: "/icons/validDoc.svg",
      altName: "icons-validDoc",
      heading: "Valid Documents",
      description:
        "KYC-related issues are a common reason for loan rejections. <br><br> 1. Make sure you provide a valid government-issued address proof, such as Aadhaar, Voter ID, or Driving License. <br><br> 2. If you're living in a rented property, a notarized or registered rent agreement is mandatory—without it, your residence may not be considered valid. <br><br> 3. if you reside in a PG or shared accommodation, your application might be rejected due to the lack of official address documentation and challenges in verifying your residence.",
    },

    {
      icons: "/icons/officeVari.svg",
      altName: "icons-officeVari",
      heading: "Office Verification",
      description:
        "An office verification call may be made to your front desk. If mobile phones aren’t allowed at work, inform your staff in advance to avoid missed calls, as this could lead to verification failure and delay your application.",
    },
    {
      icons: "/icons/residenceVari.svg",
      altName: "icons-residenceVari",
      heading: "Residence Verification Visit",
      description:
        "If a field officer visits your home for verification, make sure to welcome them inside the house. Meeting them outside or on the street may lead to rejection, as it could raise concerns about the authenticity of your address.",
    },

    {
      icons: "/icons/unstableEmp.svg",
      altName: "icons-unstableEmp",
      heading: "Unstable Employment History",
      description:
        "Frequent job changes or being in a probation period can affect your loan eligibility as banks prefer stable income sources.",
    },
    {
      icons: "/icons/debts.svg",
      altName: "icons-debts",
      heading: "High Existing EMIs or Debts",
      description:
        "If a large portion of your income is already going towards EMIs or credit card dues, your loan may get rejected due to low repayment capacity.",
    },
    {
      icons: "/icons/incorrectAppli.svg",
      altName: "icons-incorrectAppli",
      heading: "Incomplete or Incorrect Application Details",
      description:
        "Even small mistakes—like a misspelled name, wrong PAN number, or mismatched contact details—can lead to delays or outright rejection. Double-check all information before submitting.",
    },
    {
      icons: {cibilImage},
      altName: "pngs-cibilMeter",
      heading: "Low Credit Score",
      description:
        "A poor credit score due to past defaults or delayed payments signals risk to lenders and can result in loan rejection. Always maintain timely repayments to keep your credit healthy.",
    },
    {
      icons: "/icons/support.svg",
      altName: "icons-support",
      heading: "Mismatch in Bank Statement Activity",
      description:
        "If your bank statements show unusual activity, low average balances, or inconsistencies with declared income, it may raise red flags and lead to rejection.",
    },
  ];

  const disclamerPoints = [
    {
      icon: "📈",
      title: "Dynamic Terms",
      description:
        "Interest rates, fees, and approval conditions may change with income, credit status, employer, or documentation.",
    },
    {
      icon: "⛔",
      title: "No Liability for Future Changes",
      description:
        "Digital DSA holds no responsibility for shifts in eligibility due to updates made after report generation.",
    },
    {
      icon: "🔄",
      title: "Balance Transfer Advisory",
      description:
        "In a transfer, your current loan closes, a new one begins. Insurance, terms, and tenures are reset as per terms of new bank ",
    },
    {
      icon: "📝",
      title: "No Guarantee of Approval",
      description:
        "This report is informative, Although we took almost care in generating exact results based on your inputs, Final decisions rest solely with the lending institution.",
    },
    {
      icon: "✅",
      title: "Final Sanction = Lender's Decision",
      description:
        "All approvals, disbursals, and terms are subject to bank/NBFC prevailed policies at the time of loan disbursement.",
    },
    {
      icon: "💼",
      title: "One-Time, Non-Refundable Service",
      description:
        "This report covers expert analysis, lender-matching, and eligibility insights tailored to your profile.",
    },
    {
      icon: "🤝",
      title: "Facilitation Role Only",
      description:
        "Digital DSA acts as a facilitator or connector — not a lender, underwriter, or guarantor of your loan",
    },
    {
      icon: "🔐",
      title: "Privacy Assured",
      description:
        "Your data is confidential. No third-party selling, no spam, no misuse — ever.",
    },
  ];

  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }

  let userScore = application.allApplicantDetails[0].creditScore;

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
      <div class="flex flex-col justify-between h-[35%] w-[90%]">
        <div>
          <p class="text-minHeadFont text-[#3E2A09] font-FirstHead uppercase">
            Borrow-Smart <sup class="text-paraFont">TM</sup>
          </p>
          <p class="text-miniSubHead font-FourthHead">
            Comprehensive Loan Assessment Report
          </p>
        </div>
        <div class="">
          <p class="font-FifthHead">
            For: {application.allApplicantDetails[0].title}
            {application.allApplicantDetails[0].fullNameOfApplicant}
          </p>
          <p class="font-FifthHead">
            Report id: {application.ApplicationId}
          </p>
        </div>
        <div class="">
          <p class="font-FifthHead">What This Report Gives You</p>
          <ul class="font-Paragraph text-subParaFont space-y-2">
            <li>
              1. <span class="font-FourthHead">{bank.BankName}’s</span> real offer
              for yous
            </li>
            <li>2. Your loan amount, EMI & approval chance</li>
            <li>3. Smarter negotiation with any lender</li>
            <li>4. Full freedom — no obligation to apply via us</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  <!-- brief about us  -->
  <div
    class="flex flex-col gap-2 bg-white px-16 pt-20 content-block"
    data-title="A Brief About us"
  >
    <img src={qrCode} alt="" />
    <a href={redirectUrl}>link</a>
    <div class="flex flex-col gap-2">
      <div>
        <h2 class="font-FourthHead text-mobHeadFont">A Brief About us</h2>
        <div class="w-full h-1 bg-btnBg mt-3"></div>
      </div>

      <p class=" font-Paragraph text-subParaFont">
        At Digital DSA, we make personal loans simple with expert guidance,
        smart comparisons, and complete transparency—so you can confidently
        choose the right loan without dealing with banks or pushy, inexperienced
        agents.
      </p>
    </div>

    <div class="flex flex-col gap-[5rem] pt-10">
      <div class="flex flex-col gap-2">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <h3 class="">Value</h3>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>
        <div class="flex flex-col gap-[2rem]">
          <div class="flex gap-3 items-start">
            <img
              src="/pngs/diamond.png"
              alt="diamond-icon"
              class="h-[2.4rem]"
            />
            <div class="flex flex-col">
              <p class="font-FourthHead text-minParaFont">
                Personalized Loan Comparisons
              </p>
              <p class="font-Paragraph text-minParaFont">
                We match you with the best personal loan offers by analyzing
                multiple lenders—tailored to your profile with top rates, low
                fees, and added benefits.
              </p>
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <div class="flex gap-3 items-start">
              <img
                src="/pngs/compare.png"
                alt="compare-icon"
                class="h-[1.8rem]"
              />
              <div class="flex flex-col">
                <p class="font-FourthHead text-minParaFont">
                  Simplified Loan Knowledge
                </p>
                <p class="font-Paragraph text-minParaFont">
                  Confused by terms like CIBIL, DTI, or FOIR? We simplify the
                  jargon so you can focus on what really matters in your loan
                  journey.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <h3 class="">Guidance</h3>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>
        <div class="flex flex-col gap-[2rem]">
          <div class="flex flex-col gap-2">
            <div class="flex gap-3 items-start">
              <img src="/pngs/leaf.png" alt="leaf-icon" class="h-[2.4rem]" />
              <div class="flex flex-col">
                <p class="font-FourthHead text-minParaFont">
                  Virtual Assistance, By Appointment
                </p>
                <p class="font-Paragraph text-minParaFont">
                  Need one-on-one support? Schedule a session with our loan
                  experts (for a small fee) to get personalized guidance on
                  lenders, documents, and eligibility—from the comfort of your
                  home.
                </p>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <div class="flex gap-4 items-start">
              <img
                src="/pngs/phone.png"
                alt="phone-icon"
                class="h-[3rem] w-[2.5rem]"
              />
              <div class="flex flex-col">
                <p class="font-FourthHead text-minParaFont">
                  Smart Tools to Help You Decide
                </p>
                <p class="font-Paragraph text-minParaFont">
                  Use our intuitive tools to check your eligibility, estimate
                  EMIs, and explore what different lenders are offering —
                  instantly and transparently.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <h3 class="">Convenience</h3>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>

        <div class="flex flex-col gap-[2rem]">
          <div class="flex flex-col gap-2">
            <div class="flex gap-4 items-start">
              <img
                src="/pngs/desktop.png"
                alt="desktop-icon"
                class="h-[2.2rem]"
              />
              <div class="flex flex-col">
                <p class="font-FourthHead text-minParaFont">
                  24/7 Digital Platform
                </p>
                <p class="font-Paragraph text-minParaFont">
                  Compare loans and check requirements anytime—no queues, no
                  agents. All online at
                  <a
                    href="https://digitaldsa.com/contact"
                    class="text-linkColor underline underline-offset-4 font-Paragraph"
                    target="_blank"
                    rel="noopener noreferrer">www.digitaldsa.com/contact</a
                  >
                </p>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <div class="flex gap-4 items-start">
              <img src="/pngs/pin.png" alt="pin-icon" class="h-[2.2rem]" />
              <div class="flex flex-col">
                <p class="font-FourthHead text-minParaFont">
                  Book a Call When You’re Ready
                </p>
                <p class="font-Paragraph text-minParaFont">
                  Connect with our experts anytime—book your virtual session at <a
                    class="text-linkColor underline underline-offset-4 font-Paragraph"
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
  <!-- disclaimer  -->
  <div
    class="content-block bg-[#fdfde5] h-[1123px] px-16 pt-20"
    data-title="Disclaimer"
  >
    <div class="flex flex-col">
      <div class="flex flex-col">
        <h2 class="font-FourthHead text-headFont">Disclaimer</h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <div class="flex flex-col gap-[1rem] pt-4">
        <div class="flex flex-col gap-[1.4rem]">
          {#each disclamerPoints as point, index}
            <div class="flex flex-col border-b pb-4">
              <div class="flex gap-2">
                <p>{point.icon}</p>

                <div class="space-y-1">
                  <p class="font-FourthHead text-minParaFont">
                    {point.title}
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    {point.description}
                  </p>
                </div>
              </div>
            </div>
          {/each}
        </div>

        <div
          class="bg-[#ffffbf] p-[2rem] font-Paragraph text-subParaFont italic"
        >
          <p>
            <span class="font-FourthHead">Example:</span> If your income, credit
            score, or employment status changes after receiving this report, it may
            impact your eligibility and offers. Digital DSA is not liable for such
            fluctuations.
          </p>
        </div>
      </div>
    </div>
  </div>

  <div
    class="content-block bg-btnBg h-[1123px]"
    data-title="When Personal Loans Make Sense"
  >
    <div class="px-16 pt-20 space-y-4">
      <div>
        <h2 class="font-FourthHead text-mobHeadFont">
          When Personal Loans Make Sense
        </h2>
        <div class="w-full h-1 bg-black my-4"></div>
      </div>

      <div class=" w-full flex flex-col gap-1">
        <h3 class="font-Paragraph text-subParaFont">
          Whether you're planning a big event, facing unexpected expenses, or
          need a flexible financial solution for various life needs.
          <br />
          <br />
        </h3>

        <div class="w-full h-[1px] bg-black"></div>
      </div>

      <div class="py-[1rem]">
        {#each personalLoanGoals as item, index}
          <div class=" w-full flex flex-col gap-[1rem]">
            <div class="flex justify-between items-center">
              <div class="flex gap-3 item-center py-[0.5rem] w-[90%]">
                <img src={item.icon} alt="" class="h-6 w-6 mt-2" />
                <div class="flex flex-col gap-3">
                  <h3 class="font-FifthHead text-miniSubHead">{item.title}</h3>
                  <p class="font-Paragraph text-minParaFont">{item.desc}</p>
                </div>
              </div>
              <input type="checkbox" class="scale-150" />
            </div>

            {#if personalLoanGoals.length - 1 > index}
              <div class="w-full h-[0.8px] bg-black"></div>
            {/if}
          </div>
        {/each}
      </div>

      <div class="bg-[#ffffbf] p-[1.5rem] rounded-lg space-y-2 flex gap-3">
        <img
          src="/icons/Group 776.svg"
          alt="icons-impAnnouncement"
          class="place-items-start h-8 mt-4"
        />

        <p class="font-Paragraph text-paraFont leading-loose">
          <span class="font-FourthHead">Is your reason listed above?</span> If not,
          please choose the one that best matches your situation from the list provided.
          Banks usually approve personal loans only for these reasons, and selecting
          a different purpose may result in your application being rejected.
        </p>
      </div>
    </div>
  </div>

  <div
    class="content-block px-16 pt-20"
    data-title="Some times DOD is better than PL"
  >
    <h2 class="font-FourthHead text-mobHeadFont">
      Need Funds in Parts <br />
      <span class="text-minSubHead"> Dropline Overdraft Might Be Better</span>
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="font-Paragraph text-subParaFont">
      Sometimes, you don’t need all the money upfront—but still want the comfort
      of having access to it. That’s where a Dropline Overdraft (DOD) comes in
      as a smarter alternative to a Personal Loan.
    </p>
    <div class="flex flex-col gap-4 mt-8">
      <div>
        <h3 class="font-FourthHead text- mb-2">
          What is a Dropline Overdraft (DOD)?
        </h3>
        <p class="font-paragraph text-minParaFont leading-relaxed">
          A Dropline OD gives you a credit limit (like a loan), Where you can
          withdraw only what you need—and pay interest only on the amount used.
          The limit gradually decreases (drops) every month over the tenure.
        </p>
      </div>
      <p class="font-FourthHead">Key Features:</p>
      <ul class="font-paragraph text-minParaFont space-y-2">
        <li class="flex gap-2">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>Flexible withdrawal up to the sanctioned limit.</p>
        </li>
        <li class="flex gap-2">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>Interest is charged only on usage, not on the full limit.</p>
        </li>

        <li class="flex gap-2">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>
            Ideal for uncertain or irregular expenses, such as medical expenses
            or phased home renovations.
          </p>
        </li>
      </ul>
    </div>
    <div class=" flex flex-col gap-2 bg- pt-20">
      <!-- Right Section (Examples and Recommendations) -->
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-1">
          <h3 class="font-FourthHead text-minSubHead">
            Personal Loan <span class="italic font-FifthHead text-btnBg px-2"
              >or</span
            > Drop Line OD
          </h3>
        </div>

        <div id="">
          <table class="font-FourthHead text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Feature</th>
                <th class="p-2">Personal Loan (PL)</th>
                <th class="p-2">Dropline Overdraft (DOD)</th>
              </tr>
            </thead>
            <tbody class="">
              {#each comparisonData as item}
                <tr>
                  <td
                    class="font-FourthHead text-minParaFont w-1/4 bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                    >{item.feature}</td
                  >
                  <td
                    class="w-1/3 font-Paragraph text-minParaFont pl-10 h-12 py-4 border-t border-btnBg"
                    >{item.pl}</td
                  >
                  <td
                    class=" font-Paragraph text-minParaFont h-12 py-4 border-t border-btnBg pl-12"
                    >{item.dod}</td
                  >
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <div
    class="content-block px-16 pt-20 flex flex-col gap-2"
    data-subtitle="Real life story DOD"
  >
    <div class="">
      <div class="  mx-auto space-y-4">
        <h1 class="font-FourthHead text-minSubHead">A Real Story</h1>
        <p class="font-Paragraph text-paraFont">
          Rohan is a 38-year-old marketing manager with a stable income.<br />
          He's responsible, forward-thinking, and loves keeping his family happy.<br
          /> <br />
          This year, <span class="font-FourthHead">3 big expenses</span> are coming
          his way...
        </p>

        <div class="grid grid-cols-3 gap-4 py-6">
          <div class="flex flex-col gap-4 items-center justify-self-start">
            <img
              src="/icons/school-fee.svg"
              alt="icons-school-fee"
              class="w-16 h-16"
            />
            <div class="font-Paragraph text-minParaFont text-center">
              <p>Kid's School Fees</p>

              <p class="font-ThirdHead text-mobSubHead">₹1,50,000</p>

              <p>in July</p>
            </div>
          </div>
          <div class="flex flex-col gap-4 items-center">
            <img
              src="/icons/umbrella-beach.svg"
              alt="icons-umbrella-beach"
              class="w-16 h-16"
            />

            <div class="font-Paragraph text-minParaFont text-center">
              <p>Family Vacation</p>
              <p class="font-ThirdHead text-mobSubHead">₹2,00,000</p>
              <p>in December</p>
            </div>
          </div>
          <div class="flex flex-col gap-4 items-center justify-self-end">
            <img
              src="/icons/sister-wedding.svg"
              alt="icons-umbrella-beach"
              class="w-16 h-16"
            />

            <div class="font-Paragraph text-minParaFont text-center">
              <p>Sister’s Wedding</p>
              <p class="font-ThirdHead text-mobSubHead">₹3,00,000</p>
              <p>in February</p>
            </div>
          </div>
        </div>

        <div>
          <p class="font-Paragraph text-miniSubHead">
            Should he take a <span class="italic underline underline-offset-4"
              >Personal Loan</span
            >
            or opt for a
            <span class="italic underline underline-offset-4"> DOD</span>
            of <span class="font-ThirdHead text-mobSubHead">₹6,50,000? </span>
            <br /><span class="font-FourthHead">let's compare</span>
          </p>
        </div>

        <div id="" class="">
          <table class="font-FourthHead text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Feature</th>
                <th class="p-2">Personal Loan (PL)</th>
                <th class="p-2">Dropline Overdraft (DOD)</th>
              </tr>
            </thead>
            <tbody class="">
              {#each rohanComparisonData as item}
                <tr>
                  <td
                    class="font-FourthHead text-minParaFont w-1/4 bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                    >{item.feature}</td
                  >
                  <td
                    class="w-1/3 font-Paragraph text-minParaFont pl-10 h-12 py-2 border-t border-btnBg"
                    >{@html item.pl}</td
                  >
                  <td
                    class=" font-Paragraph text-minParaFont h-12 py-2 border-t border-btnBg pl-8"
                    >{@html item.dod}</td
                  >
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        <div class="bg-btnBg p-8 rounded-lg space-y-4">
          <h3 class=" font-FourthHead text-minParaFont">
            Why DOD Worked Better for Rohan:
          </h3>
          <div class="grid grid-cols-2">
            <ul class=" space-y-1 text-minParaFont font-Paragraph">
              <li class="">
                <span class="mr-2">✔</span> Flexible Withdrawals
              </li>
              <li class="">
                <span class="mr-2">✔</span> Interest savings
              </li>
              <li class="">
                <span class="mr-2">✔</span> No EMI stress upfront
              </li>
            </ul>
            <ul class=" space-y-1 text-minParaFont font-Paragraph">
              <li class="">
                <span class="mr-2">✔</span> Pay interest only on what you use
              </li>
              <li class="">
                <span class="mr-2">✔</span> Smart cash flow management
              </li>
              <li class="">
                <span class="mr-2">✔</span> Ideal for spaced-out expenses
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div
    class="content-block px-16 flex flex-col justify-evenly h-full"
    data-subtitle="When to take PL or DOD"
  >
    <div class="space-y-4">
      <div class="flex gap-2">
        <img
          src="/icons/circle-check.svg"
          alt="icons-circle-check"
          class="h-5"
        />
        <h3 class="font-FourthHead text-minSubHead">
          Choose Personal Loan (PL) if:
        </h3>
      </div>
      <table class="font-FourthHead text-minParaFont">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Criteria</th>
            <th class="p-2">Why PL Might Be Better </th>
          </tr>
        </thead>

        <tbody class="">
          {#each personalLoanCriteria as item}
            <tr>
              <td
                class="font-FourthHead text-minParaFont w-1/3 bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                >{item.criteria}</td
              >
              <td
                class="w-2/3 font-Paragraph text-minParaFont pl-10 h-12 py-2 border-t border-btnBg"
                >{@html item.reason}</td
              >
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <div class="space-y-4">
      <div class="flex gap-2">
        <img
          src="/icons/circle-check.svg"
          alt="icons-circle-check"
          class="h-5"
        />
        <h3 class="font-FourthHead text-minSubHead">
          Choose Drop-line Overdraft (DOD) if:
        </h3>
      </div>
      <table class="font-FourthHead text-minParaFont">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Criteria</th>
            <th class="p-2"> Why DOD Might Be Better </th>
          </tr>
        </thead>
        <tbody class="">
          {#each dodCriteria as item}
            <tr>
              <td
                class="font-FourthHead text-minParaFont w-1/3 bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                >{item.criteria}</td
              >
              <td
                class="w-2/3 font-Paragraph text-minParaFont pl-10 h-12 py-2 border-t border-btnBg"
                >{@html item.reason}</td
              >
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <div class="space-y-4">
      <div class="flex gap-2">
        <img src="/icons/search.svg" alt="icons-search" class="h-6" />
        <h3 class="font-FourthHead text-minSubHead">Quick Decision Filters:</h3>
      </div>

      <ul class="font-Paragraph text-minParaFont space-y-2">
        <li>• Need all cash now? → <span class="font-FourthHead">PL</span></li>
        <li>
          • Cash use will be gradual? → <span class="font-FourthHead">DOD</span>
        </li>
        <li>
          • Fixed job + stable salary? → <span class="font-FourthHead">PL</span>
          might be simpler
        </li>
        <li>
          • Variable income or business? → <span class="font-FourthHead"
            >DOD</span
          > gives breathing room
        </li>
      </ul>
    </div>
  </div>

  <!-- {#each Array(bank) as banksAddedToCart} -->
  {#if application.allApplicantDetails[0].creditScore >= 0}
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

        {getCreditScore(bank)}
        <img src={cibilImage} alt="icons-badge" class="h-12 w-12" />
      </div>
      <h2 class="font-FourthHead text-mobHeadFont">Credit Score Assessment</h2>

      <div class="w-full h-1 bg-btnBg my-3"></div>
      <p class="font-FourthHead text-minParaFont mb-4">
        Dear {application.allApplicantDetails[0].fullNameOfApplicant} ,
      </p>
      <p class="font-Paragraph text-subParaFont mb-10">
        {application.allApplicantDetails[0].creditScore == 0
          ? `${creditAssessmentReportDescription[userReportKey]}`
          : `
          Your Credit Score is ${getCreditScore(
            bank
          )} ${creditAssessmentReportDescription[userReportKey]}`}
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
  <!-- {/each} -->

  {#if application.allApplicantDetails[0].creditScore <= 3}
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
                {application.allApplicantDetails[0].title}
                {application.allApplicantDetails[0].fullNameOfApplicant.split(
                  " "
                )[0]}, please be extra careful about the following points — they
                can make or break your CIBIL journey:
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

  <!-- Be Alert -->
  <div class="content-block pt-20 px-16" data-title="Be Alert">
    <h2 class="font-FourthHead text-headFont">
      <span class="text-dangerColor">Be Alert </span>

      <br />
      <span class="text-minSubHead"
        >Reasons Your Loan Application May Get Rejected</span
      >
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-10 font-Paragraph text-subParaFont">
      To avoid rejection of your loan application, please ensure the following:
    </p>
    <div class="space-y-20">
      {#each loanRejectionReasons.slice(0, 4) as item, index}
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <img src={item.icons} alt={item.altName} class="h-6" />
            <div class="space-y-2">
              <p class="font-FourthHead text-minParaFont">
                {item.heading} -
              </p>
              <p class="font-Paragraph text-minParaFont">
                {@html item.description}
              </p>
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>

  <div
    class="content-block pt-20 px-16"
    data-subtitle="Reasons Your Loan Application May Get Rejected"
  >
    <div class="space-y-20">
      {#each loanRejectionReasons.slice(4) as item, index}
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <img src={item.icons} alt={item.altName} class="h-6" />
            <div class="space-y-2">
              <p class="font-FourthHead text-minParaFont">
                {item.heading} -
              </p>
              <p class="font-Paragraph text-minParaFont">
                {@html item.description}
              </p>
            </div>
          </div>
        </div>
      {/each}
    </div>
    <div class="bg-btnBg p-4 mt-20">
      <div class="bg-[#ffffbf] p-[2rem] space-y-3">
        <div class="flex items-center gap-4">
          <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
          <p class="font-FourthHead text-minSubHead">Pro Tip:</p>
        </div>

        <p class="font-Paragraph text-minParaFont">
          Always double-check your documents, maintain clear communication
          during verifications, and ensure your financial profile reflects
          stability to improve your chances of loan approval.
        </p>
      </div>
    </div>
  </div>

  <!-- Required Document -->
  <div class="content-block px-16 pt-20" data-title="Required Document">
    <div class="mb-10">
      <h2 class="font-FourthHead text-mobHeadFont">
        Let’s Get Your Documents Ready, Smoothly and Stress-Free
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
    </div>

    <p class="mb-10 font-Paragraph text-subParaFont">
      Prepare 3 sets of these self-attested documents. It will help speed up
      your application for each applicant.
    </p>
    <div class="border-y border-btnBg grid grid-cols-6 gap-3">
      <div class=" bg-btnBg col-span-1 content-center place-items-center">
        <img src="/icons/apply-pen.svg" alt="" class="h-10" />
      </div>
      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each Object.keys(personalLoanChecklist) as checkList}
          <div class="flex justify-between items-center">
            <div class="w-[70%]">
              <p class="font-FourthHead text-minParaFont">{checkList} -</p>
              <p class="font-Paragraph text-miniParaFont">
                {personalLoanChecklist[checkList].join("  ,  ")}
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
          >www.digitaldsa.com/appointment</a
        >
      </p>
    </div>
  </div>

  <!-- loan process -->
  <div class="content-block px-16 pt-20 h-[1122px]" data-title="Loan process">
    <h2 class="font-FourthHead text-mobHeadFont">
      {application.allApplicantDetails[0].title}
      {application.allApplicantDetails[0].fullNameOfApplicant.split(" ")[0]},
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
  {#if application.BankCardData}
    <div class="flex flex-col">
      <div class="bg-white">
        <div class="flex flex-col">
          <div
            class="content-block px-16 pt-20"
            data-title="Loan Assessment Overview"
          >
            <h2 class="font-FourthHead text-headFont">
              Loan Assessment Overview <br />
              {application.allApplicantDetails[0].title}
              {application.allApplicantDetails[0].fullNameOfApplicant}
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
                          {application.LoanName} ( {application.LoanType}
                          )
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
                          {application.allApplicantDetails[0].EmploymentType}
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
                          {application.allApplicantDetails[0].TypeOfResidence}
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
                          {application.residenceCityName}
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
                          {application.residenceStateName}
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
                          {application.allApplicantDetails[0].Age?.Years} years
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
                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            application.allApplicantDetails[0].fixedSalary,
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
                            application.allApplicantDetails[0].grossIncome,
                            100
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {#if application.allApplicantDetails[0].monthlyOtherIncome > 0}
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
                              application.allApplicantDetails[0]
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

          {#if application.principalOutstanding && application.LoanType === "Balance Transfer"}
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
                          {application.banksName}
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
                            application.principalOutstanding,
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
                          {application.existingInterestRate} %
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
                          {application.remainingTenure} months
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          {/if}

          <div class="content-block px-16 pt-10">
            {#if application.allApplicantDetails[0].ODRunning === "Yes"}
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
                          {application.allApplicantDetails[0].ODfacilityBank}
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
                          {application.allApplicantDetails[0].ODROI} %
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
                            application.allApplicantDetails[0].ODLimit,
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
                            application.allApplicantDetails[0].ODEMIs,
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
                          {application.allApplicantDetails[0].OdTenure}
                          months
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            {/if}
          </div>

          {#if bank.BankName?.TopUpDetails && bank.BankName.TopUpDetails.TopUpAmount > 0}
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
                            bank.BankName.TopUpDetails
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
                            bank.BankName.TopUpDetails.TopUpEmi,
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
                          {bank.BankName.TopUpDetails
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
                          {bank.BankName.TopUpDetails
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
                          {bank.BankName.TopUpDetails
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
                <!-- {#each bank.BankName as banks} -->
                  <div class="col-span-8 flex divide-x-2 divide-btnBg">
                    <div class="col-span-4 flex flex-col gap-4 pr-[1rem]">
                      <div class="flex justify-between items-center gap-3">
                        <div class="flex flex-col flex-1">
                          <p class="font-Paragraph text-minParaFont">
                            Bank Name
                          </p>
                          <p class="font-FourthHead text-minParaFont">
                            {bank.BankName}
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
                              bank.LoanAmount || bank.SanctionAmount,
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
                          {#if application.LoanType === "Balance Transfer" && application.LoanName === "Personal Loan"}
                            <p class="font-FourthHead text-minParaFont">
                              ₹ {roundnum(
                                bank.EmiOfPrincipalOutstanding +
                                  bank.TopUpDetails.TopUpEmi,
                                100
                              ).toLocaleString("en-IN")}/-
                            </p>
                          {:else}
                            <p class="font-FourthHead text-minParaFont">
                              ₹ {roundnum(bank.LoanEMI, 100).toLocaleString(
                                "en-IN"
                              )}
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
                            {#if application.LoanType == "New Loan"}
                              {bank.LoanTenureInYearsandmonths?.Years} years
                            {:else if application.LoanType == "Balance Transfer"}
                              {bank.LoanTenure} years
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
                            {bank.InterestRate} %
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
                              bank.TotalPayable || bank.TotalRepayment,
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
                        ₹ {roundnum(bank.LoanEligibility, 100).toLocaleString(
                          "en-IN"
                        )}
                      </p>
                    </div>
                  </div>
                <!-- {/each} -->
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

          <!-- other banks offer should be dynamic but it'll static here  -->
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

      <div class="">
        <div
          class="flex flex-col content-block px-16 pt-20"
          data-title="How bank calculate your eligibility"
        >
          <h2 class="font-FourthHead text-headFont">
            How Banks Calculate Personal Loan Eligibility <br />
          </h2>
          <div class="w-full h-1 bg-btnBg my-4"></div>
          <p class="font-Paragraph text-subParaFont">
            When applying for a personal loan, one of the most critical aspects
            considered by banks is your eligibility. The eligibility is
            primarily determined based on a combination of various financial
            factors. Here's an overview of how banks assess your loan
            eligibility:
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
                  1. Net Monthly Income from Prime Source
                </p>
              </div>

              <div class=" grid grid-cols-2 pb-4 gap-4">
                <div class=" bg-[#ffffbf] p-4">
                  <div class="flex gap-2">
                    <img
                      src="/icons/coinStack.svg"
                      alt="icons-coinStack"
                      class="h-6 mt-1"
                    />
                    <div class="space-y-2">
                      <p class="font-FourthHead text-minParaFont">
                        Gross monthly income
                      </p>
                      <p class="font-Paragraph text-minParaFont">
                        Total earnings before deductions. Shows full earning
                        potential; some lenders consider it for eligibility.
                      </p>
                    </div>
                  </div>
                </div>
                <div class=" bg-[#ffffbf] p-4">
                  <div class="flex gap-2">
                    <img
                      src="/icons/coinStack.svg"
                      alt="icons-coinStack"
                      class="h-6 mt-1"
                    />

                    <div class="space-y-2">
                      <p class="font-FourthHead text-minParaFont">
                        Net monthly income
                      </p>
                      <p class="font-Paragraph text-minParaFont">
                        Take-home pay after deductions. Reflects true repayment
                        capacity; preferred by most lenders.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mt-2 flex bg-btnBg px-2 p-2">
                <img src="/icons/badge.svg" alt="" class="h-8" />
                <p class="text-minParaFont p-2 font-FourthHead">
                  This bank is considering your salary as ₹{application.allApplicantDetails[0].fixedSalary.toLocaleString(
                    "en-IN"
                  )} for eligibility assessment.
                </p>
              </div>
            </div>
            <div class="flex flex-col">
              <div class="flex items-center gap-3 pt-10 py-4">
                <img
                  src="/icons/invest.svg"
                  alt="icons-invest"
                  class="h-8 scale-110"
                />
                <p class="font-FourthHead text-minSubHead">
                  2. Additional Monthly Income
                </p>
              </div>
              <p class="font-Paragraph text-minParaFont pb-6">
                Aside from your main job or business, any other consistent
                sources of income can help improve your loan eligibility
              </p>
              <div class="grid grid-cols-2 pb-4 gap-4">
                <div class="bg-green-100 p-4">
                  <div class="flex gap-2">
                    <img
                      src="/icons/cashTransfer.svg"
                      alt="icons-cashTransfer"
                      class="h-6 mt-1"
                    />

                    <div class="space-y-2">
                      <p class="font-FourthHead text-minParaFont">
                        Bonus & Incentives
                      </p>
                      <p class="font-Paragraph text-minParaFont mb-2">
                        Regular bonuses or performance-based payouts.
                      </p>
                    </div>
                  </div>
                </div>
                <div class="bg-green-100 p-4">
                  <div class="flex gap-2">
                    <img
                      src="/icons/home.svg"
                      alt="icons-home"
                      class="h-6 mt-1"
                    />
                    <div class="space-y-2">
                      <p class="font-FourthHead text-minParaFont">
                        Rental Income
                      </p>
                      <p class="font-Paragraph text-minParaFont mb-2">
                        Income generated from properties you may rent out.
                      </p>
                    </div>
                  </div>
                </div>

                <div class="bg-green-100 p-4">
                  <div class="flex gap-2">
                    <img
                      src="/icons/stocks.svg"
                      alt="icons-stocks"
                      class="h-6 mt-1"
                    />
                    <div class="space-y-2">
                      <p class="font-FourthHead text-minParaFont">
                        Investments and Dividends
                      </p>
                      <p class="font-Paragraph text-minParaFont mb-2">
                        Income earned from your investments such as stocks,
                        bonds, or mutual funds.
                      </p>
                    </div>
                  </div>
                </div>

                <div class="bg-green-100 p-4">
                  <div class="flex gap-2">
                    <img
                      src="/icons/offers.svg"
                      alt="icons-offers"
                      class="h-6"
                    />
                    <div class="space-y-2">
                      <p class="font-FourthHead text-minParaFont">
                        Passive Income Streams
                      </p>
                      <p class="font-Paragraph text-minParaFont mb-2">
                        Income from other sources like royalties, affiliate
                        marketing, or digital products.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="mt-2 flex bg-btnBg px-2 p-2">
                <img src="/icons/badge.svg" alt="" class="h-8" />
                <p class="text-minParaFont p-2 font-FourthHead">
                  You have selected your monthly additional income is ₹ {roundnum(
                    application.allApplicantDetails[0].monthlyOtherIncome,
                    100
                  ).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="content-block px-16 pt-10">
          <div class="flex items-center gap-3 py-4 pt-10">
            <img src="/icons/reset.svg" alt="icons-reset" class="h-8" />
            <p class="font-FourthHead text-minSubHead">
              3. Your Monthly Existing EMIs
            </p>
          </div>

          <p class="font-Paragraph text-minParaFont pb-6">
            Banks also evaluate how much of your current income is already
            committed to existing loan repayments. Here's what they usually
            include
          </p>
          <div class="grid grid-cols-3 pb-4 gap-4">
            <div class=" bg-dangerColor/20 p-4">
              <div class="flex gap-2">
                <img
                  src="/icons/carLoan.svg"
                  alt="icons-carLoan"
                  class="h-6 w-6"
                />

                <div class="space-y-2">
                  <p class="font-FourthHead text-minParaFont">Car Loan EMI</p>
                  <p class="font-Paragraph text-minParaFont mb-2">
                    Monthly payments for your car loan — often a significant
                    part of your EMIs.
                  </p>
                </div>
              </div>
            </div>
            <div class=" bg-dangerColor/20 p-4">
              <div class="flex gap-2">
                <img src="/icons/emiIcon.svg" alt="icons-emiIcon" class="h-6" />

                <div class="space-y-2">
                  <p class="font-FourthHead text-minParaFont">
                    Credit Card EMI
                  </p>
                  <p class="font-Paragraph text-minParaFont mb-2">
                    EMIs on credit card dues converted into installments,
                    usually for high-value purchases.
                  </p>
                </div>
              </div>
            </div>
            <div class=" bg-dangerColor/20 p-4">
              <div class="flex gap-2">
                <img
                  src="/icons/investmentScam.svg"
                  alt="icons-investmentScam"
                  class="h-6"
                />

                <div class="space-y-2">
                  <p class="font-FourthHead text-minParaFont">Other EMIs</p>
                  <p class="font-Paragraph text-minParaFont mb-2">
                    Other installment payments like consumer durable loans,
                    education loans, or BNPL schemes.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-2 flex bg-btnBg px-2 p-2">
            <img src="/icons/badge.svg" alt="" class="h-8" />
            <p class="text-minParaFont p-2 font-FourthHead">
              You have selected your monthly running EMis is ₹ {roundnum(
                application.allApplicantDetails[0].totalEMIs,
                100
              ).toLocaleString("en-IN")}
            </p>
          </div>
        </div>
        <div class=" content-block px-16 pt-10">
          <div class="flex items-center gap-3 py-4 pt-10">
            <img src="/icons/loanValue.svg" alt="icons-loanValue" class="h-8" />
            <p class="font-FourthHead text-minSubHead">
              4. Debt-to-Income Ratio (DTI)
            </p>
          </div>
          <p class="font-Paragraph text-minParaFont pb-6">
            The Debt-to-Income ratio is one of the most crucial factors in
            eligibility assessment. It’s a measure of your ability to handle
            monthly debt payments based on your income. A higher DTI ratio could
            indicate that you are over-leveraged, which might affect your
            eligibility for a new loan.
          </p>

          <div class="p-2 bg-gray-100">
            <p class="text-minParaFont font-FourthHead py-2">DTI formula</p>
            <p class="bg-[#ffffbf] p-2 text-center text-minParaFont">
              DTI = (Total monthly EMIs Payments / Net monthly income)*100
            </p>
          </div>

          <p class="font-Paragraph text-minParaFont py-4">
            The ratio is influenced by various factors, including:
          </p>

          <div class="grid grid-cols-2 gap-4">
            <div class="bg-blue-100 p-4">
              <div class="flex gap-2">
                <img
                  src={cibilImage}
                  alt="pngs-cibilMeter"
                  class="h-6"
                />

                <div class="space-y-2">
                  <p class="font-FourthHead text-minParaFont mb-1">
                    Credit History
                  </p>
                  <p class="font-Paragraph text-minParaFont mb-2">
                    A clean credit history improves your eligibility. It shows
                    that you have been responsible with past debt obligations.
                  </p>
                </div>
              </div>
            </div>

            <div class="bg-blue-100 p-4 rounded-sm">
              <div class="flex gap-2">
                <img src="/icons/people.svg" alt="icons-people" class="h-6" />
                <div class="space-y-2">
                  <p class="font-FourthHead text-minParaFont mb-1">Age</p>
                  <p class="font-Paragraph text-minParaFont mb-2">
                    Younger individuals have more time for debt, while older
                    ones have a shorter repayment period.
                  </p>
                </div>
              </div>
            </div>

            <div class="bg-blue-100 p-4 rounded-sm">
              <div class="flex gap-2">
                <img src="/icons/busLoan.svg" alt="icons-busLoan" class="h-6" />
                <div class="space-y-2">
                  <p class="font-FourthHead text-minParaFont mb-1">
                    Job Profile and Stability
                  </p>
                  <p class="font-Paragraph text-minParaFont mb-2">
                    A stable job with a good track record increases your
                    eligibility, as it shows a consistent flow of income.
                  </p>
                </div>
              </div>
            </div>

            <div class="bg-blue-100 p-4 rounded-sm">
              <div class="flex gap-2">
                <img
                  src="/icons/loans&Rates.svg"
                  alt="icons-loans&Rates"
                  class="h-8"
                />
                <div class="space-y-2">
                  <p class="font-FourthHead text-minParaFont mb-1">
                    Income Range
                  </p>
                  <p class="font-Paragraph text-minParaFont mb-2">
                    Your income also plays a significant role. Higher income
                    generally leads to higher loan eligibility.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="content-block px-16 pt-10">
          <div class="flex items-center gap-3 py-4">
            <img
              src="/icons/taxBenefits.svg"
              alt="icons-taxBenefits"
              class="h-8"
            />
            <p class="font-FourthHead text-minSubHead">
              5. DTI as per Income Range
            </p>
          </div>
          <p class="font-Paragraph text-minParaFont my-4">
            To help put things into perspective, here’s a general guideline this
            bank follows, based on how much you earn:
          </p>

          <table class="font-FourthHead text-minParaFont w-full">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 w-1/2">Income Range</th>
                <th class="p-2 w-1/2">Debt to Income Ratio</th>
              </tr>
            </thead>
            <tbody class="text-center">
              <tr class="">
                <td
                  class="font-FourthHead text-minParaFont bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                  >₹25,000 - ₹50,000</td
                >
                <td
                  class=" font-Paragraph text-minParaFont px-4 h-12 py-4 border-t border-btnBg"
                  >30%-40% (DTI)</td
                >
              </tr>
              <tr>
                <td
                  class="font-FourthHead text-minParaFont bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                  >₹50,000 - ₹75,000</td
                >
                <td
                  class=" font-Paragraph text-minParaFont px-4 h-12 py-4 border-t border-btnBg"
                  >40%-45% (DTI)</td
                >
              </tr>
              <tr>
                <td
                  class="font-FourthHead text-minParaFont bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                  >₹75,000 - ₹1,00,000</td
                >
                <td
                  class=" font-Paragraph text-minParaFont px-4 h-12 py-4 border-t border-btnBg"
                  >45%-50% (DTI)</td
                >
              </tr>
              <tr>
                <td
                  class="font-FourthHead text-minParaFont bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                  >Above ₹1,00,000</td
                >
                <td
                  class=" font-Paragraph text-minParaFont px-4 h-12 py-4 border-t border-btnBg"
                  >50%-55% (DTI)</td
                >
              </tr>
            </tbody>
          </table>
        </div>

        <div class=" content-block px-16 pt-10" data-subtitle="Conclusion">
          <div class="bg-btnBg p-4">
            <div class="bg-[#ffffbf] p-5 space-y-5">
              <p
                class="font-FourthHead text-minSubHead flex items-center gap-2"
              >
                📝 <span>Conclusion</span>
              </p>

              <div class="text-minParaFont font-Paragraph flex gap-2">
                📌

                <p>
                  <span class="font-FourthHead"
                    >Each bank follows its own rules</span
                  > before giving a loan. So, the process and calculations may differ
                  slightly.
                </p>
              </div>
              <div>
                <p class="text-minParaFont font-Paragraph">
                  🏦 <span class="font-FourthHead"
                    >For example, {bank.BankName}</span
                  > looks at:
                </p>
                <ul class=" space-y-1 pl-6 text-minParaFont font-Paragraph">
                  <li>1. How stable your income is</li>
                  <li>2. How easily you can repay the loan</li>
                  <li>3. if the loan amount is right for you.</li>
                </ul>
              </div>

              <p class="mt-4 text-minParaFont font-Paragraph">
                ✅ These checks help banks decide what’s best for both you and
                them.
              </p>

              <table class="font-FourthHead text-minParaFont w-full">
                <thead class="bg-btnBg">
                  <tr>
                    <th class="p-2">Criteria</th>
                    <th class="p-2">Your Profile</th>
                    <th class="p-2">Bank Criteria</th>
                    <th class="p-2">Status</th>
                  </tr>
                </thead>
                <tbody class="">
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Age</td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      {application.allApplicantDetails[0].Age?.Years} years</td
                    >
                    <td class=" font-Paragraph px-4 h-12 py-4">21–60 yrs </td>
                    <td><input type="checkbox" /></td>
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Employment</td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      {application.allApplicantDetails[0].EmploymentType}</td
                    >
                    <td class=" font-Paragraph px-4 h-12 py-4">Salaried </td>
                    <td><input type="checkbox" /></td>
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12"
                      >Minimum Net Salary
                    </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      ₹ {roundnum(
                        application.allApplicantDetails[0].fixedSalary,
                        100
                      ).toLocaleString("en-IN")}</td
                    >
                    <td class=" font-Paragraph px-4 h-12 py-4"
                      >₹25,000 (Mumbai)
                    </td>
                    <td><input type="checkbox" /></td>
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Location </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      {application.residenceCityName}</td
                    >
                    <td class=" font-Paragraph px-4 h-12 py-4"
                      >Tier-1 city supported</td
                    >
                    <td><input type="checkbox" /></td>
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Credit Score</td>
                    <td class=" font-Paragraph px-4 h-12 py-4">744</td>
                    <td class=" font-Paragraph px-4 h-12 py-4"
                      >700+ preferred</td
                    >
                    <td><input type="checkbox" /></td>
                  </tr>
                </tbody>
              </table>

              <table class="font-FourthHead text-minParaFont w-full">
                <thead class="bg-btnBg">
                  <tr>
                    <th class="p-2">Indicator</th>
                    <th class="p-2">Status</th>
                    <th class="p-2">Recommendation </th>
                  </tr>
                </thead>
                <tbody class="">
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12"
                      >FOIR (Fixed Obligation to Income Ratio)
                    </td>
                    <td class=" font-Paragraph px-4 h-12 py-4"> 32%</td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      <span class="mr-2">✔</span> Within 40%</td
                    >
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12">Credit Mix </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      1 credit card, 1 past auto loan</td
                    >
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      <span class="mr-2">✔</span> Good
                    </td>
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12"
                      >Document Readiness
                    </td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      Missing 3-month bank statement</td
                    >
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      <span class="mr-2">✔</span> Upload in advance
                    </td>
                  </tr>
                  <tr class="bg-white border-t border-btnBg text-minParaFont">
                    <td class="font-FourthHead px-3 h-12"
                      >PAN & Aadhaar Linked
                    </td>
                    <td class=" font-Paragraph px-4 h-12 py-4"> Yes</td>
                    <td class=" font-Paragraph px-4 h-12 py-4">
                      <span class="mr-2">✔</span> Required for KYC
                    </td>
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

  <div
    class="content-block bg-white relative overflow-hidden px-16 pt-20 h-[1122px]"
    data-title="Insider Loan Advice"
  >
    <div class="flex flex-col h-[80%] justify-between">
      <div class="flex flex-col">
        <h2 class="font-FourthHead text-headFont">Insider Loan Advice</h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
        <ul class="flex flex-col gap-[3rem]">
          <div
            class="font-FourthHead text-subParaFont pt-4 flex flex-col gap-1"
          >
            <div class="flex items-start gap-2">
              <img src="/pngs/RM.png" alt="pngs-RM" class="h-[2.4rem]" />
              <li>Optional Add-Ons Offered by Lenders</li>
            </div>

            <ul class="font-Paragraph text-minParaFont pl-[3rem] space-y-1">
              <li>i. Life Insurance</li>
              <li>ii. Health Insurance</li>
            </ul>
          </div>

          <div class="font-FourthHead text-subParaFont flex flex-col gap-1">
            <div class="flex items-start gap-2">
              <img src="/pngs/fun.png" alt="pngs-fun" class="h-[2.4rem]" />
              <li>How we Helps You Make Smart Loan Choices</li>
            </div>

            <ul
              class="font-Paragraph text-minParaFont pl-[3rem] space-y-[1rem] pb-[2rem]"
            >
              <li>
                When Rohan applied for a personal loan, he was offered several
                add-ons—some useful, others unnecessary. Unsure of what was
                required, he turned to <strong>DigitalDSA</strong> .
              </li>
              <li>
                Our team <strong
                  >clearly explained which services were optional</strong
                >
                and helped him
                <strong>confidently decline what he didn’t need</strong> , without
                affecting his loan approval.
              </li>
              <li>
                We also supported him in communicating with the lender, ensuring
                a <strong>smooth, stress-free experience</strong> with no hidden
                pressure, just informed decisions.
              </li>
            </ul>
          </div>
        </ul>
      </div>

      <div class="bg-btnBg">
        <div class="p-[3rem]">
          <div class="flex items-center gap-[2rem] bg-[#ffffbf] p-4">
            <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[4rem]" />
            <div class="flex flex-col gap-2">
              <p class="font-FourthHead text-minParaFont">
                Want to Get the Best Loan Terms Without Pressure?
                <span class="font-Paragraph text-minParaFont">
                  Let our experts assist you at every step.</span
                >
              </p>

              <p class="ffont-Paragraph text-minParaFont">
                <span class="font-FourthHead">
                  Book a Free Appointment-
                  <a
                    class="text-linkColor underline underline-offset-4 font-Paragraph"
                    href="https://digitaldsa.com/appointment"
                    >www.digitaldsa.com/appointment</a
                  >
                </span> with DigitalDSA today – it's quick, personalized, and focused
                on your best interest.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Fill Application By Yourself -->
  <div
    class="content-block pt-20 px-16"
    data-title="Fill Application By Yourself"
  >
    <h2 class="font-FourthHead text-headFont">
      Fill Application By Yourself <br />
      <span class="text-minSubHead"> Accurately to Avoid Delays</span>
    </h2>

    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-4 font-Paragraph text-subParaFont">
      Before signing your loan application, make sure to personally fill in the
      following key fields:
    </p>
    <div class="flex flex-col gap-[3rem]">
      <div class=" flex flex-col gap-[2rem]">
        <ul class="font-Paragraph text-minParaFont">
          <li>1. Full Name</li>
          <li>2. Mobile Number</li>
          <li>3. Date of Birth (DoB)</li>
          <li>4. Email Address</li>
          <li class="font-FourthHead">
            5. Read the entire document carefully before signing
          </li>
        </ul>
        <p class="font-Paragraph text-minParaFont bg-[#ffffbf] p-[1rem]">
          While bank employees may assist with the application, these critical
          personal details must be filled in by you to avoid errors and ensure
          the accuracy of your information.
        </p>
        <div>
          <div class="flex gap-2 mb-2">
            <img
              src="/icons/circle-check.svg"
              alt="icons-circle-check"
              class="h-6 mt-1"
            />
            <div class="space-y-2">
              <p class="font-FourthHead text-minParaFont">Why It Matters:</p>
              <p class="font-Paragraph text-minParaFont">
                Incorrect entries in these fields can result in verification
                failures, missed communications, or even loan rejection. Taking
                a moment to fill them yourself helps prevent delays and protects
                you from avoidable mistakes.
              </p>
            </div>
          </div>
        </div>
        <div class="bg-[#ffffbf] p-[2rem]">
          <div class="flex gap-4 items-center mb-2">
            <img
              src="/pngs/financialProfile.png"
              alt="pngs-financeProfile"
              class="h-[2rem]"
            />
            <p class="font-FourthHead text-minSubHead">Real-Life Example:</p>
          </div>

          <p class="font-Paragraph text-minParaFont">
            Mr. Anikt's loan application was delayed because the bank staff
            mistakenly entered an incorrect mobile number. As a result, he never
            received SMS notifications for verification and approval, which led
            to unnecessary delays and confusion.
          </p>
        </div>
      </div>

      <div class="  gap-4 flex flex-col bg-btnBg p-8">
        <div class="bg-[#ffffbf] p-[2rem] space-y-3">
          <div class="flex items-center gap-4">
            <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
            <p class="font-FourthHead text-minSubHead">Important Tip:</p>
          </div>

          <ul class="font-Paragraph text-minParaFont">
            <li>
              1. Sign only after ensuring all documents are fully completed.
            </li>
            <li>2. Pay close attention to the fine print.</li>
            <li>
              3. Always inquire about optional add-ons, especially insurance.
            </li>
            <li>4. Ensure clarity regarding all fees and terms.</li>
            <li>
              5. Request a scanned copy as the filled application form via
              official email.
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <!-- Insurance  -->
  <div class="">
    <div class="flex flex-col">
      <div class="content-block pt-20 px-16" data-title="Understand Insurance">
        <h2 class=" font-FourthHead text-headFont">Understand Insurances</h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
        <p class="  font-Paragraph text-subParaFont">
          When you take a personal loan, banks often offer — or even recommend —
          that you buy an insurance policy along with it. We help you make a
          fully informed decision, balancing your family's security with your
          financial goals. We’ll explain every angle — why insurance matters,
          when it's helpful, and when it might not be needed.
        </p>
        <div class="flex flex-col gap-4 pt-10">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <div class="flex items-center gap-3">
              <img src="/pngs/insurance.png" alt="insurance" class="h-[3rem]" />
              <h3>Why Banks Offer Insurance with Personal Loans</h3>
            </div>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>

          <div class="flex flex-col gap-4">
            <p class="font-Paragraph text-minParaFont">
              Banks bundle insurance with loans for several reasons:
            </p>
            <ul
              class="list-disc pl-4 space-y-2 font-Paragraph text-minParaFont"
            >
              <li>
                <span class="font-FourthHead">To protect themselves:</span> If the
                borrower passes away, the insurance pays off the remaining loan.
              </li>
              <li>
                <span class="font-FourthHead"
                  >To offer peace of mind to you:</span
                > Your family won't be liable for repayment.
              </li>
              <li>
                <span class="font-FourthHead">To earn commissions:</span> Banks benefit
                financially from selling insurance.
              </li>
            </ul>
            <p class="font-Paragraph text-minParaFont">
              But <span class="font-FourthHead">that doesn’t make it bad</span>.
              In many cases, the insurance offers real protection for your loved
              ones, especially in case of an unexpected tragedy.
            </p>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-[2rem]">
        <div class="flex flex-col gap-4 content-block pt-20 px-16">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <div class="flex items-center gap-3">
              <img src="/pngs/pros.png" alt="pros" class="h-[3.4rem]" />
              <h3>Pros of Taking Insurance from the Same Bank</h3>
            </div>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>

          <table class="w-full">
            <thead class="bg-btnBg">
              <tr class="text-center font-FourthHead text-minParaFont">
                <td class="p-2">Benefit</td>
                <td class="p-2">Why It Matters</td>
              </tr>
            </thead>
            <tbody class="font-Paragraph text-minParaFont">
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead"
                  >Simplified Claim Process
                </td>
                <td class="text-start p-4"
                  >If death occurs, the same bank manages both loan and
                  insurance — leading to faster settlement.</td
                >
              </tr>
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead"
                  >No Burden on Family</td
                >
                <td class="text-start p-4"
                  >The bank closes the loan automatically from the claim amount.</td
                >
              </tr>
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead"
                  >No Document Hassle</td
                >
                <td class="text-start p-4"
                  >Since the bank already has your records, claims are easier</td
                >
              </tr>
            </tbody>
          </table>
          <p class="font-Paragraph text-minParaFont">
            This option offers <span class="font-FourthHead"
              >convenience and speed</span
            >, especially when your goal is to ensure your family doesn't have
            to run around in a difficult time.
          </p>
        </div>

        <div class="flex flex-col gap-4 content-block pt-20 px-16">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <div class="flex items-center gap-3">
              <img src="/pngs/cons.png" alt="cons" class="h-[2.6rem]" />
              <h3>Cons of Bank-Bundled Insurance</h3>
            </div>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>

          <table class="w-full">
            <thead class="bg-btnBg">
              <tr class="text-center font-FourthHead text-subParaFont">
                <td class="p-2">Concern</td>
                <td class="p-2">Explanation</td>
              </tr>
            </thead>
            <tbody class="font-Paragraph text-minParaFont">
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead"
                  >One-Time Premium Added to Loan
                </td>
                <td class="text-start p-4"
                  >This increases your loan amount and EMI — and you pay <span
                    class="font-FourthHead">interest on the insurance too.</span
                  ></td
                >
              </tr>
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead"
                  >Limited Coverage</td
                >
                <td class="text-start p-4"
                  >These policies often cover just the loan, and not your
                  broader life needs.</td
                >
              </tr>
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead">Higher Cost</td>
                <td class="text-start p-4"
                  >Group insurance from banks is usually costlier than regular
                  term plans.</td
                >
              </tr>
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead"
                  >Lack of Flexibility</td
                >
                <td class="text-start p-4"
                  >You cannot port or reuse this insurance for other purposes.</td
                >
              </tr>
            </tbody>
          </table>
          <p class="font-Paragraph text-minParaFont">
            It’s important to understand that while it’s convenient, this type
            of policy might not always be <span class="font-FourthHead"
              >cost-effective</span
            >
            or <span class="font-FourthHead">offer long-term protection.</span>
          </p>
        </div>

        <div class="flex flex-col gap-4 content-block pt-20 px-16">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <div class="flex items-center gap-3">
              <img
                src="/pngs/financialProfile.png"
                alt="financialProfile"
                class="h-[2.6rem]"
              />
              <h3>Already Have Term Insurance? What Should You Do?</h3>
            </div>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>
          <div class="flex flex-col gap-4 font-Paragraph text-minParaFont">
            <p class="">
              If you already have a term insurance policy (e.g., ₹1 crore), like
              many financially aware individuals, then you do NOT need to take
              the bank’s insurance.
            </p>
            <div class="flex flex-col gap-1 bg-[#ffffbf] p-4">
              <p class="font-FourthHead">Example:</p>
              <p class="">
                Rajat had a <span class="font-FourthHead"
                  >₹1 crore term plan</span
                >. He took a personal loan of ₹5 lakhs from Axis Bank. The bank
                offered an <span class="font-FourthHead">insurance add-on</span>
                for ₹22,000 (added to the loan). Rajat refused it and used his
                <span class="font-FourthHead">existing plan instead</span>. On
                his unfortunate demise, his family used his term policy payout
                to close the loan smoothly.
              </p>
            </div>
            <p>
              Your term insurance is designed exactly for this — to protect your
              family and cover liabilities.
            </p>
          </div>
        </div>

        <div class="flex flex-col gap-4 content-block pt-20 px-16">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <div class="flex items-center gap-3">
              <img
                src="/pngs/anotherBank.png"
                alt="anotherBank"
                class="h-[2rem]"
              />
              <h3>What If the Insurance Is from a Different Company?</h3>
            </div>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>
          <div class="flex flex-col gap-2 font-Paragraph text-minParaFont">
            <p>
              Yes, you can always use a different insurance company (not the
              loan provider). While the claim might take a bit longer, it is
              still valid and legally enforceable. You just need to make sure:
            </p>
            <ul class="space-y-4">
              <li>1. Your nominee knows about the loan.</li>
              <li>
                2. Your policy documents include instructions to use the claim
                payout to close the loan.
              </li>
              <li>
                3. You keep a written note explaining the process (we’ve
                attached a sample for this in Annexure).
              </li>
            </ul>
          </div>
        </div>

        <div class="flex flex-col gap-4 content-block pt-20 px-16">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <div class="flex items-center gap-3">
              <img
                src="/pngs/expertSuggest.png"
                alt="expertSuggest"
                class="h-[3rem]"
              />
              <h3>Expert Suggestion — What Should You Do?</h3>
            </div>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>

          <table class="w-full">
            <thead class="bg-btnBg">
              <tr class="text-center font-FourthHead text-minParaFont">
                <td class="p-2">Situation</td>
                <td class="p-2">Recommendation</td>
              </tr>
            </thead>
            <tbody class="font-Paragraph text-minParaFont">
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead"
                  >You have existing term insurance (e.g., ₹1 crore)
                </td>
                <td class="text-start p-4"
                  >Skip bank insurance. You’re already protected</td
                >
              </tr>
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-2 font-FourthHead"
                  >You don’t have term insurance, and want a quick loan process</td
                >
                <td class="text-start p-4"
                  >You can choose insurance from the <strong>
                    bank's approved panel</strong
                  >, but review the premium and terms carefully.</td
                >
              </tr>
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-2 font-FourthHead"
                  >You want full control & long-term coverage</td
                >
                <td class="text-start p-4"
                  >Get an independent term plan from a trusted insurer.</td
                >
              </tr>
            </tbody>
          </table>
          <p class="font-Paragraph text-minParaFont">
            If you're unsure, book an appointment at <a
              class="underline underline-offset-4"
              href="https://digitaldsa.com/appointment"
              >https://digitaldsa.com/appointment</a
            > with us to help you evaluate the best option.
          </p>
        </div>
      </div>
    </div>

    <div class=" content-block pt-10 px-16">
      <div class="">
        <div
          class="flex items-center gap-[2rem] bg-[#ffffbf] p-4 font-Paragraph text-minParaFont"
        >
          <div class="flex flex-col gap-4">
            <div class="flex items-center gap-3">
              <img src="/pngs/purpose.png" alt="purpose" class="h-[2rem]" />
              <p class="font-FourthHead text-minSubHead">Final Thought</p>
            </div>
            <p>
              Having insurance with your loan isn’t just a checkbox — it’s a
              serious decision that affects your family’s future. If something
              happens to you, your loved ones shouldn’t be left struggling.
            </p>
            <ul class="pl-4 list-disc font-Paragraph text-minParaFont">
              <li>
                If you already have term insurance — you’re well protected.
              </li>
              <li>
                If not, then bank-offered plans, while costlier, can still act
                as a quick safeguard.
              </li>
            </ul>
            <p>
              Make your choice with care — not pressure. Let your decision come
              from <span class="font-FourthHead">protection</span>, not
              <span class="font-FourthHead">persuasion</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- why choose us  -->
  <div class="">
    <div class="flex flex-col">
      <div
        class="flex flex-col content-block px-16 pt-20"
        data-title="Why choose us"
      >
        <h2 class="font-FourthHead text-headFont">Why Choose Digital DSA ?</h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
        <p class="font-Paragraph text-subParaFont">
          At Digital DSA, we believe that applying for a loan should be easy,
          personal, and stress-free. That’s why we combine powerful digital
          tools with human guidance to help you find the right loan, from the
          right lender, at the right time.
        </p>
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1 py-8"
        ></div>
      </div>

      <div class="flex flex-col gap-4 content-block px-16">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <div class="flex items-center gap-3">
            <img src="/pngs/benefits.png" alt="benefits" class="h-[2.4rem]" />
            <h3>Key Benefits of Choosing Digital DSA</h3>
          </div>
          <div class="w-full h-[2px] bg-btnBg my-4"></div>
        </div>

        <table class="w-full">
          <thead class="bg-btnBg">
            <tr class="text-center font-FourthHead text-minParaFont">
              <td class="p-2">Benefit</td>
              <td class="p-2">Description</td>
            </tr>
          </thead>
          <tbody class="font-Paragraph text-minParaFont">
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead">
                Personalized Attention
              </td>
              <td class="text-start p-4"
                >Every customer gets city-specific expert support, not just a
                generic reply.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead">
                Better Approval Chances</td
              >
              <td class="text-start p-4"
                >We guide you to apply only where you’re truly eligible — saving
                time and improving results.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead">Faster Disbursal</td>
              <td class="text-start p-4"
                >Your R.M. coordinates directly with the bank to speed up the
                process.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Transparency Guaranteed</td
              >
              <td class="text-start p-4"
                >No hidden terms, no fake promises — everything is explained
                upfront.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Digital Convenience</td
              >
              <td class="text-start p-4"
                >You can apply, track, and communicate online. No need to visit
                branches.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead">Secure Process</td>
              <td class="text-start p-4"
                >Your data is encrypted and used only with your consent for
                shortlisted lenders.</td
              >
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-col gap-4 content-block px-16 pt-16">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <div class="flex items-center gap-3">
            <img src="/pngs/eye.png" alt="eye" class="h-[2.4rem]" />
            <h3>Limitations You Should Know (We’re Transparent)</h3>
          </div>
          <div class="w-full h-[2px] bg-btnBg my-4"></div>
        </div>

        <table class="w-full">
          <thead class="bg-dangerColor text-white">
            <tr class="text-center font-FourthHead text-minParaFont">
              <td class="p-2">Limitation</td>
              <td class="p-2">Description</td>
            </tr>
          </thead>
          <tbody class="font-Paragraph text-minParaFont">
            <tr class="border-b border-dangerColor">
              <td class="bg-[#FAC7C7] p-4 font-FourthHead">
                No Control Over Bank Policies
              </td>
              <td class="text-start p-4"
                >Final approval and disbursal are always subject to the lender’s
                terms and internal checks.</td
              >
            </tr>
            <tr class="border-b border-dangerColor">
              <td class="bg-[#FAC7C7] p-4 font-FourthHead">
                Credit Score Dependent</td
              >
              <td class="text-start p-4"
                >We can guide you, but if your credit score is low, loan options
                may be limited or come with higher interest.</td
              >
            </tr>
            <tr class="border-b border-dangerColor">
              <td class="bg-[#FAC7C7] p-4 font-FourthHead"
                >Non-Guaranteed Approvals</td
              >
              <td class="text-start p-4"
                >We improve your chances, but approvals still depend on lender
                verification.</td
              >
            </tr>
            <tr class="border-b border-dangerColor">
              <td class="bg-[#FAC7C7] p-4 font-FourthHead"
                >Limited Free Revisions</td
              >
              <td class="text-start p-4"
                >Any custom changes or follow-ups beyond the included service
                scope may take extra time or resources.</td
              >
            </tr>
          </tbody>
        </table>
      </div>

      <div
        class="flex flex-col gap-4 font-Paragraph text-subParaFont content-block px-16 pt-20"
      >
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <div class="flex items-center gap-3">
            <img src="/pngs/partner.png" alt="partner" class="h-[2.4rem]" />
            <h3>Our Promise</h3>
          </div>
          <div class="w-full h-[2px] my-4 bg-btnBg"></div>
        </div>

        <p class="font-Paragraph text-subParaFont">
          At Digital DSA, we believe transparency is the foundation of trust. We
          guide you through loan options with clarity — no pressure, no jargon.
          Whether it's your first loan or your fifth, our goal is to simplify
          the process and support you from start to successful closure.
        </p>

        <div class="bg-[#ffffbf] p-[2rem]">
          <p class="font-FourthHead text-subParaFont">
            Because you don’t just need suggestions — you need a partner who
            understands your journey.
          </p>
        </div>
      </div>
    </div>
  </div>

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
