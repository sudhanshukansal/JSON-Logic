import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ cookies, request }) => {
    try {
        // Delete the session cookie with secure options
        cookies.delete('session', { 
            path: '/',
            secure: process.env.NODE_ENV === 'development',
            httpOnly: true,
            sameSite: 'strict'
        });
        
        // Delete any other auth-related cookies if they exist
        cookies.delete('user_id', { path: '/' });
        cookies.delete('remember_me', { path: '/' });
        
        // Return success response with cache control headers
        return json(
            { success: true, message: 'Logged out successfully' },
            {
                headers: {
                    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            }
        );
    } catch (error) {
        console.error('Logout error:', error);
        return json(
            { success: false, message: 'Failed to log out properly' },
            { status: 500 }
        );
    }
}

// Also handle GET requests for better compatibility
export const GET: RequestHandler = async ({ cookies }) => {
    cookies.delete('session', { 
        path: '/',
        secure: process.env.NODE_ENV === 'development',
        httpOnly: true,
        sameSite: 'strict'
    });
    
    // Redirect to home page after logout
    return new Response(null, {
        status: 302,
        headers: {
            'Location': '/',
            'Cache-Control': 'no-store, no-cache, must-revalidate'
        }
    });
}
