<script>
	import { onMount } from 'svelte';

	export let open = false;
	let body;
	onMount(() => {
		body = document.body;
	});

	// Disable background scrolling when the modal is open
	$: if (open && body) {
		body.style.overflow = 'hidden';
	} else if (body) {
		body.style.overflow = 'auto';
	}

	function closeModal() {
		open = false;
	}
</script>

{#if open}
	<div class="modal-backdrop" on:click={closeModal}></div>
	<div class="modal-content   h-[90svh]">
		<slot />
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: 50;
	}

	.modal-content {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	
		z-index: 60;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		width: 90%;
		max-width: 60rem;
	}
</style>
