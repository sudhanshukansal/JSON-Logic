<script lang="ts">
  import { onMount } from 'svelte';
  import { applicationData } from '$lib/store/stores';
  import jsonLogic from 'json-logic-js';
  import Radio from './Radio.svelte';
  import Input from './Input.svelte';
  import Select from './Select.svelte';
  import NumberInput from './NumberInput.svelte';
  import CurrencyInput from './CurrencyInput.svelte';
  import NavigationButton from './NavigationButton.svelte';
  import FormLogo from './FormLogo.svelte';
  import { isMobile } from '$lib/store/stores';

  // Props
  export let formSchema: any;
  export let currentPageIndex = 0;
  export let onPageChange: (pageIndex: number) => void;
  export let onSubmit: (data: any) => void;

  // Local state
  let currentPage: any;
  let formErrors: Record<string, string> = {};
  let isSubmitting = false;

  // Initialize form data structure
  onMount(() => {
    if (!formSchema) return;
    
    // Initialize nested data structure
    initializeFormData();
    currentPage = formSchema.pages[currentPageIndex];
  });

  function initializeFormData() {
    if (!$applicationData) {
      $applicationData = {};
    }

    // Initialize nested structure based on schema
    const nestedPaths = extractNestedPaths(formSchema);
    nestedPaths.forEach(path => {
      setNestedValue($applicationData, path, null);
    });
  }

  function extractNestedPaths(schema: any): string[] {
    const paths: string[] = [];
    
    schema.pages?.forEach((page: any) => {
      page.questions?.forEach((question: any) => {
        if (question.bindsTo) {
          paths.push(question.bindsTo);
        }
      });
    });
    
    return paths;
  }

  function setNestedValue(obj: any, path: string, value: any) {
    const keys = path.split('.');
    let current = obj;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }
    
    if (value !== undefined) {
      current[keys[keys.length - 1]] = value;
    }
  }

  function getNestedValue(obj: any, path: string): any {
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return null;
      }
    }
    
    return current;
  }

  // Validation functions
  function validateField(question: any, value: any): string | null {
    const validation = question.validation;
    if (!validation) return null;

    // Required validation
    if (validation.required && (!value || value === '' || value === null)) {
      return validation.errorMessage || 'This field is required';
    }

    if (!value) return null; // Skip other validations if field is empty and not required

    // Min/Max validation for numbers
    if (validation.min !== undefined && Number(value) < validation.min) {
      return validation.errorMessage || `Minimum value is ${validation.min}`;
    }

    if (validation.max !== undefined && Number(value) > validation.max) {
      return validation.errorMessage || `Maximum value is ${validation.max}`;
    }

    // MinLength/MaxLength validation for strings
    if (validation.minLength !== undefined && String(value).length < validation.minLength) {
      return validation.errorMessage || `Minimum length is ${validation.minLength} characters`;
    }

    if (validation.maxLength !== undefined && String(value).length > validation.maxLength) {
      return validation.errorMessage || `Maximum length is ${validation.maxLength} characters`;
    }

    // Pattern validation
    if (validation.pattern && !new RegExp(validation.pattern).test(String(value))) {
      return validation.errorMessage || 'Invalid format';
    }

    // MinItems validation for arrays
    if (validation.minItems !== undefined && Array.isArray(value) && value.length < validation.minItems) {
      return validation.errorMessage || `Minimum ${validation.minItems} items required`;
    }

    return null;
  }

  function validateCurrentPage(): boolean {
    formErrors = {};
    let isValid = true;

    currentPage.questions.forEach((question: any) => {
      if (shouldShowQuestion(question)) {
        const value = getNestedValue($applicationData, question.bindsTo);
        const error = validateField(question, value);
        
        if (error) {
          formErrors[question.id] = error;
          isValid = false;
        }
      }
    });

    return isValid;
  }

  // Conditional logic
  function shouldShowQuestion(question: any): boolean {
    if (!question.showWhen) return true;
    
    try {
      return jsonLogic.apply(question.showWhen, $applicationData);
    } catch (error) {
      console.error('Error evaluating showWhen condition:', error);
      return true;
    }
  }

  // Event handlers
  function handleFieldChange(questionId: string, value: any) {
    const question = currentPage.questions.find((q: any) => q.id === questionId);
    if (!question) return;

    // Update nested data
    setNestedValue($applicationData, question.bindsTo, value);
    
    // Clear error for this field
    if (formErrors[questionId]) {
      delete formErrors[questionId];
      formErrors = { ...formErrors };
    }

    // Trigger reactive updates
    $applicationData = { ...$applicationData };
  }

  function handleNext() {
    if (!validateCurrentPage()) {
      return;
    }

    if (currentPageIndex < formSchema.pages.length - 1) {
      onPageChange(currentPageIndex + 1);
    }
  }

  function handleBack() {
    if (currentPageIndex > 0) {
      onPageChange(currentPageIndex - 1);
    }
  }

  function handleSubmit() {
    if (!validateCurrentPage()) {
      return;
    }

    isSubmitting = true;
    onSubmit($applicationData);
  }

  // Reactive updates
  $: if (formSchema && currentPageIndex >= 0 && currentPageIndex < formSchema.pages.length) {
    currentPage = formSchema.pages[currentPageIndex];
  }

  // Get visible questions for current page
  $: visibleQuestions = currentPage?.questions?.filter(shouldShowQuestion) || [];

  $:console.log('Current Page:', currentPage);
  $:console.log('Application Data:', $applicationData);
