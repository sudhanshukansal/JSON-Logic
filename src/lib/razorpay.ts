/**
 * Opens the Razorpay payment modal with the provided options
 */
export const initializeRazorpayCheckout = async (options: RazorpayOptions): Promise<PaymentResult> => {
  return new Promise((resolve, reject) => {
    try {
      // Load Razorpay script if not already loaded
      if (!window.Razorpay) {
        loadRazorpayScript();
      }

      // Wait for Razorpay to be available
      const checkRazorpayAvailability = () => {
        if (window.Razorpay) {
          // Create a new instance of Razorpay
          const razorpayInstance = new window.Razorpay({
            ...options,
            handler: function (response: RazorpaySuccessResponse) {
              resolve({
                success: true,
                data: response
              });
            },
          });

          // Handle payment modal closing
          razorpayInstance.on('payment.failed', function (response: RazorpayErrorResponse) {
            resolve({
              success: false,
              error: response.error
            });
          });

          // Open Razorpay checkout modal
          razorpayInstance.open();
        } else {
          // If Razorpay is not available yet, check again after a short delay
          setTimeout(checkRazorpayAvailability, 100);
        }
      };

      checkRazorpayAvailability();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Loads the Razorpay script dynamically
 */
const loadRazorpayScript = (): void => {
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.async = true;
  document.body.appendChild(script);
};

/**
 * Creates a new order using the server API
 */
export const createRazorpayOrder = async (orderData: OrderData): Promise<OrderResponse> => {
  try {
    const response = await fetch('/api/razorpay', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create order');
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

/**
 * Verifies a payment after successful completion
 */
export const verifyRazorpayPayment = async (paymentData: VerificationData): Promise<VerificationResponse> => {
  try {
    const response = await fetch('/api/razorpay', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(paymentData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to verify payment');
    }

    return await response.json();
  } catch (error) {
    console.error('Error verifying payment:', error);
    throw error;
  }
};

// Type definitions
declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface OrderData {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
  planName?: string;
}

export interface OrderResponse {
  order: {
    id: string;
    amount: number;
    currency: string;
    receipt: string;
    status: string;
    created_at: number;
  };
  key: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  image?: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
}

export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayErrorResponse {
  error: {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;
  };
}

export interface PaymentResult {
  success: boolean;
  data?: RazorpaySuccessResponse;
  error?: RazorpayErrorResponse['error'];
}

export interface VerificationData {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface VerificationResponse {
  success: boolean;
  message?: string;
  error?: string;
}