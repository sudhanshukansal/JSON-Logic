<script>
	import { fly, fade } from 'svelte/transition';
	import DatePickerYearAndMonth from '$lib/components/DatePickerYearAndMonth.svelte';

	let startDateMin = '';
	let startDateMax = '';
	let endDateMinMonthly = '';
	let endDateMaxMonthly = '';
	let endDateMinYearly = '';
	let endDateMaxYearly = '';
	let endDateMinQuaterly = '';
	let endDateMaxQuaterly = '';
	let monthlyStartDate = '';
	let monthlyEndDate = '';
	export let loanAmount = 0;
	export let yearlyPartpaymentArray = [];
	export let quaterlyPartpaymentArray = [];
	export let onetimePartpaymentArray = [];
	let OnetimeOnlyStartDate = '';
	let yearlyEndDate = '';
	let yearlyStartDate = '';
	let showYearlyPayment = true;
	let showMonthlyPayment = true;
	export let monthlyPartpaymentArray = [];
	let quarterlyEndDate = '';
	let quarterlyStartDate = '';
	let showQuaterlyPayment = true;
	let showOneTimePayment = true;
	export let monthlyArray = [];
	export let selectedDate;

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
			endDateMinMonthly = dateIncremant(monthlyStartDate);
			endDateMaxMonthly = startDateMax;
			endDateMinYearly = dateIncremant(yearlyStartDate);
			endDateMaxYearly = startDateMax;
			endDateMinQuaterly = dateIncremant(quarterlyStartDate);
			endDateMaxQuaterly = startDateMax;
		}
	}
	const formatIndianNumber = (value) => {
		if (!value || isNaN(value)) return value;
		return new Intl.NumberFormat('en-IN').format(value);
	};
	let errorPartPaymentMonthly = '';
	let partPaymentMonthly = 0;
	const handlepartPaymentMonthly = (event) => {
		errorPartPaymentMonthly = '';
		const rawValue = event.target.value.replace(/[^0-9]/g, '');
		partPaymentMonthly = parseFloat(rawValue) || 0;

		if (partPaymentMonthly > loanAmount * 0.8) {
			errorPartPaymentMonthly = 'Enter an amount that is less than 80% of the loan amount.';
		}

		event.target.value = formatIndianNumber(partPaymentMonthly);
	};
	let errorPartPaymentYearly = '';
	let partPaymentYearly = 0;
	const handlepartPaymentYearly = (event) => {
		errorPartPaymentYearly = '';
		const rawValue = event.target.value.replace(/[^0-9]/g, '');
		partPaymentYearly = parseFloat(rawValue) || 0;

		if (partPaymentYearly > loanAmount * 0.8) {
			errorPartPaymentYearly = 'Enter an amount that is less than 80% of the loan amount.';
		}

		event.target.value = formatIndianNumber(partPaymentYearly);
	};
	let errorPartPaymentQuarterly = '';
	let partPaymentQuarterly = 0;
	const handlepartPaymentQuarterly = (event) => {
		errorPartPaymentQuarterly = '';
		const rawValue = event.target.value.replace(/[^0-9]/g, '');
		partPaymentQuarterly = parseFloat(rawValue) || 0;

		if (partPaymentQuarterly > loanAmount * 0.8) {
			errorPartPaymentQuarterly = 'Enter an amount that is less than 80% of the loan amount.';
		}

		event.target.value = formatIndianNumber(partPaymentQuarterly);
	};
	let errorPartPaymentOnetimeOnly = '';
	let partPaymentOnetimeOnly = 0;
	const handlepartPaymentOnetimeOnly = (event) => {
		errorPartPaymentOnetimeOnly = '';
		const rawValue = event.target.value.replace(/[^0-9]/g, '');
		partPaymentOnetimeOnly = parseFloat(rawValue) || 0;

		if (partPaymentOnetimeOnly > loanAmount * 0.8) {
			errorPartPaymentOnetimeOnly = 'Enter an amount that is less than 80% of the loan amount.';
		}

		event.target.value = formatIndianNumber(partPaymentOnetimeOnly);
	};

	function compareDates(startDate, endDate) {
		let start = new Date(startDate);
		let end = new Date(endDate);

		if (isNaN(start.getTime()) || isNaN(end.getTime())) {
			return false;
		}

		return start < end;
	}

	function addMonthyPartPayment() {
		if (compareDates(selectedDate, monthlyStartDate)) {
			let [loanStartYear, loanStarttMonth] = selectedDate.split('-').map(Number);
			let [monthlyPartPaymentYear, monthlyPartPaymentMonth] = monthlyStartDate
				.split('-')
				.map(Number);
			monthlyPartPaymentMonth = monthlyPartPaymentMonth - 1;
			let allPartPaymentDate = new Date(monthlyPartPaymentYear, monthlyPartPaymentMonth);
			let tempFullpartpaymentName = allPartPaymentDate.toLocaleString('default', {
				month: 'short'
			});
			let startDate = `${tempFullpartpaymentName}-${monthlyPartPaymentYear}`;
			let startPoint =
				(monthlyPartPaymentYear - loanStartYear) * 12 +
				(monthlyPartPaymentMonth - loanStarttMonth) +
				1;
			/////////// endDate///////////////////////
			let [EndYear, EndMonth] = monthlyEndDate.split('-').map(Number);
			EndMonth = EndMonth - 1;
			let alldt = new Date(EndYear, EndMonth);
			let endMonthName = alldt.toLocaleString('default', { month: 'short' });
			let endDate = ` ${endMonthName}-${EndYear}`;
			let endPoint = (EndYear - loanStartYear) * 12 + (EndMonth - loanStarttMonth) + 1;
			if (Math.round(monthlyArray[startPoint].closingBalance) < partPaymentMonthly) {
				alert(`The amount exceeds the closing balance as of ${startDate}`);
				return;
			}
			// let tempTenure = 0;
			// tempTenure = loanTenure * 12;

			if (monthlyEndDate != monthlyStartDate && endPoint > startPoint) {
				if (partPaymentMonthly > 0) {
					monthlyPartpaymentArray = [
						...monthlyPartpaymentArray,
						{
							amount: partPaymentMonthly,
							monthlyStartDate,
							monthlyEndDate,
							startPoint,

							endPoint,
							interval: 'Monthly',
							startDate,
							endDate
						}
					];
					partPaymentMonthly = 0;

					monthlyStartDate = '';

					monthlyEndDate = '';
				} else {
					alert('Add PartPayment Amount');
				}
			} else {
				alert('Please verify your start and end dates.');
			}
		} else {
			alert('Start date is not allow');
		}
	}

	///////////Yearly partPayment///////

	function addYearlyPartPayment() {
		if (compareDates(selectedDate, yearlyStartDate)) {
			let [loanStartYear, loanStarttMonth] = selectedDate.split('-').map(Number);
			let [monthlyPartPaymentYear, monthlyPartPaymentMonth] = yearlyStartDate
				.split('-')
				.map(Number);
			monthlyPartPaymentMonth = monthlyPartPaymentMonth - 1;
			let allPartPaymentDate = new Date(monthlyPartPaymentYear, monthlyPartPaymentMonth);
			let tempFullpartpaymentName = allPartPaymentDate.toLocaleString('default', {
				month: 'short'
			});
			let startDate = `${tempFullpartpaymentName}-${monthlyPartPaymentYear}`;
			let startPoint =
				(monthlyPartPaymentYear - loanStartYear) * 12 +
				(monthlyPartPaymentMonth - loanStarttMonth) +
				1;
			/////////// endDate///////////////////////
			let [EndYear, EndMonth] = yearlyEndDate.split('-').map(Number);
			EndMonth = EndMonth - 1;
			let alldt = new Date(EndYear, EndMonth);
			let endMonthName = alldt.toLocaleString('default', { month: 'short' });
			let endDate = ` ${endMonthName}-${EndYear}`;
			let endPoint = (EndYear - loanStartYear) * 12 + (EndMonth - loanStarttMonth) + 1;
			if (Math.round(monthlyArray[startPoint].closingBalance) < partPaymentYearly) {
				alert(`The amount exceeds the closing balance as of ${startDate}`);
				return;
			}
			if (yearlyEndDate != yearlyStartDate && endPoint > startPoint) {
				if (partPaymentYearly > 0) {
					yearlyPartpaymentArray = [
						...yearlyPartpaymentArray,
						{
							amount: partPaymentYearly,
							yearlyStartDate,
							yearlyEndDate,
							startPoint,

							endPoint,

							interval: 'Yearly',
							startDate,
							endDate
						}
					];
					partPaymentYearly = 0;
					yearlyStartDate = '';
					yearlyEndDate = '';
				} else {
					alert('Add PartPayment Amount');
				}
			} else {
				alert('Please verify your start and end dates.');
			}
		} else {
			alert('Start date is not allow');
		}
	}
	/////////Quatterly//////////////

	function addQuaterlyPartPayment() {
		if (compareDates(selectedDate, quarterlyStartDate)) {
			let [loanStartYear, loanStarttMonth] = selectedDate.split('-').map(Number);
			let [monthlyPartPaymentYear, monthlyPartPaymentMonth] = quarterlyStartDate
				.split('-')
				.map(Number);
			monthlyPartPaymentMonth = monthlyPartPaymentMonth - 1;
			let allPartPaymentDate = new Date(monthlyPartPaymentYear, monthlyPartPaymentMonth);
			let tempFullpartpaymentName = allPartPaymentDate.toLocaleString('default', {
				month: 'short'
			});
			let startDate = `${tempFullpartpaymentName}-${monthlyPartPaymentYear}`;
			let startPoint =
				(monthlyPartPaymentYear - loanStartYear) * 12 +
				(monthlyPartPaymentMonth - loanStarttMonth + 1);
			/////////// endDate///////////////////////
			let [EndYear, EndMonth] = quarterlyEndDate.split('-').map(Number);
			EndMonth = EndMonth - 1;
			let alldt = new Date(EndYear, EndMonth);
			let endMonthName = alldt.toLocaleString('default', { month: 'short' });
			let endDate = ` ${endMonthName}-${EndYear}`;
			let endPoint = (EndYear - loanStartYear) * 12 + (EndMonth - loanStarttMonth + 1);
			if (Math.round(monthlyArray[startPoint].closingBalance) < partPaymentMonthly) {
				alert(`The amount exceeds the closing balance as of ${startDate}`);
				return;
			}

			if (quarterlyEndDate != quarterlyStartDate && endPoint > startPoint) {
				if (partPaymentQuarterly > 0) {
					quaterlyPartpaymentArray = [
						...quaterlyPartpaymentArray,
						{
							amount: partPaymentQuarterly,
							quarterlyStartDate,
							quarterlyEndDate,
							startPoint,

							endPoint,
							interval: 'Quarterly',
							startDate,
							endDate
						}
					];
					partPaymentQuarterly = 0;
					quarterlyStartDate = '';
					quarterlyEndDate = '';
				} else {
					alert('Add PartPayment Amount');
				}
			} else {
				alert('Please verify your start and end dates.');
			}
		} else {
			alert('Start date is not allow');
		}
	}
	function addOneTime() {
		if (compareDates(selectedDate, OnetimeOnlyStartDate)) {
			let [loanStartYear, loanStarttMonth] = selectedDate.split('-').map(Number);
			let [monthlyPartPaymentYear, monthlyPartPaymentMonth] =
				OnetimeOnlyStartDate.split('-').map(Number);
			monthlyPartPaymentMonth = monthlyPartPaymentMonth - 1;
			let allPartPaymentDate = new Date(monthlyPartPaymentYear, monthlyPartPaymentMonth);
			let tempFullpartpaymentName = allPartPaymentDate.toLocaleString('default', {
				month: 'short'
			});
			let startDate = `${tempFullpartpaymentName}-${monthlyPartPaymentYear}`;
			let startPoint =
				(monthlyPartPaymentYear - loanStartYear) * 12 +
				(monthlyPartPaymentMonth - loanStarttMonth + 1);
			if (OnetimeOnlyStartDate) {
				if (onetimePartpaymentArray.length < 4 && partPaymentOnetimeOnly > 0) {
					onetimePartpaymentArray = [
						...onetimePartpaymentArray,
						{
							amount: partPaymentOnetimeOnly,
							OnetimeOnlyStartDate,

							interval: 'Lumpsum',
							startPoint,
							endDate: 'End',
							startDate
						}
					];
					partPaymentOnetimeOnly = 0;
					OnetimeOnlyStartDate = '';
				} else {
					if (partPaymentOnetimeOnly == 0 || partPaymentOnetimeOnly < 0) {
						alert('Add PartPayment Amount');
					} else {
						alert('This feature is available only once.');
					}
				}
			} else {
				alert('Please verify your start and end dates.');
			}
		} else {
			alert('Start date is not allow');
		}
	}
