<script>
	import { goto } from "$app/navigation";

	const Calculators = [
		{ id: 1, calc: 'How Long Will Your Savings Support You?', link: '/money-map/how-long-will-your-savings-support-you' },
		{ id: 2, calc: 'How Much to Save by Retirement?', link: '/money-map/how-much-to-save-by-retirement'},
		{ id: 3, calc: 'How Long Will it Take to Save?', link: '/money-map/how-long-will-it-take-to-save' },
		{ id: 4, calc: 'How Much Can I Save With Regular Contributions?', link: '/money-map/how-much-can-i-save-with-regular-contributions' },
		{ id: 5, calc: "How to reach your desired corpus?",link: "/money-map/how-to-reach-your-desired-corpus"},
	];

	// Store the active button's ID
	export let activeId;

	// Function to handle navigation and update active state
	const navigateTo = (id, link) => {
		activeId = id;  // Set clicked button as active
		goto(link);
	};
</script>

<div class="grid grid-cols-1  sm:grid-cols-2 md:grid-cols-3 w-full mt-3">
    {#each Calculators as calculator}
        <button
            class={`col-span-1 grid items-center justify-center p-2 sm:p-[1rem] transition-colors
                ${activeId === calculator.id ? 'bg-black text-white' : 'border border-darkColor'}`}
            on:click={() => navigateTo(calculator.id, calculator.link)}
            aria-label={`Navigate to ${calculator.calc}`}
        >
			
				<p class="font-FourthHead text-minParaFont md:text-subParaFont">
					{calculator.calc}
				</p>
        </button>
    {/each}
</div>
