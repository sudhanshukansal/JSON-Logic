export async function load({ fetch, url }) {
    try {
        // Get pagination parameters from URL
        const page = url.searchParams.get('page') || 1;
        const limit = url.searchParams.get('limit') || 20;
        
        // Fetch users with pagination
        const res = await fetch(`/api/users?page=${page}&limit=${limit}`);
        
        // Check if the request was successful
        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.error || `Error ${res.status}: Failed to fetch users`);
        }
        
        const data = await res.json();
        
        return { 
            users: data.users || [], 
            pagination: data.pagination || {
                page: 1,
                limit: 20,
                totalCount: 0,
                totalPages: 0
            },
            status: 'success'
        };
    } catch (error) {
        console.error('Failed to load users:', error);
        
        // Return error state that the page can handle
        return {
            users: [],
            pagination: {
                page: 1,
                limit: 20,
                totalCount: 0,
                totalPages: 0
            },
            error: error.message || 'Failed to load users',
            status: 'error'
        };
    }
}