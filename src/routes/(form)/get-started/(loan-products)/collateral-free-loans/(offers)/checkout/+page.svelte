<script lang="ts">
    import { onMount } from 'svelte';
    import { createEventDispatcher } from 'svelte';
    import { browser } from '$app/environment';
    import { goto } from '$app/navigation';
    import { createRazorpayOrder, initializeRazorpayCheckout, verifyRazorpayPayment } from '$lib/razorpay';
    import type { OrderData, PaymentResult, VerificationResponse } from '$lib/razorpay';
    import { page } from '$app/stores';
  
    // Props
    export let planName: string;
    export let amount: number = 1000;
    export let currency: string = 'INR';
    export let description: string;
    export let buttonText: string; // Kept for compatibility, though unused
  
    // State
    let loading = false;
    let error: string | null = null;
    let paymentSuccess = false;
    let paymentMessage = '';
  
    const dispatch = createEventDispatcher<{
      success: { orderId: string; paymentId: string };
      error: { message: string };
    }>();
  
    // Handle payment
    async function handlePayment() {
      try {
        loading = true;
        error = null;
  
        // Create order on server
        const orderData: OrderData = {
          amount,
          currency,
          notes: { planName },
          planName,
        };
  
        const orderResponse = await createRazorpayOrder(orderData);
  
        // Configure Razorpay options
        const options = {
          key: orderResponse.key,
          amount: orderResponse.order.amount,
          currency: orderResponse.order.currency,
          name: 'Web Development Services',
          description: description || `Payment for ${planName} Plan`,
          order_id: orderResponse.order.id,
          theme: {
            color: '#ffcc00',
          },
          prefill: {
            name: $page.data.user?.name || '',
            email: $page.data.user?.email || '',
            contact: $page.data.user?.mobileNumber || '',
          },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            // Verify payment on server
            const verificationResponse: VerificationResponse = await verifyRazorpayPayment({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
  
            if (verificationResponse.success) {
              paymentSuccess = true;
              paymentMessage = verificationResponse.message || 'Payment successful!';
              dispatch('success', {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
              });
              // Redirect to /my-documents on success
              await goto('/my-documents');
            } else {
              error = verificationResponse.error || 'Payment verification failed';
              dispatch('error', { message: error });
              // Navigate back on failure
              if (browser) {
                history.back();
              }
            }
          },
          modal: {
            ondismiss: () => {
              // Handle modal dismissal (user closes the modal)
              error = 'Payment cancelled by user';
              dispatch('error', { message: error });
              // Navigate back on cancellation
              if (browser) {
                history.back();
              }
            },
          },
        };
  
        // Open Razorpay checkout (client-side only)
        if (browser) {
          const result: PaymentResult = await initializeRazorpayCheckout(options);
  
          // Note: The `handler` callback above handles success/failure, so we only handle unexpected errors here
          if (result.error) {
            error = `Payment failed: ${result.error.description}`;
            dispatch('error', { message: error });
            // Navigate back on failure
            if (browser) {
              history.back();
            }
          }
        } else {
          error = 'Payment can only be processed in the browser';
          dispatch('error', { message: error });
          // Navigate back on failure
          if (browser) {
            history.back();
          }
        }
      } catch (err) {
        error = err instanceof Error ? err.message : 'An unknown error occurred';
        dispatch('error', { message: error });
        // Navigate back on failure
        if (browser) {
          history.back();
        }
      } finally {
        loading = false;
      }
    }
  
    // Prevent multiple payment initiations
    let isPaymentInitiated = false;
  
    // Automatically trigger payment on mount
    onMount(() => {
      if (browser && !isPaymentInitiated) {
        isPaymentInitiated = true;
        handlePayment();
      }
    });
  </script>
  
  {#if paymentSuccess}
    <div class="p-4 bg-teal-100 text-teal-800 rounded-lg mb-4">
      <p class="font-medium">{paymentMessage}</p>
    </div>
  {/if}
  
  {#if error}
    <div class="p-4 bg-red-100 text-red-800 rounded-lg mb-4">
      <p class="font-medium">{error}</p>
    </div>
  {/if}
  
  
  
  <style>
    /* Add any component-scoped styles if needed */
  </style>