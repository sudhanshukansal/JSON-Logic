<script>
	export let icon, altName, title, paragraph; // Destructuring in one line
	export let btnColor = ''; // Default background color
	export let btnBorder = ''; // Default border color
	export let btnName = ''; // Default button text
	export let link = '';
</script>

<div class="flex flex-col divide-y shadow-fourthShadow">
	<div class="mx-auto flex h-[20svh] md:h-[30svh] justify-center items-center">
		<img src={icon} alt={altName} class="h-[15svh] object-cover" />
	</div>
	<div class="flex flex-col items-start justify-start gap-4 p-6">
		<div>
			<h3 class="font-FourthHead text-miniSubHead">{title}</h3>
			<p class="font-SubPara text-subParaFont">{paragraph}</p>
		</div>
		{#if btnName}
			<div class="w-full">
				<a href={link}>
				<button
					class="w-full rounded-full px-[3rem] py-3 font-Paragraph text-subParaFont hover:opacity-90 lg:w-auto"
					style={`background-color: ${btnColor}; border-color: ${btnBorder};`}
				>
					{btnName}
				</button>
				</a>
			</div>
		{/if}
	</div>
</div>
