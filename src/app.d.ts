// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}

		/**
		 * Represents the local data available during a request lifecycle.
		 */
		interface Locals {
			/**
			 * The authenticated user information.
			 * Nullable to represent unauthenticated state.
			 */
			user: {
				name: string;
				email?: string; // Optional email field based on session handling in hooks.server.ts
				role: 'admin' | 'user' | 'guest' | string; // More specific roles can be added here
				permissions?: string[]; // Optional array of permission strings
			} | null;

			/**
			 * Application identifier or name.
			 */
			Application: string;

			/**
			 * Array of counter data objects fetched from the database.
			 */
			counterData: Array<{
				fileId?: string;
				count?: number;
				lastUpdated?: Date;
				category?: string;
				[key: string]: any; // Allow additional dynamic properties
			}>;
		}

		// interface PageData {}
		// interface Platform {}
	}
}


export { };
