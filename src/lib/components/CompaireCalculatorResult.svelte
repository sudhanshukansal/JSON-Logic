<script>
    import { onMount } from "svelte";

    export let compareBankName = [];
    export let compareView;
    export let closeComponent;
    export let CalculatorName=""
    function roundnum(num, round) {
        return Math.round(num / round) * round;
    }
    onMount(() => {
        window.scrollTo(0, 0);
    });
   
	let dialog; // HTMLDialogElement

	$: {
        
		if (dialog && compareView) {
			dialog.showModal();

		} 
		
        
	}

	
</script>

<dialog bind:this={dialog} class="overflow-hidden p-0 shadow-lg backdrop:bg-black/30 md:w-[80%] w-[95%]">
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div class="animate-zoom bg-white md:p-2 p-1 shadow-md" on:click|stopPropagation>
		<div class="flex flex-col z-40 w-full bg-black">
            <div class="w-full overflow-auto ">
                <table class="w-full text-left rtl:text-right text-white">
                    <thead
                        class=" font-SubPara text-minParaFont uppercase text-black bg-btnBg"
                    >
                        <tr >
                            <th scope="col" class="px-6 py-3 min-w-48 "> Entities </th>
                            <th  class="px-6 py-3 min-w-48   "
                                >{compareBankName[0][0].BankName}</th
                            >
                            <th  class="px-6 py-3 min-w-48  "
                                >{compareBankName[1][0].BankName}</th
                            >
                            {#if compareBankName.length > 2}
                                <th class="px-6 py-3 min-w-48 "
                                    >{compareBankName[2][0].BankName}</th
                                >
                            {/if}
                        </tr>
                    </thead>
                    <tbody>
                        {#if CalculatorName == "affordabilityCalculator"}
                        <tr class=" border-t border-white">
                            <th
                                scope="row"
                                class="px-1 md:px-6 py-2 md:py-4 text-white"
                            >
                                Property Cost
                            </th>
                            {#each compareBankName as item}
                                {#each item as val}
                                    <td class="px-6 py-4">
                                        ₹: {(Math.round(val.PropertyValue / 1000) * 1000).toLocaleString('en-IN')}
                                    </td>
                                {/each}
                            {/each}
                        </tr>
                        <tr class=" border-t border-white">
                            <th
                                scope="row"
                                class="px-1 md:px-6 py-2 md:py-4 text-white"
                            >
                                Down Payment
                            </th>
                            {#each compareBankName as item}
                                {#each item as val}
                                    <td class="px-6 py-4">
                                        ₹:  {(Math.round(val.Downpayment / 1000) * 1000).toLocaleString('en-IN')}    
                                    </td>
                                {/each}
                            {/each}
                        </tr>
                        {/if}
                        <tr class=" border-t border-white">
                            <th
                                scope="row"
                                class="px-1 md:px-6 py-2 md:py-4 text-white"
                            >
                                Sanction Amount
                            </th>
                            {#each compareBankName as item}
                                {#each item as val}
                                    <td class="px-6 py-4">
                                        ₹: {roundnum(val.LoanEligibility,1000,).toLocaleString("en-IN")}
                                    </td>
                                {/each}
                            {/each}
                        </tr>
                        {#if CalculatorName != "BalanceTransfer"}
                        <tr class=" border-t border-white">
                            <th
                                scope="row"
                                class="px-6 py-4 whitespace-nowrap text-white"
                            >
                                EMIs
                            </th>
                            {#each compareBankName as item}
                                {#each item as val}
                                    <td class="px-6 py-4">
                                        ₹: {roundnum(val.LoanEMI, 100).toLocaleString(
                                            "en-IN",
                                        )}
                                    </td>
                                {/each}
                            {/each}
                        </tr>
                        {:else}
                        
                        <tr class=" border-t border-white">
                            <th
                                scope="row"
                                class="px-6 py-4 whitespace-nowrap text-white"
                            >
                                EMIs
                            </th>
                            {#each compareBankName as item}
                                {#each item as val}
                                    <td class="px-6 py-4">
                                        {val.TotalEMI} %
                                    </td>
                                {/each}
                            {/each}
                        </tr>
                        {/if}
                        <tr class=" border-t border-white">
                            <th
                                scope="row"
                                class="px-6 py-4 whitespace-nowrap text-white"
                            >
                                Interest Rate
                            </th>
                            {#each compareBankName as item}
                                {#each item as val}
                                    <td class="px-6 py-4">
                                        {val.InterestRate} %
                                    </td>
                                {/each}
                            {/each}
                        </tr>
                        <tr class=" border-t border-white">
                            <th
                                scope="row"
                                class="px-6 py-4 whitespace-nowrap text-white"
                            >
                                Tenure
                            </th>
                            {#each compareBankName as item}
                                {#each item as val}
                                    <td class="px-6 py-4">
                                        {val.LoanTenure / 12} Years
                                    </td>
                                {/each}
                            {/each}
                        </tr>
                    </tbody>
                </table>
            </div>
        
            <div class="py-3 flex justify-center gap-2 border-t">
                <button
                    class="bg-btnBg text-black px-8 z-40 py-2 md:px-[3rem] rounded-full flex gap-1 items-center font-Paragraph text-minParaFont"
                    on:click={() => {
                        compareView = !compareView;
                    }}
                >
                    Back
                </button>
                <button
                    class="bg-btnBg text-black px-8 z-40 py-2 md:px-[3rem] rounded-full flex gap-1 items-center font-Paragraph text-minParaFont"
                    on:click={() => {
                        compareBankName = [];
                        compareView = !compareView;
                    }}
                >
                    Close
                </button>
            </div>
        </div>
        
	</div>
</dialog>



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
    @keyframes zoom {
		from {
			transform: scale(0.95);
		}
		to {
			transform: scale(1);
		}
	}
</style>