</script>

{#if currentPage}
  <section class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white">
    {#if $isMobile}
      <div class="flex flex-col justify-center w-full">
        <div class="flex items-center justify-center w-full bg-black py-2 rounded-t-3xl">
          <FormLogo />
        </div>
        <div class="flex flex-col w-full gap-2 px-4 pt-[1rem] justify-center">
          <div class="flex flex-col gap-2 flex-start w-full">
            <h3 class="font-FirstHead text-title">
              {currentPage.pageTitle}
            </h3>
            {#if currentPage.pageDescription}
              <p class="font-FourthHead text-subPara">
                {currentPage.pageDescription}
              </p>
            {/if}
          </div>

          <!-- Questions -->
          <div class="flex flex-col gap-4 mt-4">
            {#each visibleQuestions as question}
              <div class="question-container">
                <!-- Question Label -->
                <div class="mb-2">
                  <label class="font-FourthHead text-subPara text-black">
                    {question.question}
                  </label>
                  {#if question.description}
                    <p class="font-Paragraph text-minParaFont text-gray-600 mt-1">
                      {question.description}
                    </p>
                  {/if}
                </div>

                <!-- Question Input -->
                <div class="question-input">
                  {#if question.type === 'radio'}
                    <div class="grid md:grid-cols-2 gap-2 cursor-pointer">
                      {#each question.options as option}
                        <Radio
  groupName={question.id}
  groupValue={option.value}
  showValue={option.label}
  groupId={`${question.id}_${option.value}`}
  groupVal={getNestedValue($applicationData, question.bindsTo)}
  onClick={() => handleFieldChange(question.id, option.value)}
/>
                      {/each}
                    </div>
                  {:else if question.type === 'select'}
                    <Select
                      options={question.options}
                      value={getNestedValue($applicationData, question.bindsTo)}
                      on:change={(e) => handleFieldChange(question.id, e.detail)}
                      placeholder={question.uiMeta?.placeholder || 'Select an option'}
                    />
                  {:else if question.type === 'text'}
                    <Input
                      type="text"
                      value={getNestedValue($applicationData, question.bindsTo) || ''}
                      on:input={(e) => handleFieldChange(question.id, e.target.value)}
                      placeholder={question.uiMeta?.placeholder}
                      prefix={question.uiMeta?.inputPrefix}
                      suffix={question.uiMeta?.inputSuffix}
                    />
                  {:else if question.type === 'number'}
                    <NumberInput
                      value={getNestedValue($applicationData, question.bindsTo) || ''}
                      on:change={(e) => handleFieldChange(question.id, e.detail)}
                      placeholder={question.uiMeta?.placeholder}
                      min={question.validation?.min}
                      max={question.validation?.max}
                      suffix={question.uiMeta?.suffix}
                    />
                  {:else if question.type === 'currency'}
                    <CurrencyInput
                      value={getNestedValue($applicationData, question.bindsTo) || ''}
                      on:change={(e) => handleFieldChange(question.id, e.detail)}
                      placeholder={question.uiMeta?.placeholder}
                      prefix={question.uiMeta?.inputPrefix}
                      min={question.validation?.min}
                      max={question.validation?.max}
                    />
                  {/if}
                </div>

                <!-- Error Message -->
                {#if formErrors[question.id]}
                  <div class="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
                    <p class="text-red-600 text-sm font-Paragraph">
                      {formErrors[question.id]}
                    </p>
                  </div>
                {/if}

                <!-- UI Meta Description -->
                {#if question.uiMeta?.description}
                  <div class="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                    <p class="text-blue-700 text-sm font-Paragraph">
                      {question.uiMeta.description}
                    </p>
                  </div>
                {/if}
              </div>
            {/each}
          </div>

          <!-- Navigation -->
          <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
            {#if currentPage.navigation?.backButton}
              <button
                type="button"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
                on:click={handleBack}
              >
                {currentPage.navigation.backButton.text}
              </button>
            {:else}
              <div></div>
            {/if}

            {#if currentPage.navigation?.nextButton}
              <button
                type="button"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md bg-btnBg text-black"
                on:click={handleNext}
                disabled={!validateCurrentPage()}
              >
                {currentPage.navigation.nextButton.text}
              </button>
            {/if}

            {#if currentPage.navigation?.submitButton}
              <button
                type="button"
                class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md bg-btnBg text-black"
                on:click={handleSubmit}
                disabled={!validateCurrentPage() || isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : currentPage.navigation.submitButton.text}
              </button>
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <!-- Desktop Layout -->
      <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2 flex-start w-full">
          <h3 class="font-FirstHead text-title xs:text-minHeadFont sm:text-headFont w-[80%]">
            {currentPage.pageTitle}
          </h3>
          {#if currentPage.pageDescription}
            <p class="font-FourthHead text-subParaFont lg:text-paraFont">
              {currentPage.pageDescription}
            </p>
          {/if}
        </div>

        <!-- Questions for Desktop -->
        <div class="flex flex-col gap-4 mt-[2rem]">
          {#each visibleQuestions as question}
            <div class="question-container">
              <div class="mb-2">
                <label class="font-FourthHead text-subParaFont lg:text-paraFont text-black">
                  {question.question}
                </label>
                {#if question.description}
                  <p class="font-Paragraph text-minParaFont md:text-subParaFont text-gray-600 mt-1">
                    {question.description}
                  </p>
                {/if}
              </div>

              <div class="question-input">
                {#if question.type === 'radio'}
                  <div class="grid md:grid-cols-2 gap-2 xl:gap-4 cursor-pointer">
                    {#each question.options as option}
                      <Radio
  groupName={question.id}
  groupValue={option.value}
  showValue={option.label}
  groupId={`${question.id}_${option.value}`}
  groupVal={getNestedValue($applicationData, question.bindsTo)}
  onClick={() => handleFieldChange(question.id, option.value)}
/>
                    {/each}
                  </div>
                {:else if question.type === 'select'}
                  <Select
                    options={question.options}
                    value={getNestedValue($applicationData, question.bindsTo)}
                    on:change={(e) => handleFieldChange(question.id, e.detail)}
                    placeholder={question.uiMeta?.placeholder || 'Select an option'}
                  />
                {:else if question.type === 'text'}
                  <Input
                    type="text"
                    value={getNestedValue($applicationData, question.bindsTo) || ''}
                    on:input={(e) => handleFieldChange(question.id, e.target.value)}
                    placeholder={question.uiMeta?.placeholder}
                    prefix={question.uiMeta?.inputPrefix}
                    suffix={question.uiMeta?.inputSuffix}
                  />
                {:else if question.type === 'number'}
                  <NumberInput
                    value={getNestedValue($applicationData, question.bindsTo) || ''}
                    on:change={(e) => handleFieldChange(question.id, e.detail)}
                    placeholder={question.uiMeta?.placeholder}
                    min={question.validation?.min}
                    max={question.validation?.max}
                    suffix={question.uiMeta?.suffix}
                  />
                {:else if question.type === 'currency'}
                  <CurrencyInput
                    value={getNestedValue($applicationData, question.bindsTo) || ''}
                    on:change={(e) => handleFieldChange(question.id, e.detail)}
                    placeholder={question.uiMeta?.placeholder}
                    prefix={question.uiMeta?.inputPrefix}
                    min={question.validation?.min}
                    max={question.validation?.max}
                  />
                {/if}
              </div>

              {#if formErrors[question.id]}
                <div class="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
                  <p class="text-red-600 text-sm font-Paragraph">
                    {formErrors[question.id]}
                  </p>
                </div>
              {/if}

              {#if question.uiMeta?.description}
                <div class="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                  <p class="text-blue-700 text-sm font-Paragraph">
                    {question.uiMeta.description}
                  </p>
                </div>
              {/if}
            </div>
          {/each}
        </div>

        <!-- Navigation for Desktop -->
        <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
          {#if currentPage.navigation?.backButton}
            <button
              type="button"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
              on:click={handleBack}
            >
              {currentPage.navigation.backButton.text}
            </button>
          {:else}
            <div></div>
          {/if}

          {#if currentPage.navigation?.nextButton}
            <button
              type="button"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md bg-btnBg text-black"
              on:click={handleNext}
              disabled={!validateCurrentPage()}
            >
              {currentPage.navigation.nextButton.text}
            </button>
          {/if}

          {#if currentPage.navigation?.submitButton}
            <button
              type="button"
              class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md bg-btnBg text-black"
              on:click={handleSubmit}
              disabled={!validateCurrentPage() || isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : currentPage.navigation.submitButton.text}
            </button>
          {/if}
        </div>
      </div>
    {/if}
  </section>
{/if}

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }
  
  .question-container {
    margin-bottom: 1.5rem;
  }
  
  .question-input {
    margin-top: 0.5rem;
  }
</style> 