/**
 * Core blog post interface
 * Represents a single blog post with all necessary metadata
 */
export interface BlogPost {
	id: string;
	title: string;
	excerpt: string;
	content: string;
	slug: string;
	publishedAt: string;
	author: {
		name: string;
		avatar?: string;
	};
	tags: string[];
	readTime: number; // in minutes
	featured: boolean;
}

/**
 * Pagination metadata interface
 * Contains all information needed for pagination controls
 */
export interface PaginationInfo {
	currentPage: number;
	totalPages: number;
	totalPosts: number;
	postsPerPage: number;
	hasNextPage: boolean;
	hasPrevPage: boolean;
	startIndex: number;
	endIndex: number;
}

/**
 * Combined interface for paginated blog data
 * Used by the page component to render posts and pagination
 */
export interface PaginatedBlogData {
	posts: BlogPost[];
	pagination: PaginationInfo;
}

/**
 * Loading state interface
 * Helps manage different loading states in the UI
 */
export interface LoadingState {
	isLoading: boolean;
	error?: string;
}