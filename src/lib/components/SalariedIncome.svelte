<script>
import { applicationData,isMobile } from "$lib/store/stores.js";
import CreditScoreSelection from "./CreditScoreSelection.svelte";
import CurrencyFormateInputWithDesign from "./CurrencyFormateInputWithDesign.svelte";
export let indexValue=0;
function validateData(){

        let obj = $applicationData.allApplicantDetails[indexValue];

    let hasValidFields =
        obj.grossIncome !== "" && obj.grossIncome !== null && obj.grossIncome > 0 &&
        obj.netIncome !== "" && obj.netIncome !== null && obj.netIncome >= 0 &&
        obj.otherIncome !== "" && obj.otherIncome !== null && obj.otherIncome >= 0 &&
        obj.creditScore !== "" && obj.creditScore !== null && obj.creditScore >= 0;

        if(hasValidFields){
            $applicationData.allApplicantDetails[indexValue].salariedValidations = "Yes"
            $applicationData.allApplicantDetails[indexValue].totalGrossIncome = obj.grossIncome + obj.otherIncome;
            $applicationData.allApplicantDetails[indexValue].monthlyIncome = obj.netIncome + obj.otherIncome;
            $applicationData.allApplicantDetails[indexValue].totalEMIs = 0;
        }else{
            $applicationData.allApplicantDetails[indexValue].salariedValidations = "No"
            
        }
  }

</script>

