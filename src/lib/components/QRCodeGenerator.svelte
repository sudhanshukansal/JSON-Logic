<script>
  import { onMount } from "svelte";

  let qrCodeUrl = "";
  let error = "";

  async function generateQRCode() {
    try {
      const response = await fetch("/api/generate-qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userDetails),
      });

      const data = await response.json();

      if (response.ok) {
        qrCodeUrl = data.qrCodeUrl;
        error = "";
      } else {
        error = data.error || "Failed to generate QR code";
        qrCodeUrl = "";
      }
    } catch (err) {
      error = "Error connecting to the server";
      qrCodeUrl = "";
      console.error(err);
    }
  }

  //   import QRCode from "qrcode";

  // User details (example)
  //   let userDetails = {
  //     name: "John Doe",
  //     email: "john.doe@example.com",
  //     phone: "+1234567890",
  //   };

  //   // QR code data URL
  //   let qrCodeUrl = "";

  // Generate QR code on mount
  //   onMount(async () => {
  //     try {
  //       // Convert user details to a string (e.g., JSON or formatted text)
  //       const qrData = JSON.stringify(userDetails);

  //       // Generate QR code as a data URL
  //       qrCodeUrl = await QRCode.toDataURL(qrData, {
  //         errorCorrectionLevel: "H", // High error correction
  //         width: 300, // QR code size
  //       });
  //     } catch (error) {
  //       console.error("Error generating QR code:", error);
  //     }
  //   });
</script>

<div class="container">
  <h1>QR Code Generator</h1>

  <!-- Display user details -->
  <!-- <div class="user-details">
    <p><strong>Name:</strong> {userDetails.name}</p>
    <p><strong>Email:</strong> {userDetails.email}</p>
    <p><strong>Phone:</strong> {userDetails.phone}</p>
  </div> -->

  <!-- Display QR code -->
  {#if qrCodeUrl}
    <img src={qrCodeUrl} alt="QR Code" />
  {:else}
    <p>Generating QR code...</p>
  {/if}
</div>

<style>
  .container {
    max-width: 600px;
    margin: 0 auto;
    padding: 2rem;
    text-align: center;
  }
  .user-details {
    margin-bottom: 1.5rem;
    text-align: left;
  }
  img {
    max-width: 100%;
    border: 1px solid #ddd;
    padding: 1rem;
  }
</style>
