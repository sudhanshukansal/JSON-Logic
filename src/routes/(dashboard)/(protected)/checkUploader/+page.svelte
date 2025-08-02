<!-- <script lang="ts">
  import { imagekit } from "$lib/imagekit/imagekit";

  let loading = false;

  async function uploadImage(file) {
    try {
      const response = await imagekit.upload({
        file: file,
        fileName: file.name,
      });
      return response.url;
    } catch (error) {
      console.error("Upload failed:", error);
    }
  }

  async function handleFileInput(event) {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = await uploadImage(file);
    }
  }
</script>

<div class="upload-container">
  <div class="upload-box">
    <label for="file-input" class="upload-label">
      {#if loading}
        <div class="loading">Uploading...</div>
      {:else}
        <div class="upload-icon">📁</div>
        <div>Click to upload image</div>
        <div class="upload-hint">Max size: 5MB</div>
      {/if}
    </label>

   
    <input
      type="file"
      on:change={handleFileInput}
      accept="image/*"
      disabled={loading}
    />
  </div>

 
</div>

<style>
  .upload-container {
    max-width: 500px;
    margin: 20px auto;
    padding: 20px;
  }

  .upload-box {
    border: 2px dashed #ccc;
    border-radius: 8px;
    padding: 20px;
    text-align: center;
    position: relative;
  }

  .upload-label {
    display: block;
    cursor: pointer;
  }

  .upload-icon {
    font-size: 2em;
    margin-bottom: 10px;
  }

  .upload-hint {
    font-size: 0.8em;
    color: #666;
    margin-top: 5px;
  }

  .file-input {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }

  .loading {
    color: #0066cc;
  }

  .error {
    color: red;
    margin-top: 10px;
    padding: 10px;
    background: rgba(255, 0, 0, 0.1);
    border-radius: 4px;
  }

  .preview-container {
    position: relative;
    margin-top: 20px;
  }

  .preview-image {
    max-width: 100%;
    border-radius: 8px;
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

  .success {
    margin-top: 20px;
    padding: 10px;
    background: #f0f0f0;
    border-radius: 4px;
  }

  .url-input {
    width: 100%;
    padding: 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
    margin-top: 5px;
  }
</style> -->

<script>
  import FileUploader from "$lib/components/FileUploader.svelte";
  import { onMount } from "svelte";

  const documentTypes = [
    "aadhaar",
    "passport",
    "driving-license",
    "pan-card",
    "voter-id",
  ];

  let documents = {};

  async function loadDocuments() {
    try {
      const response = await fetch("/api/file-url");
      const data = await response.json();
      documents = data;
    } catch (error) {
      console.error("Error loading documents:", error);
    }
  }

  async function handleUpdate(event) {
    const { type, url } = event.detail;
    try {
      // First, check if document already exists
      const existingUrl = documents[type];

      const response = await fetch("/api/file-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          url,
          existingUrl, // Send existing URL to help with cleanup
        }),
      });

      if (response.ok) {
        // Update the documents object with new URL
        documents = {
          ...documents,
          [type]: url,
        };
       
      }
    } catch (error) {
      console.error("Error updating document:", error);
    }
  }

  onMount(() => {
    loadDocuments();
  });
</script>

<div class="documents-grid">
  {#each documentTypes as type}
    <FileUploader
      documentType={type}
      existingUrl={documents[type] || ""}
      on:update={(event) => handleUpdate(event)}
    />
  {/each}
</div>

<style>
  .documents-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
    padding: 1rem;
  }
</style>
