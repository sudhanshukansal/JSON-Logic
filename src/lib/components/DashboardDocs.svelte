<script>
  import { imagekit } from "$lib/imagekit/imagekit";
  import { formatDate } from "$lib/utils/date";
  import Modal from "$lib/components/Modal.svelte";
  import {
    FileText,
    CheckCircle2,
    AlertCircle,
    Clock,
    Folder,
    Plus,
    Search,
    Loader,
  } from "lucide-svelte";
  import { createEventDispatcher } from "svelte";

  const dispatch = createEventDispatcher();

  export let documentType = "";
  export let data;
  export let existingUrl = "";

  const now = new Date();
  let docs = {};
  let dialogBox;
  let showDeleteModal = false;
  let documentToDelete = null;
  let loading = false;
  let error = "";
  let preview = existingUrl;
  let isSubmitting = false;
  let showPreview = false;
  let currentFile = null;
  let searchQuery = "";

  const DOCUMENT_DISPLAY_NAMES = {
    aadhar: "Aadhar Proof",
    employment: "Employment Proof",
    pan: "PAN Card",
  };

  $: userNumber = data.user.mobileNumber;

  $: docs = data.Documents || {};
  $: documentEntries = Object.entries(docs || {});
  $: verifyCount = 0;
  $: pendingCount = 0;
  $: rejectCount = 0;
  $: label = "";

  $: formattedTotalSize =
    documentEntries.length === 0
      ? "0"
      : documentEntries.length < 10
        ? `0${documentEntries.length}`
        : documentEntries.length.toString();

  $: formattedVerifyCount =
    verifyCount === 0
      ? "0"
      : verifyCount < 10
        ? `0${verifyCount}`
        : verifyCount.toString();

  $: formattedPendingCount =
    pendingCount === 0
      ? "0"
      : pendingCount < 10
        ? `0${pendingCount}`
        : pendingCount.toString();

  $: formattedRejectCount =
    rejectCount === 0
      ? "0"
      : rejectCount < 10
        ? `0${rejectCount}`
        : rejectCount.toString();

  $: {
    documentEntries.map(([key, value]) => {
      if (value) {
        if (value.status === "verified") {
          verifyCount += 1;
        } else if (value.status === "pending") {
          pendingCount += 1;
        } else if (value.status === "rejected") {
          rejectCount += 1;
        }
      }
    });
  }

  function handleDeleteClick(docType) {
    documentToDelete = docType;
    showDeleteModal = true;
  }

  function confirmDelete() {
    if (documentToDelete) {
      deleteDocument(documentToDelete);
      showDeleteModal = false;
      documentToDelete = null;
    }
  }

  function cancelDelete() {
    showDeleteModal = false;
    documentToDelete = null;
    enableScroll();
  }

  function enableScroll() {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }

  function formatFileSize(bytes) {
    if (!bytes) return "0 bytes";

    const units = ["bytes", "KB", "MB", "GB"];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    // For bytes, don't show decimals
    if (unitIndex === 0) {
      return `${Math.round(size)} ${units[unitIndex]}`;
    }

    // For KB, MB, GB show up to 2 decimal places
    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }

  async function handleSubmit() {
    if (!currentFile) return;

    try {
      isSubmitting = true;
      await uploadFile(currentFile);
      showPreview = false;
      currentFile = null;
    } catch (err) {
      error = "Upload failed. Please try again.";
    } finally {
      isSubmitting = false;
    }
  }

  async function handleDownload(url, fileName) {
    try {
      if (!url) {
        error = "Download URL not found";
        return;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName || "document";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("Download failed:", err);
      error = "Failed to download document";
    }
  }

  async function handleFileInput(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      label = event.target.id.replace("file-input-", "");

      const displayName = DOCUMENT_DISPLAY_NAMES[label] || label;
      // Validate file type
      if (!isValidFileType(file)) {
        error = "Please upload only images or PDF files.";
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        error = "File size should be less than 5MB";
        return;
      }

      error = "";

      currentFile = new File([file], file.name, {
        type: file.type,
        lastModified: file.lastModified,
      });

      // Add display name
      currentFile.displayName = displayName;

      // Handle preview for images
      if (preview) URL.revokeObjectURL(preview);
      preview = URL.createObjectURL(file);

      showPreview = true;
    } catch (err) {
      console.error("File input error:", err);
      error = "Error processing file. Please try again.";
    }
  }

  async function uploadFile(file) {
    try {
      loading = true;
      error = "";

      // 1. Upload to ImageKit
      const imagekitResponse = await imagekit.upload({
        file,
        fileName: `${label}-${file.name}`,
        folder: label,
      });

      // 2. Prepare document data
      const docData = {
        id: Date.now(), // Generate unique ID
        icon:
          file.type === "application/pdf"
            ? ""
            : imagekitResponse.thumbnailUrl || imagekitResponse.url,
        name: DOCUMENT_DISPLAY_NAMES[label] || label,
        size: formatFileSize(imagekitResponse.size),
        uploadDate: formatDate(now, "dd MMM yyyy"),
        status: "pending",
        type: label,
        url: imagekitResponse.url,
        rejectionReason: "",
        preview:
          file.type === "application/pdf" ? null : URL.createObjectURL(file),
        fileName: file.name,
        fileType: file.type,
        originalSize: file.size,
      };

      // 3. Save to database
      const dbResponse = await fetch("/api/save-documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          label,
          userNumber,
          docs: docData,
        }),
      });

      if (!dbResponse.ok) {
        const responseData = await dbResponse.json();
        throw new Error(responseData.message || "Failed to save document");
      }

      // 4. Update local state
      if (docs[label]) {
        docs[label] = { ...docData };

        docs = { ...docs };
      }

      // 5. Notify parent component
      dispatch("update", {
        type: label,
        url: imagekitResponse.url,
        size: formatFileSize(imagekitResponse.size),
        date: formatDate(now, "dd MMM yyyy"),
      });

      return imagekitResponse.url;
    } catch (err) {
      error = err.message || "Upload failed. Please try again.";
      console.error("Upload failed:", err);
      throw err;
    } finally {
      loading = false;
    }
  }

  async function deleteDocument(label) {
    try {
      const response = await fetch("/api/save-documents", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          label,
          userNumber,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete document");
      }

      // Update local state
      if (docs[label]) {
        delete docs[label];
        docs = { ...docs }; // Trigger Svelte reactivity
      }

      // Notify parent component if needed
      dispatch("update", { type: label, url: "" });
    } catch (err) {
      error = err.message || "Delete failed. Please try again.";
      console.error("Delete failed:", err);
    }
  }

  function isValidFileType(file) {
    return file.type.startsWith("image/") || file.type === "application/pdf";
  }

  function getStatusIcon(status) {
    switch (status) {
      case "verified":
        return { component: CheckCircle2, color: "text-green-500" };
      case "rejected":
        return { component: AlertCircle, color: "text-dangerColor" };
      case "pending":
        return { component: Clock, color: "text-amber-500" };
      default:
        return { component: Clock, color: "text-amber-500" };
    }
  }

  function getStatusText(status) {
    switch (status) {
      case "verified":
        return "Verified";
      case "rejected":
        return "Rejected";
      case "pending":
        return "Pending";
      default:
        return "Pending";
    }
  }

  function closeModal() {
    showPreview = false;
    currentFile = null;
    if (preview) URL.revokeObjectURL(preview);
    preview = "";
  }
