import { json } from '@sveltejs/kit';
import { Applicant } from '$lib/database/mongo';
import type { RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ request, locals, url }) => {
    // Check authentication
    if (!locals.user) {
        return new Response(JSON.stringify({
            error: 'Unauthorized access'
        }), {
            status: 403,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    try {
        // Parse pagination parameters
        const page = parseInt(url.searchParams.get('page') || '1');
        const limit = parseInt(url.searchParams.get('limit') || '20');
        
        // Validate pagination parameters
        const validPage = page > 0 ? page : 1;
        const validLimit = limit > 0 && limit <= 100 ? limit : 20;
        
        // Calculate skip value for pagination
        const skip = (validPage - 1) * validLimit;
        
        // Get total count for pagination metadata
        const totalCount = await Applicant.countDocuments();
        
        // Query with pagination and projection to exclude sensitive fields
        const users = await Applicant.find()
            .project({
                password: 0,
                securityQuestions: 0,
                // Add other sensitive fields to exclude
            })
            .skip(skip)
            .limit(validLimit)
            .toArray();
        
        // Return paginated results with metadata
        return json({
            users,
            pagination: {
                page: validPage,
                limit: validLimit,
                totalCount,
                totalPages: Math.ceil(totalCount / validLimit)
            }
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        
        return new Response(JSON.stringify({
            error: 'Failed to fetch users'
        }), {
            status: 500,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }
};