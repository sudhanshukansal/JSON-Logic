<script>
  import { onMount, tick } from "svelte";
  import { applicationData, printElem } from "$lib/store/stores";

  const PAGE_HEIGHT = 1123; // A4 in px at 96 DPI
  let progress = 0;

  const cibilScoreImage = {
    1: "/icons/credit-score-v-poor.svg",
    2: "/icons/credit-score-poor.svg",
    3: "/icons/credit-score-fair.svg",
    4: "/icons/credit-score-good.svg",
    5: "/icons/credit-score-v-good.svg",
    6: "/icons/credit-score-excellent.svg",
  };

  // Reactive variables (will update when applicationData changes)
  $: cibilImage = $applicationData.allApplicantDetails?.[0]?.creditScore
    ? cibilScoreImage[$applicationData.allApplicantDetails[0].creditScore]
    : "/icons/default-score.svg"; // Fallback image

  $: userScore = $applicationData.allApplicantDetails?.[0]?.creditScore ?? 0;

  $: userReportKey =
    userScore <= 3 && userScore > 0
      ? "belowStandard"
      : userScore === 4
        ? "atStandard"
        : userScore === 5 || userScore === 6
          ? "atPar"
          : "noCreditHistory";

  onMount(async () => {
    try {
      // Fetch localStorage data first
      const localdata = await getLocalStorageItemAsync("applicationData");
      if (localdata) {
        applicationData.set(JSON.parse(localdata));
      } else {
        applicationData.set({ allApplicantDetails: [{ creditScore: 0 }] }); // Default structure
      }

      // Wait for the DOM to update after setting applicationData
      await tick();

      // Now execute the PDF generation logic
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

      // Add Index page
      const indexPage = createIndexPage(indexEntries);
      pages.splice(3, 0, indexPage);

      // Update page numbers in index entries
      indexEntries.forEach((entry) => {
        if (entry.page > 3) {
          entry.page += 1;
        }
      });
      const correctedIndexPage = createIndexPage(indexEntries);
      pages[3] = correctedIndexPage; // Replace with updated numbers

      // Update footers & render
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

      await downloadPdf();
    } catch (error) {
      console.error("Error in onMount:", error);
      // Optionally set default applicationData on error
      applicationData.set({ allApplicantDetails: [{ creditScore: 0 }] });
    }
  });

  // --- Utilities (unchanged)
  function getLocalStorageItemAsync(key) {
    return new Promise((resolve) => {
      const value = localStorage.getItem(key);
      resolve(value);
    });
  }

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

  async function animateProgress(target) {
    return new Promise((resolve) => {
      const step = () => {
        if (progress < target) {
          progress += 1;
          setTimeout(step, 20); // Adjust speed (ms per step)
        } else {
          resolve();
        }
      };
      step();
    });
  }

  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }

  async function downloadPdf() {
    progress = 0; // Starting...
    await animateProgress(10);
    await animateProgress(30);
    await animateProgress(50);

    // Get storeData from localStorage or applicationData store
    let storeData = null;
    try {
      const localDataStr = localStorage.getItem("applicationData");
      if (localDataStr) {
        storeData = JSON.parse(localDataStr);
      }
    } catch (e) {
      console.error("Failed to parse applicationData from localStorage", e);
    }

    const res = await fetch("/api/generate-pdf", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ storeData }),
    });

    await animateProgress(60);
    const blob = await res.blob();
    await animateProgress(90);

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "report.pdf";
    a.click();
    URL.revokeObjectURL(url);
    await animateProgress(100);
  }
  const riskFactors = [
    {
      title: "Mismanagement / Separation of Partner",
      impactOnLoanApplication:
        "Banks view mismanagement as a red flag for future repayment ability. If a company lacks control over operations, forecasting, or resource planning, it reflects poor governance — increasing the perceived credit risk.",
      howBanksInterpretIt:
        "If you can’t manage day-to-day business well, how will you manage repayment?",
    },
    {
      title: "High Staff Attrition",
      impactOnLoanApplication:
        "High attrition signals instability and weak HR practices. If operations depend heavily on individuals rather than systems, it becomes high-risk for lenders.",
      howBanksInterpretIt:
        "You may lose contracts again if key people leave. That's a risk to future cash flows.",
    },
    {
      title: "Loss Due to Underpricing",
      impactOnLoanApplication:
        "This reflects poor strategic judgment and pricing discipline — it signals that the company prioritized volume over profit without a sustainable plan.",
      howBanksInterpretIt:
        "If you sacrifice margins without understanding cost structure, we can't trust your projections.",
    },
    {
      title: "Over-Dependence on One Client",
      impactOnLoanApplication:
        "Banks see client concentration as a single-point failure risk. If one client controls your income, your business stability depends on their decisions, not yours.",
      howBanksInterpretIt:
        "One canceled contract can wipe out your income. We can’t rely on such volatile cash flows.",
    },
    {
      title: "Loss Due to Tax Penalties or Non-Compliance",
      impactOnLoanApplication:
        "This reflects regulatory non-compliance, which is a major concern. Banks are wary of lending to businesses that don’t comply with tax laws — it could indicate hidden liabilities or intentional evasion.",
      howBanksInterpretIt:
        "If you're careless with compliance, we can’t trust your integrity or risk exposure.",
    },
  ];
  const profitAnalysisCases = [
    {
      title: "One-off Large Order or Contract",
      concern:
        "A business might report a sudden spike in profit due to landing a large, one-time order or contract. While this boosts revenue and profitability for that year, banks worry that the business’s income will be volatile in subsequent years if such large deals are not repeated. This raises questions about the predictability and stability of cash flows critical for loan repayment.",
      example:
        "A manufacturing company’s profit doubled in a financial year after receiving a bulk order from a government agency. However, no similar contracts were guaranteed for the future.",
      bankView:
        "This kind of profit jump may not be sustainable. The borrower’s ability to repay may decline if the revenue source disappears.",
      positivePresentation: [
        "Emphasize ongoing negotiations or contracts with similar clients.",
        "Highlight diversification of client base to reduce dependence on single contracts.",
        "Provide projections showing a reasonable but sustained growth trajectory based on expected repeat business.",
      ],
      sampleExplanation:
        "Our sudden profit increase was driven by a large government contract. We have secured agreements for follow-up projects and are expanding our client base to ensure sustainable revenue streams.",
    },
    {
      title: "Asset Sale or Non-Operating Income",
      concern:
        "Profit growth driven by the sale of assets (like property, equipment, or investments) or income unrelated to core business operations is often considered non-recurring. Banks prefer to see profits generated from core operations as these are more predictable and reliable.",
      example:
        "A logistics company sold an old warehouse building, realizing a significant one-time gain that improved net profit for the year.",
      bankView:
        "Gains from asset sales inflate profits temporarily but don’t indicate ongoing business strength.",
      positivePresentation: [
        "Separate core operational profits from one-time gains in financial reporting.",
        "Stress the strength and growth of the core business.",
        "Clarify that projections focus on operating profits excluding one-offs.",
      ],
      sampleExplanation:
        "The profit growth included a one-time asset sale; however, our core logistics operations have also shown consistent growth, as reflected in increased client volume and service contracts.",
    },
    {
      title: "Accounting Changes or One-Time Adjustments",
      concern:
        "Sometimes, sudden profit changes arise from accounting policy changes, adjustments, write-backs, or reversal of provisions. While these improve the bottom line temporarily, they don’t necessarily reflect operational improvements.",
      example:
        "A retail company reversed certain bad debt provisions after successfully collecting overdue payments, which boosted profit significantly.",
      bankView:
        "Accounting adjustments can mask underlying business health; reliance solely on such profits is risky.",
      positivePresentation: [
        "Fully disclose and explain the nature of accounting changes.",
        "Show consistent underlying operational profit growth.",
        "Provide supporting documents or auditor notes clarifying adjustments.",
      ],
      sampleExplanation:
        "The profit increase included the reversal of provisions following improved receivables collection. Core operations continue to grow steadily, with rising sales and improved margins.",
    },
    {
      title: "Temporary Market Conditions or Demand Spike",
      concern:
        "Unexpected market conditions — such as a temporary surge in demand due to festivals, government incentives, or economic cycles — can inflate profits but may not last.",
      example:
        "A consumer goods company saw a 3x profit increase during a government subsidy period for certain products, which ended afterward.",
      bankView:
        "Temporary demand spikes may not sustain; revenue and profit could normalize or fall.",
      positivePresentation: [
        "Quantify the expected normalization in projections.",
        "Show diversification strategies and new product development.",
        "Demonstrate adaptability and plans to maintain growth post-spike.",
      ],
      sampleExplanation:
        "Our profits rose due to a temporary surge in demand linked to government subsidies. We are expanding our product line and entering new markets to sustain growth beyond the subsidy period.",
    },
    {
      title: "Operational Efficiency and Cost Optimization",
      concern:
        "Improvements in production efficiency, automation, supply chain optimization, or cost control can increase profits sustainably. However, banks expect clear evidence and explanations.",
      example:
        "An IT services firm automated manual tasks, reducing overheads and increasing net profit margins significantly.",
      bankView:
        "This indicates strong management and a sustainable competitive advantage.",
      positivePresentation: [
        "Provide details on implemented changes.",
        "Show before-and-after performance indicators.",
        "Include third-party validations (e.g., consultant reports, CA certificates).",
      ],
      sampleExplanation:
        "Profit growth reflects successful implementation of automation and process improvements, resulting in a 15% cost reduction and higher margins.",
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
  const businessLoanGoals = [
    {
      icon: "/icons/warehouse.svg",
      title: "Inventory Purchase",
      desc: "Stock up on inventory to meet seasonal demand or expand your product offerings. A business loan helps maintain sufficient stock without cash flow issues.",
    },
    {
      icon: "/icons/cashflow.svg",
      title: "Working Capital",
      desc: "Smooth out fluctuations in cash flow caused by delayed payments or unexpected expenses. A loan can cover day-to-day operational costs such as payroll, rent, and utilities.",
    },
    {
      icon: "/icons/expansion.svg",
      title: "Business Expansion",
      desc: "Open new locations, renovate existing premises, or hire additional staff to grow your business footprint and increase revenue potential.",
    },
    {
      icon: "/icons/marketing.svg",
      title: "Marketing & Advertising",
      desc: "Invest in campaigns to attract new customers, build brand awareness, and boost sales. A loan allows you to fund strategic marketing without impacting other operations.",
    },
    {
      icon: "/icons/debt-consolidation.svg",
      title: "Debt Consolidation",
      desc: "Simplify finances by consolidating multiple business debts into a single, manageable payment, often with lower interest rates, reducing financial pressure.",
    },
  ];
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
  const businessLoanRejectionReasons = [
    {
      icons: "/icons/validDoc.svg",
      altName: "icons-validDoc",
      heading: "Valid Documents",
      description:
        "KYC-related issues often cause loan rejections. <br><br> 1. Provide valid government-issued documents like GST registration, business address proof, and identity proof of authorized signatories. <br><br> 2. For rented business premises, submit a notarized or registered rent agreement. <br><br> 3. In case of shared commercial spaces, proper documentation and verification are crucial to avoid rejection.",
    },
    {
      icons: "/icons/officeVari.svg",
      altName: "icons-officeVari",
      heading: "Business Premises Verification",
      description:
        "Lenders may conduct a physical verification of your business location. Ensure the premises are accessible and operations are active to avoid delays or rejection.",
    },
    {
      icons: "/icons/residenceVari.svg",
      altName: "icons-residenceVari",
      heading: "Owner/Partner Verification",
      description:
        "Verification visits or calls may be done to business owners or partners. Ensure they are available and prepared to provide accurate information.",
    },
    {
      icons: "/icons/unstableEmp.svg",
      altName: "icons-unstableEmp",
      heading: "Unstable Business Performance",
      description:
        "Inconsistent sales, irregular profits, or unstable financial statements can affect eligibility. Lenders prefer stable, growing businesses.",
    },
    {
      icons: "/icons/debts.svg",
      altName: "icons-debts",
      heading: "High Existing Business Loans or Debts",
      description:
        "High outstanding loans or EMIs reduce your repayment capacity, leading to possible rejection.",
    },
    {
      icons: "/icons/incorrectAppli.svg",
      altName: "icons-incorrectAppli",
      heading: "Incomplete or Incorrect Application Details",
      description:
        "Errors in business registration numbers, GSTIN, contact info, or financial documents may cause application delays or rejection. Double-check carefully.",
    },
    {
      icons: "/pngs/cibilMeter.png",
      altName: "pngs-cibilMeter",
      heading: "Low Business Credit Score",
      description:
        "Poor credit history due to defaults or delayed payments flags risk for lenders and can lead to rejection. Maintain timely repayments and good financial records.",
    },
    {
      icons: "/icons/support.svg",
      altName: "icons-support",
      heading: "Mismatch in Financial Statements or Bank Activity",
      description:
        "Discrepancies between declared income, tax filings, and bank statements may raise concerns and result in rejection.",
    },
  ];
  const loanConsolidationBenefit = [
    {
      criteria: "Closes Running Loans	",
      reason:
        "Consolidates all existing loans, reducing multiple repayment obligations.",
    },
    {
      criteria: "Improves Credit Score",
      reason:
        "Shows healthy repayment intent, reduces active credit lines—positively influencing your CIBIL score.",
    },

    {
      criteria: "Lowers EMI Burden	",
      reason: "Extended tenure lowers monthly EMI, freeing up working capital.",
    },
    {
      criteria: "Better Funding Access	",
      reason:
        "A cleaner credit report enhances eligibility for future financing at better terms.",
    },
  ];
  const LoanConsolidationCaveats = [
    {
      criteria: "Total Interest May Increase",
      reason:
        "Longer tenure may reduce EMI but result in higher overall interest paid.",
    },
    {
      criteria: "Processing & Foreclosure Fees	",
      reason: "Some lenders may charge fees during consolidation.",
    },
    {
      criteria: "Short-Term Credit Score Fluctuation	",
      reason:
        "Multiple loan closures and a new loan entry can cause a temporary dip.",
    },
    {
      criteria: "Not a Fix for Poor Cash Flow	",
      reason:
        "It helps structure debt, but it won't resolve deeper revenue or liquidity issues.",
    },
  ];
  const debtConsolidationBefore = [
    {
      loanType: "Working Capital OD	",
      outstanding: "₹35,00,000	",

      emi: "	₹55,000	",
      roi: "14.5%",
    },

    {
      loanType: "Machinery Term Loan	",
      outstanding: "	₹25,00,000	",

      emi: "₹48,000	",
      roi: "	13.0%",
    },
    {
      loanType: "Business Expansion Loan	",
      outstanding: "₹20,00,000	",

      emi: "₹38,000	",
      roi: "15.5%",
    },
    {
      loanType: "GST-linked Credit Line	",
      outstanding: "₹10,00,000	",

      emi: "₹22,000",
      roi: "16.0%",
    },
    {
      loanType: "Total",
      outstanding: "₹90,00,000",

      emi: "₹1,63,000",
      roi: "Blended ~14.7%",
    },
  ];

  const debtConsolidationAfter = [
    {
      loanType: "Consolidated Loan",
      outstanding: "₹90,00,000",
    },
    {
      loanType: "New Interest Rate	",
      outstanding: "11.25% p.a.",
    },
    {
      loanType: "Tenure",
      outstanding: "7 Years",
    },

    {
      loanType: "New Monthly EMI	",
      outstanding: "₹1,37,000",
    },
  ];

  const debtConsolidationBusinessImpact = [
    {
      factor: "EMI Outflow",
      before: "₹1,63,000/month",
      after: "₹1,37,000/month",
    },
    {
      factor: "Credit Lines Used",
      before: "4",
      after: "1",
    },
    {
      factor: "Working Capital Pressure",
      before: "High",
      after: "Moderate",
    },
    {
      factor: "Bank Negotiation Power",
      before: "Weak (multiple lenders)",
      after: "Stronger (single clean loan)",
    },
    {
      factor: "Vendor/Investor Perception",
      before: "Strained",
      after: "Positive (better credit look)",
    },
  ];
  const loanPurposeChecklist = [
    {
      criteria: "Loan Purpose Clause",
      reason:
        "Is the loan strictly for business use, asset purchase, or working capital?",
    },
    {
      criteria: "End-Use Declaration	",
      reason:
        "Does the agreement explicitly restrict use of funds? If yes, what is allowed?",
    },

    {
      criteria: "Restrictions on Debt Repayment	",
      reason:
        "Can the loan be used to pay off other loans or only for new expenses?",
    },
    {
      criteria: "Disbursal Process",
      reason:
        "Will the bank disburse funds directly to your account or to previous lenders?",
    },
    {
      criteria: "Prepayment / Foreclosure Terms	",
      reason: "Are there penalties for early repayment or loan restructuring?",
    },
    {
      criteria: "Documentation Requirements	",
      reason:
        "Will the bank disburse funds directly to your account or to previous lenders?",
    },
    {
      criteria: "Consequences of Misuse",
      reason:
        "What happens if funds are used against declared purposes? (E.g., penalties, default classification)",
    },
    {
      criteria: "Interest Rates & Tenure	",
      reason: "Understand how these compare for consolidation vs. new loans.",
    },
    {
      criteria: "Flexibility / Restructuring	",
      reason: "Can you negotiate changes if your business needs change?",
    },
  ];
  const businessLoanChecklist = {
    "Business-Identity-Proof": [
      "PAN Card of Business (mandatory)",
      "GST Registration Certificate",
      "Shops & Establishment Certificate",
      "Udyam Registration (if applicable)",
    ],
    "KYC of Directors / Proprietor": [
      "PAN Card (mandatory)",
      "Aadhaar Card (mandatory)",
      "Passport (Optional)",
      "Voter ID (Optional)",
    ],
    "Business Address Proof ": [
      "Electricity Bill / Property Tax Receipt (not older than 3 months)",
      "Rent Agreement (if rented)",
      "Trade License / Factory License",
    ],
    "Income-Proof": [
      "ITR for last 2–3 years with computation",
      "GST Returns (last 12 months)",
      "3 year's Profit & Loss Statement / Balance Sheet (CA-certified)",
    ],
    "Bank-Statements": [
      "Business all Current Accounts Statement (last 6–12 months)",
    ],
  };
  const loanEligibilityByBusinessType = [
    {
      type: "Manufacturing",
      eligibilityPercent: "15% to 25%",
      reasoning:
        "Manufacturing businesses require substantial working capital and capital expenditure, including raw materials, machinery, and labor costs. These factors lengthen the operating cycle, leading banks to conservatively assess loan amounts relative to turnover.",
    },
    {
      type: "Services",
      eligibilityPercent: "12% to 15%",
      reasoning:
        "Service businesses generally have leaner operations with fewer fixed assets and faster cash flow cycles, but they tend to have lower turnover compared to manufacturing. Banks consider a moderate percentage of turnover, reflecting these characteristics.",
    },
    {
      type: "Retail",
      eligibilityPercent: "12% to15%",
      reasoning:
        "Retail businesses typically show high turnover but with thin profit margins and inventory risks. Seasonality and market volatility make lenders cautious, resulting in conservative loan-to-turnover ratios.",
    },
  ];

  const stockImportanceInLoans = [
    {
      title: "Stock as a Working Capital Asset",
      description:
        "Inventory forms a large part of working capital in manufacturing and includes raw materials, work-in-progress, and finished goods.",
    },
    {
      title: "Collateral and Risk Assessment",
      description:
        "Banks evaluate stock value and condition as it may serve as collateral, reducing lending risk and increasing the potential loan amount.",
    },
    {
      title: "Liquidity and Cash Flow Impact",
      description:
        "Well-managed stock signals healthy cash flows and efficient operations; excessive or obsolete stock suggests potential liquidity issues, raising caution among lenders.",
    },
    {
      title: "Loan Terms Influence",
      description:
        "Healthy inventory management can lead to higher loan eligibility and favorable terms. Conversely, poor stock control can reduce eligibility or increase interest rates.",
    },
  ];
  const nonStockManufacturingInsights = [
    {
      point: "Service-Like Nature",
      description:
        "Such businesses are closer in nature to the service industry, as they mainly provide labor or specialized processing rather than producing stock-owned goods.",
    },
    {
      point: "Reduced Working Capital",
      description:
        "The absence of stock significantly reduces working capital requirements and changes the financial risk profile.",
    },
    {
      point: "Classification by Lenders",
      description:
        "Lenders often classify these as service businesses for loan evaluation, applying service industry criteria regarding turnover percentages, profit margins, and loan terms.",
    },
    {
      point: "Impact on Loan Terms",
      description:
        "This classification impacts loan limits, documentation, and interest rates, often reflecting the characteristics of service enterprises rather than traditional manufacturing.",
    },
  ];

  const serviceBusinessTypes = [
    {
      type: "Pure Service Providers (e.g., Consulting, IT Services)",
      features: [
        "Minimal to zero working capital tied up in stock or inventory.",
        "Cash flow depends largely on billing cycles and client payment terms.",
        "Loan eligibility based mainly on turnover, profit margins, and credit history.",
      ],
    },
    {
      type: "Service Businesses with Physical Components (e.g., Healthcare clinics, Restaurants)",
      features: [
        "May hold some level of inventory (medical supplies, food stock) but generally lower than manufacturing.",
        "Loan evaluations include stock management but with a lighter weight than manufacturing sectors.",
      ],
    },
    {
      type: "Outsourced Service & Manufacturing (Job Work) in Services",
      features: [
        "Some service businesses subcontract or outsource specialized tasks without holding inventory or assets.",
        "These are often treated similarly to pure service providers, with conservative loan-to-turnover ratios reflecting limited collateral.",
      ],
    },
  ];

  const serviceBusinessFinancialAssessment = [
    {
      title: "Intangible Assets & Receivables",
      points: [
        "Service businesses often rely on intangible assets such as software licenses, intellectual property, and client contracts.",
        "Outstanding receivables (payments due from customers) serve as a quasi-stock indicator of working capital health and cash flow predictability.",
      ],
    },
    {
      title: "Operational Efficiency Indicators",
      points: [
        "Banks evaluate timely billing and collection processes as proxies for inventory management in services, since these impact liquidity.",
        "Efficient management of receivables signals lower credit risk and potentially better loan terms.",
      ],
    },
    {
      title: "Collateral and Risk Assessment",
      points: [
        "Since there is no physical stock, lenders focus more on tangible collateral such as property, equipment, or personal guarantees.",
        "Strong receivables and contracts might enhance unsecured loan eligibility but rarely replace physical collateral requirements.",
      ],
    },
  ];
  const reasonsForLoss = [
    {
      title: "One-Time Capex / Product Launch ",
      explanation:
        "Losses from marketing, distribution, or capital investments tied to launching a product or scaling operations. The product is now generating revenue.",
      whyItWorks:
        "Reflects strategic, growth-focused spending with future returns—something banks value.",
    },
    {
      title: "Temporary Market Slowdown / Off-Season Dip",
      explanation:
        "Sales were impacted due to an industry-wide slowdown in Q2–Q3, but volumes have stabilized in Q4.",
      whyItWorks: "Markets recover; it signals this was temporary.",
    },
    {
      title: "Increased Input/Raw Material Costs",
      explanation:
        "Raw material prices spiked by 15–20%, and the impact was absorbed temporarily to retain clients. Pricing was later revised.",
      whyItWorks: "Shows strategic client retention and pricing discipline.",
    },
    {
      title: "High Receivables / Delayed Payments",
      explanation:
        "Collections from a few key clients were delayed, affecting cash flow and working capital cycle. The payments have since been received.",
      whyItWorks:
        "If receivables are recovered or recoverable, banks consider this a liquidity timing issue — not a real loss.",
    },

    {
      title: "Inventory Write-Off or Accounting Adjustments",
      explanation:
        "A one-time inventory adjustment/write-off was made to clean up old or damaged stock and align valuation with physical inventory.",
      whyItWorks: "Shows accounting clarity and cleanup — not ongoing risk.",
    },
  ];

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

<div class="">
  <div class="inline-block">
    <div class="relative w-full">
      <div class="bg-gray-300 h-2 rounded-lg w-full"></div>
      <div
        class="bg-green-300 h-2 rounded-lg absolute top-0 left-0 transition-all duration-500"
        style="width: {progress}%"
      ></div>
    </div>

    <button on:click={downloadPdf} class="border mt-2 bg-blue-200 p-2"
      >Download PDF</button
    >
  </div>
</div>
<!-- Example long content with .content-block wrappers -->

<div id="print-section">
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
              {$applicationData.allApplicantDetails[0]?.title}
              {$applicationData.allApplicantDetails[0]?.fullNameOfApplicant.split(
                " "
              )[0]}
            {/if}
          </p>
          <!-- <p class="font-FifthHead">
            Report id: {$applicationData.ApplicationId}
          </p> -->
        </div>
      </div>
    </div>
  </div>
  <!-- brief about us  -->
  <div
    class="flex flex-col gap-2 bg-white px-16 pt-20 content-block"
    data-title="A Brief About us"
  >
    <div class="flex flex-col gap-2">
      <div>
        <h2 class="font-FourthHead text-mobHeadFont">A Brief About us</h2>
        <div class="w-full h-1 bg-btnBg mt-3"></div>
      </div>

      <p class="font-Paragraph text-subParaFont">
        At Digital DSA, we help business owners secure the right funding with
        expert advice, easy comparisons, and complete transparency—without the
        hassle of chasing banks or relying on traditional brokers.
      </p>
    </div>

    <!-- Sections -->
    <div class="flex flex-col gap-[5rem] pt-10">
      <!-- Value -->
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
                Tailored Business Loan Matches
              </p>
              <p class="font-Paragraph text-minParaFont">
                We connect you with top business loan offers across
                lenders—curated based on your business profile, turnover, and
                industry type.
              </p>
            </div>
          </div>

          <div class="flex gap-3 items-start">
            <img
              src="/pngs/compare.png"
              alt="compare-icon"
              class="h-[1.8rem]"
            />
            <div class="flex flex-col">
              <p class="font-FourthHead text-minParaFont">
                Clear Understanding, Zero Jargon
              </p>
              <p class="font-Paragraph text-minParaFont">
                Confused by terms like DSCR, collateral value, or unsecured vs
                secured loans? We break it all down in simple language.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Guidance -->
      <div class="flex flex-col gap-2">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <h3 class="">Guidance</h3>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>

        <div class="flex flex-col gap-[2rem]">
          <div class="flex gap-3 items-start">
            <img src="/pngs/leaf.png" alt="leaf-icon" class="h-[2.4rem]" />
            <div class="flex flex-col">
              <p class="font-FourthHead text-minParaFont">
                Expert Help, When You Need It
              </p>
              <p class="font-Paragraph text-minParaFont">
                Book a virtual consultation with our SME loan advisors to review
                your eligibility, paperwork, or loan types—tailored to your
                business needs.
              </p>
            </div>
          </div>

          <div class="flex gap-4 items-start">
            <img
              src="/pngs/phone.png"
              alt="phone-icon"
              class="h-[3rem] w-[2.5rem]"
            />
            <div class="flex flex-col">
              <p class="font-FourthHead text-minParaFont">
                Tools to Simplify the Process
              </p>
              <p class="font-Paragraph text-minParaFont">
                Use our smart calculators to estimate EMIs, understand working
                capital needs, and compare lender terms—all with ease.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Convenience -->
      <div class="flex flex-col gap-2">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <h3 class="">Convenience</h3>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>

        <div class="flex flex-col gap-[2rem]">
          <div class="flex gap-4 items-start">
            <img
              src="/pngs/desktop.png"
              alt="desktop-icon"
              class="h-[2.2rem]"
            />
            <div class="flex flex-col">
              <p class="font-FourthHead text-minParaFont">
                100% Online Business Loan Platform
              </p>
              <p class="font-Paragraph text-minParaFont">
                From comparing loan options to checking document lists—you can
                do it all online at
                <a
                  href="https://digitaldsa.com/contact"
                  class="text-linkColor underline underline-offset-4 font-Paragraph"
                  target="_blank"
                  rel="noopener noreferrer">www.digitaldsa.com/contact</a
                >
              </p>
            </div>
          </div>

          <div class="flex gap-4 items-start">
            <img src="/pngs/pin.png" alt="pin-icon" class="h-[2.2rem]" />
            <div class="flex flex-col">
              <p class="font-FourthHead text-minParaFont">
                Book a Session Anytime
              </p>
              <p class="font-Paragraph text-minParaFont">
                Talk to a business loan expert when you're ready—just visit <a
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

  <!--  When & Why Business Loans Make Sense -->
  <div
    class="content-block bg-btnBg h-auto min-h-[1123px]"
    data-title="When Business Loans Make Sense"
  >
    <div class="px-16 pt-20 space-y-4">
      <div>
        <h2 class="font-FourthHead text-mobHeadFont">
          When Business Loans Make Sense
        </h2>
        <div class="w-full h-1 bg-black my-4"></div>
      </div>

      <div class="w-full flex flex-col gap-1">
        <h3 class="font-Paragraph text-subParaFont">
          Whether you’re looking to expand operations, manage cash flow, or
          invest in equipment, a business loan can provide the capital you need
          to grow and stabilize your company.
          <br /><br />
        </h3>

        <div class="w-full h-[1px] bg-black"></div>
      </div>

      <div class="py-[1rem]">
        {#each businessLoanGoals as item, index}
          <div class="w-full flex flex-col gap-[1rem]">
            <div class="flex justify-between items-center">
              <div class="flex gap-3 items-center py-[0.5rem] w-[90%]">
                <img src={item.icon} alt="" class="h-6 w-6 mt-2" />
                <div class="flex flex-col gap-3">
                  <h3 class="font-FifthHead text-miniSubHead">{item.title}</h3>
                  <p class="font-Paragraph text-minParaFont">{item.desc}</p>
                </div>
              </div>
              <input type="checkbox" class="scale-150" />
            </div>

            {#if businessLoanGoals.length - 1 > index}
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
          please select the closest match from the options provided. Lenders typically
          approve business loans only for legitimate business purposes, and selecting
          an unrelated reason may lead to application rejection.
        </p>
      </div>
    </div>
  </div>

  <!-- Need funds In part -->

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
              <!-- Add more rows here -->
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
              <!-- Add more rows here -->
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
          <!-- Add more rows here -->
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
          <!-- Add more rows here -->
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
  {#if $applicationData.allApplicantDetails[0]?.creditScore >= 0}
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

  {#if $applicationData.allApplicantDetails[0]?.creditScore <= 3}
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
                  {$applicationData.allApplicantDetails[0]?.title}
                  {$applicationData.allApplicantDetails[0]?.fullNameOfApplicant.split(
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

  <!-- Be Alert -->
  <div class="content-block pt-20 px-16" data-title="Be Alert">
    <h2 class="font-FourthHead text-headFont">
      <span class="text-dangerColor">Be Alert </span>
      <br />
      <span class="text-minSubHead">
        Reasons Your Business Loan Application May Get Rejected
      </span>
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-10 font-Paragraph text-subParaFont">
      To avoid rejection of your business loan application, please ensure the
      following:
    </p>
    <div class="space-y-20">
      {#each businessLoanRejectionReasons.slice(0, 4) as item, index}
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
    data-subtitle="Reasons Your Business Loan Application May Get Rejected"
  >
    <div class="space-y-20">
      {#each businessLoanRejectionReasons.slice(4) as item, index}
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
          stability to improve your chances of business loan approval.
        </p>
      </div>
    </div>
  </div>

  <!-- Loan Consolidation -->

  <div class="content-block px-16 pt-20" data-title="Smart Debt Consolidation">
    <div class="mb-5">
      <h2 class="font-FourthHead text-mobHeadFont">Smart Debt Consolidation</h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
    </div>

    <p class="mb-10 font-Paragraph text-subParaFont">
      Debt piling up from multiple EMIs? Streamline your repayments with debt
      consolidation—a strategic move to simplify finances, potentially lower
      your monthly burden, and improve your credit profile.
    </p>

    <div class="space-y-4">
      <div class="flex gap-2">
        <img
          src="/icons/circle-check.svg"
          alt="icons-circle-check"
          class="h-5"
        />
        <h3 class="font-FourthHead text-minSubHead">Benefits at a Glance</h3>
      </div>
      <table class="font-FourthHead text-minParaFont">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Benefit</th>
            <th class="p-2">Description </th>
          </tr>
        </thead>
        <tbody class="">
          {#each loanConsolidationBenefit as item}
            <tr>
              <td
                class="font-FourthHead text-minParaFont w-1/3 bg-[#ffffbf] px-3 border-t border-btnBg"
                >{item.criteria}</td
              >
              <td
                class="w-2/3 font-Paragraph text-minParaFont pl-10 py-2 border-t border-btnBg"
                >{@html item.reason}</td
              >
            </tr>
          {/each}
          <!-- Add more rows here -->
        </tbody>
      </table>
    </div>

    <div class="space-y-4 mt-20">
      <h3 class="font-FourthHead text-minSubHead">
        ⚠️ Honest Caveats to Consider
      </h3>

      <table class="font-FourthHead text-minParaFont">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Concern </th>
            <th class="p-2">What You Should Know </th>
          </tr>
        </thead>
        <tbody class="">
          {#each LoanConsolidationCaveats as item}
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
          <!-- Add more rows here -->
        </tbody>
      </table>
    </div>
  </div>
  <div class="content-block px-16 pt-10 flex flex-col gap-2">
    <div class="">
      <div class="  mx-auto space-y-4">
        <h2 class="font-FourthHead text-minSubHead">Sample Case Study</h2>

        <p class="mb-10 font-Paragraph text-subParaFont italic">
          A mid-sized distribution company at Mumbai expanded aggressively over
          the past 3 years using multiple loans for inventory, equipment, and
          working capital. With growth slowing and EMIs piling up, their monthly
          outflow was affecting operations.
        </p>

        <div class="space-y-4 pt-6">
          <h3 class="font-FourthHead text-minSubHead">
            Before Consolidation: <span class="font-Paragraph"
              >Fragmented Liabilities
            </span>
          </h3>
          <table class="font-FourthHead text-minParaFont">
            <thead class="bg-gray-400 text-white">
              <tr>
                <th class="p-2"> Loan Type </th>
                <th class="p-2"> Outstanding </th>
                <th class="p-2"> Monthly EMI </th>
                <th class="p-2"> Interest Rate</th>
              </tr>
            </thead>
            <tbody class="">
              {#each debtConsolidationBefore as item, index}
                {#if Object.keys(debtConsolidationBefore).length - 1 > index}
                  <tr>
                    <td
                      class="font-FourthHead text-minParaFont w-[35%] bg-gray-200 px-3 border-t border-black"
                      >{item.loanType}</td
                    >
                    <td
                      class="w-[25%] font-Paragraph text-minParaFont pl-10 py-2 border-t border-black"
                      >{@html item.outstanding}</td
                    >
                    <td
                      class="w-[20%] font-Paragraph text-minParaFont py-2 border-t border-black pl-8"
                      >{@html item.emi}</td
                    >
                    <td
                      class="w-[20%] font-Paragraph text-minParaFont py-2 border-t border-black pl-8"
                      >{@html item.roi}</td
                    >
                  </tr>
                {:else}
                  <tr>
                    <td
                      class="font-FourthHead text-minParaFont w-1/3 bg-gray-200 px-3 border-y border-black"
                      >{item.loanType}</td
                    >
                    <td
                      class="w-1/4 font-FourthHead text-minParaFont pl-10 py-2 border-y border-black"
                      >{@html item.outstanding}</td
                    >
                    <td
                      class=" font-FourthHead text-minParaFont py-2 border-y border-black pl-8"
                      >{@html item.emi}</td
                    >
                    <td
                      class=" font-FourthHead text-minParaFont py-2 border-y border-black pl-8"
                      >{@html item.roi}</td
                    >
                  </tr>
                {/if}
              {/each}
              <!-- Add more rows here -->
            </tbody>
          </table>
        </div>
        <div class="space-y-4 pt-10 w-full">
          <h3 class="font-FourthHead text-minSubHead">
            After Consolidation:
            <span class="font-Paragraph"> One Structured Business Loan</span>
          </h3>

          <table
            class="w-full table-fixed font-FourthHead text-minParaFont border-collapse"
          >
            <tbody class="border border-[#f8f8f8]">
              {#each debtConsolidationAfter as item}
                <tr>
                  <td
                    class="bg-gray-200 border-b border-black px-3 py-2 w-[35%]"
                  >
                    {item.loanType}
                  </td>
                  <td
                    class="text-center border-b border-black px-3 py-2 w-[65%]"
                  >
                    {item.outstanding}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        <div class="space-y-4 pt-14">
          <h3 class="font-FourthHead text-minSubHead">
            💡 Key Business Impacts
          </h3>
          <table class="font-FourthHead text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Factor </th>
                <th class="p-2">Before</th>
                <th class="p-2">After Consolidation</th>
              </tr>
            </thead>
            <tbody class="">
              {#each debtConsolidationBusinessImpact as item}
                <tr>
                  <td
                    class="font-FourthHead text-minParaFont w-[40%] bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                    >{item.factor}</td
                  >
                  <td
                    class="w-[30%] font-Paragraph text-minParaFont py-2 border-t border-btnBg text-center"
                    >{item.before}</td
                  >
                  <td
                    class="w-[30%] font-Paragraph text-minParaFont py-2 border-t border-btnBg text-center"
                    >{item.after}</td
                  >
                </tr>
              {/each}
              <!-- Add more rows here -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  <div class="content-block px-16 pt-20 flex flex-col gap-2">
    <div class="">
      <h2 class="font-FourthHead text-mobHeadFont">
        When to Opt for Debt Consolidation
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
    </div>

    <p class="mb-10 font-Paragraph text-subParaFont">
      A smart strategy when used right - but timing is everything
    </p>

    <div class="flex flex-col gap-[3rem]">
      <div class="grid grid-cols-5 gap-2">
        <div class="flex justify-center items-center">
          <div class="bg-gray-200 h-16 w-16 rounded-full relative">
            <img
              src="/icons/interestRate.svg"
              alt="icons-interestRate"
              class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            />
          </div>
        </div>
        <div class="col-span-4 flex flex-col gap-1">
          <h3 class="font-FourthHead text-miniSubHead">
            1. Struggling with Multiple Payments.?
          </h3>
          <p class="text-gray-700 font-paragraph text-subParaFont">
            Too many dues dates.?
          </p>
          <p class="text-gray-700 font-paragraph text-subParaFont">
            Scattered payment methods.?
          </p>
          <p class="font-paragraph text-leastMiniFont italic">
            Save time, reduces stress, and helps avoid missed deadlines.
          </p>
        </div>
      </div>
      <div class="grid grid-cols-5 gap-2">
        <div class="flex justify-center items-center">
          <div class="bg-gray-200 h-16 w-16 rounded-full relative">
            <img
              src="/icons/businessInsights.svg"
              alt="icons-businessInsights"
              class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            />
          </div>
        </div>
        <div class="col-span-4 flex flex-col gap-1">
          <h3 class="font-FourthHead text-miniSubHead">
            2. Interest Rate Advantage
          </h3>
          <p class="text-gray-700 font-paragraph text-subParaFont">
            Interest Rate Gap ≥ 2%?
          </p>
          <p class="text-gray-700 font-paragraph text-subParaFont">
            2% less interest can mean big savings.
          </p>
          <p class="font-paragraph text-leastMiniFont italic">
            Lower interest = More breathing room
          </p>
        </div>
      </div>
      <div class="grid grid-cols-5 gap-2">
        <div class="flex justify-center items-center">
          <div class="bg-gray-200 h-16 w-16 rounded-full relative">
            <img
              src="/icons/uniqueLink.svg"
              alt="icons-uniqueLink"
              class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            />
          </div>
        </div>
        <div class="col-span-4 flex flex-col gap-1">
          <h3 class="font-FourthHead text-miniSubHead">
            3. No Prepayment Penalties?
          </h3>
          <p class="text-gray-700 font-paragraph text-subParaFont">
            Check your current loans.
          </p>
          <p class="text-gray-700 font-paragraph text-subParaFont">
            Some lenders charge fees if you repay early.
          </p>
          <p class="font-paragraph text-leastMiniFont italic">
            If there's no prepayment penalty, then consolidation can truly save
            you money.
          </p>
        </div>
      </div>
      <div class="grid grid-cols-5 gap-2">
        <div class="flex justify-center items-center">
          <div class="bg-gray-200 h-16 w-16 rounded-full relative">
            <img
              src="/icons/non-refundable.svg"
              alt="icons-non-refundable"
              class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            />
          </div>
        </div>
        <div class="col-span-4 flex flex-col gap-1">
          <h3 class="font-FourthHead text-miniSubHead">
            4. When NOT to Consolidate
          </h3>
          <p class="text-gray-700 font-paragraph text-subParaFont">
            Ask yourself:
          </p>
          <p class="text-gray-700 font-paragraph text-subParaFont">
            Is my business generating reliable revenue?
          </p>
          <p class="font-paragraph text-leastMiniFont italic">
            If the answer is no, then consolidating won't fix cash flow issues —
            it might just delay the inevitable.
          </p>
        </div>
      </div>
    </div>
    <div class="bg-btnBg p-4 mt-10">
      <div class="bg-[#ffffbf] p-[1rem] space-y-3">
        <div class="flex items-center gap-4">
          <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
          <p class="font-FourthHead text-minSubHead">Our Take</p>
        </div>

        <p class="font-Paragraph text-minParaFont">
          Consolidation can boost your credit and shows strong repayment
          intent—when used wisely. It's not for everyone, so book a session with
          our expert for tailored advice:
          <a
            class="text-linkColor underline underline-offset-4 font-Paragraph"
            href="https://digitaldsa.com/appointment"
          >
            www.digitaldsa.com/appointment
          </a>
        </p>
      </div>
    </div>
  </div>

  <div class="content-block px-16 pt-10" data-title="Required Document">
    <div class="mb-5">
      <h2 class="font-FourthHead text-mobHeadFont">
        Loan Purpose, Clause and End-Use Declaration
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
    </div>

    <p class=" font-Paragraph text-subParaFont">
      When you take a loan, lenders want to know exactly how you’ll use the
      money. This isn't just formal paperwork — it’s a partnership that protects
      your business and helps you succeed.
    </p>

    <div class=" flex flex-col space-y-4 pt-10">
      <p class="font-FourthHead text-minSubHead">
        Why Are These Clauses Important?
      </p>

      <ul class="space-y-3 font-Paragraph text-minParaFont">
        <li class="flex gap-2 items-center">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>
            <span class="font-FourthHead">Risk Control for Lenders:</span> Lenders
            want to be sure the money supports your business growth — not unrelated
            or risky expenses
          </p>
        </li>
        <li class="flex gap-2 items-center">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>
            <span class="font-FourthHead">Stay Compliant:</span> Banks must follow
            regulations to prevent misuse or fraud — these clauses keep everything
            above board.
          </p>
        </li>
        <li class="flex gap-2 items-center">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>
            <span class="font-FourthHead">Protect Your Credit:</span> Using the loan
            for its declared purpose helps keep your repayments on track and your
            credit healthy.
          </p>
        </li>
        <li class="flex gap-2 items-center">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>
            <span class="font-FourthHead">Build Trust:</span>
            Clear communication about your plans fosters a strong relationship with
            your lender, making future help easier.
          </p>
        </li>
      </ul>
    </div>

    <div class="space-y-4 pt-14">
      <h3 class="font-FourthHead text-minSubHead">Loan Agreement Checklist</h3>

      <table class="font-FourthHead text-minParaFont">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Item</th>
            <th class="p-2">What to Check / Ask </th>
          </tr>
        </thead>
        <tbody class="">
          {#each loanPurposeChecklist as item}
            <tr>
              <td
                class="font-FourthHead text-minParaFont w-1/3 bg-[#ffffbf] px-3 border-t border-btnBg"
                >{item.criteria}</td
              >
              <td
                class="w-2/3 font-Paragraph text-minParaFont pl-10 py-1 border-t border-btnBg"
                >{@html item.reason}</td
              >
            </tr>
          {/each}
          <!-- Add more rows here -->
        </tbody>
      </table>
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
      your business loan application for each applicant or business entity.
    </p>

    <div class="border-y border-btnBg grid grid-cols-6 gap-3">
      <div class="bg-btnBg col-span-1 content-center place-items-center">
        <img src="/icons/apply-pen.svg" alt="" class="h-10" />
      </div>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each Object.keys(businessLoanChecklist) as checkList}
          <div class="flex justify-between items-center">
            <div class="w-[70%]">
              <p class="font-FourthHead text-minParaFont">{checkList} -</p>
              <p class="font-Paragraph text-miniParaFont">
                {businessLoanChecklist[checkList].join(" , ")}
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
        {$applicationData.allApplicantDetails[0]?.title}
        {$applicationData.allApplicantDetails[0]?.fullNameOfApplicant.split(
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
  <!--  How Banks/NBFCs Cater to Underreported ITRs: -->
  <div
    class="flex flex-col content-block px-16 pt-20"
    data-title="Bank/NBFC Response to Low ITRs"
  >
    <h2 class="font-FourthHead text-headFont">
      Bank/NBFC Response to Low ITRs <br />
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-4 font-Paragraph text-subParaFont">
      When your ITR shows low profit but your business is healthy, lenders don’t
      always say no. Here’s how financial institutions still approve loans —
      using cash flow visibility over traditional net profit metrics.
    </p>
    <div class="flex flex-col gap-[1.5rem]">
      <div class=" flex flex-col">
        <div class="flex items-center gap-3 pt-10 py-4">
          <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
          <p class="font-FourthHead text-minSubHead">
            1. 🔄 Shift from Profit-Based to Turnover-Based Lending
          </p>
        </div>

        <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
          <li>
            When net profit is low in ITR but turnover is strong, banks use
            gross receipts (sales) to evaluate eligibility.
          </li>
          <li>
            Turnover-based lending model: <br />
            <span class="font-Paragraph">
              Many lenders now offer up to 15–25% of turnover as loan amount,
              even if profit is minimal.
            </span>
          </li>
        </ul>
        <p class="font-Paragraph text-minParaFont mb-4 italic">
          ✅ Example: If your turnover is ₹1 crore, you may still get ₹10–15
          lakh loan, even if net profit is just ₹1–2 lakh in ITR.
        </p>
      </div>
    </div>
    <div class="flex flex-col">
      <div class="flex items-center gap-3 pt-10 py-4">
        <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
        <p class="font-FourthHead text-minSubHead">
          2. 🧾 Use of Bank Statements & GST Over ITRs
        </p>
      </div>

      <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
        <li>
          Lenders look at cash flow from bank statements or GST returns if ITR
          shows low income.
        </li>
        <li>
          Preferred for working capital loans or unsecured business loans.
        </li>
        <li>
          Typical assessment: <br />
          <span class="font-Paragraph">
            Loans may be offered based on average monthly credits or
            GST-declared sales.
          </span>
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont mb-4 italic">
        ✅ Example: Even if ITR shows ₹2 lakh profit, consistent ₹10–12 lakh
        monthly credits can justify ₹10–15 lakh loan.
      </p>
    </div>
  </div>

  <div class="flex flex-col gap-[1.5rem] content-block px-16 pt-20">
    <div class="flex flex-col">
      <div class="flex items-center gap-3 pt-10 py-4">
        <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
        <p class="font-FourthHead text-minSubHead">
          3. 📄 Use of Projected Financials & CA-Certified Declarations
        </p>
      </div>

      <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
        <li>
          When ITRs are outdated or underreported, lenders may accept
          provisional or projected income documents.
        </li>
        <li>
          Often accompanied by CA certificates validating business income or
          expected turnover.
        </li>
        <li>
          Lenders may apply conservative margins on projections to calculate
          eligibility.
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont mb-4 italic">
        ✅ Example: Projected ₹12 lakh annual income can support ₹6–8 lakh loan,
        depending on other factors.
      </p>
    </div>
    <div class="flex flex-col">
      <div class="flex items-center gap-3 pt-10 py-4">
        <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
        <p class="font-FourthHead text-minSubHead">
          4. 🧰 Specialized Loan Products for Low ITR Profiles
        </p>
      </div>

      <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
        <li>
          Some lenders design products specifically for low-documentation cases
          (e.g., MUDRA, PMEGP, micro-business loans).
        </li>
        <li>
          These rely more on business vintage, cash handling, and alternate
          scores.
        </li>
        <li>
          May include higher interest rates or smaller ticket sizes, but offer
          quicker approvals.
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont mb-4 italic">
        ✅ Example: ₹3–5 lakh loan can be availed even without strong ITRs, if
        business runs for 2+ years and has steady sales.
      </p>
    </div>
    <div class="pt-10 space-y-5">
      <p class="font-FourthHead text-minSubHead flex items-center gap-2">
        5. 📈 Surrogate and Alternate Lending Models
      </p>

      <table class="font-FourthHead text-minParaFont w-full">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Alternative Data</th>
            <th class="p-2">Used by Lenders To</th>
          </tr>
        </thead>
        <tbody class="">
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">POS/Swipe Machine Sales </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Estimate monthly business revenue</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12"
              >E-commerce Seller History
            </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Evaluate online sales (Amazon, Flipkart sellers)</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Utility Bill Consistency </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Assess operational stability</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">GSTR + Bank Credits </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Triangulate sales and cash inflows
            </td>
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Udyam/MSME Registration </td>
            <td class=" font-Paragraph px-4 h-12 py-4"
              >Establish legitimacy + segment eligibility</td
            >
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <div class="flex flex-col gap-[1.5rem] content-block px-16 pt-20">
    <div class="flex flex-col">
      <div class="flex items-center gap-3 pt-10 py-4">
        <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
        <p class="font-FourthHead text-minSubHead">
          6. 🧑‍🤝‍🧑 Add-on Collateral or Co-Applicants to Boost Approval Chances
        </p>
      </div>

      <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
        <li>
          If income documents are weak, adding a guarantor, co-applicant, or
          asset-backed collateral improves lender comfort.
        </li>
        <li>
          Collateral could be property, fixed deposits, or even gold (depending
          on lender’s policies).
        </li>
        <li>
          Co-applicants with stronger ITRs or salaried income increase combined
          eligibility.
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont mb-4 italic">
        ✅ Example: A spouse with ₹5L salary or FD of ₹3L can support your ₹10L
        loan application.
      </p>
    </div>
    <div class="p-[2rem] bg-[#ffffbf] space-y-5">
      <h3 class="font-FourthHead text-minSubHead flex items-center gap-2">
        🔍 Real Credit Officer View
      </h3>
      <p class="font-Paragraph text-minParaFont">
        “Weak ITR alone doesn’t mean rejection. If the cash flow is visible in
        GST or banking, we’re okay to fund — but we may offer smaller limits, or
        add conditions like shorter tenure, higher ROI, or additional
        documentation.”
      </p>
    </div>
    <div class=" space-y-5">
      <p class="font-FourthHead text-minSubHead flex items-center gap-2">
        Summary
      </p>

      <table class="font-FourthHead text-minParaFont w-full">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Challenge</th>
            <th class="p-2">Bank/NBFC Response</th>
          </tr>
        </thead>
        <tbody class="">
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Low Net Profit in ITR </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Switch to turnover-based or adjusted-profit models</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Aggressive Tax Saving </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Focus on GST, banking, or surrogate metrics</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">High Sales, Low ITR </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Use credit inflows and GSTR as supporting documentation</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Informal Income Sources </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Offer secured or alternate structured lending
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <!-- Insider Loan Advice  -->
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

  <!-- Acceptable Reasons for Business Loss -->
  <div
    class="content-block bg-btnBg h-auto min-h-[1123px]"
    data-title="Acceptable Reasons for Business Loss"
  >
    <div class="px-16 pt-10 space-y-4">
      <div>
        <h2 class="font-FourthHead text-mobHeadFont">
          Acceptable Reasons for Business Loss
        </h2>
        <div class="w-full h-1 bg-black my-4"></div>
      </div>

      <div class="w-full flex flex-col gap-1">
        <h3 class="font-Paragraph text-subParaFont">
          Here are simplified, non-alarming, and commonly accepted reasons for
          business losses:
          <br /><br />
        </h3>

        <div class="w-full h-[1px] bg-black"></div>
      </div>

      <div class="">
        {#each reasonsForLoss as item, index}
          <div class="w-full flex flex-col gap-[0.75rem]">
            <div class="flex justify-between items-center">
              <div class="flex gap-3 items-center py-[0.5rem] w-[90%]">
                <div class="flex flex-col gap-2">
                  <h3 class="font-FifthHead text-miniSubHead">{item.title}</h3>
                  <p class="font-Paragraph text-minParaFont">
                    {item.explanation}
                  </p>
                  <p class="font-Paragraph text-leastMiniFont">
                    <span class="italic">Why it works : </span>
                    {item.whyItWorks}
                  </p>
                </div>
              </div>
              <input type="checkbox" class="scale-150" />
            </div>

            {#if reasonsForLoss.length - 1 > index}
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
          please select the closest match from the options provided. Lenders typically
          approve business loans only for legitimate business purposes, and selecting
          an unrelated reason may lead to application rejection.
        </p>
      </div>
    </div>
  </div>
  <!-- Avoid  These Reasons in front of bank-->
  <div class="flex flex-col">
    <div
      class="content-block pt-10 px-16"
      data-title="Justifiable Loss Causes for Loans"
    >
      <h2 class=" font-FourthHead text-headFont">
        Avoid These Reasons <br />
        <span class="text-minSubHead">(Unless Strongly Justified)</span>
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
      <p class="font-Paragraph text-subParaFont">
        Here’s a detailed explanation of each "risky reason for business loss"
        with realistic examples of how they can negatively affect a loan
        application, why banks avoid them, and what they interpret from such
        disclosures:
      </p>
      <div class="flex flex-col gap-4 pt-5">
        <div>
          {#each riskFactors as item, index}
            <div class="w-full flex flex-col gap-[0.75rem]">
              <div class="flex gap-3 items-center py-[0.5rem] w-[90%]">
                <div class="flex flex-col gap-4">
                  <div class="flex flex-col gap-2">
                    <h3 class="font-FifthHead text-miniSubHead">
                      {index + 1}. {item.title}
                    </h3>
                    <p class="font-Paragraph text-minParaFont">
                      {item.impactOnLoanApplication}
                    </p>
                  </div>

                  <p class="font-Paragraph text-leastMiniFont">
                    <span class="font-FifthHead">
                      How Banks Interpret It :
                    </span>
                    {item.howBanksInterpretIt}
                  </p>
                </div>
              </div>

              {#if riskFactors.length - 1 > index}
                <div class="w-full h-[0.8px] bg-black"></div>
              {/if}
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <!-- sudden profit growth-->
  <div class="flex flex-col">
    <div
      class="content-block pt-10 px-16"
      data-title="Justifiable Loss Causes for Loans"
    >
      <h2 class=" font-FourthHead text-headFont">
        Sudden Profit Growth <br />
        <span class="text-minSubHead">Causes & Bank Concerns</span>
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
      <p class="font-Paragraph text-subParaFont">
        Sudden or sharp growth in profits is often viewed with both optimism and
        caution by banks and financial institutions when considering loan
        applications. While growth is a positive indicator, unexplained or
        one-off surges in profitability can raise concerns about sustainability
        and risk. This article discusses common reasons behind sudden profit
        growth, why banks may be skeptical, and how to frame these reasons
        effectively.
      </p>
    </div>
    {#each profitAnalysisCases as item, index}
      <div class="content-block px-16 pt-10 flex flex-col gap-3">
        <h2 class="font-FifthHead text-miniSubHead">
          {index + 1}. {item.title}
        </h2>
        <p class="font-Paragraph text-minParaFont">
          <span class="font-FifthHead">Why It Causes Concern: </span>
          {item.concern}
        </p>
        <p class="font-Paragraph text-minParaFont">
          <span class="font-FifthHead">Example:</span>
          {item.example}
        </p>
        <p class="font-Paragraph text-minParaFont">
          <span class="font-FifthHead">How Banks View It:</span>
          {item.bankView}
        </p>
        <div class="space-y-2">
          <p class="font-FifthHead text-minParaFont">
            How to Present It Positively:
          </p>
          <ul>
            {#each item.positivePresentation as tip, index}
              <li class="font-Paragraph text-minParaFont">
                {index + 1}. {tip}
              </li>
            {/each}
          </ul>
        </div>

        <p class="font-Paragraph text-minParaFont">
          <span class="font-FifthHead">Sample Explanation:</span>
          {item.sampleExplanation}
        </p>
      </div>
    {/each}
  </div>
  <!-- Business Type & Loan Eligibility-->
  <div class="flex flex-col">
    <div
      class="content-block pt-10 px-16"
      data-title=" Business Type & Loan Eligibility"
    >
      <h2 class=" font-FourthHead text-headFont">
        Business Type & Loan Eligibility <br />
        <span class="text-minSubHead"> When Based on Turnover (India)</span>
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
      <p class="font-Paragraph text-subParaFont">
        When banks assess loan eligibility based on turnover, the business type
        significantly influences the loan amount due to differences in
        operational costs, cash flow cycles, and risk profiles. In India,
        lenders typically apply the following percentage benchmarks to annual
        turnover when determining loan eligibility:
      </p>
      {#each loanEligibilityByBusinessType as item, index}
        <div class=" pt-10 flex flex-col gap-3">
          <h2 class="font-FifthHead text-miniSubHead">
            {index + 1}. {item.type}:
            <span class="font-Paragraph">{item.eligibilityPercent} </span>
          </h2>

          <p class="font-Paragraph text-minParaFont">
            {item.reasoning}
          </p>
        </div>
      {/each}

      <div class="pt-20">
        <div class="gap-4 flex flex-col bg-btnBg p-8">
          <div class="bg-[#ffffbf] p-[2rem] space-y-3">
            <div class="flex items-center gap-4">
              <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
              <p class="font-FourthHead text-minSubHead">Conslusion</p>
            </div>
            <p class="font-Paragraph text-minParaFont">
              Banks adjust loan eligibility percentages based on business type
              to mitigate sector-specific risks and operational differences.
              Manufacturing firms often qualify for a higher loan amount
              relative to turnover than services or retail. Understanding these
              nuances helps businesses prepare better financing applications.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- Importance of Stock Information in Manufacturing -->
  {#if $applicationData.businessType == "Manufacturing"}
    <div
      class="content-block px-16 pt-20"
      data-title=" Importance of Stock Information in Manufacturing"
    >
      <div class="mb-10">
        <h2 class="font-FourthHead text-mobHeadFont">
          Importance of Stock Information in Manufacturing
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <p class="mb-10 font-Paragraph text-subParaFont">
        Stock (inventory) information plays a critical role when manufacturers
        seek loans, especially for secured lending:
      </p>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each stockImportanceInLoans as item, index}
          <div class="">
            <p class="font-FourthHead text-minParaFont">
              {index + 1}. {item.title}
            </p>
            <p class="font-Paragraph text-miniParaFont">
              {item.description}
            </p>
          </div>
        {/each}
      </div>

      <div class="p-[2rem] bg-[#ffffbf] mt-20">
        <p class="font-Paragraph text-minParaFont">
          For unsecured loans, while stock is not pledged as collateral, lenders
          still assess inventory levels as an indicator of operational
          efficiency and repayment capacity. Notably, businesses with healthy
          stock levels often qualify for lower interest rates, as they represent
          reduced credit risk.
        </p>
      </div>
    </div>

    <!-- Manufacturing Business Without Stock -->
    <div
      class="content-block px-16 pt-20"
      data-title=" Importance of Stock Information in Manufacturing"
    >
      <div class="mb-10">
        <h2 class="font-FourthHead text-mobHeadFont">
          Classification of Manufacturing Business <br />
          <span class="text-minSubHead"> Without Stock (Job Work Type)</span>
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <p class="mb-10 font-Paragraph text-subParaFont">
        In some cases, a manufacturing business may operate without holding
        inventory — typical in job work or contract manufacturing, where the
        business processes materials supplied by clients:
      </p>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each nonStockManufacturingInsights as item, index}
          <div class="">
            <p class="font-FourthHead text-minParaFont">
              {index + 1}. {item.point}
            </p>
            <p class="font-Paragraph text-miniParaFont">
              {item.description}
            </p>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!--  Importance of Stock Information in Service Industry -->
  {#if $applicationData.businessType == "Service industry"}
    <div
      class="content-block px-16 pt-20"
      data-title=" Stock Information in Service Business"
    >
      <div class="mb-10">
        <h2 class="font-FourthHead text-mobHeadFont">
          Importance of Stock Information in Service Industry <br />
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <p class="mb-10 font-Paragraph text-subParaFont">
        Unlike manufacturing, the service industry generally does not hold
        physical stock or inventory. However, certain elements akin to “stock”
        are still considered important by lenders in assessing loans:
      </p>

      <div class="flex flex-col py-5">
        {#each serviceBusinessFinancialAssessment as items, index}
          <p class="font-FifthHead text-minParaFont py-2">
            {index + 1}. {items.title}
          </p>
          {#each items.points as item, index}
            <p class="font-Paragraph text-miniParaFont py-1">
              <span class="font-FifthHead">({toRoman(index + 1)}).</span>
              {item}
            </p>
          {/each}
        {/each}

        <div class="pt-20">
          <div class="gap-4 flex flex-col bg-btnBg p-8">
            <div class="bg-[#ffffbf] p-[2rem] space-y-3">
              <div class="flex items-center gap-4">
                <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
                <p class="font-FourthHead text-minSubHead">Conslusion</p>
              </div>
              <p class="font-Paragraph text-minParaFont">
                Stock is typically non-existent in service businesses, but
                receivables and intangible assets play a crucial role in credit
                assessments. Proper management of these assets can improve loan
                eligibility and terms.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!--  Classification of Service Businesses -->
    <div
      class="content-block px-16 pt-20"
      data-title=" Loan Eligibility in Service Industry"
    >
      <div class="mb-10">
        <h2 class="font-FourthHead text-mobHeadFont">
          Classification of Service Businesses <br />
          <span class="text-minSubHead"
            >Based on Working Capital Requirements</span
          >
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <p class="mb-10 font-Paragraph text-subParaFont">
        Service businesses can vary widely in their operational models and
        working capital needs, influencing how lenders classify and assess them:
      </p>

      <div class="flex flex-col py-5">
        {#each serviceBusinessTypes as items, index}
          <p class="font-FifthHead text-minParaFont py-3">
            {index + 1}. {items.type}
          </p>
          {#each items.features as item, index}
            <p class="font-Paragraph text-miniParaFont py-1">
              ({toRoman(index + 1)}.)
              {item}
            </p>
          {/each}
        {/each}

        <div class="pt-20">
          <div class="gap-4 flex flex-col bg-btnBg p-8">
            <div class="bg-[#ffffbf] p-[2rem] space-y-3">
              <div class="flex items-center gap-4">
                <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
                <p class="font-FourthHead text-minSubHead">Conslusion</p>
              </div>
              <p class="font-Paragraph text-minParaFont">
                Lenders classify service businesses based on asset intensity and
                working capital needs. Pure service firms often face stricter
                scrutiny on cash flow and receivables, while asset-heavy service
                sectors may access higher loan amounts with physical collateral.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  {/if}
  <!-- Fill Business Loan Application Yourself -->
  <div
    class="content-block pt-20 px-16"
    data-title="Fill Business Loan Application Yourself"
  >
    <h2 class="font-FourthHead text-headFont">
      Fill Your Application Yourself <br />
      <span class="text-minSubHead">Ensure Accuracy to Avoid Delays</span>
    </h2>

    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-4 font-Paragraph text-subParaFont">
      When applying for a Business Loan, ensure you personally fill in these
      crucial details. Errors here can lead to funding delays or even rejection.
    </p>

    <div class="flex flex-col gap-[3rem]">
      <div class="flex flex-col gap-[2rem]">
        <ul class="font-Paragraph text-minParaFont">
          <li>1. Business Name (as per registration)</li>
          <li>2. Business PAN and GST Number</li>
          <li>3. Contact Person’s Name and Mobile</li>
          <li>4. Registered Business Address</li>
          <li class="font-FourthHead">
            5. Read all loan terms and declarations carefully before signing
          </li>
        </ul>

        <p class="font-Paragraph text-minParaFont bg-[#ffffbf] p-[1rem]">
          While staff may assist with documentation, these core details should
          be entered by the business owner or authorized signatory to ensure
          full correctness and accountability.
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
                Mistakes in business registration details, PAN, or contact
                information can lead to failed verifications or legal
                mismatches— delaying the loan process or risking rejection.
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
            A logistics firm’s loan was held up when the business name on the
            application didn’t match the one on its PAN records. This triggered
            a verification mismatch and delayed sanctioning by two weeks.
          </p>
        </div>
      </div>

      <div class="gap-4 flex flex-col bg-btnBg p-8">
        <div class="bg-[#ffffbf] p-[2rem] space-y-3">
          <div class="flex items-center gap-4">
            <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
            <p class="font-FourthHead text-minSubHead">Important Tip:</p>
          </div>

          <ul class="font-Paragraph text-minParaFont">
            <li>
              1. Cross-check PAN, GST, and business registration documents.
            </li>
            <li>
              2. Avoid leaving any mandatory fields blank—especially revenue,
              turnover, and bank details.
            </li>
            <li>
              3. Clarify if collateral or guarantor details are needed upfront.
            </li>
            <li>
              4. Review interest rates, processing fees, and repayment terms.
            </li>
            <li>
              5. Request a digital copy of the final application via email for
              your records.
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <!-- Insurance for Business Loans -->
  <div class="">
    <div class="flex flex-col">
      <div
        class="content-block pt-20 px-16"
        data-title="Understand Insurance for Business Loans"
      >
        <h2 class=" font-FourthHead text-headFont">Understand Insurance</h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
        <p class="font-Paragraph text-subParaFont">
          When taking a business loan, banks or NBFCs often suggest purchasing
          an insurance policy along with it. This is not always mandatory. We
          help you understand the benefits, risks, and when it truly makes sense
          for your business and financial stability.
        </p>
        <div class="flex flex-col gap-4 pt-10">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <div class="flex items-center gap-3">
              <img src="/pngs/insurance.png" alt="insurance" class="h-[3rem]" />
              <h3>Why Banks Offer Insurance with Business Loans</h3>
            </div>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>

          <div class="flex flex-col gap-4">
            <p class="font-Paragraph text-minParaFont">
              For business loans, insurance is often positioned as a safety net
              for both borrower and lender:
            </p>
            <ul
              class="list-disc pl-4 space-y-2 font-Paragraph text-minParaFont"
            >
              <li>
                <span class="font-FourthHead">To protect the lender:</span> In case
                of the borrower's death or business disruption, the insurance can
                help recover dues.
              </li>
              <li>
                <span class="font-FourthHead"
                  >To avoid burdening co-applicants or guarantors:</span
                > The insurance ensures the liability doesn’t pass on unfairly.
              </li>
              <li>
                <span class="font-FourthHead"
                  >To improve loan approval chances:</span
                > Some lenders prefer borrowers with coverage as it reduces default
                risk.
              </li>
            </ul>
            <p class="font-Paragraph text-minParaFont">
              However, <span class="font-FourthHead"
                >this doesn't mean you should accept blindly.</span
              > Understanding what the policy covers — and if it aligns with your
              business structure — is key.
            </p>
          </div>
        </div>
      </div>

      <!-- Pros -->
      <div class="flex flex-col gap-4 content-block pt-20 px-16">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <div class="flex items-center gap-3">
            <img src="/pngs/pros.png" alt="pros" class="h-[3.4rem]" />
            <h3>Pros of Taking Insurance from the Same Lender</h3>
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
              <td class="bg-[#ffffbf] p-4 font-FourthHead">Faster Processing</td
              >
              <td class="text-start p-4"
                >Insurance from the same lender speeds up disbursement,
                especially for larger business loans.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Business Continuity Protection</td
              >
              <td class="text-start p-4"
                >The insurance can cover EMI payments in case of temporary
                business shutdowns or accidents.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Simplified Claim Process</td
              >
              <td class="text-start p-4"
                >Lender can directly process claims without external
                coordination.</td
              >
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Cons -->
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
                >Higher Loan Amount</td
              >
              <td class="text-start p-4"
                >The premium gets added to your loan — increasing both EMI and
                total interest.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Unnecessary for Some</td
              >
              <td class="text-start p-4"
                >If your business is asset-backed or already insured, this could
                be a duplication.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Limited Flexibility</td
              >
              <td class="text-start p-4"
                >These plans are not portable or usable beyond the loan period.</td
              >
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Already Insured? -->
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
            <h3>Already Have Business Insurance or Keyman Cover?</h3>
          </div>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>
        <div class="flex flex-col gap-4 font-Paragraph text-minParaFont">
          <p>
            If your business already has keyman insurance, asset insurance, or
            business continuity coverage — you may not need the bank's bundled
            plan.
          </p>
          <div class="bg-[#ffffbf] p-4">
            <p class="font-FourthHead">Example:</p>
            <p>
              Mrs. Mehta’s company had a keyman insurance policy of ₹50 lakhs.
              When she applied for a ₹10 lakh business loan, the bank offered a
              bundled insurance for ₹18,000. She shared her existing policy —
              and the bank waived the new one.
            </p>
          </div>
        </div>
      </div>

      <!-- Third-Party Insurance -->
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
            <h3>Using a Different Insurance Provider?</h3>
          </div>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>
        <div class="font-Paragraph text-minParaFont flex flex-col gap-2">
          <p>You are free to use an external insurance provider. Ensure:</p>
          <ul class="list-disc pl-4">
            <li>Your lender accepts third-party coverage.</li>
            <li>
              Policy clearly states it covers loan liabilities in case of death
              or disability.
            </li>
            <li>Your nominee and co-applicant are aware of the process.</li>
          </ul>
        </div>
      </div>

      <!-- Expert Suggestion -->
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
              <td class="p-2">Scenario</td>
              <td class="p-2">Recommendation</td>
            </tr>
          </thead>
          <tbody class="font-Paragraph text-minParaFont">
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >You have existing business insurance</td
              >
              <td class="text-start p-4"
                >Submit proof and skip the bundled policy.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >No insurance and loan is critical</td
              >
              <td class="text-start p-4"
                >Consider the bundled plan — but review terms and check if
                refundable.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >You want flexibility & better pricing</td
              >
              <td class="text-start p-4"
                >Explore independent business or keyman plans from leading
                insurers.</td
              >
            </tr>
          </tbody>
        </table>
        <p class="font-Paragraph text-minParaFont">
          Still unsure? Book a consult at <a
            class="underline underline-offset-4"
            href="https://digitaldsa.com/appointment"
            >https://digitaldsa.com/appointment</a
          > for personalized advice.
        </p>
      </div>

      <!-- Final Thought -->
      <div class="content-block pt-10 px-16">
        <div
          class="bg-[#ffffbf] p-4 font-Paragraph text-minParaFont flex gap-[2rem] items-start"
        >
          <img src="/pngs/purpose.png" alt="purpose" class="h-[2rem]" />
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-minSubHead">Final Thought</p>
            <p>
              Insurance with a business loan can be useful — but only when it
              adds real value. Don’t pay extra unless it serves a genuine
              risk-management purpose.
            </p>
            <ul class="pl-4 list-disc">
              <li>
                If your business is already insured — you're well covered.
              </li>
              <li>
                If not, a bundled plan can be a safety net — if priced and
                structured well.
              </li>
            </ul>
            <p>Make the decision based on strategy — not pressure.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- Why choose us -->
  <div class="flex flex-col">
    <div
      class="flex flex-col content-block px-16 pt-20"
      data-title="Why choose us"
    >
      <h2 class="font-FourthHead text-headFont">Why Choose Digital DSA ?</h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
      <p class="font-Paragraph text-subParaFont">
        At Digital DSA, we believe that applying for a loan should be easy,
        personal, and stress-free. That’s why we combine powerful digital tools
        with human guidance to help you find the right loan, from the right
        lender, at the right time.
      </p>
      <div
        class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1 py-8"
      ></div>
      <!-- benefits  -->
      <div class="flex flex-col gap-4">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <div class="flex items-center gap-3">
            <img src="/pngs/benefits.png" alt="benefits" class="h-[2.4rem]" />
            <h3>Key Benefits of Choosing Digital DSA</h3>
          </div>
          <div class="w-full h-[2px] bg-btnBg my-4"></div>
        </div>
        <!-- table  -->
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
    </div>

    <!-- limitations  -->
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
      <!-- table  -->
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
        Whether it's your first loan or your fifth, our goal is to simplify the
        process and support you from start to successful closure.
      </p>

      <div class="bg-[#ffffbf] p-[2rem]">
        <p class="font-FourthHead text-subParaFont">
          Because you don’t just need suggestions — you need a partner who
          understands your journey.
        </p>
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
      your business loan application for each applicant or business entity.
    </p>

    <div class="border-y border-btnBg grid grid-cols-6 gap-3">
      <div class="bg-btnBg col-span-1 content-center place-items-center">
        <img src="/icons/apply-pen.svg" alt="" class="h-10" />
      </div>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each Object.keys(businessLoanChecklist) as checkList}
          <div class="flex justify-between items-center">
            <div class="w-[70%]">
              <p class="font-FourthHead text-minParaFont">{checkList} -</p>
              <p class="font-Paragraph text-miniParaFont">
                {businessLoanChecklist[checkList].join(" , ")}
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
        {$applicationData.allApplicantDetails[0]?.title}
        {$applicationData.allApplicantDetails[0]?.fullNameOfApplicant.split(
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
                            $applicationData.allApplicantDetails[0]?.netProfitArray.reduce(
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
  <!--  How Banks/NBFCs Cater to Underreported ITRs: -->
  <div
    class="flex flex-col content-block px-16 pt-20"
    data-title="Bank/NBFC Response to Low ITRs"
  >
    <h2 class="font-FourthHead text-headFont">
      Bank/NBFC Response to Low ITRs <br />
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-4 font-Paragraph text-subParaFont">
      When your ITR shows low profit but your business is healthy, lenders don’t
      always say no. Here’s how financial institutions still approve loans —
      using cash flow visibility over traditional net profit metrics.
    </p>
    <div class="flex flex-col gap-[1.5rem]">
      <div class=" flex flex-col">
        <div class="flex items-center gap-3 pt-10 py-4">
          <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
          <p class="font-FourthHead text-minSubHead">
            1. 🔄 Shift from Profit-Based to Turnover-Based Lending
          </p>
        </div>

        <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
          <li>
            When net profit is low in ITR but turnover is strong, banks use
            gross receipts (sales) to evaluate eligibility.
          </li>
          <li>
            Turnover-based lending model: <br />
            <span class="font-Paragraph">
              Many lenders now offer up to 15–25% of turnover as loan amount,
              even if profit is minimal.
            </span>
          </li>
        </ul>
        <p class="font-Paragraph text-minParaFont mb-4 italic">
          ✅ Example: If your turnover is ₹1 crore, you may still get ₹10–15
          lakh loan, even if net profit is just ₹1–2 lakh in ITR.
        </p>
      </div>
    </div>
    <div class="flex flex-col">
      <div class="flex items-center gap-3 pt-10 py-4">
        <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
        <p class="font-FourthHead text-minSubHead">
          2. 🧾 Use of Bank Statements & GST Over ITRs
        </p>
      </div>

      <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
        <li>
          Lenders look at cash flow from bank statements or GST returns if ITR
          shows low income.
        </li>
        <li>
          Preferred for working capital loans or unsecured business loans.
        </li>
        <li>
          Typical assessment: <br />
          <span class="font-Paragraph">
            Loans may be offered based on average monthly credits or
            GST-declared sales.
          </span>
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont mb-4 italic">
        ✅ Example: Even if ITR shows ₹2 lakh profit, consistent ₹10–12 lakh
        monthly credits can justify ₹10–15 lakh loan.
      </p>
    </div>
  </div>

  <div class="flex flex-col gap-[1.5rem] content-block px-16 pt-20">
    <div class="flex flex-col">
      <div class="flex items-center gap-3 pt-10 py-4">
        <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
        <p class="font-FourthHead text-minSubHead">
          3. 📄 Use of Projected Financials & CA-Certified Declarations
        </p>
      </div>

      <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
        <li>
          When ITRs are outdated or underreported, lenders may accept
          provisional or projected income documents.
        </li>
        <li>
          Often accompanied by CA certificates validating business income or
          expected turnover.
        </li>
        <li>
          Lenders may apply conservative margins on projections to calculate
          eligibility.
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont mb-4 italic">
        ✅ Example: Projected ₹12 lakh annual income can support ₹6–8 lakh loan,
        depending on other factors.
      </p>
    </div>
    <div class="flex flex-col">
      <div class="flex items-center gap-3 pt-10 py-4">
        <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
        <p class="font-FourthHead text-minSubHead">
          4. 🧰 Specialized Loan Products for Low ITR Profiles
        </p>
      </div>

      <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
        <li>
          Some lenders design products specifically for low-documentation cases
          (e.g., MUDRA, PMEGP, micro-business loans).
        </li>
        <li>
          These rely more on business vintage, cash handling, and alternate
          scores.
        </li>
        <li>
          May include higher interest rates or smaller ticket sizes, but offer
          quicker approvals.
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont mb-4 italic">
        ✅ Example: ₹3–5 lakh loan can be availed even without strong ITRs, if
        business runs for 2+ years and has steady sales.
      </p>
    </div>
    <div class="pt-10 space-y-5">
      <p class="font-FourthHead text-minSubHead flex items-center gap-2">
        5. 📈 Surrogate and Alternate Lending Models
      </p>

      <table class="font-FourthHead text-minParaFont w-full">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Alternative Data</th>
            <th class="p-2">Used by Lenders To</th>
          </tr>
        </thead>
        <tbody class="">
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">POS/Swipe Machine Sales </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Estimate monthly business revenue</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12"
              >E-commerce Seller History
            </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Evaluate online sales (Amazon, Flipkart sellers)</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Utility Bill Consistency </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Assess operational stability</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">GSTR + Bank Credits </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Triangulate sales and cash inflows
            </td>
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Udyam/MSME Registration </td>
            <td class=" font-Paragraph px-4 h-12 py-4"
              >Establish legitimacy + segment eligibility</td
            >
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <div class="flex flex-col gap-[1.5rem] content-block px-16 pt-20">
    <div class="flex flex-col">
      <div class="flex items-center gap-3 pt-10 py-4">
        <img src="/icons/oneFineDay.svg" alt="icons-oneFineDay" class="h-8" />
        <p class="font-FourthHead text-minSubHead">
          6. 🧑‍🤝‍🧑 Add-on Collateral or Co-Applicants to Boost Approval Chances
        </p>
      </div>

      <ul class="space-y-3 font-Paragraph text-minParaFont mb-4">
        <li>
          If income documents are weak, adding a guarantor, co-applicant, or
          asset-backed collateral improves lender comfort.
        </li>
        <li>
          Collateral could be property, fixed deposits, or even gold (depending
          on lender’s policies).
        </li>
        <li>
          Co-applicants with stronger ITRs or salaried income increase combined
          eligibility.
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont mb-4 italic">
        ✅ Example: A spouse with ₹5L salary or FD of ₹3L can support your ₹10L
        loan application.
      </p>
    </div>
    <div class="p-[2rem] bg-[#ffffbf] space-y-5">
      <h3 class="font-FourthHead text-minSubHead flex items-center gap-2">
        🔍 Real Credit Officer View
      </h3>
      <p class="font-Paragraph text-minParaFont">
        “Weak ITR alone doesn’t mean rejection. If the cash flow is visible in
        GST or banking, we’re okay to fund — but we may offer smaller limits, or
        add conditions like shorter tenure, higher ROI, or additional
        documentation.”
      </p>
    </div>
    <div class=" space-y-5">
      <p class="font-FourthHead text-minSubHead flex items-center gap-2">
        Summary
      </p>

      <table class="font-FourthHead text-minParaFont w-full">
        <thead class="bg-btnBg">
          <tr>
            <th class="p-2">Challenge</th>
            <th class="p-2">Bank/NBFC Response</th>
          </tr>
        </thead>
        <tbody class="">
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Low Net Profit in ITR </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Switch to turnover-based or adjusted-profit models</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Aggressive Tax Saving </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Focus on GST, banking, or surrogate metrics</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">High Sales, Low ITR </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Use credit inflows and GSTR as supporting documentation</td
            >
          </tr>
          <tr class="bg-white border-t border-btnBg text-minParaFont">
            <td class="font-FourthHead px-3 h-12">Informal Income Sources </td>
            <td class=" font-Paragraph px-4 h-12 py-4">
              Offer secured or alternate structured lending
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <!-- Insider Loan Advice  -->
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

  <!-- Acceptable Reasons for Business Loss -->
  <div
    class="content-block bg-btnBg h-auto min-h-[1123px]"
    data-title="Acceptable Reasons for Business Loss"
  >
    <div class="px-16 pt-10 space-y-4">
      <div>
        <h2 class="font-FourthHead text-mobHeadFont">
          Acceptable Reasons for Business Loss
        </h2>
        <div class="w-full h-1 bg-black my-4"></div>
      </div>

      <div class="w-full flex flex-col gap-1">
        <h3 class="font-Paragraph text-subParaFont">
          Here are simplified, non-alarming, and commonly accepted reasons for
          business losses:
          <br /><br />
        </h3>

        <div class="w-full h-[1px] bg-black"></div>
      </div>

      <div class="">
        {#each reasonsForLoss as item, index}
          <div class="w-full flex flex-col gap-[0.75rem]">
            <div class="flex justify-between items-center">
              <div class="flex gap-3 items-center py-[0.5rem] w-[90%]">
                <div class="flex flex-col gap-2">
                  <h3 class="font-FifthHead text-miniSubHead">{item.title}</h3>
                  <p class="font-Paragraph text-minParaFont">
                    {item.explanation}
                  </p>
                  <p class="font-Paragraph text-leastMiniFont">
                    <span class="italic">Why it works : </span>
                    {item.whyItWorks}
                  </p>
                </div>
              </div>
              <input type="checkbox" class="scale-150" />
            </div>

            {#if reasonsForLoss.length - 1 > index}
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
          please select the closest match from the options provided. Lenders typically
          approve business loans only for legitimate business purposes, and selecting
          an unrelated reason may lead to application rejection.
        </p>
      </div>
    </div>
  </div>
  <!-- Avoid  These Reasons in front of bank-->
  <div class="flex flex-col">
    <div
      class="content-block pt-10 px-16"
      data-title="Justifiable Loss Causes for Loans"
    >
      <h2 class=" font-FourthHead text-headFont">
        Avoid These Reasons <br />
        <span class="text-minSubHead">(Unless Strongly Justified)</span>
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
      <p class="font-Paragraph text-subParaFont">
        Here’s a detailed explanation of each "risky reason for business loss"
        with realistic examples of how they can negatively affect a loan
        application, why banks avoid them, and what they interpret from such
        disclosures:
      </p>
      <div class="flex flex-col gap-4 pt-5">
        <div>
          {#each riskFactors as item, index}
            <div class="w-full flex flex-col gap-[0.75rem]">
              <div class="flex gap-3 items-center py-[0.5rem] w-[90%]">
                <div class="flex flex-col gap-4">
                  <div class="flex flex-col gap-2">
                    <h3 class="font-FifthHead text-miniSubHead">
                      {index + 1}. {item.title}
                    </h3>
                    <p class="font-Paragraph text-minParaFont">
                      {item.impactOnLoanApplication}
                    </p>
                  </div>

                  <p class="font-Paragraph text-leastMiniFont">
                    <span class="font-FifthHead">
                      How Banks Interpret It :
                    </span>
                    {item.howBanksInterpretIt}
                  </p>
                </div>
              </div>

              {#if riskFactors.length - 1 > index}
                <div class="w-full h-[0.8px] bg-black"></div>
              {/if}
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <!-- sudden profit growth-->
  <div class="flex flex-col">
    <div
      class="content-block pt-10 px-16"
      data-title="Justifiable Loss Causes for Loans"
    >
      <h2 class=" font-FourthHead text-headFont">
        Sudden Profit Growth <br />
        <span class="text-minSubHead">Causes & Bank Concerns</span>
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
      <p class="font-Paragraph text-subParaFont">
        Sudden or sharp growth in profits is often viewed with both optimism and
        caution by banks and financial institutions when considering loan
        applications. While growth is a positive indicator, unexplained or
        one-off surges in profitability can raise concerns about sustainability
        and risk. This article discusses common reasons behind sudden profit
        growth, why banks may be skeptical, and how to frame these reasons
        effectively.
      </p>
    </div>
    {#each profitAnalysisCases as item, index}
      <div class="content-block px-16 pt-10 flex flex-col gap-3">
        <h2 class="font-FifthHead text-miniSubHead">
          {index + 1}. {item.title}
        </h2>
        <p class="font-Paragraph text-minParaFont">
          <span class="font-FifthHead">Why It Causes Concern: </span>
          {item.concern}
        </p>
        <p class="font-Paragraph text-minParaFont">
          <span class="font-FifthHead">Example:</span>
          {item.example}
        </p>
        <p class="font-Paragraph text-minParaFont">
          <span class="font-FifthHead">How Banks View It:</span>
          {item.bankView}
        </p>
        <div class="space-y-2">
          <p class="font-FifthHead text-minParaFont">
            How to Present It Positively:
          </p>
          <ul>
            {#each item.positivePresentation as tip, index}
              <li class="font-Paragraph text-minParaFont">
                {index + 1}. {tip}
              </li>
            {/each}
          </ul>
        </div>

        <p class="font-Paragraph text-minParaFont">
          <span class="font-FifthHead">Sample Explanation:</span>
          {item.sampleExplanation}
        </p>
      </div>
    {/each}
  </div>
  <!-- Business Type & Loan Eligibility-->
  <div class="flex flex-col">
    <div
      class="content-block pt-10 px-16"
      data-title=" Business Type & Loan Eligibility"
    >
      <h2 class=" font-FourthHead text-headFont">
        Business Type & Loan Eligibility <br />
        <span class="text-minSubHead"> When Based on Turnover (India)</span>
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
      <p class="font-Paragraph text-subParaFont">
        When banks assess loan eligibility based on turnover, the business type
        significantly influences the loan amount due to differences in
        operational costs, cash flow cycles, and risk profiles. In India,
        lenders typically apply the following percentage benchmarks to annual
        turnover when determining loan eligibility:
      </p>
      {#each loanEligibilityByBusinessType as item, index}
        <div class=" pt-10 flex flex-col gap-3">
          <h2 class="font-FifthHead text-miniSubHead">
            {index + 1}. {item.type}:
            <span class="font-Paragraph">{item.eligibilityPercent} </span>
          </h2>

          <p class="font-Paragraph text-minParaFont">
            {item.reasoning}
          </p>
        </div>
      {/each}

      <div class="pt-20">
        <div class="gap-4 flex flex-col bg-btnBg p-8">
          <div class="bg-[#ffffbf] p-[2rem] space-y-3">
            <div class="flex items-center gap-4">
              <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
              <p class="font-FourthHead text-minSubHead">Conslusion</p>
            </div>
            <p class="font-Paragraph text-minParaFont">
              Banks adjust loan eligibility percentages based on business type
              to mitigate sector-specific risks and operational differences.
              Manufacturing firms often qualify for a higher loan amount
              relative to turnover than services or retail. Understanding these
              nuances helps businesses prepare better financing applications.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- Importance of Stock Information in Manufacturing -->
  {#if $applicationData.businessType == "Manufacturing"}
    <div
      class="content-block px-16 pt-20"
      data-title=" Importance of Stock Information in Manufacturing"
    >
      <div class="mb-10">
        <h2 class="font-FourthHead text-mobHeadFont">
          Importance of Stock Information in Manufacturing
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <p class="mb-10 font-Paragraph text-subParaFont">
        Stock (inventory) information plays a critical role when manufacturers
        seek loans, especially for secured lending:
      </p>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each stockImportanceInLoans as item, index}
          <div class="">
            <p class="font-FourthHead text-minParaFont">
              {index + 1}. {item.title}
            </p>
            <p class="font-Paragraph text-miniParaFont">
              {item.description}
            </p>
          </div>
        {/each}
      </div>

      <div class="p-[2rem] bg-[#ffffbf] mt-20">
        <p class="font-Paragraph text-minParaFont">
          For unsecured loans, while stock is not pledged as collateral, lenders
          still assess inventory levels as an indicator of operational
          efficiency and repayment capacity. Notably, businesses with healthy
          stock levels often qualify for lower interest rates, as they represent
          reduced credit risk.
        </p>
      </div>
    </div>

    <!-- Manufacturing Business Without Stock -->
    <div
      class="content-block px-16 pt-20"
      data-title=" Importance of Stock Information in Manufacturing"
    >
      <div class="mb-10">
        <h2 class="font-FourthHead text-mobHeadFont">
          Classification of Manufacturing Business <br />
          <span class="text-minSubHead"> Without Stock (Job Work Type)</span>
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <p class="mb-10 font-Paragraph text-subParaFont">
        In some cases, a manufacturing business may operate without holding
        inventory — typical in job work or contract manufacturing, where the
        business processes materials supplied by clients:
      </p>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each nonStockManufacturingInsights as item, index}
          <div class="">
            <p class="font-FourthHead text-minParaFont">
              {index + 1}. {item.point}
            </p>
            <p class="font-Paragraph text-miniParaFont">
              {item.description}
            </p>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!--  Importance of Stock Information in Service Industry -->
  {#if $applicationData.businessType == "Service industry"}
    <div
      class="content-block px-16 pt-20"
      data-title=" Stock Information in Service Business"
    >
      <div class="mb-10">
        <h2 class="font-FourthHead text-mobHeadFont">
          Importance of Stock Information in Service Industry <br />
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <p class="mb-10 font-Paragraph text-subParaFont">
        Unlike manufacturing, the service industry generally does not hold
        physical stock or inventory. However, certain elements akin to “stock”
        are still considered important by lenders in assessing loans:
      </p>

      <div class="flex flex-col py-5">
        {#each serviceBusinessFinancialAssessment as items, index}
          <p class="font-FifthHead text-minParaFont py-2">
            {index + 1}. {items.title}
          </p>
          {#each items.points as item, index}
            <p class="font-Paragraph text-miniParaFont py-1">
              <span class="font-FifthHead">({toRoman(index + 1)}).</span>
              {item}
            </p>
          {/each}
        {/each}

        <div class="pt-20">
          <div class="gap-4 flex flex-col bg-btnBg p-8">
            <div class="bg-[#ffffbf] p-[2rem] space-y-3">
              <div class="flex items-center gap-4">
                <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
                <p class="font-FourthHead text-minSubHead">Conslusion</p>
              </div>
              <p class="font-Paragraph text-minParaFont">
                Stock is typically non-existent in service businesses, but
                receivables and intangible assets play a crucial role in credit
                assessments. Proper management of these assets can improve loan
                eligibility and terms.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!--  Classification of Service Businesses -->
    <div
      class="content-block px-16 pt-20"
      data-title=" Loan Eligibility in Service Industry"
    >
      <div class="mb-10">
        <h2 class="font-FourthHead text-mobHeadFont">
          Classification of Service Businesses <br />
          <span class="text-minSubHead"
            >Based on Working Capital Requirements</span
          >
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <p class="mb-10 font-Paragraph text-subParaFont">
        Service businesses can vary widely in their operational models and
        working capital needs, influencing how lenders classify and assess them:
      </p>

      <div class="flex flex-col py-5">
        {#each serviceBusinessTypes as items, index}
          <p class="font-FifthHead text-minParaFont py-3">
            {index + 1}. {items.type}
          </p>
          {#each items.features as item, index}
            <p class="font-Paragraph text-miniParaFont py-1">
              ({toRoman(index + 1)}.)
              {item}
            </p>
          {/each}
        {/each}

        <div class="pt-20">
          <div class="gap-4 flex flex-col bg-btnBg p-8">
            <div class="bg-[#ffffbf] p-[2rem] space-y-3">
              <div class="flex items-center gap-4">
                <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
                <p class="font-FourthHead text-minSubHead">Conslusion</p>
              </div>
              <p class="font-Paragraph text-minParaFont">
                Lenders classify service businesses based on asset intensity and
                working capital needs. Pure service firms often face stricter
                scrutiny on cash flow and receivables, while asset-heavy service
                sectors may access higher loan amounts with physical collateral.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  {/if}
  <!-- Fill Business Loan Application Yourself -->
  <div
    class="content-block pt-20 px-16"
    data-title="Fill Business Loan Application Yourself"
  >
    <h2 class="font-FourthHead text-headFont">
      Fill Your Application Yourself <br />
      <span class="text-minSubHead">Ensure Accuracy to Avoid Delays</span>
    </h2>

    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-4 font-Paragraph text-subParaFont">
      When applying for a Business Loan, ensure you personally fill in these
      crucial details. Errors here can lead to funding delays or even rejection.
    </p>

    <div class="flex flex-col gap-[3rem]">
      <div class="flex flex-col gap-[2rem]">
        <ul class="font-Paragraph text-minParaFont">
          <li>1. Business Name (as per registration)</li>
          <li>2. Business PAN and GST Number</li>
          <li>3. Contact Person’s Name and Mobile</li>
          <li>4. Registered Business Address</li>
          <li class="font-FourthHead">
            5. Read all loan terms and declarations carefully before signing
          </li>
        </ul>

        <p class="font-Paragraph text-minParaFont bg-[#ffffbf] p-[1rem]">
          While staff may assist with documentation, these core details should
          be entered by the business owner or authorized signatory to ensure
          full correctness and accountability.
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
                Mistakes in business registration details, PAN, or contact
                information can lead to failed verifications or legal
                mismatches— delaying the loan process or risking rejection.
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
            A logistics firm’s loan was held up when the business name on the
            application didn’t match the one on its PAN records. This triggered
            a verification mismatch and delayed sanctioning by two weeks.
          </p>
        </div>
      </div>

      <div class="gap-4 flex flex-col bg-btnBg p-8">
        <div class="bg-[#ffffbf] p-[2rem] space-y-3">
          <div class="flex items-center gap-4">
            <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
            <p class="font-FourthHead text-minSubHead">Important Tip:</p>
          </div>

          <ul class="font-Paragraph text-minParaFont">
            <li>
              1. Cross-check PAN, GST, and business registration documents.
            </li>
            <li>
              2. Avoid leaving any mandatory fields blank—especially revenue,
              turnover, and bank details.
            </li>
            <li>
              3. Clarify if collateral or guarantor details are needed upfront.
            </li>
            <li>
              4. Review interest rates, processing fees, and repayment terms.
            </li>
            <li>
              5. Request a digital copy of the final application via email for
              your records.
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <!-- Insurance for Business Loans -->
  <div class="">
    <div class="flex flex-col">
      <div
        class="content-block pt-20 px-16"
        data-title="Understand Insurance for Business Loans"
      >
        <h2 class=" font-FourthHead text-headFont">Understand Insurance</h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
        <p class="font-Paragraph text-subParaFont">
          When taking a business loan, banks or NBFCs often suggest purchasing
          an insurance policy along with it. This is not always mandatory. We
          help you understand the benefits, risks, and when it truly makes sense
          for your business and financial stability.
        </p>
        <div class="flex flex-col gap-4 pt-10">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <div class="flex items-center gap-3">
              <img src="/pngs/insurance.png" alt="insurance" class="h-[3rem]" />
              <h3>Why Banks Offer Insurance with Business Loans</h3>
            </div>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>

          <div class="flex flex-col gap-4">
            <p class="font-Paragraph text-minParaFont">
              For business loans, insurance is often positioned as a safety net
              for both borrower and lender:
            </p>
            <ul
              class="list-disc pl-4 space-y-2 font-Paragraph text-minParaFont"
            >
              <li>
                <span class="font-FourthHead">To protect the lender:</span> In case
                of the borrower's death or business disruption, the insurance can
                help recover dues.
              </li>
              <li>
                <span class="font-FourthHead"
                  >To avoid burdening co-applicants or guarantors:</span
                > The insurance ensures the liability doesn’t pass on unfairly.
              </li>
              <li>
                <span class="font-FourthHead"
                  >To improve loan approval chances:</span
                > Some lenders prefer borrowers with coverage as it reduces default
                risk.
              </li>
            </ul>
            <p class="font-Paragraph text-minParaFont">
              However, <span class="font-FourthHead"
                >this doesn't mean you should accept blindly.</span
              > Understanding what the policy covers — and if it aligns with your
              business structure — is key.
            </p>
          </div>
        </div>
      </div>

      <!-- Pros -->
      <div class="flex flex-col gap-4 content-block pt-20 px-16">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <div class="flex items-center gap-3">
            <img src="/pngs/pros.png" alt="pros" class="h-[3.4rem]" />
            <h3>Pros of Taking Insurance from the Same Lender</h3>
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
              <td class="bg-[#ffffbf] p-4 font-FourthHead">Faster Processing</td
              >
              <td class="text-start p-4"
                >Insurance from the same lender speeds up disbursement,
                especially for larger business loans.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Business Continuity Protection</td
              >
              <td class="text-start p-4"
                >The insurance can cover EMI payments in case of temporary
                business shutdowns or accidents.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Simplified Claim Process</td
              >
              <td class="text-start p-4"
                >Lender can directly process claims without external
                coordination.</td
              >
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Cons -->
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
                >Higher Loan Amount</td
              >
              <td class="text-start p-4"
                >The premium gets added to your loan — increasing both EMI and
                total interest.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Unnecessary for Some</td
              >
              <td class="text-start p-4"
                >If your business is asset-backed or already insured, this could
                be a duplication.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >Limited Flexibility</td
              >
              <td class="text-start p-4"
                >These plans are not portable or usable beyond the loan period.</td
              >
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Already Insured? -->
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
            <h3>Already Have Business Insurance or Keyman Cover?</h3>
          </div>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>
        <div class="flex flex-col gap-4 font-Paragraph text-minParaFont">
          <p>
            If your business already has keyman insurance, asset insurance, or
            business continuity coverage — you may not need the bank's bundled
            plan.
          </p>
          <div class="bg-[#ffffbf] p-4">
            <p class="font-FourthHead">Example:</p>
            <p>
              Mrs. Mehta’s company had a keyman insurance policy of ₹50 lakhs.
              When she applied for a ₹10 lakh business loan, the bank offered a
              bundled insurance for ₹18,000. She shared her existing policy —
              and the bank waived the new one.
            </p>
          </div>
        </div>
      </div>

      <!-- Third-Party Insurance -->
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
            <h3>Using a Different Insurance Provider?</h3>
          </div>
          <div class="w-full h-[2px] bg-btnBg"></div>
        </div>
        <div class="font-Paragraph text-minParaFont flex flex-col gap-2">
          <p>You are free to use an external insurance provider. Ensure:</p>
          <ul class="list-disc pl-4">
            <li>Your lender accepts third-party coverage.</li>
            <li>
              Policy clearly states it covers loan liabilities in case of death
              or disability.
            </li>
            <li>Your nominee and co-applicant are aware of the process.</li>
          </ul>
        </div>
      </div>

      <!-- Expert Suggestion -->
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
              <td class="p-2">Scenario</td>
              <td class="p-2">Recommendation</td>
            </tr>
          </thead>
          <tbody class="font-Paragraph text-minParaFont">
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >You have existing business insurance</td
              >
              <td class="text-start p-4"
                >Submit proof and skip the bundled policy.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >No insurance and loan is critical</td
              >
              <td class="text-start p-4"
                >Consider the bundled plan — but review terms and check if
                refundable.</td
              >
            </tr>
            <tr class="border-b border-btnBg">
              <td class="bg-[#ffffbf] p-4 font-FourthHead"
                >You want flexibility & better pricing</td
              >
              <td class="text-start p-4"
                >Explore independent business or keyman plans from leading
                insurers.</td
              >
            </tr>
          </tbody>
        </table>
        <p class="font-Paragraph text-minParaFont">
          Still unsure? Book a consult at <a
            class="underline underline-offset-4"
            href="https://digitaldsa.com/appointment"
            >https://digitaldsa.com/appointment</a
          > for personalized advice.
        </p>
      </div>

      <!-- Final Thought -->
      <div class="content-block pt-10 px-16">
        <div
          class="bg-[#ffffbf] p-4 font-Paragraph text-minParaFont flex gap-[2rem] items-start"
        >
          <img src="/pngs/purpose.png" alt="purpose" class="h-[2rem]" />
          <div class="flex flex-col gap-2">
            <p class="font-FourthHead text-minSubHead">Final Thought</p>
            <p>
              Insurance with a business loan can be useful — but only when it
              adds real value. Don’t pay extra unless it serves a genuine
              risk-management purpose.
            </p>
            <ul class="pl-4 list-disc">
              <li>
                If your business is already insured — you're well covered.
              </li>
              <li>
                If not, a bundled plan can be a safety net — if priced and
                structured well.
              </li>
            </ul>
            <p>Make the decision based on strategy — not pressure.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- Why choose us -->
  <div class="flex flex-col">
    <div
      class="flex flex-col content-block px-16 pt-20"
      data-title="Why choose us"
    >
      <h2 class="font-FourthHead text-headFont">Why Choose Digital DSA ?</h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
      <p class="font-Paragraph text-subParaFont">
        At Digital DSA, we believe that applying for a loan should be easy,
        personal, and stress-free. That’s why we combine powerful digital tools
        with human guidance to help you find the right loan, from the right
        lender, at the right time.
      </p>
      <div
        class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1 py-8"
      ></div>
      <!-- benefits  -->
      <div class="flex flex-col gap-4">
        <div
          class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
        >
          <div class="flex items-center gap-3">
            <img src="/pngs/benefits.png" alt="benefits" class="h-[2.4rem]" />
            <h3>Key Benefits of Choosing Digital DSA</h3>
          </div>
          <div class="w-full h-[2px] bg-btnBg my-4"></div>
        </div>
        <!-- table  -->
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
    </div>

    <!-- limitations  -->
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
      <!-- table  -->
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
        Whether it's your first loan or your fifth, our goal is to simplify the
        process and support you from start to successful closure.
      </p>

      <div class="bg-[#ffffbf] p-[2rem]">
        <p class="font-FourthHead text-subParaFont">
          Because you don’t just need suggestions — you need a partner who
          understands your journey.
        </p>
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
</div>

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
