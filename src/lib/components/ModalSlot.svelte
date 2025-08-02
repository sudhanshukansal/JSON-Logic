<script>
	export let showModal; // boolean
	let dialog; // HTMLDialogElement

	$: {
		if (dialog && showModal) {
			dialog.showModal();

		} 
		else  {
		}
		
	}
</script>

<dialog bind:this={dialog} class="overflow-hidden p-0 shadow-lg backdrop:bg-black/30 lg:max-w-lg ">
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div class="animate-zoom bg-white p-6 shadow-md" on:click|stopPropagation>
		<slot />
	</div>
</dialog>

<style>
	@keyframes zoom {
		from {
			transform: scale(0.95);
		}
		to {
			transform: scale(1);
		}
	}
</style>
