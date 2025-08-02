<script>
	import DatePickerYearAndMonth from '$lib/components/DatePickerYearAndMonth.svelte';
	import { onMount } from 'svelte';
	import Select from '$lib/components/Select.svelte';
	const currentDate = new Date();
	let loanStartMinValue = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;;
	let loanEndMaxValue = '2064-12';

	let loanAmount = 1000000;
	let maxLoanAmount = 1000000000;
	let interestRate = 8.5;
	
	let loanTenure = 240;
	let age = 30;

	let Occupation = 'Government';
	let maxAge = 65;

	let startDateOfEmi = '';

	let startDateMin = '';
	let startDateMax = '';
	let endDateMinEmi = '';
	let endDateMaxEmi = '';

	let maxLoanTenure = 360;
	export let currentLoanRunning="A new loan";

	$: {
		if (Occupation == 'Government') {
			maxAge = 65;
			if (age > maxAge) {
				age = maxAge;
			}
		} else if (Occupation == 'Private') {
			maxAge = 60;
			if (age > maxAge) {
				age = maxAge;
			}
		} else if (Occupation == 'Business') {
			maxAge = 70;
			if (age > maxAge) {
				age = maxAge;
			}
		}
		if (maxAge - age > 30) {
			maxLoanTenure = 360;
		} else if (maxAge - age < 360) {
			maxLoanTenure = maxLoanTenure - age;
		}

		if (loanTenure > maxLoanTenure) {
			loanTenure = maxLoanTenure;
		}
	}

	let dt = new Date();
	let currentYear = dt.getFullYear();
	let currentMonth = dt.getMonth() + 1;
	let selectedDate = String(currentYear + '-' + currentMonth);

	const formatIndianNumber = (value) => {
		if (!value || isNaN(value)) return value;
		return new Intl.NumberFormat('en-IN').format(value);
	};
	const handleInputLoanAmount = (event) => {
		const rawValue = event.target.value.replace(/[^0-9]/g, '');
		loanAmount = parseFloat(rawValue) || 0;
		if (loanAmount > maxLoanAmount) {
			loanAmount = maxLoanAmount;
		}
		
		event.target.value = formatIndianNumber(loanAmount);
	};

	export let loanDetailsData = {};
	function groupByCalendarYear(data) {
		const groupedData = [];
		let currentYear = null;
		let yearData = [];

		data.forEach((item) => {
			const [month, year] = item.formattedDate.split('-');

			if (currentYear !== year) {
				if (yearData.length > 0) {
					let yearSummary = [];
					let sumOfEMI = yearData.reduce((sum, item) => {
						const emi = Number(item.emi);
						return sum + emi;
					}, 0);
					let PartPayment = yearData.reduce((sum, item) => {
						const partPaymentBL = Number(item.partPayment);
						return sum + partPaymentBL;
					}, 0);

					let sumOfInterest = yearData.reduce((sum, item) => {
						const interestBL = Number(item.interest);
						return sum + interestBL;
					}, 0);

					let sumOfPrincipal = yearData.reduce((sum, item) => {
						const principalBL = Number(item.principal);
						return sum + principalBL;
					}, 0);

					// let sumOfOpeningBalance = yearData[0].opening_balance.replace(/,/g, '');
					let sumOfClosingBalance = yearData[yearData.length - 1].closingBalance;

					yearSummary.push({
						emiValue: sumOfEMI,
						close_bal: sumOfClosingBalance,
						Part_payment: PartPayment,
						interest_month: sumOfInterest,
						financialYearValue: currentYear,
						// opening_balance: sumOfOpeningBalance,
						principal_month: sumOfPrincipal,
						tenur: yearData.length
					});

					groupedData.push({ financialYear: yearSummary, data: yearData });
				}
				currentYear = year;
				yearData = [];
			}
			yearData.push(item);
		});

		// Handle the last year's data after the loop
		if (yearData.length > 0) {
			let yearSummary = [];
			let sumOfEMI = yearData.reduce((sum, item) => {
				const emi = Number(item.emi);
				return sum + emi;
			}, 0);
			let PartPayment = yearData.reduce((sum, item) => {
				const partPaymentBL = Number(item.partPayment);
				return sum + partPaymentBL;
			}, 0);

			let sumOfInterest = yearData.reduce((sum, item) => {
				const interestBL = Number(item.interest);
				return sum + interestBL;
			}, 0);

			let sumOfPrincipal = yearData.reduce((sum, item) => {
				const principalBL = Number(item.principal);
				return sum + principalBL;
			}, 0);

			// let sumOfOpeningBalance = yearData[0].opening_balance.replace(/,/g, '');
			let sumOfClosingBalance = yearData[yearData.length - 1].closingBalance;

			yearSummary.push({
				emiValue: sumOfEMI,
				close_bal: sumOfClosingBalance,
				Part_payment: PartPayment,
				interest_month: sumOfInterest,
				financialYearValue: currentYear,

				principal_month: sumOfPrincipal,
				tenur: yearData.length
			});

			groupedData.push({ financialYear: yearSummary, data: yearData });
		}
		return groupedData;
	}

	let yearlyDataWithOutAnyChange=[]
	function loanDetails() {
		yearlyDataWithOutAnyChange = groupByCalendarYear(arrayWithoutUpdatedEmi)
		loanDetailsData = {
			loanAmount,
			loanTenure,
			currentEmi,
			actualInterestRate,
			selectedDate,
			interestRate,
			yearlyDataWithOutAnyChange
		};
	}

	let actualInterestRate = 0;
	let currentEmi = 0;
	let arrayWithoutUpdatedEmi = [];

	function emiFunction() {
       
		currentEmi = 0;
		actualInterestRate = 0;
		arrayWithoutUpdatedEmi = [];
		let [year, month] = selectedDate.split('-').map(Number);

		let startMonth = month;
		let startYear = year;

		const monthlyInterestRate = interestRate / 12 / 100;
		let numberOfPayments = loanTenure ;

		

		let emi =
			(loanAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) /
				(Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1)
	
		currentEmi = Math.round(emi);
		let schedule = [];

		let outstandingPrincipal = loanAmount;

		for (let month = 0; month < numberOfPayments; month++) {
			if (outstandingPrincipal == 0 || outstandingPrincipal < 0) {
				break;
			}

			const paymentDate = new Date(startYear, startMonth + month - 1);
			const monthName = paymentDate.toLocaleString('default', { month: 'short' });
			const year = paymentDate.getFullYear();
			const numericDate = `${year}- ${paymentDate.getMonth()}`;
			const formattedDate = `${monthName}-${year}`;
			const interest = outstandingPrincipal * monthlyInterestRate;
			actualInterestRate = actualInterestRate + interest;
			const principal = emi - interest;
			outstandingPrincipal -= principal;
			outstandingPrincipal = outstandingPrincipal < 0 ? 0 : outstandingPrincipal;

			schedule.push({
				monthNumber: month + 1,
				formattedDate,
				numericDate,
				emi: emi,
				interest: interest,
				principal: principal,
				closingBalance: outstandingPrincipal
			});
		}
		arrayWithoutUpdatedEmi = schedule;
		loanDetails();

		return;
	}
    $:{
        if(selectedDate){
            emiFunction();
        }
    }
	export let purposeOfPartPayment = 'Reduce the loan tenure';

	let monthlyArray = [];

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
	onMount(() => {
		emiFunction();
	});
