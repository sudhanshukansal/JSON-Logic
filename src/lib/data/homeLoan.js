const aboutUsContent = {
  sectionTitle: "A Brief About us",
  intro: "At Digital DSA, we help business owners secure the right funding with expert advice, easy comparisons, and complete transparency—without the hassle of chasing banks or relying on traditional brokers.",
  
  sections: [
    {
      title: "Value",
      items: [
        {
          icon: "/pngs/diamond.png",
          heading: "Tailored Business Loan Matches",
          text: "We connect you with top business loan offers across lenders—curated based on your business profile, turnover, and industry type."
        },
        {
          icon: "/pngs/compare.png",
          heading: "Clear Understanding, Zero Jargon",
          text: "Confused by terms like DSCR, collateral value, or unsecured vs secured loans? We break it all down in simple language."
        }
      ]
    },
    {
      title: "Guidance",
      items: [
        {
          icon: "/pngs/leaf.png",
          heading: "Expert Help, When You Need It",
          text: "Book a virtual consultation with our SME loan advisors to review your eligibility, paperwork, or loan types—tailored to your business needs."
        },
        {
          icon: "/pngs/phone.png",
          heading: "Tools to Simplify the Process",
          text: "Use our smart calculators to estimate EMIs, understand working capital needs, and compare lender terms—all with ease."
        }
      ]
    },
    {
      title: "Convenience",
      items: [
        {
          icon: "/pngs/desktop.png",
          heading: "100% Online Business Loan Platform",
          text: `From comparing loan options to checking document lists—you can do it all online at`,
          link: {
            text: "www.digitaldsa.com/contact",
            url: "https://digitaldsa.com/contact"
          }
        },
        {
          icon: "/pngs/pin.png",
          heading: "Book a Session Anytime",
          text: "Talk to a business loan expert when you're ready—just visit",
          link: {
            text: "www.digitaldsa.com/appointment",
            url: "https://www.digitaldsa.com/appointment"
          }
        }
      ]
    }
  ]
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



export const homeLoanData = {
    aboutUsContent,
    comparisonData,
    raviComparisonData,
    homeLoanChecklist,
    personalLoanRecommendations,
    homeLoanRejectionReasons,
    disclamerPoints


}