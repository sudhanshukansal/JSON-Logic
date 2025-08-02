<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import { browser } from "$app/environment";
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import {
    createRazorpayOrder,
    initializeRazorpayCheckout,
    verifyRazorpayPayment,
  } from "$lib/razorpay";
  import type {
    OrderData,
    PaymentResult,
    VerificationResponse,
  } from "$lib/razorpay";
  import { fly } from "svelte/transition";

  // Props
  export let planName: string;
  export let amount: number;
  export let currency: string = "INR";
  export let description: string = "";
  export let buttonText: string;
  export let companyName: string = "Web Development Services";
  export let themeColor: string = "#ffcc00";
  export let onClick = () => {};
  export let redirectUrl: string = "#";

  // State
  export let loading = false;
  let loadingState:
    | "idle"
    | "creating-order"
    | "processing-payment"
    | "verifying"
    | "success"
    | "error" = "idle";
  let error: string | null = null;
  let paymentSuccess = false;
  let paymentMessage = "";
  let retryCount = 0;
  const MAX_RETRIES = 2;

  const dispatch = createEventDispatcher<{
    success: { orderId: string; paymentId: string; receiptData?: any };
    error: { message: string; originalError?: any };
    status: { state: string; message?: string };
  }>();

  // Reset state
  export function reset() {
    loading = false;
    loadingState = "idle";
    error = null;
    paymentSuccess = false;
    paymentMessage = "";
    retryCount = 0;
  }

  // Track payment events
  function trackPaymentEvent(
    eventName: string,
    data: Record<string, any> = {}
  ) {
    // This could connect to your analytics system
    // console.log(`PAYMENT_EVENT: ${eventName}`, {
    //   ...data,
    //   planName,
    //   amount,
    //   currency,
    //   timestamp: new Date().toISOString(),
    // });

    // Also dispatch status events for parent components
    dispatch("status", {
      state: eventName,
      message: data.message || "",
    });
  }

  // Handle payment
  async function handlePayment() {
    onClick();

    if (loadingState !== "idle") {
      return; // Prevent multiple clicks
    }

    try {
      loading = true;
      loadingState = "creating-order";
      error = null;

      trackPaymentEvent("payment_initiated");

      // Generate a payment nonce for added security
      const paymentNonce = Math.random().toString(36).substring(2, 15);
      sessionStorage.setItem("paymentNonce", paymentNonce);

      // Create order
      const orderData: OrderData = {
        amount,
        currency,
        notes: {
          planName,
          nonce: paymentNonce,
        },
        planName,
      };

      const orderResponse = await createRazorpayOrder(orderData);
      if (!orderResponse?.order?.id) {
        throw new Error("Failed to create order");
      }

      trackPaymentEvent("order_created", { orderId: orderResponse.order.id });
      loadingState = "processing-payment";

      // Configure Razorpay options
      const options = {
        key: orderResponse.key,
        amount: orderResponse.order.amount,
        currency: orderResponse.order.currency,
        name: companyName,
        description: description || `Payment for ${planName} Plan`,
        order_id: orderResponse.order.id,
        theme: { color: themeColor },
        prefill: {
          name: $page.data.user?.name || "",
          email: $page.data.user?.email || "",
          contact: $page.data.user?.mobileNumber || "",
        },
        modal: {
          ondismiss: function () {
            trackPaymentEvent("payment_cancelled");
            loadingState = "idle";
            loading = false;
          },
        },
        retry: {
          enabled: false, // We'll handle retries ourselves
        },
      };

      // Open Razorpay checkout
      if (browser) {
        loadingState = "processing-payment";
        const result: PaymentResult = await initializeRazorpayCheckout(options);

        if (result.success && result.data) {
          loadingState = "verifying";
          trackPaymentEvent("payment_completed", {
            paymentId: result.data.razorpay_payment_id,
          });

          // Verify payment
          const verificationResponse: VerificationResponse =
            await verifyRazorpayPayment({
              razorpay_payment_id: result.data.razorpay_payment_id,
              razorpay_order_id: result.data.razorpay_order_id,
              razorpay_signature: result.data.razorpay_signature,
              nonce: paymentNonce, // Include nonce for verification
            });

          if (verificationResponse.success) {
            loadingState = "success";
            paymentSuccess = true;
            paymentMessage =
              verificationResponse.message || "Payment successful!";

            // Generate payment receipt data
            const receiptData = {
              transactionId: result.data.razorpay_payment_id,
              orderId: result.data.razorpay_order_id,
              amount,
              currency,
              timestamp: new Date().toISOString(),
              planName,
              customer: {
                name: $page.data.user?.name || "",
                email: $page.data.user?.email || "",
              },
            };

            // Store receipt data for access on the next page
            localStorage.setItem(
              "lastPaymentReceipt",
              JSON.stringify(receiptData)
            );

            trackPaymentEvent("payment_verified", {
              paymentId: result.data.razorpay_payment_id,
            });

            dispatch("success", {
              orderId: result.data.razorpay_order_id,
              paymentId: result.data.razorpay_payment_id,
              receiptData,
            });

            // Redirect to success page after a brief delay to show the success message
            setTimeout(async () => {
              await goto(redirectUrl);
            }, 1500);
          } else {
            loadingState = "error";
            error = verificationResponse.error || "Payment verification failed";
            trackPaymentEvent("verification_failed", { error });
            dispatch("error", { message: error });
          }
        } else if (result.error) {
          loadingState = "error";
          error = `Payment failed: ${result.error.description}`;
          trackPaymentEvent("payment_failed", { error });
          dispatch("error", { message: error, originalError: result.error });
        } else {
          loadingState = "error";
          error = "Payment data missing";
          trackPaymentEvent("payment_data_missing");
          dispatch("error", { message: error });
        }
      } else {
        loadingState = "error";
        error = "Payment can only be processed in the browser";
        trackPaymentEvent("browser_unavailable");
        dispatch("error", { message: error });
      }
    } catch (err) {
      loadingState = "error";

      // Network error handling with retries
      if (
        err instanceof Error &&
        err.message.includes("network") &&
        retryCount < MAX_RETRIES
      ) {
        retryCount++;
        error = `Connection issue. Retrying (${retryCount}/${MAX_RETRIES})...`;
        trackPaymentEvent("payment_retry", {
          count: retryCount,
          error: err.message,
        });

        // Wait before retry
        setTimeout(() => {
          handlePayment();
        }, 2000);
        return;
      }

      // Handle different error types
      if (err instanceof Error) {
        const errorMessage = err.message;
        console.error("Payment error:", err);

        // User-friendly error messages
        if (errorMessage.includes("network")) {
          error =
            "Network issue detected. Please check your connection and try again.";
        } else if (errorMessage.includes("authorization")) {
          error =
            "Payment authorization failed. Please try a different payment method.";
        } else {
          error = errorMessage;
        }
      } else {
        error = "An unknown error occurred";
      }

      trackPaymentEvent("payment_error", {
        message: error,
        originalError: err instanceof Error ? err.message : String(err),
      });

      dispatch("error", {
        message: error,
        originalError: err,
      });
    } finally {
      if (loadingState === "error") {
        // Reset state after a delay if in error state
        setTimeout(() => {
          loading = false;
          loadingState = "idle";
        }, 5000);
      } else if (loadingState !== "success") {
        loading = false;
        loadingState = "idle";
      }
    }
  }