</script>

<div class=" grid gap-4 py-3 md:grid-cols-2 lg:grid-cols-4">
	<div class=" border-gray-400 p-4 md:border-r">
		<div class=" flex justify-between">
			<p class="font-FifthHead text-subParaFont">Monthly Amount</p>
			<button
				on:click={() => {
					showMonthlyPayment = !showMonthlyPayment;
				}}
				class="rounded px-2 transition-transform duration-300 hover:bg-gray-300"
			>
				<i class="fa-solid fa-angle-down transform" class:rotate-180={!showMonthlyPayment}></i>
			</button>
		</div>

		{#if showMonthlyPayment}
			<div class="mt-4 grid gap-4" transition:fly={{ y: -50, duration: 500 }}>
				<input
					id="partPaymentMonthly"
					type="text"
					value={formatIndianNumber(partPaymentMonthly)}
					on:input={handlepartPaymentMonthly}
					class="w-full overflow-hidden border border-black p-2 font-Paragraph text-paraFont outline-none"
					placeholder="Monthly"
				/>

				{#if errorPartPaymentMonthly}
					<p class=" px-2 text-xs text-red-600">{errorPartPaymentMonthly}</p>
				{/if}
				<div class="grid gap-2">
					<p class="font-FifthHead text-subParaFont">Start date</p>
					<div>
						<DatePickerYearAndMonth
							bind:startDate={startDateMin}
							bind:endDate={startDateMax}
							bind:dateValue={monthlyStartDate}
							
						/>
					</div>
				</div>
				{#if monthlyStartDate}
				<div class="grid gap-2">
					<p class=" font-FifthHead text-subParaFont">End date</p>
					<div>
						<DatePickerYearAndMonth
							bind:startDate={endDateMinMonthly}
							bind:endDate={endDateMaxMonthly}
							bind:dateValue={monthlyEndDate}
						/>
					</div>
				</div>
				{/if}
				<div class=" flex justify-center">
					<button
						on:click={addMonthyPartPayment}
						class="w-20 bg-btnBg/80 p-2 font-Paragraph text-paraFont text-white hover:bg-btnBg"
						>Add</button
					>
				</div>

				{#if monthlyPartpaymentArray.length > 0}
					<div class=" mt-1 rounded border border-gray-400 px-1 py-1">
						{#each monthlyPartpaymentArray as item, index}
							<div
								class="  {item.startPoint < monthlyArray.length
									? ' border border-gray-400'
									: 'border-2 border-red-600'} mt-2 rounded px-1 py-1 text-black"
							>
								<div class=" flex justify-between">
									<p class=" pl-3 text-xs font-semibold text-gray-800">
										Amount: ₹{item.amount.toLocaleString('en-IN')}
									</p>
									<div>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												monthlyPartpaymentArray.splice(index, 1);
												monthlyPartpaymentArray = [...monthlyPartpaymentArray];
											}}
										>
											<i class="fa-solid fa-trash"></i>
										</button>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												partPaymentMonthly = item.amount;
												monthlyStartDate = item.monthlyStartDate;
												monthlyEndDate = item.monthlyEndDate;

												monthlyPartpaymentArray.splice(index, 1);
												monthlyPartpaymentArray = [...monthlyPartpaymentArray];
											}}
										>
											<i class="fa-solid fa-pen-to-square"></i>
										</button>
									</div>
								</div>
								<div class="flex gap-2 pl-3">
									<p class=" text-xs font-semibold text-gray-800">
										Start: {item.startDate}
									</p>
									<p class=" text-xs font-semibold text-gray-800">
										End: {item.endDate}
									</p>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
	<div class=" border-gray-400 p-4 md:border-r">
		<div class=" flex justify-between">
			<p class="font-FifthHead text-subParaFont">Yearly Amount</p>
			<button
				on:click={() => {
					showYearlyPayment = !showYearlyPayment;
				}}
				class="rounded px-2 transition-transform duration-300 hover:bg-gray-300"
			>
				<i class="fa-solid fa-angle-down transform" class:rotate-180={!showYearlyPayment}></i>
			</button>
		</div>

		{#if showYearlyPayment}
			<div class="mt-4 grid gap-4" transition:fly={{ y: -50, duration: 500 }}>
				<input
					id="partPaymentYearly"
					type="text"
					value={formatIndianNumber(partPaymentYearly)}
					on:input={handlepartPaymentYearly}
					class="w-full overflow-hidden border border-black p-2 font-Paragraph text-paraFont outline-none"
					placeholder="Yearly"
				/>

				{#if errorPartPaymentYearly}
					<p class=" px-2 text-xs text-red-600">{errorPartPaymentYearly}</p>
				{/if}
				<div class="grid gap-2">
					<p class="font-FifthHead text-subParaFont">Start date</p>

					<div>
						<DatePickerYearAndMonth
							bind:startDate={startDateMin}
							bind:endDate={startDateMax}
							bind:dateValue={yearlyStartDate}
						/>
					</div>
				</div>
				{#if yearlyStartDate}
				<div class="grid gap-2">
					<p class=" font-FifthHead text-subParaFont">End date</p>
					<div>
						<DatePickerYearAndMonth
							bind:startDate={endDateMinYearly}
							bind:endDate={endDateMaxYearly}
							bind:dateValue={yearlyEndDate}
						/>
					</div>
				</div>
				{/if}
				<div class=" flex justify-center">
					<button
						on:click={addYearlyPartPayment}
						class=" w-20 bg-btnBg/80 p-2 font-Paragraph text-paraFont text-white hover:bg-btnBg"
						>Add</button
					>
				</div>
				{#if yearlyPartpaymentArray.length > 0}
					<div class=" mt-1 rounded border border-gray-400 px-1 py-1">
						{#each yearlyPartpaymentArray as item, index}
							<div
								class=" {item.startPoint < monthlyArray.length
									? ' border border-gray-400'
									: 'border-2 border-red-600'} mt-2 rounded px-1 py-1 text-black"
							>
								<div class=" flex justify-between">
									<p class=" pl-3 text-xs font-semibold text-gray-800">
										Amount: ₹{item.amount.toLocaleString('en-IN')}
									</p>

									<div>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												yearlyPartpaymentArray.splice(index, 1);
												yearlyPartpaymentArray = [...yearlyPartpaymentArray];
											}}
										>
											<i class="fa-solid fa-trash"></i>
										</button>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												partPaymentYearly = item.amount;
												yearlyStartDate = item.yearlyStartDate;
												yearlyEndDate = item.yearlyEndDate;

												yearlyPartpaymentArray.splice(index, 1);
												yearlyPartpaymentArray = [...yearlyPartpaymentArray];
											}}
										>
											<i class="fa-solid fa-pen-to-square"></i>
										</button>
									</div>
								</div>
								<div class="flex gap-2 pl-3">
									<p class=" text-xs font-semibold text-gray-800">
										Start: {item.startDate}
									</p>
									<p class=" text-xs font-semibold text-gray-800">
										End: {item.endDate}
									</p>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
	<div class=" border-gray-400 p-4 md:border-r">
		<div class=" flex justify-between">
			<p class=" font-FifthHead text-subParaFont">Quarterly Amount</p>
			<button
				on:click={() => {
					showQuaterlyPayment = !showQuaterlyPayment;
				}}
				class="rounded px-2 transition-transform duration-300 hover:bg-gray-300"
			>
				<i class="fa-solid fa-angle-down transform" class:rotate-180={!showQuaterlyPayment}></i>
			</button>
		</div>
		{#if showQuaterlyPayment}
			<div class="mt-4 grid gap-4" transition:fly={{ y: -50, duration: 500 }}>
				<input
					id="partPaymentQuarterly"
					type="text"
					value={formatIndianNumber(partPaymentQuarterly)}
					on:input={handlepartPaymentQuarterly}
					class="w-full overflow-hidden border border-black p-2 font-Paragraph text-paraFont outline-none"
					placeholder="Quarterly"
				/>

				{#if errorPartPaymentQuarterly}
					<p class=" px-2 text-xs text-red-600">{errorPartPaymentQuarterly}</p>
				{/if}
				<div class="grid gap-2">
					<p class="font-FifthHead text-subParaFont">Start date</p>
					<div>
						<DatePickerYearAndMonth
							bind:startDate={startDateMin}
							bind:endDate={startDateMax}
							bind:dateValue={quarterlyStartDate}
						/>
					</div>
				</div>
				{#if quarterlyStartDate}
				<div class="grid gap-2">
					<p class="font-FifthHead text-subParaFont">End date</p>
					<div>
						<DatePickerYearAndMonth
							bind:startDate={endDateMinQuaterly}
							bind:endDate={endDateMaxQuaterly}
							bind:dateValue={quarterlyEndDate}
						/>
					</div>
				</div>
				{/if}
				<div class=" flex justify-center">
					<button
						on:click={addQuaterlyPartPayment}
						class="w-20 bg-btnBg/80 p-2 font-Paragraph text-paraFont text-white hover:bg-btnBg"
						>Add</button
					>
				</div>
				{#if quaterlyPartpaymentArray.length > 0}
					<div class=" mt-1 rounded border border-gray-400 px-1 py-1">
						{#each quaterlyPartpaymentArray as item, index}
							<div
								class=" {item.startPoint < monthlyArray.length
									? ' border border-gray-400'
									: 'border-2 border-red-600'}  mt-2 rounded px-1 py-1 text-black"
							>
								<div class=" flex justify-between">
									<p class=" pl-3 text-xs font-semibold text-gray-800">
										Amount: ₹{item.amount.toLocaleString('en-IN')}
									</p>
									<div>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												quaterlyPartpaymentArray.splice(index, 1);
												quaterlyPartpaymentArray = [...quaterlyPartpaymentArray];
											}}
										>
											<i class="fa-solid fa-trash"></i>
										</button>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												partPaymentQuarterly = item.amount;
												quarterlyStartDate = item.quarterlyStartDate;
												quarterlyEndDate = item.quarterlyEndDate;

												quaterlyPartpaymentArray.splice(index, 1);
												quaterlyPartpaymentArray = [...quaterlyPartpaymentArray];
											}}
										>
											<i class="fa-solid fa-pen-to-square"></i>
										</button>
									</div>
								</div>
								<div class="flex gap-2 pl-3">
									<p class=" text-xs font-semibold text-gray-800">
										Start: {item.startDate}
									</p>
									<p class=" text-xs font-semibold text-gray-800">
										End: {item.endDate}
									</p>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
	<div class="p-4">
		<div class=" flex justify-between">
			<p class="font-FifthHead text-subParaFont">Lumpsum Amount</p>
			<button
				on:click={() => {
					showOneTimePayment = !showOneTimePayment;
				}}
				class="rounded px-2 transition-transform duration-300 hover:bg-gray-300"
			>
				<i class="fa-solid fa-angle-down transform" class:rotate-180={!showOneTimePayment}></i>
			</button>
		</div>
		{#if showOneTimePayment}
			<div class="mt-4 grid gap-4" transition:fly={{ y: -50, duration: 500 }}>
				<input
					id="partPaymentOnetimeOnly"
					type="text"
					value={formatIndianNumber(partPaymentOnetimeOnly)}
					on:input={handlepartPaymentOnetimeOnly}
					class="w-full overflow-hidden border border-black p-2 font-Paragraph text-paraFont outline-none"
					placeholder="One-time only"
				/>

				{#if errorPartPaymentOnetimeOnly}
					<p class=" px-2 text-xs text-red-600">{errorPartPaymentOnetimeOnly}</p>
				{/if}
				<div class="grid gap-2">
					<p class="font-FifthHead text-subParaFont">Start date</p>

					<div>
						<DatePickerYearAndMonth
							bind:startDate={startDateMin}
							bind:endDate={startDateMax}
							bind:dateValue={OnetimeOnlyStartDate}
						/>
					</div>
				</div>
				<div class=" flex justify-center">
					<button
						on:click={addOneTime}
						class="w-20 bg-btnBg/80 p-2 font-Paragraph text-paraFont text-white hover:bg-btnBg"
						>Add</button
					>
				</div>
				{#if onetimePartpaymentArray.length > 0}
					<div class=" mt-1 rounded border border-gray-400 px-1 py-1">
						{#each onetimePartpaymentArray as item, index}
							<div
								class="{item.startPoint < monthlyArray.length
									? ' border border-gray-400'
									: 'border-2 border-red-600'} mt-2 rounded px-1 py-1 text-black"
							>
								<div class=" flex justify-between">
									<p class=" pl-3 text-xs font-semibold text-gray-800">
										Amount: ₹{item.amount.toLocaleString('en-IN')}
									</p>
									<div>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												onetimePartpaymentArray.splice(index, 1);
												onetimePartpaymentArray = [...onetimePartpaymentArray];
											}}
										>
											<i class="fa-solid fa-trash"></i>
										</button>
										<button
											class="rounded px-1 pr-2 hover:bg-gray-300"
											on:click={() => {
												partPaymentOnetimeOnly = item.amount;
												OnetimeOnlyStartDate = item.OnetimeOnlyStartDate;

												onetimePartpaymentArray.splice(index, 1);
												onetimePartpaymentArray = [...onetimePartpaymentArray];
											}}
										>
											<i class="fa-solid fa-pen-to-square"></i>
										</button>
									</div>
								</div>
								<div class="flex gap-2 pl-3">
									<p class=" text-xs font-semibold text-gray-800">
										Start: {item.startDate}
									</p>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</div>
