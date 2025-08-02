<script>
	

	import DatePickerYearAndMonth from "$lib/components/DatePickerYearAndMonth.svelte";
	import Select from "$lib/components/Select.svelte";

	let frequencyArray = [
		{
			value: "Increasing EMI",
			tittle: "Increasing the EMI by a certain amount.",
		},
		{ value: "Custom Emi", tittle: "Select your own amount and time" },
	];

	let selectedfrequencyArray = "Increasing the EMI by a certain amount.";

	let emiValue = 0;
	let increaseEmiType = "Months";
	let increaseEmiValue = "3";
	let emiInPercentage = 0;
	let startDateOfEmi = "";
	let endDateOfEmi = "";

	let startDateMin = "";
	let startDateMax = "";
	let endDateMinEmi = "";
	let endDateMaxEmi = "";

	let emiFrequency = "Increasing EMI";
	export let currentEmi = 0;
	export let selectedDate;
	export let upDatedEmiData = [];
	export let monthlyArray = [];

	const formatIndianNumber = (value) => {
		if (!value || isNaN(value)) return value;
		return new Intl.NumberFormat("en-IN").format(value);
	};
	let selectedTime = "Till End";

	const handleInputEmi = (event) => {
		emiAmountError = "";
		const rawValue = event.target.value.replace(/[^0-9]/g, "");
		emiValue = parseFloat(rawValue) || 0;

		event.target.value = formatIndianNumber(emiValue);
	};

	function emiConversion() {
		emiAmountError = "";
		percentageError = "";
		emiInPercentage = Number(((emiValue / currentEmi) * 100).toFixed(2));
	}

	function emiInterest() {
		percentageError = "";
		emiAmountError="";
		emiValue = Number(((emiInPercentage / 100) * currentEmi).toFixed(2));
	}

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
			endDateMinEmi = dateIncremant(startDateOfEmi);
			endDateMaxEmi = startDateMax;
		}
	}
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
	let emiAmountError = "";
	let startDateError = "";
	let endDateError = "";
	let percentageError = "";
	$: {
		if (endDateOfEmi) {
			endDateError = "";
		}
		if (startDateOfEmi) {
			startDateError = "";
		}
	}
	let increaseEmiValueError = "";
	let selectedFrequency = "";
	function checkValidationOfFrequency() {
		if (emiFrequency === "Increasing EMI") {
			if (increaseEmiValue == "") {
				increaseEmiValueError = "Enter the value";
			} else {
				if (increaseEmiType == "Months") {
					if (Number(increaseEmiValue) > monthlyArray.length) {
						increaseEmiValueError = `Enter the value less than ${monthlyArray.length}`;
						selectedFrequency = "";
					} else {
						selectedFrequency =
							"Every" +
							" " +
							increaseEmiValue +
							" " +
							increaseEmiType;
					}
				} else if (increaseEmiType == "Years") {
					if (
						Number(increaseEmiValue) >
						Math.floor(monthlyArray.length / 12)
					) {
						increaseEmiValueError = `Enter the value less than ${Math.floor(monthlyArray.length / 12)}`;
						selectedFrequency = "";
					} else {
						selectedFrequency =
							"Every" +
							" " +
							increaseEmiValue +
							" " +
							increaseEmiType;
					}
				}
			}
		} else {
			selectedFrequency = emiFrequency;
		}
	}

	function addEmiData() {
		checkValidationOfFrequency();

		if (emiValue < 0 || emiValue == 0) {
			emiAmountError = "Enter valid EMI amount";
		}
		if (startDateOfEmi == "" || startDateOfEmi == null) {
			startDateError = "Select a start date";
		}
		if (endDateOfEmi == "" || endDateOfEmi == null) {
			endDateError = "Select a end date";
		}
		if (emiInPercentage == 0 || emiInPercentage == null) {
			percentageError = "Enter increment emi in percentage";
		}

		if (selectedFrequency) {
			
			if (compareDates(selectedDate, startDateOfEmi)) {
				let [loanStartYear, loanStarttMonth] = selectedDate
					.split("-")
					.map(Number);
				let [emiYear, emiMonth] = startDateOfEmi.split("-").map(Number);
				emiMonth = emiMonth - 1;
				let allPartPaymentDate = new Date(emiYear, emiMonth);
				let tempFullpartpaymentName = allPartPaymentDate.toLocaleString(
					"default",
					{
						month: "short",
					},
				);
				let startDate = `${tempFullpartpaymentName}-${emiYear}`;
				let startPoint =
					(emiYear - loanStartYear) * 12 +
					(emiMonth - loanStarttMonth) +
					1;
				/////////// endDate///////////////////////
				let [EndYear, EndMonth] = endDateOfEmi.split("-").map(Number);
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
				if (emiValue && endDateOfEmi && startDateOfEmi) {
					upDatedEmiData = [
						...upDatedEmiData,
						{
							updatedEmiAmount: emiValue,
							startDateOfEmi,
							endDateOfEmi,
							emiFrequency: selectedFrequency,
							emiInPercentage,
							startDate,
							endDate,
							startPoint,
							endPoint,
						},
					];

					emiValue = 0;
					endDateOfEmi = "";
					startDateOfEmi = "";
					emiInPercentage = 0;
				}
			} else {
				startDateError = "Please verify your start date.";
			}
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
			<p class=" pb-4">EMI Changes</p>
		</div>
		<div class="grid gap-1 py-2">
			<p class="font-FourthHead text-minParaFont lg:text-paraFont">
				How would you like to change emi
			</p>

			<Select
				selectId="frequency"
				classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
				optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
				chevronColor="text-black pr-2"
				options={["Increasing the EMI by a certain amount.", "Select your own amount and time"]}
				bind:selectedValue={selectedfrequencyArray}
				on:change={() => {
					let tempValue = frequencyArray.find((item) => item.tittle == selectedfrequencyArray);
					emiFrequency = tempValue.value;
					if (emiFrequency == "Increasing EMI") {
						increaseEmiValue = "3";
					}

					increaseEmiType = "Months";
				}}
			/>

			<!-- <select
				bind:value={emiFrequency}
				on:change={() => {
					if (emiFrequency == "Increasing EMI") {
						increaseEmiValue = "3";
					}

					increaseEmiType = "Months";
				}}
				class=" w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
			>
				{#each frequencyArray as item}
					<option value={item.value}>{item.tittle}</option>
				{/each}
			</select> -->
		</div>
		{#if emiFrequency != "Custom Emi"}
			<div class="grid gap-1 py-2">
				<p class="font-FourthHead text-minParaFont lg:text-paraFont">
					I'll increase the EMI every
				</p>
				<div
					class="grid gap-2 items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont relative"
				>
					<div class="absolute w-[50%] left-0">
						<Select
							selectId="frequency"
							classFont="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black border border-black text-white rounded-none py-2 w-full"
							optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
							chevronColor="text-white pr-2"
							options={["Months", "Years"]}
							bind:selectedValue={increaseEmiType}
							on:change={checkValidationOfFrequency}
						/>
					</div>
					<div
						class="flex flex-end items-center justify-end gap-2 w-full"
					>
						<input
							id="partPaymentMonthly"
							type="text"
							bind:value={increaseEmiValue}
							on:input={() => {
								if (!/^\d+$/.test(increaseEmiValue)) {
									increaseEmiValue = increaseEmiValue.slice(
										0,
										-1,
									);
								}
								increaseEmiValueError = "";
							}}
							on:change={checkValidationOfFrequency}
							class="w-[45%] outline-none pl-2 pr-2 py-2 text-end"
						/>
						
					</div>
				</div>
				<!-- <div class="flex gap-2">
					<select
						bind:value={increaseEmiType}
						on:change={checkValidationOfFrequency}
						class="w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
					>
						<option value="Months">Months</option>
						<option value="Years">Years</option>
					</select>
					<input
						id="partPaymentMonthly"
						type="text"
						bind:value={increaseEmiValue}
						on:input={() => {
							if (!/^\d+$/.test(increaseEmiValue)) {
								increaseEmiValue = increaseEmiValue.slice(
									0,
									-1,
								);
							}
							increaseEmiValueError = "";
						}}
						on:change={checkValidationOfFrequency}
						class="w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
						placeholder="Enter Number"
					/>
				</div> -->
				{#if increaseEmiValueError}
					<p class=" text-dangerColor text-xs">{increaseEmiValueError}</p>
				{/if}
			</div>
		{/if}

		{#if emiFrequency != "Custom Emi"}
			<div class=" flex flex-col">
				<div class="py-2">
					<p
						class="font-FourthHead text-minParaFont lg:text-paraFont"
					>
						{#if emiFrequency != "Custom Emi"}
							Increase the EMI by
						{:else}
							Change the EMI to
						{/if}
					</p>
					<input
						id="partPaymentMonthly"
						type="text"
						value={formatIndianNumber(emiValue)}
						on:input={handleInputEmi}
						on:input={emiConversion}
						class=" w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
						placeholder="Amount"
					/>
					{#if emiAmountError}
						<p class=" px-2 font-Paragraph text-xs text-dangerColor">
							{emiAmountError}
						</p>
					{/if}
				</div>
				<p
					class="font-Paragraph text-minParaFont lg:text-paraFont text-center"
				>
					Or
				</p>
				<div class="grid pb-2">
					<p
						class="font-FourthHead text-minParaFont lg:text-paraFont"
					>
						By percentage
					</p>
					<input
						id="partPaymentMonthly"
						type="number"
						bind:value={emiInPercentage}
						on:input={emiInterest}
						class=" w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
						placeholder="Emi in percentage"
						on:focus={() => {
							if(emiInPercentage == 0){
								emiInPercentage = undefined;
							}
						}}
					/>
					{#if percentageError}
						<p class=" px-2 font-Paragraph text-xs text-dangerColor">
							{percentageError}
						</p>
					{/if}
				</div>
			</div>
		{:else}
			<div class="py-2">
				<p class="font-FourthHead text-minParaFont lg:text-paraFont">
					{#if emiFrequency != "Custom Emi"}
						Increase the EMI by
					{:else}
						Change the EMI to
					{/if}
				</p>
				<input
					id="partPaymentMonthly"
					type="text"
					value={formatIndianNumber(emiValue)}
					on:input={handleInputEmi}
					on:input={emiConversion}
					class=" w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
					placeholder="Amount"
				/>
				{#if emiAmountError}
					<p class=" px-2 font-Paragraph text-xs text-dangerColor">
						{emiAmountError}
					</p>
				{/if}
			</div>
		{/if}

		<div class="grid py-2">
			<p class="font-FourthHead text-minParaFont lg:text-paraFont">
				Start date 
			</p>
			<div>
				<DatePickerYearAndMonth
					bind:startDate={startDateMin}
					bind:endDate={startDateMax}
					bind:dateValue={startDateOfEmi}
					typeOfStartDate="startDate"
				/>
			</div>
			{#if startDateError}
				<p class=" px-2 font-Paragraph text-xs text-dangerColor">
					{startDateError}
				</p>
			{/if}
		</div>
		{#if startDateOfEmi}
			<div class="grid gap-2">
				<p class="font-FourthHead text-minParaFont lg:text-paraFont">
					End date 
				</p>
				<div>
					<DatePickerYearAndMonth
						bind:startDate={endDateMinEmi}
						bind:endDate={endDateMaxEmi}
						bind:dateValue={endDateOfEmi}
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
				on:click={addEmiData}
				class=" px-8 py-2 font-Paragraph text-minParaFont lg:text-paraFont bg-btnBg rounded-full"
				>Add</button
			>
		</div>
	</div>
	<div class="col-span-1 bg-darkColor md:col-span-2">
		{#if upDatedEmiData.length >= 0}
			<div class="w-full overflow-x-auto shadow-md">
				<table
					class="w-full text-left text-sm text-gray-500 rtl:text-right"
				>
					<thead
						class="border-b border-gray-500 bg-btnBg font-Paragraph text-subParaFont text-xs uppercase text-black"
					>
						<tr class="py-1">
							<th scope="col" class="px-4 py-4 text-start"
								>Frequency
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
						{#each upDatedEmiData as item, index}
							<tr class="border-b border-gray-500 text-white">
								<td class="px-4 py-4 text-start">
									{item.emiFrequency}
								</td>
								<td class="py-4 text-center">
									₹{item.updatedEmiAmount.toLocaleString(
										"en-IN",
									)}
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
											upDatedEmiData.splice(index, 1);
											upDatedEmiData = [
												...upDatedEmiData,
											];
										}}
									>
										<i class="fa-solid fa-trash"></i>
									</button>
									<button
										class="rounded px-1 pr-2 hover:text-btnBg"
										on:click={() => {
											emiValue = item.updatedEmiAmount;
											startDateOfEmi =
												item.startDateOfEmi;
											endDateOfEmi = item.endDateOfEmi;
											emiInPercentage =
												item.emiInPercentage;
											upDatedEmiData.splice(index, 1);
											upDatedEmiData = [
												...upDatedEmiData,
											];
										}}
									>
										<i class="fa-solid fa-pen-to-square"
										></i>
									</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</div>

<style>
	/* Explicitly hide number input spinners */
	input[type="number"]::-webkit-inner-spin-button,
	input[type="number"]::-webkit-outer-spin-button {
		-webkit-appearance: none;
		margin: 0;
	}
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