</script>

{#if paymentSuccess}
  <div
    class="p-4 bg-teal-100 text-teal-800 rounded-lg mb-4 flex justify-between items-center"
    transition:fly={{ y: -20, duration: 300 }}
  >
    <div class="flex items-center">
      <svg
        class="w-5 h-5 mr-2"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M5 13l4 4L19 7"
        ></path>
      </svg>
      <p class="font-medium">{paymentMessage}</p>
    </div>
    <button
      on:click={() => reset()}
      aria-label="Close success message"
      class="text-teal-800 hover:text-teal-600 transition-colors">✕</button
    >
  </div>
{/if}

{#if error}
  <div
    class="p-4 bg-red-100 text-red-800 rounded-lg mb-4 flex justify-between items-center"
    transition:fly={{ y: -20, duration: 300 }}
  >
    <div class="flex items-center">
      <svg
        class="w-5 h-5 mr-2"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M6 18L18 6M6 6l12 12"
        ></path>
      </svg>
      <p class="font-FourthHead text-para">{error}</p>
    </div>
    <button
      on:click={() => (error = null)}
      aria-label="Close error message"
      class="text-red-800 hover:text-red-600 transition-colors">✕</button
    >
  </div>
{/if}

<button
  on:click={handlePayment}
  disabled={loading}
  aria-busy={loading}
  aria-label={loading
    ? `${loadingState.replace("-", " ")}`
    : `Pay for ${planName}`}
  class="group relative w-full inline-flex items-center justify-center px-6 py-3 font-FourthHead text-para bg-gradient-to-r from-[#ffcc00] to-[#ffcc00] rounded-lg overflow-hidden transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
>
  <span
    class="absolute inset-0 w-full h-full bg-gradient-to-r from-[#ffcc00] to-[#ffcc00] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
  ></span>
  <span class="relative z-10 flex items-center">
    {#if loadingState === "creating-order"}
      <svg
        class="animate-spin -ml-1 mr-3 h-5 w-5 text-black"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        ></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      <p class="font-FourthHead text-para">Creating order...</p>
    {:else if loadingState === "processing-payment"}
      <svg
        class="animate-spin -ml-1 mr-3 h-5 w-5 text-black"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        ></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      <p class="font-FourthHead text-para">Processing payment...</p>
    {:else if loadingState === "verifying"}
      <svg
        class="animate-spin -ml-1 mr-3 h-5 w-5 text-black"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        ></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>

      <p class="font-FourthHead text-para">Verifying payment...</p>
    {:else}
      <p class="font-FourthHead text-para">{buttonText}</p>
      <svg
        class="ml-2 h-5 w-5 transition-transform duration-300 transform group-hover:translate-x-1"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M14 5l7 7m0 0l-7 7m7-7H3"
        ></path>
      </svg>
    {/if}
  </span>
</button>
