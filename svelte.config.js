import adapter from '@sveltejs/adapter-auto'; // Using auto adapter as requested
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: [
		vitePreprocess({
			postcss: true,
		}),
	],
	kit: {
		adapter: adapter(), // Using auto adapter as requested
		// Prerendering configuration
		prerender: {
			entries: ['*'], // Prerender all pages
			crawl: true, // Crawl links to find pages
			handleHttpError: ({ path, referrer, message }) => {
				// Ignore 404s during prerendering
				if (path.startsWith('/api')) return;
				console.warn(`${path} referred from ${referrer}: ${message}`);
			}
		},
		csrf: {
			checkOrigin: true // Enforce origin checking for POST requests
		},
		alias: {
			$components: 'src/lib/components',
			$stores: 'src/lib/stores',
			$utils: 'src/lib/utils',
			// Added alias for utils/helpers for better import management
			$helpers: 'src/lib/helpers'
		},
		inlineStyleThreshold: 4000, // Reduced inline styles threshold to 4kb for better performance
		// Added comments for clarity
		// Consider adding caching or other build optimizations here if needed
	}
};

export default config;
