<script>
  import { page } from "$app/state";
  import Footer from "$lib/components/Footer.svelte";
  import Navbar from "$lib/components/Navbar.svelte";
  import PageNotFound from "$lib/components/PageNotFound.svelte";
  import { onMount } from "svelte";

  // With $app/state, page is not a store, so we don't need the $ prefix
  $: error = page?.error;

  // Simplified error type determination
  $: errorType = (() => {
    if (!error) return null;

    if (
      error.message?.includes("Failed to fetch") ||
      error.message?.includes("NetworkError")
    ) return "network";
    
    // Handle HTTP status codes
    const statusMap = {
      400: "bad-request",
      401: "unauthorized",
      403: "forbidden",
      404: "not-found",
      405: "method-not-allowed",
      408: "request-timeout",
      409: "conflict",
      410: "gone",
      413: "payload-too-large",
      415: "unsupported-media-type",
      429: "too-many-requests",
      500: "internal-server-error",
      502: "bad-gateway",
      503: "service-unavailable",
      504: "gateway-timeout",
      505: "http-version-not-supported"
    };
    
    if (statusMap[page.status]) return statusMap[page.status];
    
    // Generic 5xx Server Error
    if (page.status >= 500) return "server-error";

    return "other";
  })();

  // Send notification for 404 errors
  onMount(() => {
    if (errorType === "not-found") {
      send404Notification(page.url.pathname);
    }
  });
  
  async function send404Notification(url) {
    try {
      await fetch("/api/notify-404", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
    } catch (error) {
      console.error("Failed to send 404 notification:", error);
    }
  }
</script>

<div>
  <Navbar />
  {#if error}
    <PageNotFound errorMessage={errorType === "not-found" ? undefined : errorType} />
  {/if}
  <Footer />
</div>
