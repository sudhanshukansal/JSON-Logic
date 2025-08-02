<script>
  import { goto } from "$app/navigation";
  import { onMount, onDestroy } from "svelte";

  let product = "";
  let subject = "";
  let message = "";
  let attachments = [];
  let submitting = false;
  let error = "";
  let success = false;
  let showPreview = false;
  const maxMessageLength = 500;
  let previewUrls = [];

  const products = [
    "Loan Calculators",
    "Financial Planners",
    "MoneyMap",
    "Loan Services",
    "Payment Related",
    "Purchased Report Issues",
    "Other",
  ];

  const productGuidance = {
    "Loan Calculators":
      "Please specify which calculator (e.g., EMI, Interest Rate) and the issue encountered.",
    "Financial Planners":
      "Include details about the planner tool or feature you’re using.",
    MoneyMap: "Provide your MoneyMap account ID if applicable.",
    "Loan Services":
      "Mention the loan type (e.g., personal, home) or application number if known.",
    "Payment Related":
      "Describe the payment issue, including transaction ID if available.",
    "Purchased Report Issues":
      "Specify the report type and the issue you are facing with it.",
    Other: "Describe the issue in detail for quick resolution.",
  };

  onMount(() => {
    const draft = JSON.parse(localStorage.getItem("ticketDraft") || "{}");
    product = draft.product || "";
    subject = draft.subject || "";
    message = draft.message || "";
  });

  onDestroy(() => {
    previewUrls.forEach((url) => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    });
  });

  function saveDraft() {
    localStorage.setItem(
      "ticketDraft",
      JSON.stringify({ product, subject, message })
    );
  }

  async function handleSubmit() {
    if (!showPreview) {
      previewUrls = await Promise.all(
        attachments.map(async (file) => {
          try {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.src = url;
            await new Promise((resolve, reject) => {
              img.onload = resolve;
              img.onerror = () =>
                reject(new Error(`Failed to load ${file.name}`));
            });
            return url;
          } catch (e) {
            console.error(e);
            const reader = new FileReader();
            return new Promise((resolve) => {
              reader.onload = () => resolve(reader.result);
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(file);
            });
          }
        })
      );
      showPreview = true;
      return;
    }

    submitting = true;
    error = "";
    success = false;

    try {
      const formData = new FormData();
      formData.append("product", product);
      formData.append("subject", subject);
      formData.append("message", message);
      attachments.forEach((file, index) => {
        formData.append(`attachment${index}`, file);
      });

      const response = await fetch("/api/tickets", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to create ticket");

      // Reset form fields
      product = "";
      subject = "";
      message = "";
      attachments = [];
      previewUrls.forEach((url) => {
        if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
      previewUrls = [];
      localStorage.removeItem("ticketDraft");

      // Show thank you message
      success = true;
      setTimeout(() => (success = false), 5000); // Hide after 5 seconds
    } catch (err) {
      error = err.message;
      setTimeout(() => (error = ""), 3000);
    } finally {
      submitting = false;
      showPreview = false;
    }
  }

  function handleFileChange(event) {
    const files = Array.from(event.target.files);
    const maxSize = 5 * 1024 * 1024; // 5MB
    const validFiles = files.filter((file) => {
      if (file.size > maxSize) {
        error = `File "${file.name}" exceeds 5MB limit`;
        setTimeout(() => (error = ""), 3000);
        return false;
      }
      if (!file.type.startsWith("image/")) {
        error = `File "${file.name}" must be an image`;
        setTimeout(() => (error = ""), 3000);
        return false;
      }
      return true;
    });

    if (validFiles.length + attachments.length > 3) {
      error = "Maximum 3 attachments allowed";
      setTimeout(() => (error = ""), 3000);
      return;
    }

    attachments = [...attachments, ...validFiles].slice(0, 3);
  }

  function removeAttachment(index) {
    if (previewUrls[index] && previewUrls[index].startsWith("blob:"))
      URL.revokeObjectURL(previewUrls[index]);
    attachments = attachments.filter((_, i) => i !== index);
    previewUrls = previewUrls.filter((_, i) => i !== index);
  }
</script>

{#if showPreview}
  <!-- Confirmation Preview Modal -->
  <div
    class="fixed inset-0 bg-gray-700 bg-opacity-75 flex items-center justify-center z-50"
  >
    <div
      class="bg-white p-6 rounded-xl shadow-2xl max-w-lg w-full mx-4 transform transition-all duration-300 scale-100"
    >
      <h3
        class="font-FourthHead text-title mb-6 text-gray-800 text-center border-b pb-2"
      >
        Confirm Your Ticket
      </h3>
      <div class="space-y-1 text-gray-700">
        <p>
          <span class="font-FourthHead text-para">Product:</span>
          <span class="ml-2 font-Paragraph text-para">{product || "N/A"}</span>
        </p>
        <p>
          <span class="font-FourthHead text-para">Subject:</span>
          <span class="ml-2 font-Paragraph text-para">{subject || "N/A"}</span>
        </p>
        <p>
          <span class="font-FourthHead text-para">Message:</span>
          <span class="ml-2 font-Paragraph text-para">{message || "N/A"}</span>
        </p>
        {#if attachments.length > 0}
          <div>
            <span class="font-FourthHead text-para">Attachments:</span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              {#each attachments as file, index (file.name)}
                <div class="relative">
                  {#if previewUrls[index]}
                    <img
                      src={previewUrls[index]}
                      alt={file.name}
                      class="w-full h-32 object-cover rounded-lg border border-gray-300"
                      loading="lazy"
                    />
                    <span
                      class="text-xs text-gray-500 mt-1 block text-center truncate"
                      >{file.name}</span
                    >
                  {:else}
                    <div
                      class="w-full h-32 bg-gray-200 flex items-center justify-center rounded-lg"
                    >
                      <span class="text-leastPara font-Paragraph text-gray-500"
                        >Failed to load {file.name}</span
                      >
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>
      <div class="mt-6 flex justify-center gap-4">
        <button
          on:click={() => {
            showPreview = false;
            previewUrls.forEach((url) => {
              if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
            });
            previewUrls = [];
          }}
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors font-Paragraph text-para"
        >
          Edit
        </button>
        <button
          on:click={handleSubmit}
          disabled={submitting}
          class="px-4 py-2 bg-btnBg text-black rounded-md disabled:bg-gray-400 transition-colors font-Paragraph text-para"
        >
          {submitting ? "Submitting..." : "Confirm & Submit"}
        </button>
      </div>
    </div>
  </div>
{:else if success}
  <!-- Thank You Message -->
  <div class="mx-auto flex justify-center items-center">
    <div
      class="p-6 bg-white rounded-lg shadow-md border-t-4 border-green-600 ml-4 mr-4 sm:ml-0 sm:mr-0"
    >
      <div class="text-center">
        <h2 class="font-FourthHead text-subTitle text-green-800 mb-4">
          Thank You!
        </h2>
        <p class="text-gray-700 mb-6 font-Paragraph text-para">
          Your ticket has been successfully submitted. Our Digital DSA team will
          assist you soon.
        </p>
        <button
          on:click={() => (success = false)}
          class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-Paragraph text-para"
        >
          Raise Another Ticket
        </button>
      </div>
    </div>
  </div>
{:else}
  <!-- Main Form -->
  <div class="max-w-7xl mx-auto bg-white p-4 rounded-md shadow-md border">
    <div class="flex flex-col justify-between mt-1 mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Raise Ticket</h2>
      <p class="text-sm text-gray-500">
        Please fill out the form below to raise a ticket.
      </p>
    </div>

    <form on:submit|preventDefault={handleSubmit} class="space-y-6">
      <div>
        <label
          for="productSelect"
          class="block font-FourthHead text-para text-gray-700 mb-1"
        >
          Product <span class="text-dangerColor">*</span>
        </label>
        <select
          bind:value={product}
          on:change={saveDraft}
          id="productSelect"
          class="mt-1 w-full p-2 border font-Paragraph text-para rounded-md focus:ring-btnBg focus:ring-2 bg-gray-50 outline-none"
          required
        >
          <option value="">Select Product</option>
          {#each products as prod}
            <option value={prod}>{prod}</option>
          {/each}
        </select>
        {#if product}
          <p class="text-leastPara font-Paragraph text-gray-500 mt-1 italic">
            {productGuidance[product]}
          </p>
        {/if}
      </div>

      <div>
        <label
          for="subjectInput"
          class="block font-FourthHead text-para text-gray-700 mb-1"
        >
          Subject <span class="text-dangerColor">*</span>
        </label>
        <input
          bind:value={subject}
          on:input={saveDraft}
          id="subjectInput"
          class="mt-1 w-full p-2 border border-gray-300 font-Paragraph text-para outline-none rounded-md focus:ring-btnBg focus:ring-2 bg-gray-50"
          placeholder="e.g., Issue with MoneyMap Calculation"
          required
        />
      </div>

      <div>
        <label
          for="messageInput"
          class="block font-FourthHead text-para text-gray-700 mb-1"
        >
          Message <span class="text-dangerColor">*</span>
          <span class="text-xs text-gray-500 ml-2"
            >({message.length}/{maxMessageLength})</span
          >
        </label>
        <textarea
          bind:value={message}
          on:input={saveDraft}
          rows="4"
          maxlength={maxMessageLength}
          id="messageInput"
          class="mt-1 w-full p-2 border border-gray-300 font-Paragraph text-para rounded-md focus:ring-btnBg focus:ring-2 outline-none bg-gray-50"
          placeholder="Please describe your issue related to Digital DSA products or services..."
          required
        ></textarea>
        <div class="mt-4 flex items-center flex-col w-full md:flex-row gap-10">
          <div class=" md:min-w-1/4">
            <label
              for="fileInput"
              class="block font-FourthHead text-para text-gray-700 mb-1"
            >
              Attach Screenshots (Optional, max 3)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              id="fileInput"
              on:change={handleFileChange}
              class="mt-1 w-full p-1 border border-gray-300 rounded-md bg-gray-50 text-gray-700 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-btnBg file:text-black file:text-subParaFont file:cursor-pointer"
            />
            <p class="text-leastPara font-Paragraph text-gray-500 mt-1">
              Upload screenshots (PNG, JPG, max 5MB each)
            </p>
          </div>

          <div class="md:max-w-1/2">
            {#if attachments.length > 0}
              <div class="flex mt-2 gap-5">
                {#each attachments as file, index (file.name)}
                  <div
                    class="flex gap-2 items-center justify-between bg-gray-100 px-3 py-2 rounded"
                  >
                    <span
                      class="text-leastPara font-Paragraph w-16 overflow-hidden text-gray-700 truncate max-w-xs"
                      >{file.name}</span
                    >
                    <button
                      type="button"
                      on:click={() => removeAttachment(index)}
                      class="text-red-600 text-sm hover:text-red-800"
                    >
                      <i class="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        </div>
      </div>

      {#if error}
        <p class="text-red-600 bg-red-100 p-2 rounded">{error}</p>
      {/if}

      <div class="flex justify-center">
        <button
          type="submit"
          disabled={submitting}
          class="py-2 px-4 bg-btnBg text-text-gray-700 rounded-md disabled:bg-gray-400 transition-colors font-Paragraph text-para"
        >
          {submitting ? "Submitting..." : "Preview & Submit"}
        </button>
      </div>
    </form>
  </div>
{/if}
