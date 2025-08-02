<script lang="ts">
	

	const today = new Date();
	const currentYear = today.getFullYear();
	const currentMonth = today.getMonth() + 1;
	const currentDay = today.getDate();

	let AgeArray: number[] = [];
	export let selectedFullDate = "";
	export let maxAge= 80;
	export let startYearValue = 1;

	export let startYear = currentYear - 80;
	export let endYear = currentYear - 18;

	// Populate AgeArray correctly
	for (let year = startYear; year <= endYear; year++) {
		AgeArray.unshift(String(currentYear - year));
	}

	// Default values
	let yearValue = "Year";
	let dayValue = currentDay.toString();
	 let ageValue = "";
	 let stopReactiveStatement= true;

	function calculateDOB() {
		if(!stopReactiveStatement){
			let birthYear = currentYear - Number(ageValue);
			yearValue = birthYear.toString();
			selectedFullDate = `${currentMonth}/${dayValue}/${yearValue}`;
			stopReactiveStatement = true;
		}
	}

	function updateAgeFromDate() {
		
		if (!selectedFullDate) return;

		let parts = selectedFullDate.split("/");

		let birthYear = parts[2];
		ageValue = (currentYear - birthYear).toString();
		
		
		ageValue = ageValue;
	}
	
	$: if (selectedFullDate) {
		updateAgeFromDate();
	}


	$:{	
		
		if( stopReactiveStatement){
			if(selectedFullDate == "" && ageValue !=""){
				ageValue = "";
			}
			
			
		}
		
	}

	function checkAgeValue() {
		if(selectedFullDate == ""){
			stopReactiveStatement = false;
		}
		
	}

	
</script>

<div class="w-full relative">
	<div
		class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-black"
	>
		<i class="fa-solid fa-calendar-days"></i>
	</div>
	<div
		class="pl-10 w-full inline-flex justify-center py-3 border border-black rounded-md"
	>
		<div class="w-full">
			<select
				class="px-2 bg-transparent w-full outline-none font-Paragraph text-minParaFont md:text-subParaFont"
				
				on:click={checkAgeValue}
				bind:value={ageValue}
				on:change={()=> {calculateDOB()}}
			>
				{#each AgeArray as age, index}
					{#if index == 0}
						<option value="">Select Years</option>
					{/if}
					{#if age <= maxAge && age >= Number(startYearValue) }
						<option value={age}>{age} years</option>
					{/if}
				{/each}
			</select>
		</div>
	</div>
</div>

