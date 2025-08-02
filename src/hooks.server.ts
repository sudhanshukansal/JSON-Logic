import { Applicant, FileCounterData } from '$lib/database/mongo';
import type { Handle } from '@sveltejs/kit';

const serverErrorHtml = `
<html>
<head>
  <title>Server Error</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body>
  <div class="error-container">
    <img src="/errors/error500.png" alt="Server Error"/>
    <h1>Server Error</h1>
    <p class="error-message">Oops! Something went wrong on our end. Please try again later.</p>
    <a href="/" class="home-button">Return to Home</a>
  </div>
</body>
<style>
  body { font-family: Arial, sans-serif; margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: #f5f5f5; }
  .error-container { text-align: center; padding: 30px; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); max-width: 500px; width: 90%; }
  .error-container img { max-width: 200px; height: auto; margin-bottom: 20px; }
  h1 { color: #333; margin-bottom: 10px; }
  .error-message { font-size: 18px; color: #ff6b6b; margin-bottom: 25px; }
  .home-button { display: inline-block; padding: 10px 20px; background-color: #4a90e2; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; }
  .home-button:hover { background-color: #3a7bc8; }
</style>
</html>
`;

const securityHeaders: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy':
    "default-src 'self'; " +
    "img-src 'self' data: https: blob:; " +
    "script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com https://va.vercel-scripts.com https://challenges.cloudflare.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://checkout.razorpay.com; " +
    "style-src 'self' 'unsafe-inline'; " +
    "frame-src 'self' https://www.google.com https://www.gstatic.com https://challenges.cloudflare.com https://www.google.com/recaptcha/ https://ik.imagekit.io/ https://checkout.razorpay.com https://api.razorpay.com; " +
    "connect-src 'self' https://www.google.com https://www.gstatic.com https://api.digitaldsa.com https://upload.imagekit.io https://ik.imagekit.io/ https://va.vercel-scripts.com https://checkout.razorpay.com https://api.razorpay.com https://www.recaptcha.net; " +
    "child-src https://www.google.com/recaptcha/ https://recaptcha.google.com; ",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

/**
 * Session data schema for validation
 */
interface SessionData {
  name: string;
  email: string;
  mobileNumber: string;
}

/**
 * Handles session data extraction, validation, and user verification
 */
async function handleSessionData(event: any) {
  try {
    const sessionCookie = event.cookies.get('session');
    if (!sessionCookie) {
      event.locals.user = null;
      return;
    }

    // Parse session data
    let sessionData: SessionData;
    try {
      sessionData = JSON.parse(sessionCookie);
      if (
        !sessionData ||
        typeof sessionData !== 'object' ||
        !sessionData.name ||
        !sessionData.email ||
        !sessionData.mobileNumber
      ) {
        throw new Error('Invalid session data format');
      }
    } catch (jsonError) {
      console.error('Invalid session JSON:', jsonError);
      throw new Error('Invalid session JSON format');
    }

    // Verify user exists in the database
    const userDoc = await Applicant.findOne({ mobileNumber: sessionData.mobileNumber });
    if (!userDoc) {
      console.warn(`User with mobileNumber ${sessionData.mobileNumber} not found in database, clearing session`);
      // Clear invalid session cookie
      event.cookies.set('session', '', {
        path: '/',
        expires: new Date(0),
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development',
        sameSite: 'strict'
      });
      event.locals.user = null;
      return;
    }

    // Session is valid, set user in locals
    event.locals.user = sessionData;
  } catch (error) {
    console.error('Session validation error:', error);
    event.locals.user = null;
    // Clear session cookie on any error
    event.cookies.set('session', '', {
      path: '/',
      expires: new Date(0),
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict'
    });
  }
}

/**
 * Fetches counter data with retry logic
 */
async function getCounterDataWithRetry(maxRetries = 3, delay = 500): Promise<any[]> {
  let retries = 0;

  while (retries < maxRetries) {
    try {
      const data = await FileCounterData.find().toArray();
      return data || [];
    } catch (dbError) {
      retries++;
      console.error(`Database error (attempt ${retries}/${maxRetries}):`, dbError);

      if (retries >= maxRetries) {
        console.error('Max database retries reached, returning empty array');
        return [];
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
      // Exponential backoff
      delay *= 2;
    }
  }

  return [];
}

export const handle: Handle = async ({ event, resolve }) => {
  try {
    // Get counter data with retry logic
    event.locals.counterData = await getCounterDataWithRetry();

    // Handle session data with user verification
    await handleSessionData(event);

    // Resolve the request and apply security headers safely
    const response = await resolve(event);

    // Clone the response before modifying it
    const clonedResponse = new Response(response.body, response);

    // Apply security headers
    Object.entries(securityHeaders).forEach(([key, value]) => {
      clonedResponse.headers.set(key, value);
    });

    return clonedResponse;
  } catch (error) {
    console.error('Server Hook Error:', error);
    return new Response(serverErrorHtml, {
      status: 500,
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'no-store',
        ...securityHeaders
      }
    });
  }
};
