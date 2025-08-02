<script>
	import DatePickerYearAndMonth from "$lib/components/DatePickerYearAndMonth.svelte";
	import Select from "$lib/components/Select.svelte";

	const investmentFrequencies = [
		"Quarterly",
		"Half-Yearly",
		"Yearly",
		"Every Two Years",
		"Every Three Years",
		"Lump Sum (One-time payment)",
		"Custom",
	];
	let customFrequencyValue = " ";

	let customButtonFrequency = "Mo.";
	let errorMsgForCustom = "";

	let startDateError = "";
	let endDateError = "";
	let startDateMin = "";
	let startDateMax = "";
	let endDateMinMonthly = "";
	let endDateMaxMonthly = "";

	let monthlyStartDate = "";
	let monthlyEndDate = "";

	export let loanAmount = 0;
	export let tenure = 12;

	export let monthlyPartpaymentArray = [];

	export let monthlyArray = [];
	export let selectedDate;

	function dateIncremant(date) {
		let [year, month] = date.split("-").map(Number);
		let paymentDate = new Date(year, month);
		paymentDate.setMonth(paymentDate.getMonth());
		let newYear = paymentDate.getFullYear();
		let newMonth = (paymentDate.getMonth() + 1).toString().padStart(2, "0");
		return `${newYear}-${newMonth}`;
	}
	$: {
		if (monthlyArray.length > 0) {
			startDateMin = dateIncremant(selectedDate);
			startDateMax = dateIncremant(
				monthlyArray[monthlyArray.length - 1].numericDate,
			);
			endDateMinMonthly = dateIncremant(monthlyStartDate);
			endDateMaxMonthly = startDateMax;
		}
	}
	const formatIndianNumber = (value) => {
		if (!value || isNaN(value)) return value;
		return new Intl.NumberFormat("en-IN").format(value);
	};
	let errorPartPaymentMonthly = "";
	let partPaymentMonthly = 0;
	const handlepartPaymentMonthly = (event) => {
		errorPartPaymentMonthly = "";
		const rawValue = event.target.value.replace(/[^0-9]/g, "");
		partPaymentMonthly = parseFloat(rawValue) || 0;

		if (partPaymentMonthly > loanAmount * 0.8) {
			errorPartPaymentMonthly =
				"Enter an amount that is less than 80% of the loan amount.";
		}

		event.target.value = formatIndianNumber(partPaymentMonthly);
	};

	// function compareDates(startDate, endDate) {
	// 	let start = new Date(startDate);
	// 	let end = new Date(endDate);

	// 	if (isNaN(start.getTime()) || isNaN(end.getTime())) {
	// 		return false;
	// 	}

	// 	return start < end;
	// }
	function compareDates(startDate, endDate) {
    // Ensure startDate and endDate have a valid structure
    function normalizeDate(dateStr) {
        let parts = dateStr.split("-");
        let year = parts[0];
        let month = parts[1] ? parts[1].padStart(2, "0") : "01"; // Default month to '01' if missing
        let day = parts[2] ? parts[2].padStart(2, "0") : "01"; // Default day to '01' if missing
        return `${year}-${month}-${day}`;
    }

    let normalizedStart = normalizeDate(startDate);
    let normalizedEnd = normalizeDate(endDate);

    // Convert to Date object safely (Replace `-` with `/` for Safari)
    let start = new Date(normalizedStart.replace(/-/g, "/"));
    let end = new Date(normalizedEnd.replace(/-/g, "/"));

    // Check if dates are valid
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return false;
    }

    return start < end;
	}
	let frequencyValue = "Quarterly";

	function AddPartPayment() {
		if (monthlyStartDate == "") {
			startDateError = "Select a start date";
		}
		if (monthlyEndDate == "") {
			endDateError = "Select an end date";
		}
		if (partPaymentMonthly < 0 || partPaymentMonthly == 0) {
			errorPartPaymentMonthly = "Enter a valid amount";
		}
		if (customFrequencyValue == "" && frequencyValue == "Custom") {
			errorMsgForCustom = "Enter the value";
		}
		if (compareDates(selectedDate, monthlyStartDate)) {
			let [loanStartYear, loanStarttMonth] = selectedDate
				.split("-")
				.map(Number);
			let [monthlyPartPaymentYear, monthlyPartPaymentMonth] =
				monthlyStartDate.split("-").map(Number);
			monthlyPartPaymentMonth = monthlyPartPaymentMonth - 1;
			let allPartPaymentDate = new Date(
				monthlyPartPaymentYear,
				monthlyPartPaymentMonth,
			);
			let tempFullpartpaymentName = allPartPaymentDate.toLocaleString(
				"default",
				{
					month: "short",
				},
			);
			let startDate = `${tempFullpartpaymentName}-${monthlyPartPaymentYear}`;
			let startPoint =
				(monthlyPartPaymentYear - loanStartYear) * 12 +
				(monthlyPartPaymentMonth - loanStarttMonth) +
				1;

			let [EndYear, EndMonth] = monthlyEndDate.split("-").map(Number);
			EndMonth = EndMonth - 1;
			let alldt = new Date(EndYear, EndMonth);
			let endMonthName = alldt.toLocaleString("default", {
				month: "short",
			});
			let endDate = ` ${endMonthName}-${EndYear}`;
			let endPoint =
				(EndYear - loanStartYear) * 12 +
				(EndMonth - loanStarttMonth) +
				1;

			if (
				Math.round(monthlyArray[startPoint].closingBalance) <
				partPaymentMonthly
			) {
				// alert(`The amount exceeds the closing balance as of ${startDate}`);
				errorPartPaymentMonthly = `The amount exceeds the closing balance as of ${startDate}`;
				return;
			}
			if (Number(customFrequencyValue) == 1) {
				errorMsgForCustom = `Monthly part payments aren't allowed. Kindly increase your EMI to add this amount.`;
				return;
			} else if (
				customFrequencyValue == "" &&
				frequencyValue == "Custom"
			) {
				errorMsgForCustom = "Enter the value";
				return;
			} else {
				if (startPoint && endPoint && startPoint < endPoint) {
					if (partPaymentMonthly > 0) {
						monthlyPartpaymentArray = [
							...monthlyPartpaymentArray,
							{
								amount: partPaymentMonthly,
								monthlyStartDate,
								monthlyEndDate,
								startPoint,
								frequencyValue,
								customFrequencyValue,
								customButtonFrequency,
								endPoint,
								startDate,
								endDate,
							},
						];
						partPaymentMonthly = 0;

						customFrequencyValue = "0";
						monthlyStartDate = "";

						monthlyEndDate = "";
					} else {
						errorPartPaymentMonthly = "Enter Amount";
						return;
					}
				} else {
					endDateError = "Please verify your end date.";
					return;
				}
			}
		} else {
			startDateError = "Please verify your start date.";
			return;
		}
	}
	$: {
		if (monthlyStartDate) {
			startDateError = "";
		}
		if (monthlyEndDate) {
			endDateError = "";
		}
	}
	function editData(frequency, index) {
		if (frequency != "Custom") {
			frequencyValue = frequency;
			partPaymentMonthly = monthlyPartpaymentArray[index].amount;
			monthlyStartDate = monthlyPartpaymentArray[index].monthlyStartDate;
			monthlyEndDate = monthlyPartpaymentArray[index].monthlyEndDate;
			monthlyPartpaymentArray.splice(index, 1);
			monthlyPartpaymentArray = [...monthlyPartpaymentArray];
		} else if (frequency == "Custom") {
			frequencyValue = frequency;
			customButtonFrequency =
				monthlyPartpaymentArray[index].customButtonFrequency;
			customFrequencyValue =
				monthlyPartpaymentArray[index].customFrequencyValue;
			partPaymentMonthly = monthlyPartpaymentArray[index].amount;
			monthlyStartDate = monthlyPartpaymentArray[index].monthlyStartDate;
			monthlyEndDate = monthlyPartpaymentArray[index].monthlyEndDate;
			monthlyPartpaymentArray.splice(index, 1);
			monthlyPartpaymentArray = [...monthlyPartpaymentArray];
		}
	}
