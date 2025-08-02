<script>
  // import { downloadPDF } from "$lib/actions/downloadPDF";
  import { applicationData, printElem } from "$lib/store/stores";
  import { onMount, tick } from "svelte";

  const PAGE_HEIGHT = 1123; // A4 in px at 96 DPI
  let progress = 0;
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

  // Number to roman value funnction workk up to 39 numerical value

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
          filename: "HomeLoan.pdf",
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

  const comparisonData = [
    {
      feature: "Purpose",
      pl: "Unsecured support for gap funding",
      lap: "Raise loan against owned residential/commercial property",
    },

    {
      feature: "Loan Amount	",
      pl: "₹50K to ₹25 Lakhs",
      lap: "₹5L to ₹5 Cr",
    },
    {
      feature: "Interest Rate	",
      pl: "10% to 24% p.a.",
      lap: "8.5% to 15% p.a.",
    },
    {
      feature: "Tenure",
      pl: "1 to 5 years",
      lap: "3 to 15 years",
    },
    {
      feature: "Eligibility",
      pl: "Based on salary/income	",
      lap: "Based on property value + income",
    },
    {
      feature: "Collateral Needed",
      pl: "No",
      lap: "Yes",
    },
    {
      feature: "Best For",
      pl: "Small gap (₹2L–₹5L), quick disbursal",
      lap: "Larger gap (₹10L+), flexible tenure",
    },
  ];

  const raviComparisonData = [
    {
      feature: "Down Payment",
      amt: "₹10L",
      arranged: "₹4L savings + ₹6L LAP (on his father’s plot)",
    },

    {
      feature: "Registry & Charges",
      amt: "₹2L",
      arranged: "₹2L Personal Loan",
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

  const strategicBenefitDebtConsolidation = [
    {
      icon: "/icons/cibilAnlysis.svg",
      title: " Frees Up Cash Flow",
      heading: " Save ₹26,000/month",
      desc: "Lower monthly repayments free up cash that can be used to build inventory, handle operations, or reinvest in growth.",
    },
    {
      icon: "/icons/credit-score-v-good.svg",
      title: "Improves Credit Score",
      heading: "Better financial discipline ",
      desc: "Timely repayments through a consolidated loan help boost your credit score and reduce financial stress.",
    },
    {
      icon: "/icons/personalLoan.svg",
      title: "Easier Access to Future Funding",
      heading: "Qualify for new loans ",
      desc: "Post-consolidation, your cleaner credit history improves eligibility for term loans, working capital lines, or invoice financing.",
    },
    {
      icon: "/icons/uniqueLink.svg",
      title: "Stronger Financial Books",
      heading: "Investor-ready balance sheets ",
      desc: "Simplified debt structure leads to more transparent, healthier books—ideal for attracting investors or preparing for valuation.",
    },
  ];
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

  const homeLoanChecklist = {
    "KYC Documents of Applicant": [
      "PAN Card (mandatory)",
      "Aadhaar Card (mandatory)",
      "Passport (Optional)",
      "Voter ID / Driving License (Optional)",
    ],
    "Property Documents": [
      "Builder-Buyer Agreement / Allotment Letter",
      "Registered Sale Deed (if resale)",
      "Property Tax Receipt",
      "Encumbrance Certificate",
      "Approved Building Plan",
      "RERA Certificate (if applicable)",
    ],
    "Income Documents (Salaried)": [
      "Last 3 months’ salary slips",
      "Form 16 of last 2 years",
      "6-month bank statement of salary account",
      "Employment Proof (ID/Offer Letter)",
    ],
    "Income Documents (Self-Employed)": [
      "ITR for last 2–3 years",
      "CA-certified P&L Statement / Balance Sheet",
      "GST Returns (last 12 months)",
      "Business Proof (Udyam, Shop Act, etc.)",
    ],
    "Address Proof": [
      "Electricity / Water Bill (not older than 3 months)",
      "Registered Rent Agreement (if rented)",
      "Passport / Aadhaar / Bank Passbook",
    ],
    "Other Required Items": [
      "Passport-size photos (all applicants)",
      "Loan Application Form with Annexure",
      "Foreclosure letter (if transferring from another bank)",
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

  const homeLoanRejectionReasons = [
    {
      icons: "/icons/validDoc.svg",
      altName: "icons-validDoc",
      heading: "Incomplete or Invalid Property Documents",
      description:
        "Missing chain of title, unregistered deeds, or lack of occupancy/completion certificates may result in loan rejection. <br><br> Ensure the property has clear ownership history and approved building plans.",
    },
    {
      icons: "/icons/accessEnergy.svg",
      altName: "icons-accessEnergy",
      heading: "Broken or Missing Sale Deed Chain",
      description:
        "A continuous and unbroken chain of registered sale deeds is necessary. If the sequence of ownership is not legally traceable, the bank may reject the loan due to lack of title clarity.",
    },
    {
      icons: "/icons/apply-pen.svg",
      altName: "icons-apply-pen",
      heading: "Property Not Registered in Seller’s Name",
      description:
        "Banks verify that the seller is the rightful legal owner of the property. If the sale deed is not registered in their name, the application may be declined.",
    },
    {
      icons: "/icons/problem.svg",
      altName: "icons-problem",
      heading: "Missing Signatures of Co-Owners",
      description:
        "If the property has multiple owners, all must sign the agreement and sale deed. Banks will not proceed without all relevant parties' consent.",
    },
    {
      icons: "/icons/no-grnty-approval.svg",
      altName: "icons-no-grnty-approval",
      heading: "Builder or Project Not Approved by Bank",
      description:
        "For under-construction properties, the builder must be on the bank’s approved list. If not, the application could be put on hold or rejected.",
    },
    {
      icons: "/icons/credit-score-fair.svg",
      altName: "icons-credit-score-fair",
      heading: "Low Credit Score",
      description:
        "A poor CIBIL score due to past defaults or delays can significantly reduce your home loan eligibility. Maintain a clean repayment track record.",
    },
    {
      icons: "/icons/monthlyIncome.svg",
      altName: "icons-monthlyIncome",
      heading: "High Fixed Obligations to Income Ratio (FOIR)",
      description:
        "If existing EMIs exceed 50-60% of your income, your repayment capacity appears weak. Lower your liabilities before applying.",
    },
    {
      icons: "/icons/lap.svg",
      altName: "icons-lap",
      heading: "Mismatch Between Income & Bank Activity",
      description:
        "If your ITR, bank statements, and salary/income do not align, banks may suspect under-reporting or instability and reject the loan.",
    },
    {
      icons: "/icons/incorrectAppli.svg",
      altName: "icons-incorrectAppli",
      heading: "Incomplete or Incorrect Loan Application",
      description:
        "Errors in PAN, Aadhaar, income details, or property info may cause delays or outright rejections. Double-check all entries.",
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

  let selectedBank;

  $: selectedBank = $applicationData?.selectedBank?.BankName;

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

  <!-- Need funds In part -->

  <div
    class="content-block px-16 pt-20"
    data-title="No Down Payment? No Problem – Explore These Solutions"
  >
    <h2 class="font-FourthHead text-mobHeadFont">
      Need Funds for Down Payment? <br />
      <span class="text-minSubHead">
        Personal Loan or Loan Against Property (LAP) Might Help</span
      >
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="font-Paragraph text-subParaFont">
      Sometimes, you find your dream home — but your <span
        class="font-FourthHead"
        >savings fall short for the required down payment</span
      >. Don’t worry — if you’re eligible for a home loan but need a bit more,
      <span class="font-FourthHead"> Personal Loan </span>
      or <span class="font-FourthHead"> Loan Against Property (LAP) </span> can bridge
      the gap.
    </p>
    <div class="flex flex-col gap-4 mt-8">
      <div>
        <h3 class="font-FourthHead text- mb-2">What’s the Scenario?</h3>
        <p class="font-paragraph text-minParaFont leading-relaxed mb-2">
          Home loans usually cover <span class="font-FourthHead"
            >up to 75%–90%</span
          > of the property’s value (LTV), depending on:
        </p>
        <ul class="font-paragraph text-minParaFont space-y-2 mb-2">
          <li>1. Your profile & income</li>
          <li>2. Property location and approval status</li>
          <li>3. Builder profile and RERA status</li>
        </ul>
        <p class="font-paragraph text-minParaFont">
          That means <span class="font-FourthHead">
            you’ll need to arrange the remaining 10%–25%</span
          >
          on your own — this is your
          <span class="font-FourthHead">down payment</span>.
        </p>
      </div>
      <!-- <p class="font-FourthHead">Key Features:</p>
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
      </ul> -->
    </div>
    <div class=" flex flex-col gap-2 bg- pt-20">
      <!-- Right Section (Examples and Recommendations) -->
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-1">
          <h3 class="font-FourthHead text-minSubHead">
            Two Practical Solutions
          </h3>
        </div>

        <div id="">
          <table class="font-FourthHead text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Feature</th>
                <th class="p-2">Personal Loan (PL)</th>
                <th class="p-2"> Loan Against Property (LAP)</th>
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
                    >{item.lap}</td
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
          Ravi, a 33-year-old IT employee from Noida, found a newly built flat
          worth ₹50L.
        </p>
        <ul class="font-paragraph text-minParaFont space-y-1">
          <li>
            1. <span class="font-FourthHead">Bank approved ₹40L </span> as Home Loan
            (80% LTV)
          </li>
          <li>
            2. But Ravi had <span class="font-FourthHead">
              only ₹4L savings,
            </span>
            while he needed
            <span class="font-FourthHead">
              ₹10L down payment + ₹2L registration & stamp duty.
            </span>
          </li>
        </ul>

        <div>
          <p class="font-FourthHead text-miniSubHead pt-4">Solution</p>
        </div>

        <div id="" class="">
          <table class="font-FourthHead text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Need</th>
                <th class="p-2">Amount</th>
                <th class="p-2">How He Arranged</th>
              </tr>
            </thead>
            <tbody class="">
              {#each raviComparisonData as item}
                <tr>
                  <td
                    class="font-FourthHead text-minParaFont w-1/4 bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                    >{item.feature}</td
                  >
                  <td
                    class="w-1/3 font-Paragraph text-minParaFont pl-10 h-12 py-2 border-t border-btnBg"
                    >{@html item.amt}</td
                  >
                  <td
                    class=" font-Paragraph text-minParaFont h-12 py-2 border-t border-btnBg pl-8"
                    >{@html item.arranged}</td
                  >
                </tr>
              {/each}
              <!-- Add more rows here -->
            </tbody>
          </table>
          <p class="font-Paragraph text-minParaFont py-4">
            ✔ Home Loan + LAP + PL made it possible — without waiting or losing
            the deal!
          </p>
        </div>

        <div class="space-y-10 pt-4">
          <!-- 🧠 Choose Personal Loan If -->
          <div class="space-y-4">
            <div class="flex gap-2">
              <img
                src="/icons/amberEarn.svg"
                alt="icons-amberEarn"
                class="h-6"
              />
              <h3 class="font-FourthHead text-minSubHead">
                Choose Personal Loan If:
              </h3>
            </div>
            <ul
              class="font-Paragraph text-minParaFont space-y-2 list-disc list-inside"
            >
              <li>You need ₹50K to ₹5L only</li>
              <li>Disbursal needs to be fast</li>
              <li>You don’t have property to pledge</li>
            </ul>
          </div>

          <!--  Choose LAP If -->
          <div class="space-y-4">
            <div class="flex gap-2">
              <img src="/icons/lap.svg" alt="icons-lap" class="h-6" />
              <h3 class="font-FourthHead text-minSubHead">Choose LAP If:</h3>
            </div>
            <ul
              class="font-Paragraph text-minParaFont space-y-2 list-disc list-inside"
            >
              <li>
                You already own a property (even if not the one you’re buying)
              </li>
              <li>Gap is ₹5L–₹50L+</li>
              <li>You want lower interest and longer tenure</li>
            </ul>
          </div>

          <!-- 🟡 Quick Filters -->
          <div class="space-y-4">
            <div class="flex gap-2">
              <img
                src="/icons/accessEnergy.svg"
                alt="icons-accessEnergy"
                class="h-6"
              />
              <h3 class="font-FourthHead text-minSubHead">Quick Filters</h3>
            </div>
            <ul
              class="font-Paragraph text-minParaFont space-y-2 list-disc list-inside"
            >
              <li>
                Shortfall under ₹5L → <span class="font-FourthHead"
                  >Use Personal Loan</span
                >
              </li>
              <li>
                Need ₹10L+ & have property → <span class="font-FourthHead"
                  >Use LAP</span
                >
              </li>
              <li>
                Can’t afford EMI now? → <span class="font-FourthHead"
                  >Use LAP with flexible tenure</span
                >
              </li>
              <li>
                Buying under-construction flat with slow payment → <span
                  class="font-FourthHead">Consider DOD / LAP</span
                >
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="content-block px-16 pt-20" data-subtitle="Real life story DOD">
    <h2 class="font-FourthHead text-mobHeadFont">
      Home Loan Disbursement <br />
      <span class="text-minSubHead"> for Resale Property</span>
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>

    <!-- One-Time Full Disbursement -->
    <div class="space-y-3">
      <div class="flex gap-2 items-center">
        <img
          src="/icons/circle-check.svg"
          alt="icons-circle-check"
          class="h-5"
        />
        <h3 class="font-FourthHead text-minSubHead">
          Most Common: One-Time Full Disbursement
        </h3>
      </div>

      <p class="font-Paragraph text-subParaFont">
        When buying a <span class="font-FourthHead"
          >resale (pre-owned) home</span
        >, banks generally release the
        <span class="font-FourthHead"> entire sanctioned loan amount </span>
        in a single installment to the
        <span class="font-FourthHead"> seller </span>
        , just before or on the day of
        <span class="font-FourthHead"> sale deed registration</span>
      </p>

      <ul class="font-paragraph text-minParaFont space-y-2 mb-2">
        <li>1. All legal verification of the property is completed</li>
        <li>2. Buyer has paid their margin/down payment</li>
        <li>3. Registry date is confirmed</li>
        <li>4. Sale deed is signed or ready</li>
        <li>5. TDS (if applicable) is deducted and paid</li>
      </ul>
    </div>

    <!-- Partial Disbursement -->
    <div class="space-y-3 pt-12">
      <div class="flex gap-2 items-center">
        <img
          src="/icons/circle-check.svg"
          alt="icons-circle-check"
          class="h-5"
        />
        <h3 class="font-FourthHead text-minSubHead">
          Partial Disbursement (Less Common in Resale)
        </h3>
      </div>
      <p class="font-Paragraph text-subParaFont">
        This may happen in specific cases, such as:
      </p>
      <ul class="font-paragraph text-minParaFont space-y-1 mb-2">
        <li>
          <span class="FourthHead"
            >1. Seller’s Existing Loan Needs Closure:</span
          > Bank disburses part of the loan to clear the seller’s dues first.
        </li>
        <li>
          <span class="FourthHead">2. Dispute or Legal Hold:</span> A portion may
          be withheld until conditions are resolved.
        </li>
      </ul>
    </div>

    <!-- Example Table -->

    <div class="space-y-4 pt-10 w-full">
      <h3 class="font-FourthHead text-minSubHead">Example:</h3>

      <table
        class="w-full table-fixed font-Paragraph text-minParaFont border-collapse"
      >
        <tbody class="border border-[#f8f8f8]">
          <tr>
            <td
              class="bg-gray-200 border-b border-black px-3 py-2 font-FourthHead w-[35%]"
              >Total Property Value</td
            >
            <td
              class="text-center border-b border-black px-3 py-2 font-FourthHead w-[65%]"
              >₹60,00,000</td
            >
          </tr>
          <tr>
            <td class="bg-gray-200 border-b border-black px-3 py-2"
              >Home Loan Sanctioned</td
            >
            <td class="text-center border-b border-black px-3 py-2"
              >₹48,00,000</td
            >
          </tr>
          <tr>
            <td class="bg-gray-200 border-b border-black px-3 py-2"
              >Seller Has Existing Loan</td
            >
            <td class="text-center border-b border-black px-3 py-2"
              >₹15,00,000</td
            >
          </tr>
          <tr>
            <td class="bg-gray-200 border-b border-black px-3 py-2"
              >Bank First Pays (Part 1)</td
            >
            <td class="text-center border-b border-black px-3 py-2"
              >₹15,00,000 to seller’s bank to close loan</td
            >
          </tr>
          <tr>
            <td class="bg-gray-200 border-b border-black px-3 py-2"
              >Bank Then Pays (Part 2)</td
            >
            <td class="text-center border-b border-black px-3 py-2"
              >₹33,00,000 to seller after title clear</td
            >
          </tr>
        </tbody>
      </table>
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
      <!-- <p class="font-Paragraph text-subParaFont mb-10">
        {$applicationData.allApplicantDetails[0].creditScore == 0
          ? `${creditAssessmentReportDescription[userReportKey]}`
          : `
        Your Credit Score is ${
          $applicationData.selectedBank.PLcredit.split("/")[1]
        } ${creditAssessmentReportDescription[userReportKey]}`}
      </p> -->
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

  <!-- Be Alert -->
  <div class="content-block pt-20 px-16" data-title="Be Alert">
    <h2 class="font-FourthHead text-headFont">
      <span class="text-dangerColor">Be Alert </span>
      <br />
      <span class="text-minSubHead">
        Reasons Your Home Loan Application May Get Rejected
      </span>
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-10 font-Paragraph text-subParaFont">
      To avoid rejection of your home loan application, please ensure the
      following:
    </p>
    <div class="space-y-20">
      {#each homeLoanRejectionReasons.slice(0, 5) as item, index}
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
      {#each homeLoanRejectionReasons.slice(5) as item, index}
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

  <!-- Required Document Section for Home Loan -->
  <div
    class="content-block px-16 pt-20"
    data-title="Home Loan Document Checklist"
  >
    <div class="mb-10">
      <h2 class="font-FourthHead text-mobHeadFont">
        Let’s Get Your Documents Ready, Smoothly and Stress-Free
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
    </div>

    <p class="mb-10 font-Paragraph text-subParaFont">
      Prepare 3 sets of these self-attested documents. It will help speed up
      your home loan application for all applicants.
    </p>

    <div class="border-y border-btnBg grid grid-cols-6 gap-3">
      <div class="bg-btnBg col-span-1 content-center place-items-center">
        <img src="/icons/apply-pen.svg" alt="Documents" class="h-10" />
      </div>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each Object.keys(homeLoanChecklist) as category}
          <div class="flex justify-between items-center">
            <div class="w-[70%]">
              <p class="font-FourthHead text-minParaFont">{category}</p>
              <p class="font-Paragraph text-miniParaFont">
                {homeLoanChecklist[category].join(" , ")}
              </p>
            </div>
            <input type="checkbox" />
          </div>
        {/each}
      </div>
    </div>

    <div class="p-[2rem] bg-[#ffffbf] mt-20">
      <p class="font-FourthHead text-minParaFont">
        Need help with your documents? Book a free consultation. <br />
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
                          {$applicationData.propertyCityName}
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

                        <p class="font-FourthHead text-minParaFont">
                          ₹ {roundnum(
                            $applicationData.allApplicantDetails[0]
                              .monthlyIncome,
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
                            $applicationData.allApplicantDetails[0].grossIncome,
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
                              $applicationData.selectedBank.TotalEMI,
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
                            $applicationData.selectedBank.TotalPayble ||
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
      <div class=" px-16 pt-16">
        <h2 class="font-FourthHead text-mobHeadFont">
          Most sensitive parts of the entire process <br />
          <span class="text-minSubHead">From Application to Approval</span>
          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>

        <div class=" ">
          <div class="space-y-6 pt-10">
            <div class="space-y-2">
              <p class="font-FourthHead text-minSubHead">
                1. Title & Legal Due Diligence
              </p>

              <p class="font-Paragraph text-minParaFont mb-4">
                <span class="font-FourthHead"> Why It’s Sensitive:</span> The entire
                transaction is void if the seller doesn’t have clear and marketable
                title. Any litigation, encumbrance, or missing approvals could delay
                or invalidate the sale.
              </p>
            </div>

            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Real Risk: <br />
                <span class="font-Paragraph">
                  A buyer finalizes a property, only to discover later that the
                  builder never received Occupancy Certificate from the
                  municipal authority — making it illegal to occupy.
                </span>
              </li>
              <li>
                Safeguards: <br />
                <span class="font-Paragraph">
                  Always perform a Title Search Report (TSR) via a property
                  lawyer.
                </span>
              </li>
              <li>
                Must-Have Documents: <br />
                <span class="font-Paragraph">
                  • Encumbrance Certificate (EC) – at least last 30 years <br />
                  • Mutation/Khata Certificate <br />
                  • Sanctioned Plan & OC/CC <br />
                  • Society/Builder No Dues Certificate <br />
                  • Legal heir declarations (if inherited/jointly held property)
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div class="space-y-6 pt-10">
          <div class="space-y-2">
            <p class="font-FourthHead text-minSubHead">
              2. Loan Valuation & Sanction by Buyer’s Bank
            </p>

            <p class="font-Paragraph text-minParaFont mb-4">
              <span class="font-FourthHead"> Why It’s Sensitive:</span> If Bank B
              (buyer’s bank) undervalues the property, your sanctioned loan might
              fall short.
            </p>
          </div>

          <ul class="space-y-3 font-FourthHead text-minParaFont">
            <li>
              Real Risk: <br />
              <span class="font-Paragraph">
                Property is sold for ₹90L, but Bank B values it at ₹75L —
                sanctioning only ₹60L. The buyer must now arrange ₹30L upfront
                instead of ₹15L.
              </span>
            </li>
            <li>
              Safeguards: <br />
              <span class=" font-Paragraph">
                Pre-validate valuation with multiple banks before finalizing the
                loan.
              </span>
            </li>
            <li>
              Tips: <br />
              <span class="font-Paragraph">
                • Get a pre-approval and share property details early. <br />
                • Keep buffer funds ready for margin amount and registration charges.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div class=" px-16 pt-10 space-y-6">
        <div class=" space-y-2">
          <p class="font-FourthHead text-minSubHead">
            3. Seller Loan Closure Timing
          </p>

          <p class="font-Paragraph text-minParaFont mb-4">
            <span class="font-FourthHead"> Why It’s Sensitive:</span> Foreclosure
            letters are time-sensitive. Interest accrues daily. If closure doesn’t
            happen on time, the outstanding changes — invalidating prior agreements
            and disbursal schedules.
          </p>
        </div>

        <ul class="space-y-3 font-FourthHead text-minParaFont">
          <li>
            Real Risk: <br />
            <span class="font-Paragraph">
              Buyer’s bank disburses ₹28L based on a 3-day-old foreclosure
              letter. By the time it reaches the seller’s bank, interest has
              accrued ₹12,000. The seller’s bank refuses closure unless the
              extra amount is paid, delaying registration.
            </span>
          </li>
          <li>
            Safeguards: <br />
            <span class="font-Paragraph">
              Confirm validity of the foreclosure letter and complete disbursal
              within that window. Keep a buffer amount ready to handle
              last-minute interest changes.
            </span>
          </li>
          <li>
            Tips: <br />
            <span class="font-Paragraph">
              • Close the seller’s loan immediately after buyer's bank releases
              funds. <br />
              • Coordinate closely with both banks to ensure same-day transaction
              if possible.
            </span>
          </li>
        </ul>
      </div>

      <div class=" px-16 pt-20 space-y-6">
        <div class="flex flex-col">
          <p class="font-FourthHead text-minSubHead">
            4. Property Document Handover Risk
          </p>

          <p class="font-Paragraph text-minParaFont mb-4">
            <span class="font-FourthHead"> Why It’s Sensitive:</span> After the seller’s
            loan is paid off, the original property documents must reach the buyer’s
            bank. If routed through the seller, delays or disputes may occur.
          </p>

          <ul class="space-y-3 font-FourthHead text-minParaFont">
            <li>
              Real Risk: <br />
              <span class="font-Paragraph">
                Seller receives original documents from their bank and withholds
                them from the buyer’s bank, possibly demanding pending funds or
                creating legal delays.
              </span>
            </li>
            <li>
              Safeguards: <br />
              <span class=" font-Paragraph">
                Sign a tri-party document custody agreement. Route original
                documents directly from seller’s bank to buyer’s bank. Avoid
                giving seller custody at any stage.
              </span>
            </li>
            <li>
              Tips: <br />
              <span class="font-Paragraph">
                • Ask for a written confirmation from seller’s bank about who
                will receive the documents. <br />
                • Consider having buyer and seller jointly visit the bank for handover
                if required.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div class=" px-16 py-20 space-y-6">
        <div class="space-y-2">
          <p class="font-FourthHead text-minSubHead">
            5. Sale Deed Registration Timing
          </p>

          <p class="font-Paragraph text-minParaFont mb-4">
            <span class="font-FourthHead"> Why It’s Sensitive:</span> Final legal
            ownership is transferred only upon registration. If this is delayed after
            disbursement, there’s a legal risk for both buyer and lender.
          </p>
        </div>

        <ul class="space-y-3 font-FourthHead text-minParaFont">
          <li>
            Real Risk: <br />
            <span class="font-Paragraph">
              Registration date is missed due to a weekend or public holiday.
              The foreclosure letter expires, or the seller's dues increase,
              disrupting the whole plan.
            </span>
          </li>
          <li>
            Safeguards: <br />
            <span class=" font-Paragraph">
              Plan registration within 1–2 working days of disbursal. Avoid
              weekends and holidays. Have backups ready for last-minute interest
              or penalty differences.
            </span>
          </li>
          <li>
            Tips: <br />
            <span class="font-Paragraph">
              • Pre-book your registration slot. <br />
              • Cross-verify sale deed draft and all parties' ID/address proofs.
            </span>
          </li>
        </ul>
      </div>

      <div class=" px-16 pt-20 space-y-6">
        <div class="space-y-2">
          <p class="font-FourthHead text-minSubHead">
            6. Final Payment & Possession Handling
          </p>

          <p class="font-Paragraph text-minParaFont mb-4">
            <span class="font-FourthHead"> Why It’s Sensitive:</span> Sellers often
            demand the final payment before handing over possession, which may leave
            buyers exposed if the seller delays vacating.
          </p>
        </div>

        <ul class="space-y-3 font-FourthHead text-minParaFont">
          <li>
            Real Risk: <br />
            <span class="font-Paragraph">
              Buyer pays the last ₹5L post-registration. Seller refuses to
              vacate for 30 days citing personal issues. No clause protects
              buyer’s timeline.
            </span>
          </li>
          <li>
            Safeguards: <br />
            <span class=" font-Paragraph">
              Include a possession timeline clause in the sale deed. Release
              final payment only upon vacant possession and key handover.
            </span>
          </li>
          <li>
            Tips: <br />
            <span class="font-Paragraph">
              • Use escrow or post-dated cheque for balance amount. <br />
              • Add daily penalty clause in the possession delay clause.
            </span>
          </li>
        </ul>
      </div>

      <div class=" px-16 pt-20 space-y-6">
        <div class="space-y-2">
          <p class="font-FourthHead text-minSubHead">
            7. Post-Registration Transfers
          </p>

          <p class="font-Paragraph text-minParaFont mb-4">
            <span class="font-FourthHead"> Why It’s Sensitive:</span> After sale
            deed registration, the buyer must update ownership with government and
            utility records. Missing this step creates future legal, tax, and service
            access issues.
          </p>
        </div>

        <ul class="space-y-3 font-FourthHead text-minParaFont">
          <li>
            Real Risk: <br />
            <span class="font-Paragraph">
              Property tax bills and society notices still go to the seller
              months after sale. The buyer cannot apply for renovation or
              services in their name.
            </span>
          </li>
          <li>
            Safeguards: <br />
            <span class="font-Paragraph">
              Apply for mutation (name transfer) with municipal authority.
              Submit sale deed to society, electricity board, and water
              department immediately.
            </span>
          </li>
          <li>
            Tips: <br />
            <span class="font-Paragraph">
              • Collect all transfer receipts. <br />
              • Track updates to property tax and municipal records within 30 days.
            </span>
          </li>
        </ul>
      </div>

      <div class=" px-16">
        <div class="space-y-4 pt-14">
          <h3 class="font-FourthHead text-minSubHead">
            💡 Summary of Most Sensitive Stages
          </h3>
          <table class="font-FourthHead text-minParaFont w-full">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Stage</th>
                <th class="p-2 text-left">Why It's Sensitive</th>
                <th class="p-2 text-left">Key Safeguard</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg">
                  Title & Legal Due Diligence
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Transaction void if title is unclear; approvals or EC missing.
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Full title search, EC, OC/CC, legal verification.
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg">
                  Loan Valuation & Sanction
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Undervaluation can reduce sanctioned loan amount.
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Pre-validate across banks, keep buffer for margin gap.
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg">
                  Seller Loan Closure Timing
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Foreclosure letter may expire; interest keeps adding.
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Pay promptly, track interest delta, use same-day transfer.
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg">
                  Property Document Handover
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Risk if seller delays/misuses original docs.
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Direct transfer to buyer’s bank via tri-party custody
                  agreement.
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg">
                  Sale Deed Registration
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Legal transfer not complete until registered.
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Book slot in advance; avoid holidays; verify deed draft.
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg">
                  Final Payment & Possession
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Seller may delay vacating after receiving final money.
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Link payment to key handover, include penalty clause.
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg">
                  Post-Registration Updates
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Utility/tax/society still in seller’s name.
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Apply for mutation, society update, and bill transfers
                  immediately.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
{#if $applicationData.purchaseType == "Resale"}
     <div class="content-block px-16 space-y-4 pt-14">
        <h2 class="font-FourthHead text-mobHeadFont">
          Buying a Resale Property <br />
          <span class="text-minSubHead"
            >With Seller’s Loan Closure via Buyer’s Bank</span
          >
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>

        <p class="font-Paragraph text-minParaFont">
          In resale transactions where the <strong
            >seller has an ongoing home loan (with Bank A)</strong
          >
          and the
          <strong>buyer is taking a loan from another bank (Bank B)</strong>,
          inter-bank coordination is required to ensure a smooth and legal
          property transfer.
        </p>
        <ul class="list-disc pl-5 font-Paragraph text-minParaFont">
          <li>Buyer’s bank (B) pays off the seller’s loan at Bank A.</li>
          <li>Bank A releases original documents to Bank B.</li>
          <li>
            Ownership is transferred and a new loan is created in the buyer’s
            name.
          </li>
        </ul>
        <div class=" pt-10 flex bg-gray-100 px-2 rounded-md">
          <div class=" space-y-2">
            <p class="font-FourthHead text-minSubHead">
              1. Legal & Financial Due Diligence
            </p>
            <p class="font-Paragraph text-minParaFont mb-4">
              <strong>Why It’s Sensitive:</strong> A weak title or missing approvals
              (like OC/EC) can invalidate the entire transaction.
            </p>
            <div class="flex items-center gap-2">
              <ul class="space-y-3 font-FourthHead text-minParaFont">
                <li>
                  Real Risk: <br />
                  <span class="font-Paragraph">
                    Ravi skips a legal review. Later, the bank finds that the
                    Occupancy Certificate is missing. Registration halts.
                  </span>
                </li>
                <li>
                  Safeguards: <br />
                  <span class=" font-Paragraph">
                    Hire a lawyer. Verify OC, EC, NOC, Sanctioned Plan, and get
                    a foreclosure letter from the seller’s bank.
                  </span>
                </li>
              </ul>
              <img
                src="/homeLoanPdf/legalDiligence.png"
                alt=""
                class=" w-1/4"
              />
            </div>
          </div>
        </div>
        <div class=" pt-10 bg-gray-100 px-2 rounded-md">
          <div class="space-y-2">
            <p class="font-FourthHead text-minSubHead">
              2. Loan Valuation & Sanction by Buyer’s Bank
            </p>
            <p class="font-Paragraph text-minParaFont mb-4">
              <strong>Why It’s Sensitive:</strong> Under-valuation by Bank B can
              lead to lower loan sanctions and fund gaps.
            </p>
            <div class="flex items-center gap-2">
              <img src="/homeLoanPdf/loanValuation.png" alt="" class=" w-1/4" />
              <ul class="space-y-3 font-FourthHead text-minParaFont">
                <li>
                  Real Risk: <br />
                  <span class="font-Paragraph">
                    Meena agrees to buy at ₹80L. Bank B values it at ₹70L and
                    sanctions ₹56L. She must now arrange ₹24L herself.
                  </span>
                </li>
                <li>
                  Safeguards: <br />
                  <span class=" font-Paragraph">
                    Compare valuations from multiple banks. Keep additional
                    funds ready for margin shortfall.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div class="content-block px-16 space-y-4 pt-14">
        <div class="py-10 bg-gray-100 px-2 rounded-md">
          <p class="font-FourthHead text-minSubHead">
            3. Inter-Bank Coordination for Loan Closure
          </p>
          <p class="font-Paragraph text-minParaFont mb-4">
            <strong>Why It’s Sensitive:</strong> Misalignment between banks can delay
            document release and registration.
          </p>
          <div class="flex items-center gap-2">
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Real Risk: <br />
                <span class="font-Paragraph">
                  Axis Bank delays confirming loan closure from HDFC. Document
                  release is held up for 10 days.
                </span>
              </li>
              <li>
                Safeguards: <br />
                <span class=" font-Paragraph">
                  Get written timelines and ensure all coordination is
                  email-tracked between buyer, seller, and both banks.
                </span>
              </li>
            </ul>
            <img
              src="/homeLoanPdf/bankInterConnection.png"
              alt=""
              class=" w-1/4"
            />
          </div>
        </div>

        <div class="py-10 bg-gray-100 px-2 rounded-md space-y-2">
          <p class="font-FourthHead text-minSubHead">
            4. Disbursement & Document Handover
          </p>
          <p class="font-Paragraph text-minParaFont mb-4">
            <strong>Why It’s Sensitive:</strong> If the seller retains original documents,
            it can legally stall the deal.
          </p>
          <div class="flex items-center gap-2">
            <img
              src="/homeLoanPdf/documentHandover.png"
              alt=""
              class=" w-1/4"
            />
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Real Risk: <br />
                <span class="font-Paragraph">
                  Seller refuses to pass documents to Bank B until margin amount
                  is paid — delaying registration.
                </span>
              </li>
              <li>
                Safeguards: <br />
                <span class=" font-Paragraph">
                  Use a document custody agreement and ensure papers are handed
                  directly to buyer’s bank.
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div class="py-10 bg-gray-100 px-2 rounded-md space-y-2">
          <p class="font-FourthHead text-minSubHead">
            5. Final Payment & Sale Deed Registration
          </p>
          <p class="font-Paragraph text-minParaFont mb-4">
            <strong>Why It’s Sensitive:</strong> Delay in registration can cause
            foreclosure terms to lapse and invite legal risks.
          </p>
          <div class="flex gap-2 items-center">
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Real Risk: <br />
                <span class="font-Paragraph">
                  Registration delayed over a holiday weekend. Interest accrues,
                  and closure amount changes.
                </span>
              </li>
              <li>
                Safeguards: <br />
                <span class=" font-Paragraph">
                  Register within the validity of foreclosure letter. Book
                  weekday slots and keep buffer funds.
                </span>
              </li>
            </ul>
            <img src="/homeLoanPdf/finalPayment.png" alt="" class=" w-1/4" />
          </div>
        </div>
      </div>

      <div class="content-block px-16 pt-16 space-y-4">
        <h3 class="font-FourthHead text-minSubHead">Additional Pitfalls</h3>
        <ul class="font-Paragraph text-minParaFont list-disc pl-5 space-y-3">
          <li class="">
            <strong>EMI Paid During Closure:</strong> <br />
            1. Seller pays EMI after the foreclosure letter is issued. Bank demands
            it again.
            <br />
            <span class="font-Paragraph">
              2. Ask the bank to freeze auto-debit and confirm coverage of EMI
              in the final amount.</span
            >
          </li>
          <li>
            <strong>Duplicate Lien:</strong> <br />
            1. Seller has an NBFC top-up loan not declared to buyer/bank.
            <br />
            <span class="font-Paragraph"
              >2. Get detailed EC and a full-disclosure affidavit from the
              seller.</span
            >
          </li>
        </ul>

        <h3 class="font-FourthHead text-minSubHead pt-16">
          Final Buyer Checklist
        </h3>
        <ul class="font-Paragraph text-minParaFont list-disc pl-5 space-y-2">
          <li>Verify title, approvals, OC, EC, and NOCs.</li>
          <li>
            Collect foreclosure letter with interest validity clearly mentioned.
          </li>
          <li>Use tri-party document custody and legal undertakings.</li>
          <li>Prepare margin funds with buffer for last-minute adjustments.</li>
          <li>Ensure direct bank-to-bank disbursal of seller’s loan.</li>
          <li>Register sale deed promptly; avoid weekends/holidays.</li>
          <li>
            Post-registration, complete mutation, society transfer, and utility
            updates.
          </li>
        </ul>
      </div>

      <div class="content-block px-16">
        <div class="space-y-4 pt-14">
          <h3 class="font-FourthHead text-minSubHead">📘 Summary</h3>
          <table class="font-FourthHead text-minParaFont w-full">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Stage</th>
                <th class="p-2 text-left">Problem Type</th>
                <th class="p-2 text-left">Impact</th>
                <th class="p-2 text-left">Solution</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                  >Legal Diligence</td
                >
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Missing approvals
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Loan/stamp duty rejection
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Do EC + legal check
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                  >Loan Sanction</td
                >
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Undervalued property
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Buyer needs more funds
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Bank shop before loan application
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                  >Loan Closure</td
                >
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Bank delays
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Registration delay
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Written timeline + escalation channel
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                  >Document Handling</td
                >
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Seller misuses documents
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Buyer’s loan security risk
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Direct delivery to buyer's bank
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                  >Final Payment</td
                >
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Timing mismatch
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Expired letter, shortfall
                </td>
                <td
                  class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
                >
                  Register mid-week with buffer days
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
{/if}
   

      <div class="content-block px-16 space-y-2 pt-14">
        <h2 class="font-FourthHead text-mobHeadFont">
          Home Loan Fund Release <br />
          <span class="text-minSubHead"
            >Understanding the Fund Release Process in India
          </span>
          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>

        <!-- Section 1: Under-Construction -->
        <div class="space-y-4 pt-10">
          <p class="font-FourthHead text-minSubHead">
            1. Under-Construction Property – Stage-Wise Disbursement
          </p>
          <p class="font-Paragraph text-minParaFont">
            When buying a home that’s under construction, banks follow a
            construction-linked schedule, also called <strong
              >part disbursement</strong
            >.
          </p>
          <div class="space-y-4 py-10">
            <p
              class="font-FourthHead text-minParaFont underline underline-offset-2"
            >
              Disbursement Stages:
            </p>
            <p class="font-Paragraph text-minParaFont">
              Banks release the loan amount in phases, based on construction
              progress:
            </p>
            <div class="flex gap-10">
              <table class="w-full font-Paragraph text-minParaFont">
                <thead class="bg-btnBg">
                  <tr>
                    <th class="p-2 text-left">Stage of Construction</th>
                    <th class="p-2 text-left">% of Disbursement (Approx.)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                      >At Plinth / Foundation Level</td
                    >
                    <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                      >10–15%</td
                    >
                  </tr>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                      >Completion of Floor Slab</td
                    >
                    <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                      >15–20%</td
                    >
                  </tr>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                      >Brickwork Completion</td
                    >
                    <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                      >15%</td
                    >
                  </tr>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                      >Internal Plastering</td
                    >
                    <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                      >10–15%</td
                    >
                  </tr>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                      >Flooring</td
                    >
                    <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                      >10–15%</td
                    >
                  </tr>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                      >Final Finishing & Possession</td
                    >
                    <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                      >10%</td
                    >
                  </tr>
                </tbody>
              </table>
              <img
                src="/homeLoanPdf/Under-Construction-Property.png"
                alt=""
                class="w-4/12"
              />
            </div>

            <p class="font-Paragraph text-minParaFont">
              <strong> Note:</strong> Disbursements happen only after the
              builder submits architect certificates, progress reports, and
              demand letters. You pay <strong>pre-EMI interest</strong> only on the
              disbursed portion, not the full loan.
            </p>
          </div>
        </div>
      </div>

      <div class="content-block px-16 space-y-2 pt-8">
        <!-- Section 2: Ready-to-Move or Resale -->
        <div class="space-y-4">
          <p class="font-FourthHead text-minSubHead">
            2. For Ready-to-Move or Resale Property – One-Time Disbursement
          </p>
          <p class="font-Paragraph text-minParaFont">
            In case of resale or completed properties, the loan amount is
            disbursed in a single payment.
          </p>
          <div class="space-y-2">
            <p class="font-FourthHead text-minParaFont">Key Conditions:</p>
            <ul
              class="list-disc pl-5 space-y-2 font-Paragraph text-minParaFont"
            >
              <li>Executed sale agreement is mandatory</li>
              <li>
                All ownership and legal documents must be verified (EC, NOC,
                etc.)
              </li>
              <li>Seller's bank details and registered sale deed required</li>
              <li>Bank directly transfers the amount to seller’s account</li>
            </ul>
          </div>
        </div>
        <div class="flex justify-center">
          <img
            src="/homeLoanPdf/One-Time-Disbursement.png"
            alt=""
            class="w-[250px]"
          />
        </div>

        <!-- Important Points Section -->
        <div class="space-y-2 pt-2">
          <p class="font-FourthHead text-minParaFont">
            Important Points to Include
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>
              Disbursement to builder is only done if the project is
              RERA-registered and bank-approved.
            </li>
            <li>
              You must contribute your margin money (usually 10–20%) first
              before bank disbursal.
            </li>

            <li>
              If there are construction delays, banks can pause further
              payments.
            </li>
            <li>
              Some builders offer subvention schemes where EMI starts
              post-possession while builder pays the interest in the meantime.
            </li>
          </ul>
        </div>
      </div>
      <!-- Example Scenario -->
      <div class="content-block bg-btnBg p-4 mt-10">
        <div class="space-y-4 bg-[#ffffbf] p-4">
          <p class="font-FourthHead text-minSubHead">
            Example Scenario (Under-Construction Flat)
          </p>
          <p class="font-Paragraph text-minParaFont">
            <strong>Flat Cost:</strong> ₹60 lakhs <br />
            <strong>Loan Sanctioned:</strong> ₹48 lakhs (80%) <br />
            <strong>Your Contribution:</strong> ₹12 lakhs (20%) paid upfront to builder
          </p>

          <div class="space-y-2">
            <p class="font-FourthHead text-minParaFont">
              Bank Disbursement Breakdown:
            </p>
            <ul class="font-Paragraph text-minParaFont space-y-2">
              <li>1. ₹8L at foundation</li>
              <li>2. ₹10L after slab completion</li>
              <li>3. ₹10L post-brickwork</li>
              <li>4. ₹10L after plastering</li>
              <li>5. ₹10L at final handover</li>
            </ul>
          </div>
        </div>
      </div>
      
      {#if $applicationData.PropertyStage == "Under Construction"}
      <div class="content-block px-16 space-y-6 pt-14">
        <h2 class="font-FourthHead text-mobHeadFont">
          Under-Construction Property <br />
          <span class="text-minSubHead"
            >Planning to Buy Under-Construction Property Home Loan in India</span
          >
          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>

        <!-- Section: How Banks Treat It -->
        <div class="space-y-3">
          <p class="font-FourthHead text-minParaFont">How Banks Treat It</p>
          <ul class="list-disc pl-5 space-y-2 font-Paragraph text-minParaFont">
            <li>
              Loan is disbursed in phases (construction-linked disbursement).
            </li>
            <li>
              Bank releases funds only as construction progresses stage-wise.
            </li>
            <li>
              You pay <strong>Pre-EMI</strong> — interest only on the disbursed portion
              — until full disbursement is made.
            </li>
          </ul>
        </div>

        <!-- Section: Key Documents -->
        <div class="space-y-4">
          <!-- From Buyer -->
          <p class="font-FourthHead text-minSubHead">
            1. From Buyer (General KYC + Income):
          </p>
          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Category</th>
                <th class="p-2 text-left">Documents Required</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Identity Proof</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >PAN Card, Aadhaar Card, Passport, Voter ID</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Address Proof</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Aadhaar, Passport, utility bill, rental agreement</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Income Proof</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >3–6 months salary slips, ITR (2–3 years), Form 16, bank
                  statements</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Employment Proof</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Offer Letter, Employment certificate, or Business Proof (if
                  self-employed)</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Own Contribution</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Proof of margin money paid (cheque receipt, bank transfer)</td
                >
              </tr>
            </tbody>
          </table>

          <!-- From Builder -->
          <p class="font-FourthHead text-minSubHead pt-4">
            2. From Builder / Project:
          </p>
          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Document</th>
                <th class="p-2 text-left">Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Allotment Letter / Builder Buyer Agreement</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Legal basis of the transaction</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >RERA Registration Certificate</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Verifies legality and builder's track record</td
                >
              </tr>

              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Commencement Certificate (CC)</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Proof construction is legally permitted</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Title Clearance Certificate</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Confirms ownership and absence of disputes</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >NOC from Authorities / Society</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Ensures local body approval</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Tripartite Agreement</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Mandatory agreement between buyer, bank, and builder</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Demand Letter from Builder</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Triggers stage-wise disbursement</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Payment Schedule</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Aligns loan disbursement with milestones</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Occupancy Certificate (OC)</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Required for final disbursement & registration</td
                >
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="content-block px-16 pt-10 space-y-12">
        <!-- Milestones for Disbursement -->
        <div class="space-y-4">
          <p class="font-FourthHead text-minSubHead">
            3. Construction Milestones for Disbursement
          </p>
          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Stage</th>
                <th class="p-2 text-left">Approx. % of Disbursement</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Foundation / Plinth</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >10–15%</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Slab Completion</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >15–20%</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Brickwork / Structure</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >15%</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Internal Plaster</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >10%</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Flooring and Wiring</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >10–15%</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Final Finishing & Handover</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >10%</td
                >
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Property Valuation Section -->
       
          <div class="space-y-4 bg-gray-100 p-2">
            <p class="font-FourthHead text-minSubHead">Property Valuation</p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2"
            >
              <li>Bank conducts site visits and verifies legal status.</li>
              <li>
                Valuation is done by a certified valuer using market rates and
                progress.
              </li>
              <li>
                Loan sanctioned is usually 75–80% of bank-approved value (not
                always builder's price).
              </li>
            </ul>
          </div>
       

        <!-- Caution Section -->
          <div class=" bg-btnBg p-4 mt-10">
        <div class="space-y-2 bg-[#ffffbf] p-2">
          <p class="font-FourthHead text-minParaFont">
             Things to Keep in Mind
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>Ensure the project is RERA-registered and bank-approved.</li>
            <li>
              Bank won’t release funds unless previous stage is completed.
            </li>
            <li>
              If builder delays, Pre-EMI starts on disbursed amount regardless.
            </li>
            <li>
              Check if builder is blacklisted by any bank before proceeding.
            </li>
          </ul>
        </div>
      </div>
      </div>
      {/if}

      <div class="content-block px-16 space-y-6 pt-14">
        <h2 class="font-FourthHead text-mobHeadFont">
          Property is Not RERA-Registered?
          <div class="w-full h-1 bg-btnBg my-4"></div>
        </h2>
        <p class="font-Paragraph text-minParaFont">
          <span class="font-FourthHead"
            >RERA (Real Estate Regulatory Authority)
          </span>
          is a government body established under the Real Estate (Regulation and
          Development) Act, 2016 to regulate and promote transparency in the Indian
          real estate sector. It ensures timely project delivery, safeguards buyer
          interests, and mandates that developers register their projects with accurate
          disclosures.
        </p>

        <!-- Rejection Risk -->
        <div class="space-y-3 py-10">
          <p class="font-FourthHead text-minSubHead">
            1. Most Banks Reject the Loan Application
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li class="font-Paragraph text-minParaFont">
              Major banks like <span class="font-FourthHead"
                >SBI, HDFC, ICICI, Axis, and LIC
              </span>
              Housing usually require <strong>RERA registration</strong> for under-construction
              properties.
            </li>
            <li class="font-Paragraph text-minParaFont">
              If the project isn’t RERA-registered, your loan may be outright
              rejected.
            </li>
          </ul>
        </div>

        <!-- Extra Legal Steps -->
        <div class="space-y-3">
          <p class="font-FourthHead text-minSubHead">
            2. Banks May Ask for Additional Legal Verification
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>
              Send independent legal and technical teams to inspect the
              property.
            </li>
            <li>
              Request additional approvals, title deeds, and sanctioned layout
              plans.
            </li>
            <li>
              May require extra collateral or legal undertakings from the
              builder.
            </li>
          </ul>
        </div>

        <!-- Why RERA Matters -->
        <div class="space-y-3">
          <p class="font-FourthHead text-minParaFont">
            Why Banks Insist on RERA
          </p>
          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Reason</th>
                <th class="p-2 text-left">Why It Matters to the Bank</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Legal protection</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >RERA provides a legal dispute framework</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Transparency</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Builders must disclose project status and info</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Track record of builder</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Banks assess the builder's RERA history</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Regulatory compliance</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Ensures banks follow RBI and HFC guidelines</td
                >
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Risks to Buyer -->
        <div class="space-y-3 py-5">
          <p class="font-FourthHead text-minSubHead">
            3. Risks You Take If You Buy Non-RERA Property
          </p>
          <div class="flex gap-10">
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2"
            >
              <li>
                Loan may only be available from small NBFCs or cooperative
                banks.
              </li>
              <li>
                You risk project delays, legal issues, or incomplete possession.
              </li>
              <li>
                There's no consumer protection or refund if delivery fails.
              </li>
              <li>
                You cannot file a complaint with RERA for fraud or non-delivery.
              </li>
            </ul>
            <img
              src="/homeLoanPdf/RERA_notRegistered.png"
              alt=""
              class="w-3/12"
            />
          </div>
        </div>
      </div>
      <div class="content-block px-16 space-y-12 pt-14">
        <!-- What Buyers Should Do -->
        <div class="space-y-3">
          <p class="font-FourthHead text-minSubHead">
            4. What You Should Do as a Buyer
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>Avoid unregistered under-construction properties.</li>
            <li>
              Ask for the <strong>RERA number</strong> and verify it on your state’s
              RERA portal.
            </li>
            <li>
              If the builder says “registration is in progress,” wait until it
              is officially done.
            </li>
            <li class="bg-[#ffffbf] py-2 rounded-md">
              Remember: <strong>“No RERA, No Loan”</strong> is the general rule.
            </li>
          </ul>
        </div>

        <!-- Exceptions -->
        <div class="bg-btnBg p-4">
          <div class="bg-[#ffffbf] p-[2rem] space-y-3">
            <p class="font-FourthHead text-minSubHead">Exceptions</p>
            <p class="font-Paragraph text-minParaFont">
              Some <strong>fully completed properties or plots</strong> with all
              final approvals may be considered without RERA registration. However,
              banks still demand:
            </p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2"
            >
              <li>Completion Certificate (CC)</li>
              <li>Occupancy Certificate (OC)</li>
              <li>Title deed & updated property tax receipts</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="content-block px-16 space-y-6 pt-14">
        <h2 class="font-FourthHead text-mobHeadFont">
          Calculate Property Value <br />
          <span class="text-minSubHead">
            How do Banks Calculate Property Value for a Home Loan?
          </span>
          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>

        <!-- Intro -->
        <p class="font-Paragraph text-minParaFont">
          When you apply for a home loan, banks don’t blindly accept the sale
          agreement value. They perform internal checks using multiple valuation
          methods to ensure the asset justifies the loan amount.
        </p>

        <!-- Section 1: Agreement Value -->
        <div class="space-y-3 pt-12">
          <p class="font-FourthHead text-minSubHead">
            1. Agreement Value (Registry Amount)
          </p>
          <p class="font-Paragraph text-minParaFont">
            This is the value declared in your <strong>sale deed</strong> or
            <strong>builder-buyer agreement</strong>. It is:
          </p>
          <div class="flex gap-10 items-center">
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2"
            >
              <li>Based on circle rate or actual market value.</li>
              <li>Used to calculate stamp duty and registration fees.</li>
              <li>Accepted by banks if it aligns with market trends.</li>
            </ul>
            <img src="/homeLoanPdf/agreement_Value.png" class="w-3/12" />
          </div>

          <p class="font-Paragraph text-minParaFont">
            <strong>Example:</strong> If your sale agreement is signed for ₹60 lakhs,
            that’s your agreement value.
          </p>
        </div>

        <!-- Section 2: Internal Valuation -->
        <div class="space-y-3 pt-12">
          <p class="font-FourthHead text-minSubHead">
            2. Bank’s Internal Valuation (Technical Valuation)
          </p>
          <p class="font-Paragraph text-minParaFont">
            Banks assign a certified valuer or civil engineer to physically
            inspect the property and determine its current market value.
          </p>

          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">What’s Checked?</th>
                <th class="p-2 text-left">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Location</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Prime, semi-urban, or remote area</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Construction quality</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Age, material, finishing quality</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Built-up area & layout</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Usable square footage, ventilation</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Market comparables</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Price of similar nearby properties</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Govt. circle rate</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Acts as the minimum valuation base</td
                >
              </tr>
            </tbody>
          </table>

          <p class="font-Paragraph text-minParaFont">
            <strong>Example:</strong> If the agreement value is ₹60 lakhs but the
            valuer estimates ₹55 lakhs, then banks consider ₹55L as property value.
          </p>
        </div>
      </div>
      <div class="content-block space-y-10 px-16">
        <h2 class="font-FourthHead text-mobHeadFont">
          How Much Loan will Bank Approve? <br />

          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>
        <!-- Section 3: LTV -->
        <div class="space-y-3">
          <p class="font-FourthHead text-minSubHead">
            Loan-to-Value Ratio (LTV)
          </p>

          <div class="">
            <ul class=" text-minParaFont space-y-6">
              <li>
                <span class="font-FourthHead my-4"
                  >1. For properties valued up to ₹33 lakhs:</span
                ><br />
                Maximum LTV: <span class="font-FourthHead">90%</span><br />
                Loan Amount:
                <span class="font-FourthHead">Up to ₹30 lakhs</span><br />
                <em
                  >This bracket supports affordable housing with a lower upfront
                  margin.</em
                >
              </li>
              <li>
                <span class="font-FourthHead my-4"
                  >2. For properties between ₹33 lakhs and ₹93 lakhs:</span
                ><br />
                Maximum LTV: <span class="font-FourthHead">80%</span><br />
                Loan Amount:
                <span class="font-FourthHead">Up to ₹75 lakhs</span><br />
                <em
                  >Banks lower the LTV slightly for mid-range properties to
                  reduce lending risk.</em
                >
              </li>
              <li>
                <span class="font-FourthHead my-4"
                  >3. For properties above ₹93 lakhs:</span
                ><br />
                Maximum LTV: <span class="font-FourthHead">75%</span><br />
                Loan Amount:
                <span class="font-FourthHead"
                  >Depends on borrower’s profile</span
                ><br />
                <em
                  >Luxury properties attract tighter control, and eligibility
                  depends on income and creditworthiness.</em
                >
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div class="content-block px-16 pt-10 space-y-10">
        <div>
          <p class="font-FourthHead text-minParaFont py-4">
            Then apply the following LTV limits:
          </p>

          <div class="flex justify-center">
            <table class="w-full font-Paragraph text-minParaFont">
              <thead class="bg-btnBg">
                <tr>
                  <th class="p-2 text-left">Property Value</th>
                  <th class="p-2 text-left">Max LTV</th>
                  <th class="p-2 text-left">Loan Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="bg-[#ffffbf] px-3 border-t border-btnBg"
                    >Up to ₹33 lakhs</td
                  >
                  <td class="font-Paragraph px-3 border-t border-btnBg">90%</td>
                  <td class="font-Paragraph px-3 border-t border-btnBg"
                    >Up to ₹30 lakhs</td
                  >
                </tr>
                <tr>
                  <td class="bg-[#ffffbf] px-3 border-t border-btnBg"
                    >₹33 – ₹93 lakhs</td
                  >
                  <td class="font-Paragraph px-3 border-t border-btnBg">80%</td>
                  <td class="font-Paragraph px-3 border-t border-btnBg"
                    >Up to ₹75 lakhs</td
                  >
                </tr>
                <tr>
                  <td class="bg-[#ffffbf] px-3 border-t border-btnBg"
                    >Above ₹93 lakhs</td
                  >
                  <td class="font-Paragraph px-3 border-t border-btnBg">75%</td>
                  <td class="font-Paragraph px-3 border-t border-btnBg"
                    >Depends on profile</td
                  >
                </tr>
              </tbody>
            </table>
            <img src="/homeLoanPdf/LTV.png" class="w-3/12" />
          </div>
        </div>

        <!-- Rural Notes -->
        <div class="space-y-3 bg-gray-100 p-4">
          <p class="font-FourthHead text-minSubHead">
            In Rural or Non-Metro Areas
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>
              Banks validate ownership records, road access, and government
              maps.
            </li>
            <li>
              Circle rate + sale deed often becomes the baseline in rural zones.
            </li>
            <li>
              Some RRBs or HFCs allow affidavit-based valuation, subject to
              stricter vetting.
            </li>
          </ul>
        </div>
      </div>

      <div class="content-block px-16 pt-20">
        <!-- Example Scenario -->
        <div class="space-y-3">
          <p class="font-FourthHead text-minSubHead">Example Scenario</p>
          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Component</th>
                <th class="p-2 text-left">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Agreement Value</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹60 lakhs</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Bank Valuation</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹60 lakhs</td
                >
              </tr>
              <tr class="font-FourthHead">
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >LTV Applied</td
                >
                <td class=" px-3 py-2 border-t border-btnBg">80%</td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Loan Amount</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹48 lakhs</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Buyer’s Contribution</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹12 lakhs</td
                >
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex justify-center">
          <img src="/homeLoanPdf/LTV_pie_chart.png" class="w-6/12" />
        </div>

        <!-- Tips -->
        <div class="bg-btnBg p-4 mt-10">
          <div class="bg-[#ffffbf] p-[2rem] space-y-3">
            <p class="font-FourthHead text-minSubHead">💡 Tips for Borrowers</p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2"
            >
              <li>
                Don’t assume full loan against sale price — go by bank
                valuation.
              </li>
              <li>
                Keep 20–25% of the total cost ready as down payment and other
                charges.
              </li>
              <li>Request a copy of the valuation report for transparency.</li>
            </ul>
          </div>
        </div>
      </div>
{#if $applicationData.tellUsApplying === "Couple"}
      <div class="content-block px-16 space-y-6 pt-14">
        <h2 class="font-FourthHead text-mobHeadFont">
          Family as Co-Applicants <br />
          <span class="text-minSubHead">
            Why Banks Prefer Family as Co-Applicants
          </span>
          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>

        <p class="font-Paragraph text-minParaFont">
          In India, when applying for a joint home loan, banks give significant
          weight to the <strong>relationship between applicants</strong>. They
          prioritize co-applicants who are
          <strong>legally and emotionally invested</strong> in the property and the
          repayment journey. This ensures long-term accountability.
        </p>

        <div class="grid grid-cols-2 pt-10">
          <div class="bg-[#ffffbf] p-2">
            <p class="font-FourthHead text-minParaFont py-5">
              Commonly Allowed Co-Applicants:
            </p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-1"
            >
              <li>Husband and wife</li>
              <li>Father and son</li>
              <li>Mother and son</li>
              <li>Brothers (if unmarried and staying together)</li>
              <li>Parent and unmarried daughter (with restrictions)</li>
            </ul>
            <div class="flex items-end pt-2">
              <img
                src="/homeLoanPdf/Co-applicant_allowed.png"
                class="w-full h-[300px]"
              />
            </div>
          </div>

          <div class="bg-btnBg p-2">
            <p class="font-FourthHead text-minParaFont py-5">
              Generally Not Allowed:
            </p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-1"
            >
              <li>Friends, cousins, or distant relatives</li>
              <li>
                Married sisters or their spouses (unless owning the property
                together)
              </li>
              <li>In-laws without shared legal title</li>
              <li>Business partners unless linked by blood/marriage</li>
            </ul>
            <div class="flex items-end pt-8">
              <img
                src="/homeLoanPdf/Co-applicant_not-allowed.png"
                class="w-full h-[300px]"
              />
            </div>
          </div>
        </div>
      </div>
      <div class="content-block space-y-6 pt-14 px-16">
        <p class="font-FourthHead text-minSubHead">
          Why So Restrictive? – The Bank’s Perspective
        </p>
        <ul class=" font-Paragraph text-minParaFont space-y-2">
          <li class="flex items-center border-b">
            <p>
              <span class="font-FourthHead">Repayment Risk:</span>
              If co-applicants are not legally or emotionally bound (like distant
              relatives or married sisters),
              <img
                src="/homeLoanPdf/Repayment-risk.png"
                style="float: right; margin-left: 12px; width: 20%;"
              />
              their long-term repayment intention is unclear or weak. If conflict
              arises, one may step back — leaving the others and the bank exposed.
            </p>
          </li>
          <li class="flex items-center border-b">
            <p>
              <span class="font-FourthHead">Property Ownership Conflict:</span>
              A home loan is usually granted only when all co-applicants are also
              co-owners of the property.
              <img
                src="/homeLoanPdf/Property-ownership-conflict.png"
                style="float: right; margin-left: 12px; width: 20%;"
              /> In the case of a married sister, if she is not a co-owner, her husband
              may have rights or influence over the property later — especially if
              legal disputes arise — and he is not a party to the loan.
            </p>
          </li>
          <li class="flex items-center border-b">
            <p>
              <span class="font-FourthHead">Inheritance & Ownership Risks:</span
              >
              In blood relationships, there is a presumption of joint inheritance
              or natural succession. But when married women (especially sisters)
              <img
                src="/homeLoanPdf/Inheritance_ownership.png"
                style="float: right; margin-left: 12px; width: 20%;"
              />
              are involved without proper title backing, their independent family’s
              stake (in-laws, spouse) becomes a risk factor from the bank’s legal
              perspective.
            </p>
          </li>
        </ul>
        <div class=" pt-14 space-y-6">
          <!-- Real-World Scenarios -->
          <p class="font-FourthHead text-minSubHead">
            Real-World Bank Scenarios
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-3">
            <li>
              <strong>Married Sister Not Allowed:</strong> Even if she’s financially
              sound, unless she is a co-owner of the property and her husband is
              also made party to the agreement, banks reject such loans citing unclear
              repayment responsibility.
            </li>
            <li>
              <strong>Spouse Always Preferred:</strong> Spouse is the most accepted
              co-applicant due to shared household and mutual legal liability. Even
              if one spouse doesn’t have income, they can be added for ownership
              purposes.
            </li>
            <li>
              <strong>Co-Borrowers Must Be Co-Owners:</strong> In most home loan
              structures, every co-borrower must be a co-owner in the sale deed to
              avoid tax and legal complications.
            </li>
          </ul>
        </div>
      </div>

      <div class="content-block px-16 space-y-6 pt-14">
        <!-- Best Practices Table -->
        <p class="font-FourthHead text-minSubHead pt-8">
          Best Practices for Home Loan Co-Applications
        </p>
        <table class="w-full font-Paragraph text-minParaFont">
          <thead class="bg-btnBg">
            <tr>
              <th class="p-2 text-left">Guideline</th>
              <th class="p-2 text-left">Why It Matters</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Apply with close blood relatives or spouse</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg">
                Ensures repayment is backed by shared legal/financial
                responsibility
              </td>
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >All co-applicants should be co-owners</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg">
                Protects everyone’s legal interest in the property
              </td>
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Avoid co-applicants without property rights</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg">
                Banks won’t accept their liability if they don’t benefit from
                ownership
              </td>
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg">
                Married daughters/sisters must include spouse (if applicable)
              </td>
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg">
                Ensures family unit’s long-term interest is aligned with
                repayment
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="content-block px-16 pt-14">
        <div class="space-y-4">
          <p class="font-FourthHead text-minSubHead">
            Example Case – Why Banks Deny Married Sister
          </p>
          <p class="font-Paragraph text-minParaFont">
            <strong>Scenario:</strong> Rajiv and his married sister Pooja apply for
            a home loan. Pooja isn’t listed on the property, and her husband isn’t
            part of the deal.
          </p>
          <p class="font-FourthHead text-minParaFont">Bank’s Viewpoint:</p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>No legal obligation from Pooja’s spouse</li>
            <li>Risk that she may move out or deprioritize repayment</li>
            <li>
              Inheritance or dispute claims in future may arise from her marital
              family
            </li>
            <li class="bg-[#ffffbf] py-2 rounded-md">
              Hence, the loan is <strong
                >rejected on relationship/involvement mismatch grounds</strong
              >
            </li>
          </ul>
        </div>

        <div class="bg-btnBg p-4 mt-20">
          <div class="bg-[#ffffbf] p-[2rem] space-y-3">
            <p class="font-FourthHead text-minSubHead">💡 Conclusion</p>
            <p class="font-Paragraph text-minParaFont">
              <strong
                >“Strong relationships create strong loan profiles.”</strong
              >
            </p>
            <p class="font-Paragraph text-minParaFont">
              Banks prefer co-applicants with direct family ties, shared
              property ownership, and clear liability to ensure repayment
              security. When planning a joint home loan, align <span
                class="font-FourthHead"
              >
                repayment, ownership, and relationship strength.
              </span>
            </p>
          </div>
        </div>
      </div>

      {/if}

      <!-- how bank calculate your eligibility -->
      <div class="">
        <div
          class="flex flex-col content-block px-16 pt-20"
          data-title="How bank calculate your eligibility"
        >
          <h2 class="font-FourthHead text-headFont">
            How Home Loans Are Sanctioned <br />
            <span class="text-minSubHead"
              >Insider’s Guide: Credit Manager’s Checklist
            </span>
          </h2>
          <div class="w-full h-1 bg-btnBg my-4"></div>
          <p class="mb-4 font-Paragraph text-subParaFont">
            Most homebuyers assume loan eligibility depends only on salary or
            ITRs. But in reality, banks evaluate multiple parameters: income
            stability, credit history, property legality, builder credentials,
            and repayment capacity. This framework helps both salaried and
            self-employed buyers navigate approvals faster.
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
                  1. FOIR-Based Assessment (Fixed Obligations to Income Ratio)
                </p>
              </div>
              <p class="font-Paragraph text-minParaFont mb-4">
                Approach: Evaluates EMI affordability based on net monthly
                income and current obligations.
              </p>
              <ul class="space-y-3 font-FourthHead text-minParaFont">
                <li>
                  Formula: <br /> <br />
                  <span class="bg-[#ffffbf] font-Paragraph"
                    >FOIR = (Existing EMIs + Proposed EMI) ÷ Net Monthly Income
                    FOIR Range Allowed: 40%–60% (varies by bank)</span
                  >
                </li>
                <li>
                  Used For: <br />
                  <span class="font-Paragraph">
                    All home loan types (salaried & business income)
                  </span>
                </li>
                <li>
                  Advantages: <br />
                  <span class="font-Paragraph">
                    Reflects true EMI capacity; adjusts for co-applicants too.
                  </span>
                </li>
                <li>
                  Watch-out: <br />
                  <span class="font-Paragraph">
                    Banking trail must justify claimed income.
                  </span>
                </li>
              </ul>
            </div>
          </div>
          <div class=" flex flex-col">
            <div class="flex items-center gap-3 pt-10 py-4">
              <img
                src="/icons/oneFineDay.svg"
                alt="icons-oneFineDay"
                class="h-8"
              />
              <p class="font-FourthHead text-minSubHead">
                2. Bank Account & Salary Credit Validation
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4 bg-[#ffffbf]">
              Approach: Verifies regular salary or business income via bank
              statements.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Typical Requirements:<br /> <br />
                <span class=" font-Paragraph">
                  6 months’ salary slips (salaried)
                </span><br />
                <span class=" font-Paragraph">
                  Last 12 months bank statements (self-employed)
                </span><br />
              </li>
              <li>
                Used For:<br />
                <span class="font-Paragraph">
                  EMI calculation & repayment capacity
                </span>
              </li>
              <li>
                Watch-out:<br />
                <span class="font-Paragraph">
                  Cash deposits or inconsistent salary credits raise red flags.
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
                3. Property Value & LTV (Loan to Value Ratio)
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              Approach: Bank calculates maximum loan based on circle rate,
              market value, and approved valuation.
            </p>
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Formula: <br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph"
                  >LTV = (Loan Sanctioned ÷ Property Value) × 100 LTV Limit:
                  75%–90%</span
                >
              </li>
              <li>
                Used For:
                <br />
                <span class="font-Paragraph">
                  New/resale residential properties
                </span>
              </li>
              <li>
                Advantages: <br />
                <span class="font-Paragraph">
                  Banks use lowest of sale deed, valuation, or circle rate.
                </span>
              </li>
              <li>
                Watch-out: <br />
                <span class="font-Paragraph">
                  Gap between market value and registry value must be funded by
                  borrower as down payment.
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
                4. Credit Score + Repayment History
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              Approach: CIBIL score and repayment consistency form trust score
              for sanctioning.
            </p>
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Rule: <br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph"
                  >Score above 700 + No defaults = Faster & higher eligibility
                </span>
              </li>
              <li>
                Used For: <br />

                <span class="font-Paragraph">
                  All banks and NBFCs, especially for top-up & balance transfers
                </span>
              </li>
              <li>
                Advantages: <br />
                <span class="font-Paragraph">
                  Good track record often waives some documentation.
                </span>
              </li>
              <li>
                Watch-out: <br />
                <span class="font-Paragraph">
                  Score doesn’t override income or property issues.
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
                5. Builder / Project Risk Evaluation
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4 bg-[#ffffbf]">
              Approach: Lenders check if project is RERA-approved and legally
              clear.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Considerations: <br /> <br />
                <span class=" font-Paragraph"> RERA certificate & number </span>
                <br />
                <span class=" font-Paragraph"> Approved building plan </span>
                <br />
                <span class=" font-Paragraph">
                  Builder financials & past record
                </span>
              </li>

              <li>
                Used For:<br />
                <span class="font-Paragraph">
                  Under-construction projects
                </span>
              </li>

              <li>
                Advantages:<br />
                <span class="font-Paragraph">
                  Pre-approved projects get faster disbursals.
                </span>
              </li>

              <li>
                Watch-out:<br />
                <span class="font-Paragraph">
                  No-RERA = High risk. Banks may refuse or limit funding.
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
                6. Documentation Strength
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4 bg-[#ffffbf]">
              Approach: Ensures property title is clean, ownership is valid, and
              chain of sale is legal.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Key Requirements:<br /> <br />
                <span class=" font-Paragraph">
                  Registered Sale Deed (seller name must match)
                </span> <br />
                <span class=" font-Paragraph">
                  Sale deed chain (history of transfers)
                </span> <br />

                <span class=" font-Paragraph">
                  Authority approval (especially for rural/semi-urban)
                </span> <br />
                <span class=" font-Paragraph">
                  Occupancy or Completion Certificate
                </span> <br />
                <span class=" font-Paragraph"> Encumbrance Certificate </span>
              </li>

              <li>
                Watch-out:<br />
                <span class="font-Paragraph">
                  Missing signatures or map approvals can delay or derail the
                  loan.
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
                7.Co-Applicant & Family Income Inclusion
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4">
              Approach: Combine income of spouse or parent to enhance loan
              eligibility.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Formula:<br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph">
                  Total Net Income = Applicant + Co-applicant(s) income
                </span>
              </li>
              <li>
                Used For:<br />
                <span class="font-Paragraph"> Joint home loans </span>
              </li>
              <li>
                Advantages:<br />
                <span class="font-Paragraph">
                  Boosts sanction amount without extra liabilities.
                </span>
              </li>
              <li>
                Watch-out:<br />
                <span class="font-Paragraph">
                  All co-applicants must have stable income and clear credit
                  history.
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
                8. Down Payment Gap Solutions
              </p>
            </div>
            <p class="font-Paragraph text-minParaFont mb-4 bg-[#ffffbf]">
              Scenario: Buyer is eligible but lacks 20% down payment.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Bank Alternatives:<br /> <br />
                <span class=" font-Paragraph">
                  Personal Loan (if FOIR allows)
                </span><br />
                <span class=" font-Paragraph">
                  Top-up Loan (if another loan exists)
                </span><br />
                <span class=" font-Paragraph">
                  LAP on other property (only select banks allow)
                </span><br />
                <span class=" font-Paragraph">
                  Gift from family (proof required)
                </span><br />
              </li>
              <li>
                Watch-out:<br />
                <span class="font-Paragraph">
                  Using same property as collateral for LAP + Home Loan is
                  rarely permitted.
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

  <!-- Fill Business Loan Application Yourself -->
  <div class="content-block px-16 space-y-6 pt-14">
    <h2 class="font-FourthHead text-minSubHead">
      📝 Fill Your Application Yourself
    </h2>
    <p class="font-Paragraph text-minParaFont">
      Ensure Accuracy to Avoid Delays
    </p>
    <p class="font-Paragraph text-minParaFont">
      When applying for a <strong>Home Loan</strong>, it's crucial that you or a
      co-applicant personally fill in the core details. Mistakes here can delay
      processing or even lead to rejection.
    </p>

    <ul class="list-decimal pl-5 space-y-2 font-Paragraph text-minParaFont">
      <li>Applicant’s Full Name (as per PAN/Aadhaar)</li>
      <li>Permanent & Current Residential Address</li>
      <li>Loan Amount & Property Details</li>
      <li>Employer Details & Monthly Income</li>
      <li>Co-applicant/Guarantor Information (if any)</li>
      <li>
        Review all terms, declarations, and authorization clauses before signing
      </li>
    </ul>

    <p class="font-Paragraph text-minParaFont">
      While loan agents or bank staff may guide you through documentation, <strong
        >these key inputs must be entered by the applicant</strong
      > or an authorized co-borrower to ensure correctness and future accountability.
    </p>

    <!-- Why It Matters -->
    <div class="space-y-2 pt-6">
      <div class="flex items-center gap-2">
        <img src="/icons/icons-circle-check.svg" alt="icon-check" class="h-5" />
        <p class="font-FourthHead text-minParaFont">Why It Matters:</p>
      </div>
      <p class="font-Paragraph text-minParaFont">
        Errors in your name, address, PAN, or employment details can lead to
        failed verifications with CIBIL, income tax, or property registry
        systems — <strong>causing sanction delays or rejection</strong>.
      </p>
    </div>

    <!-- Real-Life Example -->
    <div class="space-y-2 pt-4">
      <div class="flex items-center gap-2">
        <img
          src="/icons/pngs-financeProfile.png"
          alt="finance-profile"
          class="h-5"
        />
        <p class="font-FourthHead text-minParaFont">Real-Life Example:</p>
      </div>
      <p class="font-Paragraph text-minParaFont">
        A salaried professional’s home loan was delayed because the address
        mentioned on the application didn’t match the one linked to his Aadhaar
        and salary slips. This mismatch triggered additional verification and
        pushed back disbursal by 10 days.
      </p>
    </div>

    <!-- Important Tips -->
    <div class="space-y-2 pt-4">
      <div class="flex items-center gap-2">
        <img src="/icons/bulb-icon.svg" alt="bulb-icon" class="h-5" />
        <p class="font-FourthHead text-minParaFont">Important Tip:</p>
      </div>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>
          Double-check PAN, Aadhaar, address, and employment documents before
          submission
        </li>
        <li>
          Fill all income and loan detail sections completely—avoid blanks
        </li>
        <li>Clarify upfront if co-applicant or guarantor is needed</li>
        <li>Review loan tenure, interest rate, EMI, and foreclosure rules</li>
        <li>
          Request a signed or digital copy of your completed application for
          your records
        </li>
      </ul>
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
                  >We guide you to apply only where you’re truly eligible —
                  saving time and improving results.</td
                >
              </tr>
              <tr class="border-b border-btnBg">
                <td class="bg-[#ffffbf] p-4 font-FourthHead"
                  >Faster Disbursal</td
                >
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
                  >You can apply, track, and communicate online. No need to
                  visit branches.</td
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
