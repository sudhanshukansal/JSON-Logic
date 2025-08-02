<script>
	import { onMount } from 'svelte';

	let monthsFull = [
		'January', 'February', 'March', 'April', 'May', 'June',
		'July', 'August', 'September', 'October', 'November', 'December'
	];

	let monthsShort = monthsFull.map(month => month.substring(0, 3));

	let isYearAreaOpen = false;
	let isDateAreaOpen = false;

	const currentDate = new Date();
	let currentMonth = monthsShort[currentDate.getMonth()];
	let currentYear = currentDate.getFullYear();
	let minDecadeYear = 0;
	let maxDecadeYear = 0;
	let yearFull = [];

	export let startDate;
	export let endDate;
	export let dateValue = '';
	export let typeOfStartDate = "";

	let min, minMonth, max, maxMonth;
	let selectedMonthYear = '';

	// Update min/max values based on startDate and endDate
	$: {
		if (startDate && endDate) {
			let [stYear, stMonth] = startDate.split('-').map(Number);
			let [edYear, edMonth] = endDate.split('-').map(Number);
			min = stYear;
			max = edYear;
			minMonth = stMonth - 1;
			maxMonth = edMonth - 1;
			currentYear = min;
			currentMonth = monthsShort[minMonth];
		}
	}

	function minYear() {
		if (currentYear > min) currentYear -= 1;
	}

	function maxYear() {
		if (currentYear < max) currentYear += 1;
	}

	function selectMonthYear(month) {
		let monthIndex = monthsShort.indexOf(month);
		dateValue = `${currentYear}-${(monthIndex + 1).toString().padStart(2, '0')}`;
		selectedMonthYear = `${month}-${currentYear}`;
		isDateAreaOpen = false;
	}

	function toggleDateArea() {
		isDateAreaOpen = !isDateAreaOpen;
		isYearAreaOpen = false;
	}

	function previousDecadeYear() {
		if (minDecadeYear > min) {
			minDecadeYear -= 10;
			maxDecadeYear = minDecadeYear + 9;
			yearFull = Array.from({ length: 10 }, (_, i) => minDecadeYear + i);
		}
	}

	function nextDecadeYear() {
		if (maxDecadeYear < max) {
			minDecadeYear += 10;
			maxDecadeYear = minDecadeYear + 9;
			yearFull = Array.from({ length: 10 }, (_, i) => minDecadeYear + i);
		}
	}

	function decadeYearRange() {
		minDecadeYear = Math.floor(currentYear / 10) * 10;
		maxDecadeYear = minDecadeYear + 9;
		yearFull = Array.from({ length: 10 }, (_, i) => minDecadeYear + i);
	}

	function toggleYear() {
		decadeYearRange();
		isYearAreaOpen = !isYearAreaOpen;
		isDateAreaOpen = !isDateAreaOpen;
	}

	function toggleYearArea(year) {
		currentYear = year;
		isYearAreaOpen = false;
		isDateAreaOpen = true;
	}

	let section;
	function handleClickOutside(event) {
		if (section && !section.contains(event.target)) {
			isDateAreaOpen = false;
			isYearAreaOpen = false;
		}
	}

	onMount(() => {
		document.addEventListener('click', handleClickOutside);
		return () => document.removeEventListener('click', handleClickOutside);
	});

	$: {
		if (!dateValue) {
			selectedMonthYear = "--- -----";
		} else {
			let [stYear, stMonth] = dateValue.split('-').map(Number);
			selectedMonthYear = `${monthsShort[stMonth - 1]}-${stYear}`;
		}
	}

	function selectEndDate() {
		dateValue = endDate;
		isDateAreaOpen = false;
	}
</script>

<section bind:this={section} on:click|stopPropagation class="relative w-full">
	<div class="flex items-center">
		<div
			class="flex w-full items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
		>
			<div class="px-2">
				<i class="fa-solid fa-calendar-days"></i>
			</div>
			<input
				id="monthYearInput"
				type="text"
				bind:value={selectedMonthYear}
				on:click={toggleDateArea}
				readonly
				class="w-full cursor-pointer p-2 outline-none"
				placeholder="--- -----"
			/>
		</div>
	</div>

	{#if isDateAreaOpen}
		<div class="absolute z-40 w-full flex flex-col overflow-hidden rounded bg-white shadow shadow-gray-400">
			<!-- Year Selector -->
			<div class="my-3 grid grid-cols-3 text-center">
				<button on:click={minYear}><i class="fa-solid fa-arrow-left"></i></button>
				<button class="cursor-pointer font-FifthHead" on:click={toggleYear}>{currentYear}</button>
				<button on:click={maxYear}><i class="fa-solid fa-arrow-right"></i></button>
			</div>

			<!-- Month Selector -->
			<div class="grid grid-cols-3 border-t bg-white p-3 text-center">
				{#each monthsShort as month, index}
					{#if (currentYear == min && index < minMonth) || (currentYear == max && index > maxMonth)}
						<p class="py-2 text-gray-300">{month}</p>
					{:else}
						<p
							class="cursor-pointer py-2 hover:bg-gray-200"
							on:click={() => selectMonthYear(month)}
						>
							{month}
						</p>
					{/if}
				{/each}
			</div>

			{#if typeOfStartDate == "endDate"}
				<div class="flex justify-center py-2">
					<button on:click={selectEndDate} class="hover:bg-gray-200 px-3 py-2 font-Paragraph">
						Till end date
					</button>
				</div>
			{/if}
		</div>
	{/if}

	{#if isYearAreaOpen}
		<!-- Decade Selector -->
		<div class="absolute z-40 w-full flex flex-col overflow-hidden rounded bg-white shadow shadow-gray-400">
			<div class="my-3 grid grid-cols-3 text-center">
				<button on:click={previousDecadeYear}><i class="fa-solid fa-arrow-left"></i></button>
				<button class="cursor-pointer text-sm font-FifthHead">{minDecadeYear}-{maxDecadeYear}</button>
				<button on:click={nextDecadeYear}><i class="fa-solid fa-arrow-right"></i></button>
			</div>

			<!-- Year Selector -->
			<div class="grid grid-cols-3 border-t bg-white p-3 text-center">
				{#each yearFull as year}
					{#if year <= max}
						<p class="cursor-pointer py-2 hover:bg-gray-500" on:click={() => toggleYearArea(year)}>
							{year}
						</p>
					{/if}
				{/each}
			</div>
		</div>
	{/if}
</section>