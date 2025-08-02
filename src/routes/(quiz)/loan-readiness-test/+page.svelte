<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	onMount(() => {
		goto('/loan-readiness-test/quiz');
	});
</script>

<section>
	<slot />
</section>