<script>
    import { onMount } from "svelte";
    import { Chart, registerables } from "chart.js";
    import LineGraphMonthly from "./LineGraphMonthly.svelte";

    Chart.register(...registerables);

    let mixedChartCanvas;
    export let data = [];
    

    let Year = [];
    let interestData = [];
    let principalData = [];
    let closingData = [];
    let emiData = [];
    let partPaymentData = [];
    let chartInstance;
    let selectYear = "";
    let isMobile = window.innerWidth <= 768; 

    $: {
        if (data.length > 0) {
            Year = data.map((item) => item.financialYear[0].financialYearValue);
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
    }

    onMount(() => {
        chartInstance = new Chart(mixedChartCanvas, {
            type: "line", // Only a line chart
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
                            },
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
            chartInstance.resize();
        });
    });

    let monthData = [];
    $: {
        if (selectYear != "") {
            monthData = [];
            monthData = data.filter((item) => {
                return item.financialYear[0].financialYearValue === selectYear;
            });
        }
    }
</script>

<!-- Chart Container -->
{#if Year.length > 0}
   
    <div class=" border border-gray-500  ">
        <div class="w-full  overflow-auto  py-2  ">
            <div class="md:w-[63rem] lg:w-[80rem] w-[45rem]  px-2">
                <canvas bind:this={mixedChartCanvas}></canvas>
            </div>
        </div>
    </div>
{/if}

<!-- <div class="flex justify-center pt-5">
    <div class="px-3">
        <span class="px-2 py-2 font-Paragraph md:text-ParaFont text-minParaFont"
            >Show Monthly Graph</span
        >
        <select
            bind:value={selectYear}
            class="px-3 py-1 font-Paragraph md:text-ParaFont text-minParaFont outline-none border border-gray-400"
        >
            <option value="">Select year</option>

            {#each Year as item}
                <option value={item}>{item}</option>
            {/each}
        </select>
    </div>
</div>
<div class="flex justify-center py-3 px-2 md:px-4">
    {#if monthData.length > 0 && selectYear !=""}
        <LineGraphMonthly bind:data={monthData} />
    {/if}
</div> -->

<!-- Styling -->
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