{#if $isMobile}

<div class="overflow-x-auto mt-4">
     <p class="font-FourthHead text-subParaFont lg:text-paraFont text-black pb-1">
       Enter details?
    </p>
  <div class="overflow-x-auto w-full">
  <table class="min-w-full  text-sm sm:text-base table-auto ">
   
    <thead class="hidden sm:table-header-group bg-gray-100 text-gray-800 ">
      <tr>
        <th class=" border  px-3 py-2 text-left  font-Paragraph text-minParaFont">Gross Income (₹)</th>
        <th class="border px-3 py-2 text-left  font-Paragraph text-minParaFont">Net Income (₹)</th>
        <th class="border px-3 py-2 text-left  font-Paragraph text-minParaFont">Other Income (₹)</th>
        <th class="border px-3 py-2 text-left  font-Paragraph text-minParaFont">CIBIL Score</th>
      </tr>
    </thead>

    <tbody>
      {#each $applicationData.allApplicantDetails as item, i}
        {#if i == indexValue}
        
          <tr class="sm:table-row bg-white sm:bg-transparent sm:border-none border-collapse">
            
           
            <td class="border-t border-l border-r rounded-t-md  sm:border px-3 py-2 sm:table-cell block">
              <div class="sm:hidden  font-FourthHead text-minParaFont text-gray-500 ">Gross Income (₹)</div>
              {#if item?.errorGrossIncome}
                <button on:click={() => item.errorGrossIncome = ""} class="font-Paragraph text-leastPara md:text-minParaFont text-dangerColor py-1">
                  {item.errorGrossIncome}
                </button>
              {:else}
                <CurrencyFormateInputWithDesign
                  bind:inputsValue={item.grossIncome}
                  onInput={() => {
                    item.errorGrossIncome = "";
                    delete item.grossIncomeError;
                    validateData();
                  }}
                  onChange={() => {
                    if (item.grossIncome < 25000) {
                      item.errorGrossIncome = "Value should be more than ₹ 24999";
                    }
                  }}
                />
              {/if}
            </td>

           
            <td class="border-t border-l border-r sm:border px-3 py-2 sm:table-cell block">
              <div class="sm:hidden font-FourthHead text-minParaFont text-gray-500  ">Net Income (₹)</div>
              {#if item?.errorNetIncome}
                <button on:click={() => item.errorNetIncome = ""} class="font-Paragraph text-leastPara md:text-minParaFont text-dangerColor py-1">
                  {item.errorNetIncome}
                </button>
              {:else}
                <CurrencyFormateInputWithDesign
                  bind:inputsValue={item.netIncome}
                  onInput={() => {
                    item.errorNetIncome = "";
                    delete item.netIncomeError;
                    validateData();
                  }}
                  onChange={() => {
                    if (item.netIncome < 25000) {
                      item.errorNetIncome = "Value should be more than ₹ 24999";
                    }
                  }}
                />
              {/if}
            </td>

            <td class="border-t border-l border-r sm:border px-3 py-2 sm:table-cell block">
              <div class="sm:hidden font-FourthHead text-minParaFont text-gray-500">Other Income (₹)</div>
              <CurrencyFormateInputWithDesign
                bind:inputsValue={item.otherIncome}
                onInput={() => validateData()}
              />
            </td>

          
            <td class="border rounded-b-md sm:border px-3 py-2 sm:table-cell block">
              <div class="sm:hidden font-FourthHead text-minParaFont text-gray-500 ">CIBIL Score</div>
              <CreditScoreSelection
                bind:selectedValue={item.creditScore}
                onChange={() => validateData()}
              />
            </td>
          </tr>
        {/if}
      {/each}
    </tbody>
  </table>
</div>
</div> 



<!------ running-->

 <!-- {#each $applicationData.allApplicantDetails as item, i}
    {#if i == indexValue}
      <table class="min-w-full border border-gray-400 ">
        <thead class="bg-gray-200 text-gray-700">
          <tr>
            <th class="border border-gray-400 px-1 py-2 text-left font-FourthHead text-minParaFont">Gross Income (₹)</th>
            <th class="border border-gray-400 px-1 py-2 text-left font-FourthHead text-minParaFont">Net Income (₹)</th>
            
            
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="border border-gray-400 px-4 py-2">
              {#if item?.errorGrossIncome}
                      <button on:click={() => item.errorGrossIncome = ""} class="font-Paragraph text-leastPara md:text-minParaFont text-dangerColor py-1">
                        {item.errorGrossIncome}
                      </button>
                    {:else}
                      <CurrencyFormateInputWithDesign
                        bind:inputsValue={item.grossIncome}
                        onInput={() => {
                          item.errorGrossIncome = "";
                          delete item.grossIncomeError;
                          validateData();
                        }}
                        onChange={() => {
                          if (item.grossIncome < 25000) {
                            item.errorGrossIncome = "Value should be more than ₹ 24999";
                          }
                        }}
                      />
              {/if}
            </td>
            <td class="border border-gray-400 px-4 py-2">
              {#if item?.errorNetIncome}
                      <button on:click={() => item.errorNetIncome = ""} class="font-Paragraph text-leastPara md:text-minParaFont text-dangerColor py-1">
                        {item.errorNetIncome}
                      </button>
                    {:else}
                      <CurrencyFormateInputWithDesign
                        bind:inputsValue={item.netIncome}
                        onInput={() => {
                          item.errorNetIncome = "";
                          delete item.netIncomeError;
                          validateData();
                        }}
                        onChange={() => {
                          if (item.netIncome < 25000) {
                            item.errorNetIncome = "Value should be more than ₹ 24999";
                          }
                        }}
                      />
              {/if}
            </td>
            
          </tr>
          
        </tbody>
      </table>
       <table class="min-w-full border border-gray-400 mt-2 ">
        <thead class="bg-gray-200 text-gray-700">
          <tr>
            <th class="border border-gray-400 px-1 py-2 text-left font-FourthHead text-minParaFont">Other Income (₹)</th>
            <th class="border border-gray-400 px-1 py-2 text-left font-FourthHead text-minParaFont">CIBIL Score</th>
            
            
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="border border-gray-400 px-4 py-2">
              {#if item?.errorOtherIncome}
                      <button on:click={() => item.errorOtherIncome = ""} class="font-Paragraph text-leastPara md:text-minParaFont text-dangerColor py-1">
                        {item.errorOtherIncome}
                      </button>
                    {:else}
                       <CurrencyFormateInputWithDesign
                        bind:inputsValue={item.otherIncome}
                        onInput={() => validateData()}
              />
              {/if}
            </td>
            <td class="border border-gray-400 px-4 py-2">
              {#if item?.errorCreditScore}
                <button on:click={() => item.errorCreditScore = ""} class="font-Paragraph text-leastPara md:text-minParaFont text-dangerColor py-1">
                  {item.errorCreditScore}
                </button>
              {:else}
                <CreditScoreSelection
                  bind:selectedValue={item.creditScore}
                  onChange={() => validateData()}
                  />
              {/if}
            </td>
            
          </tr>
          
        </tbody>
      </table>
    {/if}
{/each} -->



{:else}

<div class="overflow-x-auto mt-4">
     <p class="font-FourthHead text-subParaFont lg:text-paraFont text-black pb-1">
       Enter details?
    </p>
	<table class="min-w-full border border-gray-300 text-sm sm:text-base">
		<thead class="hidden sm:table-header-group bg-gray-100 text-gray-700">
			<tr>
				<th class="border px-3 py-2 text-left font-semibold">Gross Income (₹)</th>
				<th class="border px-3 py-2 text-left font-semibold">Net Income (₹)</th>
                <th class="border px-3 py-2 text-left font-semibold">Other Income (₹)</th>
				<th class="border px-3 py-2 text-left font-semibold">CIBIL Score</th>
				
			</tr>
		</thead>
		<tbody>
			{#each $applicationData.allApplicantDetails as item , i}
                {#if i == indexValue}
                    <tr class="sm:table-row flex flex-col sm:flex-row  border-b sm:border-none mb-4 sm:mb-0 bg-white sm:bg-transparent shadow sm:shadow-none rounded sm:rounded-none">
                       

                        <td class="relative sm:border px-3 py-2 before:content-['Gross_Income (₹)'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
                            
                            {#if  item?.errorGrossIncome}
                                <button on:click={()=> {item.errorGrossIncome = ""}} class=" text-sm text-dangerColor">{item.errorGrossIncome}</button>
                            {:else}    
                                <CurrencyFormateInputWithDesign bind:inputsValue={item.grossIncome} 
                                    onInput={()=> {
                                        item.errorGrossIncome ="";
                                        delete item.grossIncomeError;
                                        validateData()
                                    }}

                                    onChange={()=> {
                                        if(item.grossIncome < 25000){
                                            item.errorGrossIncome = "Value should be more than 24999"
                                        }
                                    }}
                                />
                            {/if}
                           
                        </td>

                        <td class="relative sm:border px-3 py-2 before:content-['Net_Income_(₹)'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
                           
                            {#if  item?.errorNetIncome}
                                <button on:click={()=> {item.errorNetIncome = ""}} class=" text-sm text-dangerColor">{item.errorNetIncome}</button>
                            {:else}    
                                <CurrencyFormateInputWithDesign bind:inputsValue={item.netIncome}   
                                    onInput={()=> {
                                        item.errorNetIncome ="";
                                        delete item.netIncomeError;
                                        validateData()
                                    }}

                                    onChange={()=> {
                                        if(item.netIncome < 25000){
                                            item.errorNetIncome = "Value should be more than 24999"
                                        }
                                    }}
                                />

                            {/if}
                        </td>

                        <td class="relative sm:border px-3 py-2 before:content-['Other_Income_(₹)'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
                            <CurrencyFormateInputWithDesign  bind:inputsValue={item.otherIncome}
                             onInput={()=> {
                                    validateData()
                                }}
                            />
                        </td>

                        <td class="relative sm:border px-3 py-2 before:content-['Credit_Score_(₹)'] sm:before:content-none before:absolute before:left-3 before:top-2 before:font-semibold before:text-gray-500">
                        
                            <CreditScoreSelection bind:selectedValue={item.creditScore}  
                                onChange={()=> {
                                    validateData()
                                }}
                            />
                        </td>
                    </tr>
                {/if}
			{/each}
		</tbody>
	</table>
 
</div>
 {/if}

