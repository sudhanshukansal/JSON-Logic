<script>
	import Button from './Button.svelte';
	export let homeInterest ;
	export let btnName;
	export let btnColor = "";
	export let btnBorder;
	export let btnLink;
</script>

<section
	class="grid items-center justify-center gap-[2rem] border-b border-borderColor py-[4rem] md:grid-cols-3"
>
	<p class="text-center font-ThirdHead text-miniHeadFont md:col-span-2">
		{@html homeInterest}
	</p>

	<div>
		<Button btnName={btnName} btnBorder={btnBorder} link={btnLink} btnColor={btnColor} />
	</div>
</section>
