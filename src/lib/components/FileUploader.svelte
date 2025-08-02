<script>
  import { imagekit } from "$lib/imagekit/imagekit";
  import { onDestroy, createEventDispatcher } from "svelte";

  const dispatch = createEventDispatcher();

  export let documentType = "";
  export let existingUrl = "";

  let loading = false;
  let uploadedUrl = existingUrl;
  let error = "";
  let preview = existingUrl;
  let fileType = "";

  async function uploadFile(file) {
    try {
      loading = true;
      error = "";
      const response = await imagekit.upload({
        file,
        fileName: `${documentType}-${file.name}`,
        folder: documentType,
      });

      uploadedUrl = response.url;
      fileType = file.type;

      if (file.type.startsWith("image/")) {
        if (preview) URL.revokeObjectURL(preview);
        preview = URL.createObjectURL(file);
      }

      dispatch("update", { type: documentType, url: response.url });
      return response.url;
    } catch (err) {
      error = "Upload failed. Please try again.";
      console.error("Upload failed:", err);
    } finally {
      loading = false;
    }
  }

  async function handleFileInput(event) {
    const file = event.target.files[0];
    if (file) {
      if (!isValidFileType(file)) {
        error = "Please upload only images or PDF files.";
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        error = "File size should be less than 5MB";
        return;
      }
      await uploadFile(file);
    }
  }

  function isValidFileType(file) {
    return file.type.startsWith("image/") || file.type === "application/pdf";
  }

  function clearUpload() {
    uploadedUrl = "";
    if (preview) URL.revokeObjectURL(preview);
    preview = "";
    error = "";
    fileType = "";
    dispatch("update", { type: documentType, url: "" });
  }

  onDestroy(() => {
    if (preview && !preview.startsWith("http")) URL.revokeObjectURL(preview);
  });
</script>

<div class="upload-container">
  <div class="upload-box" class:has-file={uploadedUrl}>
    <h3>{documentType.replace("-", " ").toUpperCase()}</h3>
    <label for="file-input-{documentType}" class="upload-label">
      {#if loading}
        <div class="loading">Uploading...</div>
      {:else}
        <div class="upload-icon">📁</div>
        <div>
          {uploadedUrl ? "Click to update file" : "Click to upload file"}
        </div>
        <div class="upload-hint">Supported: Images, PDF • Max size: 5MB</div>
      {/if}
    </label>

    <input
      id="file-input-{documentType}"
      type="file"
      on:change={handleFileInput}
      accept="image/*,.pdf"
      disabled={loading}
      class="file-input"
    />
  </div>

  {#if error}
    <div class="error">{error}</div>
  {/if}

  {#if uploadedUrl}
    <div class="success">
      <div class="preview-container">
        {#if fileType.startsWith("image/")}
          <img
            src={preview || uploadedUrl}
            alt="Preview"
            class="preview-image"
          />
        {:else if fileType === "application/pdf"}
          <iframe title="PDF Preview" src={uploadedUrl} class="pdf-preview"
          ></iframe>
        {/if}
        <button class="remove-btn" on:click={clearUpload}>×</button>
      </div>
    </div>
  {/if}
</div>

<style>
  .upload-container {
    margin: 1rem 0;
  }

  .upload-box {
    border: 2px dashed #ccc;
    border-radius: 8px;
    padding: 20px;
    text-align: center;
    position: relative;
  }

  h3 {
    margin-top: 0;
    margin-bottom: 1rem;
  }

  .upload-box.has-file {
    border-color: #0066cc;
  }

  .upload-label {
    display: block;
    cursor: pointer;
  }

  .file-input {
    display: none;
  }

  .preview-container {
    position: relative;
    margin-top: 1rem;
  }

  .preview-image {
    max-width: 100%;
    border-radius: 4px;
  }

  .pdf-preview {
    width: 100%;
    height: 400px;
    border: none;
  }

  .remove-btn {
    position: absolute;
    top: 5px;
    right: 5px;
    background: rgba(0, 0, 0, 0.5);
    color: white;
    border: none;
    border-radius: 50%;
    width: 24px;
    height: 24px;
    cursor: pointer;
  }

  .error {
    color: red;
    margin-top: 0.5rem;
  }
</style>
