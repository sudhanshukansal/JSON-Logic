<script>
    import { applicationData} from "$lib/store/stores";
  

    import CurrencyFormateInputWithDesign from "./CurrencyFormateInputWithDesign.svelte";

    let currentDate = new Date();
    let currentMonth = currentDate.getMonth();
    let currentYear = currentDate.getFullYear();
    let startYear = 0;
    let endYear = 0;
    if (currentMonth == 11) {
        endYear = currentYear / 100;
        startYear = currentYear - 3;
    } else {
        endYear = (currentYear - 3) % 100;
        startYear = currentYear - 4;
    }

    export let indexValue=0;


  function validateData(){

   let hasValidFields = $applicationData.allApplicantDetails[indexValue].incomeTable.every(obj =>
        obj.turnOver != null && obj.turnOver !== '' && obj.turnOver > 0 &&
        obj.netProfit != null && obj.netProfit !== '' && obj.netProfit >= 0 &&
        obj.depreciation != null && obj.depreciation !== '' && obj.depreciation >= 0 &&
        obj.interestOnLoan != null && obj.interestOnLoan !== '' && obj.interestOnLoan >= 0
    );

     let totals = {
        turnOver: 0,
        netProfit: 0,
        depreciation: 0,
        interestOnLoan: 0
    };

    if(hasValidFields){
        $applicationData.allApplicantDetails[indexValue].validOtherBusinessTable = "Yes"
         $applicationData.allApplicantDetails[indexValue].incomeTable.forEach(item => {
            totals.turnOver += item.turnOver || 0;
            totals.netProfit += item.netProfit || 0;
            totals.depreciation += item.depreciation || 0;
            totals.interestOnLoan += item.interestOnLoan || 0;
        });
        $applicationData.allApplicantDetails[indexValue].totals = totals;
    }else{
        $applicationData.allApplicantDetails[indexValue].validOtherBusinessTable = "No"
         $applicationData.allApplicantDetails[indexValue].creditScore = "";
         $applicationData.allApplicantDetails[indexValue].creditScore = "";
            totals = {
            turnOver: 0,
            netProfit: 0,
            depreciation: 0,
            interestOnLoan: 0
            };
        $applicationData.allApplicantDetails[indexValue].totals = totals;
    }
   
  }

 
</script>

