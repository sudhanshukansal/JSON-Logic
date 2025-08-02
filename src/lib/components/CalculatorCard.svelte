<script>
	export let title = 'Fixed Rate';
	export let subTitle = 'Repayments';
	export let subPara = `Borrowing $450,000 over 30 years paying principal and interest.`;
	export let tenures = ['1 year', '2 years', '3 years', '4 years', '5 years'];
    export let monthlyTenures = ['monthly', 'fortnightly', 'weekly'];
	export let firstDesc = `Always know what your repayments will be with a locked-in rate.3`;
	export let firstLinkName = 'Tell me more';
	export let firstLink = '';
	export let interestValue = '6.34% p.a.';
	export let comparisonRate = '6.34% p.a.';
	export let amount = 0;
	export let btnColor = ''; // Default background color
	export let btnBorder = ''; // Default border color
	export let btnName = 'Apply Now'; // Default button text
	export let btnLink = '';
</script>

<div class="w-3/12 border border-borderColor px-[1rem] py-[3rem]">
	<div class="flex flex-col gap-4 divide-y divide-borderColor pb-4">
		<div class="flex flex-col gap-4">
			<div class="flex w-full justify-between">
				<p class="font-FourthHead text-paraFont">{title}</p>
				<select name="" id="" class="text-linkColor ring-black focus:ring-2">
					{#each tenures as tenure}
						<option value={tenure} class="text-linkColor">{tenure}</option>
					{/each}
				</select>
			</div>
			<div class="flex flex-col gap-2 font-Paragraph text-minParaFont">
				<p class="font-SubPara text-minParaFont">{firstDesc}</p>
				<a href={firstLink} class="underline underline-offset-4 hover:no-underline text-linkColor">{firstLinkName}</a>
			</div>
			<div class="flex items-center justify-between">
				<div class="flex flex-col gap-2">
					<p class="font-FourthHead text-minParaFont">Interest Rate^</p>
					<p>{interestValue}</p>
				</div>
				<div class="flex flex-col items-center justify-center gap-2">
					<p class="border-b border-dotted border-iconColor font-FourthHead text-minParaFont">
						Comparison Rate*
					</p>
					<p>{comparisonRate}</p>
				</div>
			</div>
		</div>
		<div class="pt-4">
			<div class="flex flex-col gap-4">
				<p class="font-FourthHead text-subParaFont">{subTitle}</p>
				<div class="flex items-center gap-2">
					<p>₹{amount}</p>
					<select name="" id="" class="text-linkColor ring-black focus:ring-2">
						{#each monthlyTenures as monthly}
							<option value={monthly} class="text-linkColor">{monthly}</option>
						{/each}
					</select>
				</div>
				<p class="font-SubPara text-minParaFont">{subPara}</p>
			</div>
		</div>
		<div class="">
			<details class="border-spanColor border-b py-3">
				<summary class=" cursor-pointer list-none"
					><div class="mx-auto flex w-full items-center justify-between gap-4">
						<h2 class="font-FourthHead text-subParaFont">Features and Fees</h2>
						<div class="icon-container justify-self-end">
							<span><i class="fa-solid fa-angle-down faq-icon"></i></span>
						</div>
					</div></summary
				>
				<div class=" divide-y divide-borderColor py-4">
					<slot />
				</div>
			</details>
		</div>
	</div>
	{#if btnName}
		<div class="w-full">
			<button
				class="w-full rounded-full border bg-btnBg px-[3rem] py-3 font-Paragraph text-subParaFont hover:opacity-90"
			>
				<a href={btnLink}>{btnName}</a>
			</button>
		</div>
	{/if}
</div>

<style>
	details summary .icon-container .faq-icon {
		transition: transform 0.3s ease;
	}

	details[open] summary .icon-container .faq-icon {
		transform: rotate(180deg);
	}
</style>