</script>

<div class=" grid gap-5 py-3 md:grid-cols-2 xl:grid-cols-3">
	<div class="grid gap-2">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">
		  Planning for
		</p>
		<Select
		  selectId="frequency"
		  classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
		  optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
		  chevronColor="text-black pr-2"
		  options={["An existing loan", "A new loan"]}
		  bind:selectedValue={currentLoanRunning}
		/>
	  </div>

	<div class="grid gap-2 ">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">The purpose of part payment is to:</p>

		<Select
			selectId="frequency"
			classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
			optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
			chevronColor="text-black pr-2"
			options={[
				"Reduce the loan tenure",
				"Reduce the EMI",
				"Both(reduce tenure and EMI)",
			]}
			bind:selectedValue={purposeOfPartPayment}
		/>

		<!-- <select bind:value={purposeOfPartPayment} 
			class="w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
		>
			<option value="Reduce the loan tenure">Reduce the loan tenure</option>
			<option value="Reduce the EMI">Reduce the EMI</option>
			<option value="Both">Both(reduce tenure and EMI)</option>
		</select> -->
	</div>
	<div class="grid gap-2">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">Occupation</p>


		<Select
			selectId="frequency"
			classFont="font-Paragraph text-minParaFont  lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2 w-full"
			optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
			chevronColor="text-black pr-2"
			options={["Government", "Private", "Business"]}
			bind:selectedValue={Occupation}
			on:change={emiFunction}
		/>

		<!-- <select
			bind:value={Occupation}
			on:change={emiFunction}
			class="w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
		>
			<option value="Government">Government</option>
			<option value="Private">Private</option>
			<option value="Business">Business</option>
		</select> -->
	</div>
	

	<div class="grid gap-2">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">Loan Amount</p>

		<input
			id="loanAmount"
			type="text "
			value={formatIndianNumber(loanAmount)}
			on:input={handleInputLoanAmount}
			on:change={emiFunction}
			class=" w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
			placeholder="Loan Amount (HV + LI – DP)"
		/>
	</div>

	<div class="grid gap-2">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">Interest Rate</p>

		<input
			type="number"
			bind:value={interestRate}
			on:change={emiFunction}
			class=" w-full overflow-hidden border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
			placeholder="Interest Rate"
		/>
	</div>
	<div class="grid gap-2">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">Loan Tenure <span class="font-Paragraph text-minParaFont lg:text-subParaFont"> (Months)</span></p>

		<input
			type="number"
			bind:value={loanTenure}
			on:change={emiFunction}
			class=" w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
			placeholder="Loan Tenure"
		/>
	</div>
    

	<div class="grid gap-2">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">Loan start Date</p>

		
        <div >
            <DatePickerYearAndMonth
                bind:startDate={loanStartMinValue}
                bind:endDate={loanEndMaxValue}
                bind:dateValue={selectedDate}
				typeOfStartDate="startDate"
            />
        </div>
        
	</div>
	
	<div class="grid gap-2">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">Current EMI</p>

		<input
			type="text"
			readonly
			value={(currentEmi).toLocaleString("en-IN")}
			
			class=" w-full overflow-hidden border border-black bg-white p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none cursor-not-allowed"
			placeholder="Current EMI"
		/>
	</div>
	<div class="grid gap-2">
		<p class="font-FourthHead text-minParaFont lg:text-paraFont">Age <span class="font-Paragraph text-minParaFont lg:text-subParaFont"> (Current)</span></p>

		<input
			id="loanAmount"
			type="text "
			value={age}
			class="w-full overflow-hidden border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
			placeholder="Loan Amount (HV + LI – DP)"
		/>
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
