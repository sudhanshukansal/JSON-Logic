import { VITE_TURNSTILE_SECRET_KEY } from '$env/static/private';
import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
    try {
        const { token } = await request.json();
        // Prioritize Cloudflare headers for more accurate IP detection
        const ip = request.headers.get("CF-Connecting-IP") || 
                  request.headers.get("X-Forwarded-For")?.split(',')[0].trim() || 
                  getClientAddress();

        // Validate input
        if (!token || typeof token !== 'string') {
            return new Response(JSON.stringify({ 
                success: false, 
                reason: 'Missing or invalid Turnstile token' 
            }), {
                status: 400,
                headers: { 
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-store' 
                }
            });
        }

        // Prepare the request body
        const formData = new URLSearchParams();
        formData.append("secret", VITE_TURNSTILE_SECRET_KEY);
        formData.append("response", token);
        formData.append("remoteip", ip);

        // Check if running locally
        const isLocalhost = process.env.NODE_ENV === 'development' || 
                           ip === '127.0.0.1' || 
                           ip === '::1' || 
                           ip.startsWith('192.168.') || 
                           ip.startsWith('10.');

        if (isLocalhost) {

            return new Response(JSON.stringify({ 
                success: true, 
                reason: "Bypassed in development mode" 
            }), {
                headers: { 
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-store' 
                }
            });
        }

        // Send request to Cloudflare Turnstile with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
        
        try {
            const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData.toString(),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`Turnstile API responded with status: ${response.status}`);
            }

            const data = await response.json();

            // Enhanced error handling with more specific messages
            let reason = '';
            if (!data.success) {
                const errorCode = data['error-codes']?.[0] || 'unknown';
                
                const errorMessages = {
                    'missing-input-secret': 'The secret key is missing.',
                    'invalid-input-secret': 'The secret key is invalid or malformed.',
                    'missing-input-response': 'The response parameter was not passed.',
                    'invalid-input-response': 'The response parameter is invalid or malformed.',
                    'bad-request': 'The request was rejected because it was malformed.',
                    'timeout-or-duplicate': 'The response parameter has already been validated before.',
                    'internal-error': 'An internal error occurred while validating the response.'
                };
                
                reason = errorMessages[errorCode] || 'Unknown verification error. Please try again.';
                
                // Additional checks for custom data
                if (data['cdata']?.includes('vpn')) {
                    reason = 'Access denied: VPN detected.';
                } else if (data['cdata']?.includes('automated')) {
                    reason = 'Bot activity detected. Please verify manually.';
                }
            }

            return new Response(JSON.stringify({ 
                success: data.success, 
                reason,
                debug: process.env.NODE_ENV === 'development' ? data : undefined
            }), {
                headers: { 
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-store'
                }
            });
        } catch (fetchError) {
            clearTimeout(timeoutId);
            console.error('Turnstile API fetch error:', fetchError);
            
            const isTimeoutError = fetchError.name === 'AbortError';
            return new Response(JSON.stringify({ 
                success: false, 
                reason: isTimeoutError ? 'Verification timed out. Please try again.' : 'Error connecting to verification service.'
            }), {
                status: isTimeoutError ? 408 : 502,
                headers: { 
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-store'
                }
            });
        }
    } catch (error) {
        console.error('Turnstile verification error:', error);
        return new Response(JSON.stringify({ 
            success: false, 
            reason: 'Server error processing verification'
        }), {
            status: 500,
            headers: { 
                'Content-Type': 'application/json',
                'Cache-Control': 'no-store'
            }
        });
    }
};
