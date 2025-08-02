<script>
    import { onMount } from "svelte";
    import { Chart, registerables } from "chart.js";
   

    Chart.register(...registerables);

    let mixedChartCanvas;
    export let data = [];
    let Year = [];
    let interestData = [];
    let principalData = [];
    let closingData = [];
    let emiData = [];
    let partPaymentData = [];
    let monthArray = [];
    let chartInstance;
    
    $: {
        if (data.length > 0) {
          
            Year = data.map((item) => item.financialYear[0].financialYearValue);
            monthArray = data[0].data.map(item => item.formattedDate.split('-')[0]);
            interestData = data[0].data.map(item => Math.round(item.interest))
            principalData = data[0].data.map((item) => Math.round(item.emi - item.interest ));
            closingData = data[0].data.map((item) => Math.round(item.closingBalance));
            emiData =  data[0].data.map((item) => Math.round(item.emi));
            partPaymentData =  data[0].data.map((item) => Math.round(item.partPayment));
          

           
            if (chartInstance) {
                chartInstance.data.labels = monthArray;
                chartInstance.data.datasets[0].data = closingData;
                chartInstance.update();
            }
        }
    }

    onMount(() => {
        chartInstance = new Chart(mixedChartCanvas, {
            type: "line", 
            data: {
                labels: Year,
                datasets: [
                    {
                        label: "Closing Balance",
                        data: closingData,
                        backgroundColor: "rgba(255, 204, 0, 1)",
                        borderColor: "rgba(255, 204, 0, 1)",
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4,
                    },
                ],
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: "top",
                        labels: {
                            boxWidth: 20,
                            boxHeight: 20,
                            padding: 10,
                        },
                    },
                    tooltip: {
                        callbacks: {
                            label: function (tooltipItem) {
                                const datasetIndex = tooltipItem.datasetIndex;
                                const index = tooltipItem.dataIndex;
                                const closingBalance = tooltipItem.raw;
                                const emi = emiData[index];
                                const partPayment = partPaymentData[index];
                                const principal = principalData[index];

                                // Customize the tooltip to display additional info
                                return [
                                    `Closing Balance: ${closingBalance.toLocaleString("en-IN")}`,
                                    `EMI: ${emi.toLocaleString("en-IN")}`,
                                    `Part Payment: ${partPayment.toLocaleString("en-IN")}`,
                                    `Principal: ${principal.toLocaleString("en-IN")}`,
                                ];
                            },
                        },
                    },
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: "Months",
                        },
                    },
                    
                    
                    
                },
            },
        });
    });
</script>


<!-- Chart Container -->
{#if monthArray.length > 0}
    <div class=" px-4 border border-gray-500  ">
        <div class=" md:w-full w-96 overflow-auto  py-2  ">
            <div class=" md:w-[70rem] w-[45rem]  px-2">
                <canvas bind:this={mixedChartCanvas}></canvas>
            </div>
        </div>
    </div>
    
{/if}



<!-- Styling -->
<style>
    canvas {
        max-width: 70rem;
        height: 500px;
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
