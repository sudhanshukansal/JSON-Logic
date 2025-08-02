<script lang="ts">
	import { Calendar, Clock, User, Tag } from 'lucide-svelte';
	import type { BlogPost } from '$lib/types/blog';
	
	export let post: BlogPost;
	
	// Format date for display
	function formatDate(dateString: string): string {
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	}
</script>

<article 
	class="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300 group overflow-hidden"
	aria-labelledby="post-title-{post.id}"
>
	<!-- Featured badge -->
	{#if post.featured}
		<div class="bg-gradient-to-r from-blue-500 to-purple-600 px-3 py-1">
			<span class="text-white text-xs font-semibold uppercase tracking-wide">
				Featured
			</span>
		</div>
	{/if}
	
	<div class="p-6">
		<!-- Post header -->
		<header class="mb-4">
			<h2 
				id="post-title-{post.id}"
				class="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-200 line-clamp-2"
			>
				<a 
					href="/blog/{post.slug}" 
					class="focus:outline-none focus:underline"
					aria-describedby="post-excerpt-{post.id}"
				>
					{post.title}
				</a>
			</h2>
			
			<!-- Post metadata -->
			<div class="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
				<div class="flex items-center space-x-1">
					<User class="w-4 h-4" aria-hidden="true" />
					<span>{post.author.name}</span>
				</div>
				
				<div class="flex items-center space-x-1">
					<Calendar class="w-4 h-4" aria-hidden="true" />
					<time datetime={post.publishedAt}>
						{formatDate(post.publishedAt)}
					</time>
				</div>
				
				<div class="flex items-center space-x-1">
					<Clock class="w-4 h-4" aria-hidden="true" />
					<span>{post.readTime} min read</span>
				</div>
			</div>
		</header>
		
		<!-- Post excerpt -->
		<p 
			id="post-excerpt-{post.id}"
			class="text-gray-700 leading-relaxed mb-4 line-clamp-3"
		>
			{post.excerpt}
		</p>
		
		<!-- Tags -->
		{#if post.tags.length > 0}
			<div class="flex items-center space-x-2 mb-4">
				<Tag class="w-4 h-4 text-gray-400" aria-hidden="true" />
				<div class="flex flex-wrap gap-1">
					{#each post.tags as tag}
						<span class="bg-gray-100 text-gray-700 px-2 py-1 rounded-md text-xs font-medium">
							{tag}
						</span>
					{/each}
				</div>
			</div>
		{/if}
		
		<!-- Read more link -->
		<footer>
			<a 
				href="/blog/{post.slug}"
				class="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors duration-200 focus:outline-none focus:underline"
				aria-label="Read full article: {post.title}"
			>
				Read More →
			</a>
		</footer>
	</div>
</article>

<style>
	/* Line clamp utilities for text truncation */
	.line-clamp-2 {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	
	.line-clamp-3 {
		display: -webkit-box;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
</style>