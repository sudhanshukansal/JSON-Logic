<script>
    import { onMount } from "svelte";
    import { Chart, registerables } from "chart.js";
  

    Chart.register(...registerables);

    let mixedChartCanvas;
    export let data = [];
    export let actualData = []

    let Year = [];
    let interestData = [];
    let principalData = [];
    let closingData = [];
    let emiData = [];
    let partPaymentData = [];

    let originalClosingBalance = []
    let originalInterestAmount = []
    let originalPrincipalAmount = []
    let originalEmi = []
    let chartInstance;
    
    let isMobile = window.innerWidth <= 768; 
    let tempYearOriginal = [];
    let tempDataYear = []

    $: {
        if (data.length > 0) {
            tempDataYear = data.map((item) => item.financialYear[0].financialYearValue);
            interestData = data.map((item) =>
                Math.round(item.financialYear[0].interest_month),
            );
            principalData = data.map((item) =>
                Math.round(item.financialYear[0].principal_month),
            );
            closingData = data.map((item) =>
                Math.round(item.financialYear[0].close_bal),
            );
            emiData = data.map((item) =>
                Math.round(item.financialYear[0].emiValue),
            );
            partPaymentData = data.map((item) =>
                Math.round(item.financialYear[0].Part_payment),
            );

            if (chartInstance) {
                chartInstance.data.labels = Year;
                chartInstance.data.datasets[0].data = closingData;
                chartInstance.update();
            }
        }

        if(actualData.length > 0) {
            tempYearOriginal = actualData.map((item) => item.financialYear[0].financialYearValue);
            originalClosingBalance = actualData.map((item) => Math.round(item.financialYear[0].close_bal),);
            originalInterestAmount = actualData.map((item) => Math.round(item.financialYear[0].interest_month),);
            originalPrincipalAmount = actualData.map((item) => Math.round(item.financialYear[0].principal_month),);
            originalEmi = actualData.map((item) => Math.round(item.financialYear[0].emiValue),);
            

        }
        if(tempDataYear.length > 0 && tempYearOriginal.length > 0) {
           
           if(tempDataYear[tempDataYear.length - 1] > tempYearOriginal[tempYearOriginal.length - 1]) {
               Year=[]
               Year = tempDataYear
               Year=[...Year]
           }else{
               Year=[]
               Year = tempYearOriginal
               Year=[...Year]
           }
       }

        
    }

    onMount(() => {
        chartInstance = new Chart(mixedChartCanvas, {
            type: "line", // Only a line chart
            data: {
                labels: Year,
                datasets: [
                    {
                        label: "With Part Payment",
                        data: closingData,
                        backgroundColor: "rgba(255, 204, 0, 1)",
                        borderColor: "rgba(255, 204, 0, 1)",
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4,
                    },
                    {
                        label: "Without a part payment",
                        data: originalClosingBalance,
                        backgroundColor: "rgba(0, 0, 0, 1)",
                        borderColor: "rgba(0, 0, 0, 1)",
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
                            boxWidth: isMobile ? 15 : 20, // Adjust legend size for mobile
                            boxHeight: isMobile ? 15 : 20,
                            padding: isMobile ? 5 : 10,
                            font: {
                                size: isMobile ? 10 : 12, // Font size for legend
                            },
                        },
                    },
                    tooltip: {
                        callbacks: {
                            label: function (tooltipItem) {
                                const datasetIndex = tooltipItem.datasetIndex;
                                const index = tooltipItem.dataIndex;
                                const closingBalance = tooltipItem.raw;

                                if (datasetIndex === 1) { // "Without Part Payment" dataset
                                    const originalPrincipal = originalPrincipalAmount[index];
                                    const originalInterest = originalInterestAmount[index];
                                    const originalEmiValue = originalEmi[index];

                                    return [
                                        `Closing Balance: ${closingBalance.toLocaleString("en-IN")}`,
                                        `Principal: ${originalPrincipal.toLocaleString("en-IN")}`,
                                        `Interest: ${originalInterest.toLocaleString("en-IN")}`,
                                        `EMI: ${originalEmiValue.toLocaleString("en-IN")}`
                                    ];
                                } else { // "With Part Payment" dataset
                                    const emi = emiData[index];
                                    const partPayment = partPaymentData[index];
                                    const principal = principalData[index];
                                    const interest = interestData[index];

                                    return [
                                        `Closing Balance: ${closingBalance.toLocaleString("en-IN")}`,
                                         `Principal: ${principal.toLocaleString("en-IN")}`,
                                         `Part Payment: ${partPayment.toLocaleString("en-IN")}`,
                                         `Interest: ${interest.toLocaleString("en-IN")}`,
                                         `EMI: ${emi.toLocaleString("en-IN")}`,
                                       
                                    ];
                                }
                            }
                        },
                    },
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: "Years",
                            font: {
                                size: isMobile ? 10 : 14, // Font size for x-axis title
                            },
                        },
                        ticks: {
                            font: {
                                size: isMobile ? 10 : 12, // Font size for x-axis ticks
                            },
                        },
                    },
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Amount",
                            font: {
                                size: isMobile ? 10 : 14, // Font size for y-axis title
                            },
                        },
                        ticks: {
                            callback: function (value) {
                                return value / 100000 + "L"; // Show values as k (thousands)
                            },
                            stepSize: 100000,

                            font: {
                                size: isMobile ? 10 : 12, // Font size for y-axis ticks
                            },
                        },
                    },
                },
            },
        });

        window.addEventListener("resize", () => {
            isMobile = window.innerWidth <= 768;
            chartInstance.options.plugins.legend.labels.boxWidth = isMobile
                ? 15
                : 20;
            chartInstance.options.plugins.legend.labels.boxHeight = isMobile
                ? 15
                : 20;
            chartInstance.options.plugins.legend.labels.font.size = isMobile
                ? 10
                : 12;
            chartInstance.options.scales.x.title.font.size = isMobile ? 10 : 14;
            chartInstance.options.scales.x.ticks.font.size = isMobile ? 10 : 12;
            chartInstance.options.scales.y.title.font.size = isMobile ? 10 : 14;
            chartInstance.options.scales.y.ticks.font.size = isMobile ? 10 : 12;
            chartInstance.update();
        });
    });

    
</script>

<!-- Chart Container -->
{#if Year.length > 0}
   
    <div class="border border-gray-500">
        <div class="w-full overflow-auto  py-2  ">
            <div class="md:w-[63rem] lg:w-[80rem] w-[45rem]  px-2">
                <canvas bind:this={mixedChartCanvas}></canvas>
            </div>
        </div>
    </div>
{/if}


<style>
    canvas {
        width: 70rem;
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
