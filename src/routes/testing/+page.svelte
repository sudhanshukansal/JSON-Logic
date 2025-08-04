<script>
  import { writable } from "svelte/store";
  import jsonLogic from "json-logic-js";

  export const applicationData = writable({});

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

  jsonLogic.add_operation("concat", (...args) => args.join(""));

  function getDynamicStorePath(field, appData) {
    if (!field.dynamicStorePath || !field.dynamicStorePath.from) return null;

    const pathSegments = field.dynamicStorePath.from
      .map((key) => appData[key])
      .filter(Boolean); // remove undefined/null

    return [...pathSegments, field.fieldName].join(".");
  }
  function getNested(obj, pathArr) {
    console.log(obj, "getNestedObj");
    return pathArr.reduce((acc, key) => acc?.[key], obj);
  }

  function setNested(obj, pathArr, value) {
    let temp = obj;
    for (let i = 0; i < pathArr.length - 1; i++) {
      if (!temp[pathArr[i]]) temp[pathArr[i]] = {};
      temp = temp[pathArr[i]];
    }
    console.log(pathArr.at(-1), "pathArr.at(-1)");
    temp[pathArr.at(-1)] = value;
  }

  function renderQuestions(stepQuestions, applicationData) {
    const rendered = [];
    const currentLoanType = applicationData?.currentLoanType;
    const subType = applicationData?.dynamicSubType;
    console.log(currentLoanType);
    for (const q of stepQuestions) {
      if (q.showWhen && !jsonLogic.apply(q.showWhen, applicationData)) continue;

      let options = q.options || [];
      console.log(options, "options");
      if (q.optionsByType && currentLoanType) {
        options = q.optionsByType[currentLoanType] || [];
      }

      let fieldPath = [q.fieldName];
      console.log(fieldPath, "pathh");
      if (q.storeUnderPath && currentLoanType && subType) {
        fieldPath = [currentLoanType, subType, q.fieldName];
      }

      // Handle Hidden field
      if (q.type === "Hidden") {
        const existingValue = getNested(applicationData, fieldPath);
        // Only set if not already set
        if (existingValue !== q.defaultValue) {
          setNested(applicationData, fieldPath, q.defaultValue);
        }
        // Don't push to rendered
        continue;
      }

      const value = getNested(applicationData, fieldPath);
      console.log(value, "value");
      rendered.push({
        id: q.id,
        question: q.question,
        type: q.type,
        options,
        placeholder: q.placeholder || "",
        fieldPath,
        value,
      });
    }

    return rendered;
  }

  let currentStep = 0;
  let visibleQuestions = [];

  $: visibleQuestions = renderQuestions(
    questions.steppers[currentStep],
    $applicationData
  );
  $: console.log(visibleQuestions, "visible");

  //  function handleChange(value, path) {
  //   const clone = structuredClone($applicationData);
  //   console.log(clone,"clone")
  //   setNested(clone, path, value);
  //   applicationData.set(clone);
  // }

  function handleChange(value, path) {
    const clone = structuredClone($applicationData);
    setNested(clone, path, value);

    const changedField = path.at(-1);

    // Reset dependent fields when currentLoanType changes
    if (changedField === "currentLoanType") {
      clone.dynamicSubType = "";
      // Optionally clear other dependent fields too
    }

    // Reset nested fields if dynamicSubType changes
    // if (changedField === "dynamicSubType") {
    //   if (clone.currentLoanType && clone.dynamicSubType) {
    //     clone[clone.currentLoanType] = {
    //       [clone.dynamicSubType]: {}
    //     };
    //   }
    // }

    applicationData.set(clone);
  }

  $: console.log($applicationData);

  function nextStep() {
    if (currentStep < questions.steppers.length - 1) currentStep++;
  }

  function prevStep() {
    if (currentStep > 0) currentStep--;
  }
</script>

<!-- UI -->
{#each visibleQuestions as q}
  <div class="mb-4 p-3 border rounded">
    <label class="block font-bold mb-2">{q.question}</label>

    {#if q.type === "Radio"}
      {#each q.options as opt}
        <label class="block mb-1">
          <input
            type="radio"
            name={q.id}
            value={opt.value}
            checked={q.value === opt.value}
            on:change={() => handleChange(opt.value, q.fieldPath)}
          />
          <span class="ml-2">{opt.label}</span>
        </label>
      {/each}
    {:else if q.type === "Select"}
      <select
        class="border p-2 rounded w-full"
        on:change={(e) => handleChange(e.target.value, q.fieldPath)}
      >
        <option value="" disabled selected={q.value == null}
          >Select an option</option
        >
        {#each q.options as opt}
          <option value={opt.value}>{opt.label}</option>
        {/each}
      </select>
    {:else if q.type === "Number"}
      <input
        type="number"
        value={q.value || ""}
        on:input={(e) => handleChange(+e.target.value, q.fieldPath)}
        class="border p-2 rounded w-full"
      />
    {:else if q.type === "Input"}
      <input
        type="text"
        value={q.value || ""}
        placeholder={q.placeholder}
        on:input={(e) => handleChange(e.target.value, q.fieldPath)}
        class="border p-2 rounded w-full"
      />
    {/if}
  </div>
{/each}

<div class="flex justify-between mt-4">
  <button on:click={prevStep} disabled={currentStep === 0}>Back</button>
  <button
    on:click={nextStep}
    disabled={currentStep === questions.steppers.length - 1}>Next</button
  >
</div>