</script>

<div class=" grid gap-5 py-3 md:grid-cols-3">
	<div
		class=" rounded border border-gray-200 bg-[#f4f4f4] px-3 py-6 shadow-md"
	>
		<div
			class=" flex items-center gap-2 font-FourthHead text-miniSubHead lg:text-minSubHead"
		>
			<p class=" pb-4">Part-Payments</p>
		</div>
		<div class="grid gap-1 py-2">
			<p class="font-FourthHead text-minParaFont lg:text-paraFont ">
				Frequency
			</p>

			<Select
				selectId="frequency"
				classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
				optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
				chevronColor="text-black pr-2"
				options={[
					"Quarterly",
					"Half-Yearly",
					"Yearly",
					"Every Two Years",
					"Every Three Years",
					"Lump Sum (One-time payment)",
					"Custom",
				]}
				bind:selectedValue={frequencyValue}
				on:change={() => {
					if (frequencyValue == "Custom") {
						customFrequencyValue = "1";
					}
				}}
			/>

			<!-- <select
				bind:value={frequencyValue}
				on:change={() => {
					if (frequencyValue == "Custom") {
						customFrequencyValue = "1";
					}
				}}
				class="w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
			>
				{#each investmentFrequencies as item}
					<option value={item}>{item}</option>
				{/each}
			</select> -->
		</div>
		{#if frequencyValue == "Custom"}
			<div class="grid gap-1 py-2">
				<p class="font-FourthHead text-minParaFont lg:text-paraFont">
					I'll make payment on every
				</p>
				<div class="flex gap-2">
					<input
						id="partPaymentMonthly"
						type="text"
						bind:value={customFrequencyValue}
						on:input={() => (errorMsgForCustom = "")}
						on:change={() => {
							if (Number(customFrequencyValue) > tenure) {
								errorMsgForCustom =
									"This input value exceeds the remaining tenure range.";
							}
						}}
						class="w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
						placeholder="Enter Number"
					/>

					<select
						bind:value={customButtonFrequency}
						class="w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
					>
						<option value="Mo.">Months</option>
						<option value="Yr.">Years</option>
					</select>
				</div>
				{#if errorMsgForCustom}
					<p class=" px-2 font-Paragraph text-xs text-dangerColor">
						{errorMsgForCustom}
					</p>
				{/if}
			</div>
		{/if}

		<div class=" py-2">
			<p class="font-FourthHead text-minParaFont lg:text-paraFont">
				Amount
			</p>
			<input
				id="partPaymentMonthly"
				type="text"
				value={formatIndianNumber(partPaymentMonthly)}
				on:input={handlepartPaymentMonthly}
				class="w-full border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
				placeholder="Part Payment Amount"
			/>

			{#if errorPartPaymentMonthly}
				<p class=" px-2 font-Paragraph text-xs text-dangerColor">
					{errorPartPaymentMonthly}
				</p>
			{/if}
		</div>

		<div class="grid gap-2 py-2">
			<p class="font-FourthHead text-minParaFont lg:text-paraFont">
				Start date
			</p>
			<div>
				<DatePickerYearAndMonth
					bind:startDate={startDateMin}
					bind:endDate={startDateMax}
					bind:dateValue={monthlyStartDate}
					typeOfStartDate="startDate"
				/>
			</div>
			{#if startDateError}
				<p class=" px-2 font-Paragraph text-xs text-dangerColor">
					{startDateError}
				</p>
			{/if}
		</div>
		{#if monthlyStartDate}
			<div class="grid gap-2 py-2">
				<p class="font-FourthHead text-minParaFont lg:text-paraFont">
					End date
				</p>
				<div>
					<DatePickerYearAndMonth
						bind:startDate={endDateMinMonthly}
						bind:endDate={endDateMaxMonthly}
						bind:dateValue={monthlyEndDate}
						typeOfStartDate="endDate"
					/>
				</div>
				{#if endDateError}
					<p class=" px-2 font-Paragraph text-xs text-dangerColor">
						{endDateError}
					</p>
				{/if}
			</div>
		{/if}

		<div class=" mt-5 flex justify-center">
			<button
				on:click={AddPartPayment}
				class=" px-8 py-2 font-Paragraph text-minParaFont lg:text-paraFont bg-btnBg rounded-full"
				>Add</button
			>
		</div>
	</div>
	<div class="col-span-1 w-full overflow-x-auto bg-darkColor md:col-span-2">
		{#if monthlyPartpaymentArray.length >= 0}
			<div class="w-full shadow-md">
				<table class="w-full text-left text-sm text-gray-500">
					<thead
						class="border-b border-gray-500 bg-btnBg font-Paragraph text-subParaFont text-xs uppercase text-black"
					>
						<tr class="py-1">
							<th scope="col" class="px-4 py-4 text-start">
								Frequency
							</th>
							<th scope="col" class="py-3 text-center"
								>Amount
							</th>
							<th scope="col" class="py-3 text-center">
								Start Date
							</th>
							<th scope="col" class="py-3 text-center">
								End Date
							</th>
							<th scope="col" class="py-3 text-center">
								Action
							</th>
						</tr>
					</thead>
					<tbody>
						{#each monthlyPartpaymentArray as item, index}
							<tr class="border-b border-gray-500 text-white">
								<td class="px-4 py-4 text-start">
									{#if item.frequencyValue == "Custom"}
										{item.frequencyValue} ( Every {item.customFrequencyValue}
										{item.customButtonFrequency} )
									{:else}
										{item.frequencyValue}
									{/if}
								</td>
								<td class="py-4 text-center">
									₹{item.amount.toLocaleString("en-IN")}
								</td>
								<td class="py-4 text-center">
									{item.startDate}
								</td>
								<td class="py-4 text-center">
									{item.endDate}
								</td>
								<td class="py-4 text-center">
									<button
										class="rounded px-1 pr-2 hover:text-dangerColor"
										on:click={() => {
											monthlyPartpaymentArray.splice(
												index,
												1,
											);
											monthlyPartpaymentArray = [
												...monthlyPartpaymentArray,
											];
										}}
									>
										<i class="fa-solid fa-trash"></i>
									</button>
									<button
										class="rounded px-1 pr-2 hover:text-btnBg"
										on:click={() =>
											editData(
												item.frequencyValue,
												index,
											)}
									>
										<i class="fa-solid fa-pen-to-square"
										></i>
									</button>
									<!-- <button
										class="rounded px-1 pr-2 hover:text-btnBg"
										on:click={() => {
											partPaymentMonthly = item.amount;
											monthlyStartDate = item.monthlyStartDate;
											monthlyEndDate = item.monthlyEndDate;

											monthlyPartpaymentArray.splice(index, 1);
											monthlyPartpaymentArray = [...monthlyPartpaymentArray];
										}}
									>
										<i class="fa-solid fa-pen-to-square"></i>
									</button> -->
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<!-- <div class="  px-1 py-1">
				<table class="w-full border border-black">
					<thead>
						<tr class="bg-darkColor text-white">
							<th class="border border-gray-600 font-Paragraph text-subParaFont">Frequency</th>
							<th class="border border-gray-600 font-Paragraph text-subParaFont">Amount</th>
							<th class="border border-gray-600 font-Paragraph text-subParaFont">StartDate</th>
							<th class="border border-gray-600 font-Paragraph text-subParaFont">EndDate</th>
							<th class="border border-gray-600 font-Paragraph text-subParaFont">EndDate</th>
						</tr>
					</thead>
				</table>
				{#each monthlyPartpaymentArray as item, index}
					<div
						class="  {item.startPoint < monthlyArray.length
							? ' border border-gray-400'
							: 'border-2 border-red-600'} mt-2 rounded px-1 py-1 text-black"
					>
						<div class="flex justify-between">
                            <div class=" flex gap-2">
								<p class=" pl-3 text-sm  text-gray-800">
									<span class="font-semibold">Amount:</span> ₹{item.amount.toLocaleString('en-IN')}<span class=" font-bold">,</span>
								</p>
								<p class=" text-sm  text-gray-800">
									<span class="font-semibold">Frequency:</span> {item.frequencyValue}<span class="font-bold">,</span>
								</p>
								<p class=" text-sm  text-gray-800">
									<span class="font-semibold">Purpose:</span> {item.purposeOfPartPayment}<span class="font-bold">,</span>
								</p>

								<p class=" text-sm  text-gray-800">
									<span class="font-semibold">Start:</span> {item.startDate}<span class="font-bold">,</span>
								</p>
								<p class=" text-sm  text-gray-800">
									<span class="font-semibold">End:</span> {item.endDate}
								</p>
							</div>
							<div class="flex justify-end gap-1">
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
					</div>
				{/each}
			</div> -->
		{/if}
	</div>
</div>

<style>
	::-webkit-scrollbar {
		width: 5px;
		height: 5px;
	}

	/* Track */
	::-webkit-scrollbar-track {
		background: #f1f1f1;
	}

	/* Handle */
	::-webkit-scrollbar-thumb {
		background: #ffcc00;
	}

	/* Handle on hover */
	::-webkit-scrollbar-thumb:hover {
		background: #555;
	}
</style>
