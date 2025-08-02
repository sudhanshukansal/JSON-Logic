<script lang="ts">
	import { AlertCircle } from 'lucide-svelte';
	
	export let title: string = 'Something went wrong';
	export let message: string = 'Please try again later.';
	export let showRetry: boolean = false;
	
	// Optional retry callback
	export let onRetry: (() => void) | undefined = undefined;
	
	function handleRetry() {
		if (onRetry) {
			onRetry();
		}
	}
</script>

<div 
	class="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto"
	role="alert"
	aria-live="assertive"
>
	<div class="flex items-start space-x-3">
		<AlertCircle class="w-5 h-5 text-dangerColor mt-0.5 flex-shrink-0" aria-hidden="true" />
		<div class="flex-1">
			<h3 class="text-sm font-semibold text-red-800 mb-1">
				{title}
			</h3>
			<p class="text-sm text-red-700 mb-4">
				{message}
			</p>
			{#if showRetry && onRetry}
				<button
					on:click={handleRetry}
					class="bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1.5 rounded text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
					type="button"
				>
					Try Again
				</button>
			{/if}
		</div>
	</div>
</div>