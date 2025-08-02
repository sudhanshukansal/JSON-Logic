import { json } from '@sveltejs/kit';
import { MSG91_TOKEN_AUTH, MSG91_WIDGET_ID } from '$env/static/private';
import type { RequestHandler } from '@sveltejs/kit';

// Define interfaces for better type safety
interface ResendOTPRequest {
    reqId: string;
    mobileNumber: string;
}

interface MSG91Response {
    type?: string;
    message?: string;
    request_id?: string;
}

// Rate limiting configuration
const rateLimits = new Map<string, { count: number, resetTime: number }>();
const MAX_ATTEMPTS = 5; // Maximum attempts per hour
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in milliseconds

export const POST: RequestHandler = async ({ request, fetch, getClientAddress }) => {
    try {
        // Get client IP for rate limiting
        const clientIp = getClientAddress();
        
        // Check rate limit
        if (isRateLimited(clientIp)) {
            return json({ 
                success: false, 
                error: 'Too many OTP resend attempts. Please try again later.' 
            }, { status: 429 });
        }
        
        // Parse request body
        const data = await request.json() as ResendOTPRequest;
        const { reqId, mobileNumber } = data;
        
        // Validate request ID
        if (!reqId || typeof reqId !== 'string') {
            return json({ 
                success: false, 
                error: 'Request ID is required' 
            }, { status: 400 });
        }

        // Validate mobile number (Indian format)
        if (!mobileNumber || typeof mobileNumber !== 'string' || !/^[6-9]\d{9}$/.test(mobileNumber)) {
            return json({ 
                success: false, 
                error: 'Invalid mobile number. Must be a 10-digit Indian mobile number.' 
            }, { status: 400 });
        }

        // Validate environment variables
        if (!MSG91_WIDGET_ID || !MSG91_TOKEN_AUTH) {
            console.error('Missing required environment variables for MSG91 integration');
            return json({ 
                success: false, 
                error: 'Service configuration error' 
            }, { status: 500 });
        }

        // Prepare payload for MSG91
        const payload = { 
            identifier: `91${mobileNumber}`, // Add country code
            reqId: reqId,
            widgetId: MSG91_WIDGET_ID,
            tokenAuth: MSG91_TOKEN_AUTH,
            retryType: 11 // SMS retry type
        };

        // Add request ID for tracking
        const requestId = `req_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
        
        // Make API request to MSG91
        const response = await fetch('https://api.msg91.com/api/v5/widget/retryOtp', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json', 
                'tokenauth': MSG91_TOKEN_AUTH, 
                'Accept': 'application/json',
                'X-Request-ID': requestId
            },
            body: JSON.stringify(payload)
        });

        // Parse response
        const result = await response.json() as MSG91Response;
        
        // Log request details in development
        if (process.env.NODE_ENV === 'development') {
            // console.log(`[${requestId}] MSG91 OTP Resend Request:`, {
            //     status: response.status,
            //     statusText: response.statusText,
            //     result: { ...result, tokenAuth: '[REDACTED]' }
            // });
        }

        // Handle error responses
        if (!response.ok) {
            throw new Error(`OTP resend failed: ${response.status} - ${JSON.stringify(result)}`);
        }

        // Increment rate limit counter
        incrementRateLimitCounter(clientIp);

        // Handle successful responses
        if (result.type === 'success') {
            return json({ 
                success: true, 
                requestId: result.request_id, 
                message: 'OTP resent successfully',
                remainingAttempts: MAX_ATTEMPTS - (rateLimits.get(clientIp)?.count || 0)
            });
        }

        throw new Error(result.message || 'OTP resend failed');
    } catch (error) {
        console.error('Resend OTP Error:', error instanceof Error ? error.message : String(error));
        
        return json({ 
            success: false, 
            error: error instanceof Error ? error.message : 'An unexpected error occurred'
        }, { status: 500 });
    }
};

/**
 * Checks if a client IP has exceeded the rate limit
 * @param {string} ip - Client IP address
 * @returns {boolean} - True if rate limited, false otherwise
 */
function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const clientData = rateLimits.get(ip) || { count: 0, resetTime: now + RATE_LIMIT_WINDOW };
    
    // Reset count if window has passed
    if (now > clientData.resetTime) {
        clientData.count = 0;
        clientData.resetTime = now + RATE_LIMIT_WINDOW;
        rateLimits.set(ip, clientData);
    }
    
    return clientData.count >= MAX_ATTEMPTS;
}

/**
 * Increments the rate limit counter for a client IP
 * @param {string} ip - Client IP address
 */
function incrementRateLimitCounter(ip: string): void {
    const now = Date.now();
    const clientData = rateLimits.get(ip) || { count: 0, resetTime: now + RATE_LIMIT_WINDOW };
    
    // Reset count if window has passed
    if (now > clientData.resetTime) {
        clientData.count = 1;
        clientData.resetTime = now + RATE_LIMIT_WINDOW;
    } else {
        clientData.count++;
    }
    
    rateLimits.set(ip, clientData);
    
    // Clean up old entries periodically
    if (rateLimits.size > 1000) {
        cleanupRateLimits();
    }
}

/**
 * Cleans up expired rate limit entries
 */
function cleanupRateLimits(): void {
    const now = Date.now();
    for (const [ip, data] of rateLimits.entries()) {
        if (now > data.resetTime) {
            rateLimits.delete(ip);
        }
    }
}