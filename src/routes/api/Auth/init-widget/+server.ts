import { json } from '@sveltejs/kit';
import { MSG91_TOKEN_AUTH, MSG91_WIDGET_ID } from '$env/static/private';
import type { RequestHandler } from '@sveltejs/kit';

// Define interface for MSG91 response
interface MSG91Response {
    status: string;
    message?: string;
    data?: any;
}

// Cache widget data to reduce API calls
let cachedWidgetData: any = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

export const GET: RequestHandler = async ({ fetch, request }) => {
    try {
        const now = Date.now();
        
        // Check if we have valid cached data
        if (cachedWidgetData && (now - cacheTimestamp) < CACHE_DURATION) {
            return json({
                success: true,
                widgetData: cachedWidgetData,
                fromCache: true
            });
        }
        
        // Validate environment variables
        if (!MSG91_WIDGET_ID || !MSG91_TOKEN_AUTH) {
            throw new Error('Missing required environment variables for MSG91 integration');
        }

        // Add request ID for tracking
        const requestId = `req_${Math.random().toString(36).substring(2, 12)}_${now}`;
        
        // Make API request to MSG91
        const response = await fetch(
            `https://api.msg91.com/api/v5/widget/getWidgetProcess?widgetId=${MSG91_WIDGET_ID}`, 
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'tokenauth': MSG91_TOKEN_AUTH,
                    'Accept': 'application/json',
                    'X-Request-ID': requestId
                }
            }
        );

        // Parse response
        const widgetData: MSG91Response = await response.json();
        
        // Log request details in development
        if (process.env.NODE_ENV === 'development') {
            // console.log(`[${requestId}] MSG91 Widget Request:`, {
            //     status: response.status,
            //     statusText: response.statusText,
            //     headers: Object.fromEntries(response.headers.entries())
            // });
        }

        // Handle error responses
        if (!response.ok) {
            throw new Error(`Widget initialization failed: ${response.status} - ${JSON.stringify(widgetData)}`);
        }

        // Handle successful responses
        if (widgetData.status === 'success' && widgetData.data) {
            // Update cache
            cachedWidgetData = widgetData.data;
            cacheTimestamp = now;
            
            return json({
                success: true,
                widgetData: widgetData.data
            }, {
                headers: {
                    'Cache-Control': 'private, max-age=300'
                }
            });
        } else {
            throw new Error(widgetData.message || 'Failed to initialize widget');
        }
    } catch (error) {
        console.error('Widget Init Error:', error instanceof Error ? error.message : String(error));
        
        return json({ 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error occurred'
        }, { 
            status: 500,
            headers: {
                'Cache-Control': 'no-store'
            }
        });
    }
};