<script lang="ts">
  import { onMount } from 'svelte';
  import FormRenderer from '$lib/components/FormRenderer.svelte';
  import { applicationData } from '$lib/store/stores';
  import formSchema from '$lib/data/form-schema.json';

  let currentPageIndex = 0;
  let formData: any = {};

  function handlePageChange(pageIndex: number) {
    currentPageIndex = pageIndex;
  }

  function handleSubmit(data: any) {
    console.log('Form submitted with data:', data);
    formData = data;
    
    // Here you would typically send the data to your backend
    alert('Form submitted successfully! Check console for data.');
  }

  onMount(() => {
    // Initialize application data if needed
    if (!$applicationData) {
      $applicationData = {};
    }
  });
</script>

<svelte:head>
  <title>Loan Application Form Demo</title>
</svelte:head>

<div class="min-h-screen bg-gray-50 py-8">
  <div class="container mx-auto px-4">
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">
        Loan Application Form Demo
      </h1>
      <p class="text-gray-600">
        This is a demonstration of the JSON-driven form system with nested data binding
      </p>
    </div>

    <!-- Form Progress Indicator -->
    <div class="max-w-md mx-auto mb-8">
      <div class="flex justify-between items-center">
        {#each formSchema.pages as page, index}
          <div class="flex flex-col items-center">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
              {index <= currentPageIndex 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-600'}">
              {index + 1}
            </div>
            <div class="text-xs mt-1 text-gray-600 text-center">
              {page.pageTitle}
            </div>
          </div>
          {#if index < formSchema.pages.length - 1}
            <div class="flex-1 h-0.5 bg-gray-200 mx-2"></div>
          {/if}
        {/each}
      </div>
    </div>

    <!-- Form Renderer -->
    <FormRenderer
      {formSchema}
      {currentPageIndex}
      onPageChange={handlePageChange}
      onSubmit={handleSubmit}
    />

    <!-- Debug Information -->
    {#if Object.keys(formData).length > 0}
      <div class="max-w-4xl mx-auto mt-8">
        <details class="bg-white rounded-lg shadow p-6">
          <summary class="text-lg font-semibold text-gray-900 cursor-pointer">
            Form Data (Debug View)
          </summary>
          <pre class="mt-4 text-sm text-gray-700 overflow-auto max-h-96">
            {JSON.stringify(formData, null, 2)}
          </pre>
        </details>
      </div>
    {/if}

    <!-- Current Application Data -->
    <div class="max-w-4xl mx-auto mt-4">
      <details class="bg-white rounded-lg shadow p-6">
        <summary class="text-lg font-semibold text-gray-900 cursor-pointer">
          Current Application Data
        </summary>
        <pre class="mt-4 text-sm text-gray-700 overflow-auto max-h-96">
          {JSON.stringify($applicationData, null, 2)}
        </pre>
      </details>
    </div>
  </div>
</div>

<style>
  details {
    border: 1px solid #e5e7eb;
  }
  
  details summary {
    outline: none;
  }
  
  details summary:hover {
    background-color: #f9fafb;
  }
  
  pre {
    background-color: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 0.375rem;
    padding: 1rem;
  }
</style> 