import type { BlogPost } from '$lib/types/blog';

/**
 * Mock blog data for demonstration
 * In a real application, this would come from a CMS, database, or API
 */
export const mockBlogPosts: BlogPost[] = [
	{
		id: '1',
		title: 'Getting Started with SvelteKit: A Complete Guide',
		excerpt: 'Learn the fundamentals of SvelteKit and build your first full-stack application with server-side rendering and static site generation.',
		content: 'Full content would be here...',
		slug: 'getting-started-sveltekit',
		publishedAt: '2024-01-15T10:00:00Z',
		author: {
			name: 'Sarah Johnson',
			avatar: '/avatars/sarah.jpg'
		},
		tags: ['SvelteKit', 'JavaScript', 'Web Development'],
		readTime: 8,
		featured: true
	},
	{
		id: '2',
		title: 'Advanced TypeScript Patterns for Better Code',
		excerpt: 'Explore powerful TypeScript patterns including utility types, conditional types, and mapped types to write more maintainable code.',
		content: 'Full content would be here...',
		slug: 'advanced-typescript-patterns',
		publishedAt: '2024-01-12T14:30:00Z',
		author: {
			name: 'Michael Chen',
			avatar: '/avatars/michael.jpg'
		},
		tags: ['TypeScript', 'Programming', 'Best Practices'],
		readTime: 12,
		featured: false
	},
	{
		id: '3',
		title: 'Building Responsive UIs with Tailwind CSS',
		excerpt: 'Master responsive design principles and create beautiful, mobile-first interfaces using Tailwind CSS utility classes.',
		content: 'Full content would be here...',
		slug: 'responsive-ui-tailwind',
		publishedAt: '2024-01-10T09:15:00Z',
		author: {
			name: 'Emily Rodriguez',
			avatar: '/avatars/emily.jpg'
		},
		tags: ['CSS', 'Tailwind', 'Responsive Design'],
		readTime: 6,
		featured: true
	},
	{
		id: '4',
		title: 'State Management in Modern Web Applications',
		excerpt: 'Compare different state management solutions and learn when to use local state, context, or external libraries like Zustand.',
		content: 'Full content would be here...',
		slug: 'state-management-modern-web',
		publishedAt: '2024-01-08T16:45:00Z',
		author: {
			name: 'David Kim',
			avatar: '/avatars/david.jpg'
		},
		tags: ['State Management', 'React', 'Svelte'],
		readTime: 10,
		featured: false
	},
	{
		id: '5',
		title: 'Database Design Best Practices',
		excerpt: 'Learn essential database design principles, normalization techniques, and performance optimization strategies for scalable applications.',
		content: 'Full content would be here...',
		slug: 'database-design-best-practices',
		publishedAt: '2024-01-05T11:20:00Z',
		author: {
			name: 'Alex Thompson',
			avatar: '/avatars/alex.jpg'
		},
		tags: ['Database', 'SQL', 'Backend'],
		readTime: 15,
		featured: false
	}
];

// Generate more posts for pagination demonstration
const additionalPosts: BlogPost[] = [];
for (let i = 6; i <= 47; i++) {
	additionalPosts.push({
		id: i.toString(),
		title: `Blog Post Title ${i}`,
		excerpt: `This is the excerpt for blog post number ${i}. It provides a brief overview of the post content and gives readers a preview of what to expect.`,
		content: `Full content for post ${i} would be here...`,
		slug: `blog-post-${i}`,
		publishedAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1).toISOString(),
		author: {
			name: ['Sarah Johnson', 'Michael Chen', 'Emily Rodriguez', 'David Kim', 'Alex Thompson'][Math.floor(Math.random() * 5)],
			avatar: `/avatars/author${i % 5 + 1}.jpg`
		},
		tags: [
			['JavaScript', 'Web Development'],
			['TypeScript', 'Programming'],
			['CSS', 'Design'],
			['React', 'Frontend'],
			['Backend', 'API']
		][Math.floor(Math.random() * 5)],
		readTime: Math.floor(Math.random() * 10) + 5,
		featured: Math.random() > 0.8
	});
}

export const allBlogPosts = [...mockBlogPosts, ...additionalPosts];

/**
 * Get paginated blog posts
 * In a real app, this would be a database query with LIMIT and OFFSET
 */
export function getPaginatedPosts(page: number, postsPerPage: number = 10) {
	const startIndex = (page - 1) * postsPerPage;
	const endIndex = startIndex + postsPerPage;
	
	return {
		posts: allBlogPosts.slice(startIndex, endIndex),
		totalPosts: allBlogPosts.length
	};
}