</script>

<div class="max-w-7xl mx-auto fade-in">
  <div
    class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4"
  >
    <div>
      <h1 class="font-FourthHead text-subTitle text-gray-800">Document Management</h1>
      <p class="font-Paragraph text-para text-gray-600">Upload and manage your KYC documents</p>
    </div>
  </div>

  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
    <div class="bg-white rounded-xl shadow p-4 text-center">
      <div
        class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4"
      >
        <FileText size={24} class="text-blue-600" />
      </div>
      <h3 class="font-Paragraph text-para">Total Documents</h3>
      <p class="font-FourthHead text-subTitle mt-1">{formattedTotalSize}</p>
    </div>

    <div class="bg-white rounded-xl shadow p-4 text-center">
      <div
        class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4"
      >
        <CheckCircle2 size={24} class="text-green-600" />
      </div>
      <h3 class="font-Paragraph text-para">Verified</h3>
      <p class="font-FourthHead text-subTitle mt-1">{formattedVerifyCount}</p>
    </div>

    <div class="bg-white rounded-xl shadow p-4 text-center">
      <div
        class="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4"
      >
        <Clock size={24} class="text-amber-600" />
      </div>
      <h3 class="font-Paragraph text-para">Pending</h3>
      <p class="font-FourthHead text-subTitle mt-1">{formattedPendingCount}</p>
    </div>

    <div class="bg-white rounded-xl shadow p-4 text-center">
      <div
        class="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4"
      >
        <AlertCircle size={24} class="text-red-600" />
      </div>
      <h3 class="font-Paragraph text-para">Rejected</h3>
      <p class="font-FourthHead text-subTitle mt-1">{formattedRejectCount}</p>
    </div>
  </div>

  <div class="bg-white rounded-xl shadow p-6 mb-6">
    <h2 class="font-FourthHead text-sectionHeading text-gray-800">Required Documents</h2>
    <p class="text-gray-600 mb-4 font-Paragraph text-para">
      Please upload the following documents to complete your KYC process.
    </p>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <!-- Aadhar Card Input -->
      <div
        class="border border-dashed border-gray-300 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer relative"
      >
        {#if !docs["aadhar"]}
          <input
            id="file-input-aadhar"
            type="file"
            on:change={(e) => handleFileInput(e)}
            accept="image/*,.pdf"
            disabled={loading}
            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div class="flex items-center justify-center flex-col text-center">
            <Plus size={24} class="text-gray-400 mb-2" />
            <h3 class="font-Paragraph text-gray-900 text-para">Aadhar Proof</h3>
            <p class="font-Paragraph text-leastPara text-gray-500 mt-1">
              Required for your address verification
            </p>
          </div>
        {:else}
          <div
            class="absolute inset-0 bg-gray-100 opacity-50 cursor-not-allowed"
          ></div>
          <div class="flex items-center justify-center flex-col text-center">
            <Folder size={24} class="text-blue-500 mb-2" />
            <CheckCircle2
              size={20}
              class="text-green-500  absolute right-2 top-2"
            />
            <h3 class="font-Paragraph text-gray-900 text-para">Aadhar Proof</h3>
            <p class="font-Paragraph text-leastPara text-gray-500 mt-1">Document already uploaded</p>
          </div>
        {/if}
      </div>

      <!-- Employment Proof Input -->
      <div
        class="border border-dashed border-gray-300 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer relative"
      >
        {#if !docs["employment"]}
          <input
            id="file-input-employment"
            type="file"
            on:change={(e) => handleFileInput(e)}
            accept="image/*,.pdf"
            disabled={loading}
            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div class="flex items-center justify-center flex-col text-center">
            <Plus size={24} class="text-gray-400 mb-2" />
            <h3 class="font-Paragraph text-gray-900 text-para">Employment Proof</h3>
            <p class="font-Paragraph text-leastPara text-gray-500 mt-1">Upload employment letter</p>
          </div>
        {:else}
          <div
            class="absolute inset-0 bg-gray-100 opacity-50 cursor-not-allowed"
          ></div>
          <div class="flex items-center justify-center flex-col text-center">
            <Folder size={24} class="text-blue-500 mb-2" />
            <CheckCircle2
              size={20}
              class="text-green-500  absolute right-2 top-2"
            />
            <h3 class="font-Paragraph text-gray-900 text-para">Employment Proof</h3>
            <p class="font-Paragraph text-leastPara text-gray-500 mt-1">Document already uploaded</p>
          </div>
        {/if}
      </div>

      <!-- PAN Card Input -->
      <div
        class="border border-dashed border-gray-300 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer relative"
      >
        {#if !docs["pan"]}
          <input
            id="file-input-pan"
            type="file"
            on:change={(e) => handleFileInput(e)}
            accept="image/*,.pdf"
            disabled={loading}
            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div class="flex items-center justify-center flex-col text-center">
            <Plus size={24} class="text-gray-400 mb-2" />
            <h3 class="font-Paragraph text-gray-900 text-para">PAN Card</h3>
            <p class="font-Paragraph text-leastPara text-gray-500 mt-1">Upload PAN</p>
          </div>
        {:else}
          <div
            class="absolute inset-0 bg-gray-100 opacity-50 cursor-not-allowed"
          ></div>
          <div class="flex items-center justify-center flex-col text-center">
            <Folder size={24} class="text-blue-500 mb-2" />
            <CheckCircle2
              size={20}
              class="text-green-500  absolute right-2 top-2"
            />
            <h3 class="font-Paragraph text-gray-900 text-para">PAN Card</h3>
            <p class="font-Paragraph text-leastPara text-gray-500 mt-1">Document already uploaded</p>
          </div>
        {/if}
      </div>
    </div>
  </div>

  <div class="bg-white rounded-xl shadow overflow-hidden mb-6">
    <div class="p-4 border-b border-gray-200">
      <div
        class="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <h2 class="font-FourthHead text-sectionHeading text-gray-800">Your Documents</h2>
        <!-- <div class="relative flex-1 md:max-w-xs">
          <Search
            class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search documents..."
            bind:value={searchQuery}
            class="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div> -->
      </div>
    </div>

    <div class="overflow-x-auto w-full">
      <table class="w-full min-w-[800px]">
        <thead>
          <tr class="bg-gray-50">
            <th
              class="px-6 py-3 text-left text-leastPara font-Paragraph text-gray-500 uppercase tracking-wider"
              >Document</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-Paragraph text-gray-500 uppercase tracking-wider"
              >Size</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-Paragraph text-gray-500 uppercase tracking-wider"
              >Upload Date</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-Paragraph text-gray-500 uppercase tracking-wider"
              >Status</th
            >
            <th
              class="px-6 py-3 text-ceter text-leastPara font-Paragraph text-gray-500 uppercase tracking-wider"
              >Action</th
            >
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 w-full">
          {#each documentEntries as [key, value]}
            <tr class="hover:bg-gray-50">
              <td class="px-6 py-4 text-nowrap">
                <div class="flex items-center">
                  <div
                    class="w-10 h-10 rounded bg-gray-100 flex items-center justify-center mr-3"
                  >
                    {#if value.url && value.url.toLowerCase().endsWith(".pdf")}
                      <i class="fa-solid fa-file-pdf text-gray-500 text-xl"></i>
                    {:else if value.icon}
                      <img src={value.icon} alt="" class="h-4" />
                    {/if}
                  </div>
                  <div class="text-no-wrap">
                    <p class="font-Paragraph text-para text-gray-900">{value.name}</p>
                    <p class="font-Paragraph text-leastPara text-gray-500">
                      Document Type: {value.type.charAt(0).toUpperCase() +
                        value.type.slice(1)}
                    </p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-gray-900 text-center font-Paragraph text-para">
                {value.size}</td
              >
              <td class="px-6 py-4 whitespace-nowrap text-gray-900 text-center font-Paragraph text-para"
                >{value.uploadDate}</td
              >
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <div class="flex items-center justify-center">
                  <svelte:component
                    this={getStatusIcon(value.status).component}
                    size={18}
                    class={getStatusIcon(value.status).color}
                  />
                  <span class="ml-2 text-para font-Paragraph text-gray-900 text-center"
                    >{getStatusText(value.status)}</span
                  >
                </div>
                {#if value.status === "rejected" && value.rejectionReason}
                  <p class="text-leastPara text-dangerColor mt-1">
                    {value.rejectionReason}
                  </p>
                {/if}
              </td>
              <td class="px-6 py-4 text-nowrap">
                <div class="flex space-x-2 items-center flex-nowrap justify-center">
                  <div class="relative">
                    <button
                      type="submit"
                      class="p-1 hover:bg-gray-100 rounded relative cursor-pointer"
                      title={value.url ? "Replace" : "Upload"}
                    >
                      <i class="fa-solid fa-upload text-gray-500"></i>
                      <input
                        id="file-input-{value.type}"
                        type="file"
                        on:change={(e) => handleFileInput(e)}
                        accept="image/*,.pdf"
                        disabled={loading}
                        class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </button>
                  </div>
                  <!-- Replace the existing download button -->
                  <div class="relative">
                    <button
                      type="button"
                      class="p-1 hover:bg-gray-100 rounded cursor-pointer"
                      title="Download"
                      on:click={() => handleDownload(value.url, value.fileName)}
                      disabled={!value.url}
                    >
                      <i
                        class="fa-solid fa-download text-gray-500"
                        class:opacity-50={!value.url}
                      ></i>
                    </button>
                  </div>
                  <div class="relative">
                    <button on:click={() => handleDeleteClick(value.type)}>
                      <img src="/pngs/trash.png" alt="" class="h-[1.1rem]" />
                    </button>
                  </div>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

{#if showPreview}
  <div class="modal-overlay">
    <div class="modal-content">
      <div class="relative overflow-y-auto max-h-[80vh]">
        {#if currentFile}
          {#if currentFile.type.startsWith("image/")}
            <img src={preview} alt="Preview" class="preview-image" />
          {:else if currentFile.type === "application/pdf"}
            <div class="pdf-placeholder">
              <FileText size={48} class="text-gray-400" />
              <p class="mt-2 text-gray-600">{currentFile.name}</p>
            </div>
          {/if}
        {/if}
      </div>
      <div class="modal-actions">
        <label class="reupload-btn">
          <input
            type="file"
            on:change={handleFileInput}
            accept="image/*,.pdf"
            class="hidden"
          />
          Re-upload
        </label>

        <button
          class="submit-btn"
          on:click={handleSubmit}
          disabled={isSubmitting}
        >
          {#if isSubmitting}
            <Loader class="animate-spin" size={16} />
            <span class="ml-2">Uploading...</span>
          {:else}
            Submit
          {/if}
        </button>
      </div>

      {#if error}
        <p class="error-message">{error}</p>
      {/if}
      <button class="remove-btn" on:click={closeModal}>×</button>
    </div>
  </div>
{/if}

{#if showDeleteModal}
  <Modal bind:showModal={showDeleteModal} bind:dialog={dialogBox}>
    <div class="flex flex-col gap-6 w-full">
      <!-- Modal Header -->
      <h2 class="text-minSubHead font-FourthHead text-gray-800">
        Are you sure you want to leave?
      </h2>

      <!-- Modal Body -->
      <p class="font-Paragraph text-subParaFont text-gray-600">
        If you go back to the homepage, all your form data will be lost. This
        action cannot be undone.
      </p>

      <!-- Modal Actions -->
      <div class="flex justify-end items-center gap-4 mt-4">
        <button
          type="button"
          class="w-full rounded-full border px-[2rem] py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto bg-btnBg text-black"
          on:click={cancelDelete}>Cancel</button
        >

        <button
          type="button"
          class="w-full rounded-full border px-[2rem] py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto border-iconColor text-black"
          on:click={confirmDelete}>Delete</button
        >
      </div>
    </div>
  </Modal>
{/if}

<style>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 50;
  }

  .modal-content {
    background-color: white;
    padding: 1.5rem;
    border-radius: 0.5rem;
    min-width: 500px;
    max-width: 90%;
    max-height: 90vh;
    position: relative;
  }

  .preview-image {
    max-width: 100%;
    max-height: 80vh;
    object-fit: contain;
  }

  .pdf-preview {
    width: 100%;
    height: 80vh;
    border: none;
  }

  .remove-btn {
    position: absolute;
    top: -1rem;
    right: -1rem;
    background: #ff4444;
    color: white;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    border: 2px solid white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 1.2rem;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;
  }

  .reupload-btn {
    padding: 0.5rem 1rem;
    background-color: #f3f4f6;
    color: #374151;
    border-radius: 0.375rem;
    font-size: 0.875rem;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .reupload-btn:hover {
    background-color: #e5e7eb;
  }

  .submit-btn {
    padding: 0.5rem 1rem;
    background-color: #2563eb;
    color: white;
    border-radius: 0.375rem;
    font-size: 0.875rem;
    display: flex;
    align-items: center;
    transition: background-color 0.2s;
  }

  .submit-btn:hover:not(:disabled) {
    background-color: #1d4ed8;
  }

  .submit-btn:disabled {
    background-color: #93c5fd;
    cursor: not-allowed;
  }

  .pdf-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    background-color: #f9fafb;
    border-radius: 0.5rem;
  }

  .error-message {
    color: #ef4444;
    font-size: 0.875rem;
    margin-top: 0.5rem;
    text-align: center;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .animate-spin {
    animation: spin 1s linear infinite;
  }
</style>
