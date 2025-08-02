<script>
	import { fly, fade } from 'svelte/transition';
	import DatePickerYearAndMonth from '$lib/components/DatePickerYearAndMonth.svelte';
	let frequencyArray = [
		{ value: 'everyYear', tittle: 'Increasing EMI, every year, by fix amount' },
		{ value: 'everyTwoYear', tittle: 'Increasing EMI, every two year, by fix amount' },
		{ value: 'customEmi', tittle: 'Custom (Select your own amount & schedule)' }
	];

	let showEmiUpdatetion = true;
	let emiValue = 0;
	let emiInPercentage = 0;
	let startDateOfEmi = '';
	let endDateOfEmi = '';

	let startDateMin = '';
	let startDateMax = '';
	let endDateMinEmi = '';
	let endDateMaxEmi = '';

	let emiFrequency = 'everyYear';
	export let currentEmi = 0;
	export let selectedDate;
	export let upDatedEmiData = [];
	export let monthlyArray = [];

	const formatIndianNumber = (value) => {
		if (!value || isNaN(value)) return value;
		return new Intl.NumberFormat('en-IN').format(value);
	};

	const handleInputEmi = (event) => {
		const rawValue = event.target.value.replace(/[^0-9]/g, '');
		emiValue = parseFloat(rawValue) || 0;

		event.target.value = formatIndianNumber(emiValue);
	};
	const handleInputEmiPercentage = (event) => {
		const rawValue = event.target.value.replace(/[^0-9]/g, '');
		emiInPercentage = parseFloat(rawValue) || 0;
		if (emiInPercentage > 50) {
			emiInPercentage = 50;
		}

		event.target.value = formatIndianNumber(emiInPercentage);
	};
	function emiConversion() {
		emiInPercentage = Number(((emiValue / currentEmi) * 100).toFixed(2));
	}

	function emiInterest() {
		emiValue = Number(((emiInPercentage / 100) * currentEmi).toFixed(2));
	}

	function dateIncremant(date) {
		let [year, month] = date.split('-').map(Number);
		let paymentDate = new Date(year, month);
		paymentDate.setMonth(paymentDate.getMonth());
		let newYear = paymentDate.getFullYear();
		let newMonth = (paymentDate.getMonth() + 1).toString().padStart(2, '0');
		return `${newYear}-${newMonth}`;
	}
	$: {
		if (monthlyArray.length > 0) {
			startDateMin = dateIncremant(selectedDate);
			startDateMax = dateIncremant(monthlyArray[monthlyArray.length - 1].numericDate);
			endDateMinEmi = dateIncremant(startDateOfEmi);
			endDateMaxEmi = startDateMax;
		}
	}
	function compareDates(startDate, endDate) {
		let start = new Date(startDate);
		let end = new Date(endDate);

		if (isNaN(start.getTime()) || isNaN(end.getTime())) {
			return false;
		}

		return start < end;
	}

	function addEmiData() {
		
		if (compareDates(selectedDate, startDateOfEmi)) {
			let [loanStartYear, loanStarttMonth] = selectedDate.split('-').map(Number);
			let [emiYear, emiMonth] = startDateOfEmi.split('-').map(Number);
			emiMonth = emiMonth - 1;
			let allPartPaymentDate = new Date(emiYear, emiMonth);
			let tempFullpartpaymentName = allPartPaymentDate.toLocaleString('default', {
				month: 'short'
			});
			let startDate = `${tempFullpartpaymentName}-${emiYear}`;
			let startPoint = (emiYear - loanStartYear) * 12 + (emiMonth - loanStarttMonth) + 1;
			/////////// endDate///////////////////////
			let [EndYear, EndMonth] = endDateOfEmi.split('-').map(Number);
			EndMonth = EndMonth - 1;
			let alldt = new Date(EndYear, EndMonth);
			let endMonthName = alldt.toLocaleString('default', { month: 'short' });
			let endDate = ` ${endMonthName}-${EndYear}`;
			let endPoint = (EndYear - loanStartYear) * 12 + (EndMonth - loanStarttMonth) + 1;
			if (emiValue && endDateOfEmi && startDateOfEmi) {
				upDatedEmiData = [
					...upDatedEmiData,
					{
						updatedEmiAmount: emiValue,
						startDateOfEmi,
						endDateOfEmi,
						emiFrequency,
						emiInPercentage,
						startDate,
						endDate,
						startPoint,
						endPoint
					}
				];

				emiValue = 0;
				endDateOfEmi = '';
				startDateOfEmi = '';
				emiInPercentage = 0;
			}
		} else {
			alert('This date falls outside your loan schedule.');
		}
	}
	const getTitle = (value) => frequencyArray.find((item) => item.value === value)?.tittle;