{#if $applicationData.allApplicantDetails[indexValue].incomeTable?.length > 0}

<div class="overflow-x-auto mt-4">
     <p class="font-FourthHead text-subParaFont lg:text-paraFont text-black pb-1">
       Enter year-wise income details as per ITR?
    </p>
    <div class="overflow-x-auto w-full">
        <table class="min-w-full border border-gray-300 text-sm sm:text-base table-auto">
            <!-- Desktop Header -->
            <thead class="hidden sm:table-header-group bg-gray-100 text-gray-700">
            <tr>
                <th class="border px-3 py-2 text-left font-semibold">Financial Year</th>
                <th class="border px-3 py-2 text-left font-semibold">Turn Over (₹)</th>
                <th class="border px-3 py-2 text-left font-semibold">Net Profit (₹)</th>
                <th class="border px-3 py-2 text-left font-semibold">Depreciation (₹)</th>
                <th class="border px-3 py-2 text-left font-semibold">Interest on Loans (₹)</th>
            </tr>
            </thead>

            <tbody>
            {#each $applicationData.allApplicantDetails[indexValue].incomeTable as item, i}
                <tr class="sm:table-row block  border-b sm:border-0 bg-white sm:bg-transparent mb-4 sm:mb-0 rounded sm:rounded-none shadow sm:shadow-none">
                <!-- Financial Year -->
                <td class="block sm:table-cell px-3 py-2 border relative">
                    <div class="sm:hidden font-semibold text-gray-500 mb-1">Financial Year</div>
                    {startYear + (2 - i) + "-" + (endYear + (2 - i))}
                    <span class="hidden">{item.FinancialYear = startYear + (2 - i) + "-" + (endYear + (2 - i))}</span>
                </td>

                <!-- Turn Over -->
                <td class="block sm:table-cell px-3 py-2 border relative">
                    <div class="sm:hidden font-semibold text-gray-500 mb-1">Turn Over (₹)</div>
                    <CurrencyFormateInputWithDesign
                    bind:inputsValue={item.turnOver}
                    onInput={() => {
                        item.errorTurnOver = "";
                        delete item.errorTurnOver;
                        validateData();
                    }}
                    onChange={() => {
                        if (item.turnOver < 300000) {
                        item.errorTurnOver = "Enter Value greater than 300000";
                        }
                    }}
                    />
                    {#if item?.errorTurnOver}
                    <p class="text-sm text-dangerColor">{item.errorTurnOver}</p>
                    {/if}
                </td>

                <!-- Net Profit -->
                <td class="block sm:table-cell px-3 py-2 border relative">
                    <div class="sm:hidden font-semibold text-gray-500 mb-1">Net Profit (₹)</div>
                    <CurrencyFormateInputWithDesign
                    bind:inputsValue={item.netProfit}
                    onInput={() => {
                        item.errornetProfit = "";
                        delete item.errornetProfit;
                        validateData();
                    }}
                    onChange={() => {
                        if (item.netProfit < 300000) {
                        item.errornetProfit = "Enter Value greater than 300000";
                        }
                    }}
                    />
                </td>

                <!-- Depreciation -->
                <td class="block sm:table-cell px-3 py-2 border relative">
                    <div class="sm:hidden font-semibold text-gray-500 mb-1">Depreciation (₹)</div>
                    <CurrencyFormateInputWithDesign
                    bind:inputsValue={item.depreciation}
                    onInput={() => validateData()}
                    />
                </td>

                <!-- Interest on Loans -->
                <td class="block sm:table-cell px-3 py-2 border relative">
                    <div class="sm:hidden font-semibold text-gray-500 mb-1">Interest on Loans (₹)</div>
                    <CurrencyFormateInputWithDesign
                    bind:inputsValue={item.interestOnLoan}
                    onInput={() => validateData()}
                    />
                </td>
                </tr>
            {/each}
            </tbody>
        </table>
    </div>
	<!-- <table class="min-w-full border border-gray-300 text-sm sm:text-base">
		<thead class="hidden sm:table-header-group bg-gray-100 text-gray-700">
			<tr>
				<th class="border px-3 py-2 text-left font-semibold">Financial Year</th>
				<th class="border px-3 py-2 text-left font-semibold">Turn Over (₹)</th>
                <th class="border px-3 py-2 text-left font-semibold">Net Profit (₹)</th>
				<th class="border px-3 py-2 text-left font-semibold">Depreciation (₹)</th>
				<th class="border px-3 py-2 text-left font-semibold">Interest on Loans (₹)</th>
			</tr>
		</thead>
		<tbody>
			{#each $applicationData.allApplicantDetails[indexValue].incomeTable as item, i}
				<tr class="sm:table-row flex flex-col sm:flex-row  border-b sm:border-none mb-4 sm:mb-0 bg-white sm:bg-transparent shadow sm:shadow-none rounded sm:rounded-none">
					<td class="relative sm:border px-3 py-2 font-medium sm:font-normal before:content-['Financial_Year'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
						<span class="sm:hidden block h-6"></span>
						{startYear +(2 - i) +"-" +(endYear +(2 - i))}
                        <p class=" hidden">{item.FinancialYear = startYear +(2 - i) +"-" +(endYear +(2 - i)) }</p>
					</td>

					<td class="relative sm:border px-3 py-2 before:content-['Gross_Receipt_(₹)'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
						 <CurrencyFormateInputWithDesign bind:inputsValue={item.turnOver} 
                            onInput={()=> {
                                item.errorTurnOver="";
                                delete  item.errorTurnOver
                                validateData()
                            }}
                            onChange={()=> {
                                if(item.turnOver < 300000){
                                    item.errorTurnOver = "Enter Value greater than 300000";
                                }
                            }} 
                         />
                         {#if item?.errorTurnOver}
                            <p class=" text-sm text-dangerColor">{item.errorTurnOver}</p>
                         {/if}
					</td>

					<td class="relative sm:border px-3 py-2 before:content-['Net_Profit_(₹)'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
						<CurrencyFormateInputWithDesign bind:inputsValue={item.netProfit}   
                            onInput={()=> {
                                    item.errornetProfit="";
                                    delete item.errornetProfit
                                    validateData()
                                }}
                                onChange={()=> {
                                    if(item.netProfit < 300000){
                                        item.errornetProfit = "Enter Value greater than 300000";
                                    }
                                }} 
                        />
					</td>

					<td class="relative sm:border px-3 py-2 before:content-['Depreciation_(₹)'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
						<CurrencyFormateInputWithDesign  bind:inputsValue={item.depreciation}
                        onInput={()=> {
                             validateData()
                        }}
                        />
					</td>

					<td class="relative sm:border px-3 py-2 before:content-['Interest_on_Loans_(₹)'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
						<CurrencyFormateInputWithDesign bind:inputsValue={item.interestOnLoan} 
                            onInput={()=> {
                                validateData()
                            }}
                        />
					</td>
				</tr>
			{/each}
		</tbody>
	</table> -->
</div>
{/if}



