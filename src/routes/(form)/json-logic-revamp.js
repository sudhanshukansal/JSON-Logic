export const questions = {
    formName: "Loan JSON",
    steppers: [
      [
        // Step 1
        {
          id: "q1_type_of_loan",
          question: "Select your loan type",
          type: "Radio",
          fieldName: "currentLoanType",
          options: [
            { value: "professionalLoan", label: "professional Loan" },
            { value: "personalLoan", label: "Personal Loan" },
            { value: "businessLoan", label: "Business Loan" },
          ],
        },
        {
          id: "q2_sub_option",
          question: "Select your loan product type",
          type: "Radio",
          fieldName: "dynamicSubType",
          dynamicFieldPathFrom: "currentLoanType",
          optionsByType: {
            professionalLoan: [
              { value: "professionalLoan", label: "Professional Loan" },
              { value: "professionalDOD", label: "Drop-line OverDraft(DOD)" },
            ],
            personalLoan: [
              { value: "personalLoan", label: "Personal Loan" },
              { value: "personalDOD", label: "Drop-line OverDraft(DOD)" },
            ],
            businessLoan: [
              { value: "businessLoan", label: "Business Loan" },
              { value: "businessDOD", label: "Drop-line OverDraft(DOD)" },
            ],
          },
          showWhen: {
            and: [
              { "!==": [{ var: "currentLoanType" }, ""] },
              { "!==": [{ var: "currentLoanType" }, null] },
              ,
            ],
          },
        },
        {
          id: "q2_obligation",
          question: "Do you have any obligation",
          type: "Radio",
          fieldName: "obligation",

          storeUnderPath: true,
          options: [
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ],
          showWhen: {
            and: [
              { "!==": [{ var: "dynamicSubType" }, null] },
              { "!==": [{ var: "dynamicSubType" }, ""] },
              { "!==": [{ var: "currentLoanType" }, ""] },
              { "!==": [{ var: "currentLoanType" }, null] },
            ],
          },
        },
        {
          id: "auto_withProceed",
          type: "Hidden",
          fieldName: "proceedWith",
          defaultValue: "newLoan",
          storeUnderPath: true,

          showWhen: {
            in: [
              { var: "dynamicSubType" },
              ["professionalDOD", "personalDOD", "businessDOD"],
            ],
          },
        },
        {
          id: "q2_proceedWith",
          question: "How you'd like to proceed with your loan?",
          type: "Radio",
          fieldName: "proceedWith",
          storeUnderPath: true,
          options: [
            { value: "newLoan", label: "Start Fresh with New Loan" },
            { value: "Bt", label: "Debt Consolidation with Extra Funds" },
          ],
          showWhen: {
            and: [
              {
                "==": [{ var: "dynamicSubType" }, { var: "currentLoanType" }],
              },
              {
                "==": [
                  {
                    var: {
                      concat: [
                        { var: "dynamicSubType" },
                        ".",
                        { var: "dynamicSubType" },
                        ".obligation",
                      ],
                    },
                  },
                  "yes",
                ],
              },
            ],
          },
        },
      ],
      [
        // Step 2
        {
          id: "q3_amount",
          question: "Enter your desired loan amount",
          type: "Number",
          fieldName: "loanAmount",
          showWhen: {
            and: [
              { "!==": [{ var: "currentLoanType" }, ""] },
              { "!==": [{ var: "currentLoanType" }, null] },
              { "!==": [{ var: "dynamicSubType" }, ""] },
              { "!==": [{ var: "dynamicSubType" }, null] },
              {
                "!==": [
                  {
                    var: [
                      { var: "currentLoanType" },
                      { var: "dynamicSubType" },
                      "obligation",
                    ],
                  },
                  null,
                ],
              },
              {
                "!==": [
                  {
                    var: [
                      { var: "currentLoanType" },
                      { var: "dynamicSubType" },
                      "obligation",
                    ],
                  },
                  "",
                ],
              },
            ],
          },
        },
        {
          id: "q4_income",
          question: "Enter your monthly income (in ₹)",
          type: "Number",
          fieldName: "monthlyIncome",
          showWhen: {
            and: [
              { "!==": [{ var: "dynamicSubType" }, null] },
              { "!==": [{ var: "dynamicSubType" }, ""] },
            ],
          },
        },
        {
          id: "q5_employment_type",
          question: "Select your employment type",
          type: "Select",
          fieldName: "employmentType",
          options: [
            { value: "salaried", label: "Salaried" },
            { value: "selfEmployed", label: "Self-Employed" },
            { value: "businessOwner", label: "Business Owner" },
          ],
          showWhen: {
            and: [
              { "!==": [{ var: "dynamicSubType" }, null] },
              { "!==": [{ var: "dynamicSubType" }, ""] },
            ],
          },
        },
        {
          id: "q6_city",
          question: "Enter your city of residence",
          type: "Input",
          fieldName: "residenceCity",
          placeholder: "e.g. Mumbai",
          showWhen: {
            and: [
              { "!==": [{ var: "dynamicSubType" }, null] },
              { "!==": [{ var: "dynamicSubType" }, ""] },
            ],
          },
        },
        {
          id: "q7_property",
          question: "Do you already own a property?",
          type: "Radio",
          fieldName: "ownsProperty",
          options: [
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ],
          storeUnderPath: true,
          showWhen: {
            and: [
              { "!==": [{ var: "dynamicSubType" }, null] },
              { "!==": [{ var: "dynamicSubType" }, ""] },
            ],
          },
        },
      ],
    ],
  };