</script>

<div class=" ">
	<div class=" md:pr-4">
		{#if showEmiUpdatetion}
			<div transition:fly={{ y: -50, duration: 500 }}>
				<div class="grid gap-4 py-3 md:grid-cols-2 lg:grid-cols-4">
					<div class="md:col-span-2 lg:col-span-4 grid gap-2">
						<p class="font-FifthHead text-subParaFont">
							How would you like to change emi
						</p>
						<select
							bind:value={emiFrequency}
							class=" w-full overflow-hidden border border-black p-2 outline-none font-Paragraph text-paraFont"
						>
							{#each frequencyArray as item}
								<option value={item.value}>{item.tittle}</option>
							{/each}
						</select>
					</div>

					<div class="grid gap-2">
						<p class="font-FifthHead text-subParaFont">Change EMI Amount</p>
						<input
							id="partPaymentMonthly"
							type="text"
							value={formatIndianNumber(emiValue)}
							on:input={handleInputEmi}
							on:input={emiConversion}
							class=" w-full overflow-hidden border border-black p-2 outline-none font-Paragraph text-paraFont"
							placeholder="Amount"
						/>
					</div>

					<div class="grid gap-2">
						<p class="font-FifthHead text-subParaFont">By percentage</p>
						<input
							id="partPaymentMonthly"
							type="text"
							value={formatIndianNumber(emiInPercentage)}
							on:input={handleInputEmiPercentage}
							on:input={emiInterest}
							class=" w-full overflow-hidden border border-black p-2 outline-none font-Paragraph text-paraFont"
							placeholder="Emi in percentage"
						/>
					</div>
					<div class="grid gap-2">
						<p class="font-FifthHead text-subParaFont">Start date</p>
						<div>
							<DatePickerYearAndMonth
								bind:startDate={startDateMin}
								bind:endDate={startDateMax}
								bind:dateValue={startDateOfEmi}
							/>
						</div>
					</div>
					{#if startDateOfEmi}
					<div class="grid gap-2">
						<p class=" font-FifthHead text-subParaFont">End date</p>
						<div>
							<DatePickerYearAndMonth
								bind:startDate={endDateMinEmi}
								bind:endDate={endDateMaxEmi}
								bind:dateValue={endDateOfEmi}
							/>
						</div>
					</div>
					{/if}
				</div>
			</div>
			<div class=" flex justify-center mt-[1rem]">
				<button
					on:click={addEmiData}
					class="font-Paragraph text-paraFont bg-btnBg/80 w-20 p-2 text-white hover:bg-btnBg"
					>Add</button
				>
			</div>

			<div>
				{#if upDatedEmiData.length > 0}
					<div class=" mt-1 rounded border border-gray-400 px-1 py-1">
						{#each upDatedEmiData as item, index}
							<div class="   mt-2 rounded px-1 py-1 text-black">
								<div
									class="{item.startPoint < monthlyArray.length
										? ' border border-gray-400'
										: 'border-2 border-red-600'}  flex justify-between rounded pt-2"
								>
									<p class=" pl-3 text-xs font-semibold text-gray-800">
										Frequency: {getTitle(item.emiFrequency)}
									</p>
									<p class=" pl-3 text-xs font-semibold text-gray-800">
										Emi increase Amount: ₹{item.updatedEmiAmount.toLocaleString('en-IN')}
									</p>

									<div class="flex gap-2 pl-3">
										<p class=" text-xs font-semibold text-gray-800">
											Start: {item.startDate}
										</p>
										<p class=" text-xs font-semibold text-gray-800">
											End: {item.endDate}
										</p>
									</div>
									<div>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												upDatedEmiData.splice(index, 1);
												upDatedEmiData = [...upDatedEmiData];
											}}
										>
											<i class="fa-solid fa-trash"></i>
										</button>
										<button
											on:click={() => {
												emiValue = item.updatedEmiAmount;
												startDateOfEmi = item.startDateOfEmi;
												endDateOfEmi = item.endDateOfEmi;
												emiInPercentage = item.emiInPercentage;
												upDatedEmiData.splice(index, 1);
												upDatedEmiData = [...upDatedEmiData];
											}}
											class="rounded px-1 pr-2 hover:bg-gray-300"
										>
											<i class="fa-solid fa-pen-to-square"></i>
										</button>
									</div>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</div>

<style>
	/* Explicitly hide number input spinners */
	input[type='number']::-webkit-inner-spin-button,
	input[type='number']::-webkit-outer-spin-button {
		-webkit-appearance: none;
		margin: 0;
	}
</style>
