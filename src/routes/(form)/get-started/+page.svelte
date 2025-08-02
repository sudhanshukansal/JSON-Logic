<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	onMount(() => {
		goto('/get-started/how-can-we-help');
	});
</script>

<section>
	<slot />
</section>