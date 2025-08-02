<script lang="ts">
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import type { PaginationInfo } from '$lib/types/blog';
	import { generatePageNumbers } from '$lib/utils/pagination';
	
	export let pagination: PaginationInfo;
	
	// Generate page numbers for display
	$: pageNumbers = generatePageNumbers(pagination.currentPage, pagination.totalPages);
	
	/**
	 * Navigate to a specific page
	 * Updates URL with page parameter and maintains other query params
	 */
	async function navigateToPage(pageNum: number) {
		if (pageNum === pagination.currentPage || pageNum < 1 || pageNum > pagination.totalPages) {
			return;
		}
		
		const url = new URL($page.url);
		if (pageNum === 1) {
			url.searchParams.delete('page');
		} else {
			url.searchParams.set('page', pageNum.toString());
		}
		
		await goto(url.toString(), { replaceState: false });
	}
	
	/**
	 * Handle keyboard navigation
	 */
	function handleKeydown(event: KeyboardEvent, pageNum: number) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			navigateToPage(pageNum);
		}
	}
</script>

<nav 
	class="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-6 py-4 shadow-sm"
	aria-label="Blog pagination navigation"
>
	<!-- Results info -->
	<div class="flex-1">
		<p class="text-sm text-gray-700">
			Showing 
			<span class="font-semibold">{pagination.startIndex}</span>
			to 
			<span class="font-semibold">{pagination.endIndex}</span>
			of 
			<span class="font-semibold">{pagination.totalPosts}</span>
			posts
		</p>
	</div>
	
	<!-- Pagination controls -->
	<div class="flex items-center space-x-2">
		<!-- Previous button -->
		<button
			on:click={() => navigateToPage(pagination.currentPage - 1)}
			on:keydown={(e) => handleKeydown(e, pagination.currentPage - 1)}
			disabled={!pagination.hasPrevPage}
			class="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-all duration-200"
			aria-label="Go to previous page"
			type="button"
		>
			<ChevronLeft class="w-4 h-4" aria-hidden="true" />
			<span class="hidden sm:inline">Previous</span>
		</button>
		
		<!-- Page numbers -->
		<div class="hidden md:flex items-center space-x-1">
			{#each pageNumbers as pageNum}
				{#if pageNum === '...'}
					<span class="px-3 py-2 text-sm text-gray-500" aria-hidden="true">
						…
					</span>
				{:else}
					<button
						on:click={() => navigateToPage(pageNum)}
						on:keydown={(e) => handleKeydown(e, pageNum)}
						class="px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 {
							pageNum === pagination.currentPage
								? 'bg-blue-600 text-white hover:bg-blue-700'
								: 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
						}"
						aria-label="Go to page {pageNum}"
						aria-current={pageNum === pagination.currentPage ? 'page' : undefined}
						type="button"
					>
						{pageNum}
					</button>
				{/if}
			{/each}
		</div>
		
		<!-- Mobile page indicator -->
		<div class="md:hidden flex items-center space-x-2">
			<span class="text-sm text-gray-700">
				Page {pagination.currentPage} of {pagination.totalPages}
			</span>
		</div>
		
		<!-- Next button -->
		<button
			on:click={() => navigateToPage(pagination.currentPage + 1)}
			on:keydown={(e) => handleKeydown(e, pagination.currentPage + 1)}
			disabled={!pagination.hasNextPage}
			class="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-all duration-200"
			aria-label="Go to next page"
			type="button"
		>
			<span class="hidden sm:inline">Next</span>
			<ChevronRight class="w-4 h-4" aria-hidden="true" />
		</button>
	</div>
</nav>

<!-- Screen reader only pagination summary -->
<div class="sr-only" aria-live="polite" aria-atomic="true">
	Page {pagination.currentPage} of {pagination.totalPages}, 
	showing {pagination.startIndex} to {pagination.endIndex} of {pagination.totalPosts} posts
</div>