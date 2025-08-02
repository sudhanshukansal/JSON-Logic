import type { PaginationInfo } from '$lib/types/blog';

/**
 * Calculate pagination metadata based on current page and total items
 * 
 * @param currentPage - Current page number (1-based)
 * @param totalItems - Total number of items to paginate
 * @param itemsPerPage - Number of items per page
 * @returns Complete pagination information
 */
export function calculatePagination(
	currentPage: number,
	totalItems: number,
	itemsPerPage: number = 10
): PaginationInfo {
	// Ensure currentPage is at least 1
	const page = Math.max(1, currentPage);
	
	// Calculate total pages, ensuring at least 1 page
	const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
	
	// Clamp current page to valid range
	const validPage = Math.min(page, totalPages);
	
	// Calculate start and end indices for the current page
	const startIndex = (validPage - 1) * itemsPerPage + 1;
	const endIndex = Math.min(validPage * itemsPerPage, totalItems);
	
	return {
		currentPage: validPage,
		totalPages,
		totalPosts: totalItems,
		postsPerPage: itemsPerPage,
		hasNextPage: validPage < totalPages,
		hasPrevPage: validPage > 1,
		startIndex,
		endIndex
	};
}

/**
 * Generate array of page numbers for pagination display
 * Shows ellipsis (...) for gaps in large page ranges
 * 
 * @param currentPage - Current active page
 * @param totalPages - Total number of pages
 * @param maxVisible - Maximum number of page buttons to show
 * @returns Array of page numbers and ellipsis indicators
 */
export function generatePageNumbers(
	currentPage: number,
	totalPages: number,
	maxVisible: number = 7
): (number | '...')[] {
	if (totalPages <= maxVisible) {
		return Array.from({ length: totalPages }, (_, i) => i + 1);
	}
	
	const pages: (number | '...')[] = [];
	const halfVisible = Math.floor(maxVisible / 2);
	
	// Always show first page
	pages.push(1);
	
	let startPage = Math.max(2, currentPage - halfVisible);
	let endPage = Math.min(totalPages - 1, currentPage + halfVisible);
	
	// Adjust range if we're near the beginning or end
	if (currentPage <= halfVisible + 1) {
		endPage = Math.min(totalPages - 1, maxVisible - 1);
	}
	if (currentPage >= totalPages - halfVisible) {
		startPage = Math.max(2, totalPages - maxVisible + 2);
	}
	
	// Add ellipsis after first page if needed
	if (startPage > 2) {
		pages.push('...');
	}
	
	// Add middle pages
	for (let i = startPage; i <= endPage; i++) {
		pages.push(i);
	}
	
	// Add ellipsis before last page if needed
	if (endPage < totalPages - 1) {
		pages.push('...');
	}
	
	// Always show last page (if more than 1 page total)
	if (totalPages > 1) {
		pages.push(totalPages);
	}
	
	return pages;
}

/**
 * Validate and sanitize page parameter from URL
 * 
 * @param pageParam - Page parameter from URL (string or null)
 * @param maxPage - Maximum valid page number
 * @returns Valid page number
 */
export function validatePageParam(pageParam: string | null, maxPage: number): number {
	if (!pageParam) return 1;
	
	const page = parseInt(pageParam, 10);
	if (isNaN(page) || page < 1) return 1;
	if (page > maxPage) return maxPage;
	
	return page;
}