<script>
    import { onMount } from "svelte";
    import { ToWords } from "to-words";
    import Select from "./Select.svelte";
    import CurrencyFormateInput from "./CurrencyFormateInput.svelte";
    const toWords = new ToWords();

    let initialSavings = 0;
    let monthlyContribution = 10000;
    let annualInterestRate = 8; // In percentage
    let savingsGoal = 1000000; // 10 Lakhs

    let compoundFrequency = "Quarterly";
    let investmentFrequency = "Monthly";
    let tenure = 10;
    let riskLevel = "High";
    export let toolsValue = "Systematic Investment Plan(SIP)";
    function toolFunction() {
        annualInterestRateError = "";
        investmentFrequency = "Monthly";
        if (toolsValue == "Systematic Investment Plan(SIP)") {
            if (riskLevel == "Low") {
                annualInterestRate = 8;
            } else if (riskLevel == "Medium") {
                annualInterestRate = 10;
            } else {
                annualInterestRate = 15;
            }
        } else if (toolsValue == "Recurring Deposit(RD)") {
            annualInterestRate = 7;
        } else if (toolsValue == "Fixed Deposit(FD)") {
            annualInterestRate = 9;
        } else if (toolsValue == "Other") {
            annualInterestRate = undefined;
        }
    }
    let occupationArray = ["Government", "Private", "Business", "Other"];
    let ageValue = 25;
    let selectedOccupations = "Government";

    function convertMonths(totalMonths) {
        let years = Math.floor(totalMonths / 12);
        let months = totalMonths % 12;
        let yearTittle = "";
        let monthTittle = "";
        if (years > 1) {
            yearTittle = "Years";
        } else {
            yearTittle = "Year";
        }
        if (months > 1) {
            monthTittle = "Months";
        } else {
            monthTittle = "Month";
        }

        return `${years} ${yearTittle} and ${months} ${monthTittle}`;
    }

    let monthlyContributionError = "";
    let annualInterestRateError = "";
    let tenureError = "";
    let initialSavingsError = "";
    let ageError = "";

    function validate() {
        if (tenure < 1 || tenure == undefined) {
            tenureError = "tenure should be greater than or equal to 1 year";
        } else if (tenure > 500) {
            tenureError = "Tenure should be less than or equal to 500 Years ";
        }
        if (annualInterestRate < 2 || annualInterestRate == undefined) {
            annualInterestRateError =
                "Annual interest rate should be greater than or equal to 2%";
        } else if (annualInterestRate > 500) {
            annualInterestRateError =
                "Annual interest rate should be less than or equal to 500%";
        }
        if (monthlyContribution < 100 || monthlyContribution == undefined) {
            monthlyContributionError =
                "Monthly contribution should be greater than or equal to 100";
        } else if (monthlyContribution > savingsGoal) {
            monthlyContributionError =
                "Monthly contribution should be less than to savings amount ";
        }
        if (initialSavings < 0) {
            initialSavingsError =
                "Current savings should be greater than or equal to 0";
        } else if (initialSavings > savingsGoal) {
            initialSavingsError =
                "Current savings should be less than to savings amount ";
        }
        if (ageValue < 18 || ageValue == undefined) {
            ageError = "Age should be greater than or equal to 18 years";
        } else if (ageValue > 120) {
            ageError = "Enter the valid age ";
        }
        if (
            tenureError != "" ||
            annualInterestRateError != "" ||
            monthlyContributionError != "" ||
            initialSavingsError != "" ||
            ageError != ""
        ) {
            return false;
        } else {
            return true;
        }
    }

    const freqMap = {
        Monthly: 12,
        Quarterly: 4,
        "Half-Yearly": 2,
        Yearly: 1,
    };
    let maturityAmount = 0;
    let totalInvestment = 0;
    let totalReturns = 0;
    let requiredTenure = 0;

    // function scrollFunction() {
    //     let index = "resultView";

    //     const element = document.getElementById(index);
    //     const isMobile = window.innerWidth <= 768;
    //     if (element && !isMobile) {
    //         const offset = 55; // Offset in pixels
    //         const elementPosition =
    //             element.getBoundingClientRect().top + window.scrollY;

    //         window.scrollTo({
    //             top: elementPosition - offset,
    //             behavior: "smooth",
    //         });
    //     } else {
    //         const offset = 55; // Offset in pixels
    //         const elementPosition =
    //             element.getBoundingClientRect().top + window.scrollY;

    //         window.scrollTo({
    //             top: elementPosition - offset,
    //             behavior: "smooth",
    //         });
    //     }
    // }

    function scrollFunction() {
    let index = "resultView";

    const element = document.getElementById(index);
    if (!element) return; // Prevents the error if element is null

    const isMobile = window.innerWidth <= 768;
    const offset = 55; // Offset in pixels
    const elementPosition =
      element.getBoundingClientRect().top + window.scrollY;

    window.scrollTo({
      top: elementPosition - offset,
      behavior: "smooth",
    });
  }

    function calculateMonthsToSave() {
        if (validate()) {
            requiredTenure = 0;
            maturityAmount = 0;
            totalInvestment = 0;
            totalReturns = 0;
            const depositsPerYear = freqMap[investmentFrequency];

            const compoundPeriodsPerYear = freqMap[compoundFrequency];
            const r = annualInterestRate / 100;
            let sum = 0;
            let months = 0;

            while (sum < savingsGoal) {
                sum = 0;
                for (let i = 0; i <= months; i++) {
                    const depositTime = i / depositsPerYear;
                    const periodsToGrow =
                        compoundPeriodsPerYear * (months / 12 - depositTime);
                    sum +=
                        monthlyContribution *
                        Math.pow(1 + r / compoundPeriodsPerYear, periodsToGrow);
                }
                if (sum >= savingsGoal) break;
                months++;
            }

            requiredTenure = months;
            maturityAmount = sum;
            totalInvestment =
                monthlyContribution * (months / (12 / depositsPerYear));
            totalReturns = maturityAmount - totalInvestment;
            scrollFunction();
        }
    }
    onMount(() => {
        toolFunction();
        calculateMonthsToSave();
    });
</script>

<section class=" w-full mx-auto">
    <div
        class="grid justify-center px-1 md:px-2 lg:px-0 grid-cols-12 gap-4 lg:gap-[2rem]"
    >
        <div
            class="relative grid gap-4 md:gap-8 bg-mainBg py-4 lg:py-6 px-3 shadow-md w-full col-span-12 md:col-span-6"
        >
            <div class=" grid md:grid-cols-2 gap-4 pb-4">
                <div>
                    <div class="flex flex-col gap-2">
                        <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                            Occupation
                        </p>

                        <Select
                            selectId="frequency"
                            classFont="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2"
                            optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
                            chevronColor="text-black pr-2"
                            options={[
                                "Government",
                                "Private",
                                "Business",
                                "Other",
                            ]}
                            bind:selectedValue={selectedOccupations}
                        />
                        <!-- <select
                            bind:value={selectedOccupations}
                            class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
                        >
                            {#each occupationArray as item}
                                <option value={item}>{item}</option>
                            {/each}
                        </select> -->
                    </div>
                </div>

                <div>
                    <div class="flex flex-col gap-2">
                        <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                            Current age
                        </p>
                        <div
                            class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                        >
                            <input
                                on:wheel={(event) => event.currentTarget.blur()}
                                on:wheel={(event) => event.currentTarget.blur()}
                                bind:value={ageValue}
                                class="w-full ml-2 pt-2 pb-1 pl-0 pr-2 outline-none"
                                type="number"
                            />
                            <p class="p-2">Years</p>
                        </div>
                    </div>
                    {#if ageError}
                        <p class=" text-dangerColor text-xs">{ageError}</p>
                    {/if}
                </div>
            </div>
            <div class=" pb-4">
                <div class="flex flex-col gap-2 mt-2">
                    <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                        Tools 
                    </p>

                    <Select
                        selectId="frequency"
                        classFont="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
                        chevronColor="text-black pr-2"
                        options={[
                            "Systematic Investment Plan(SIP)",
                            "Recurring Deposit(RD)",
                            "Fixed Deposit(FD)",
                            "Other",
                        ]}
                        bind:selectedValue={toolsValue}
                        on:change={() => toolFunction()}
                    />

                    <!-- <select
                        bind:value={toolsValue}
                        on:change={() => toolFunction()}
                        class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
                    >
                        <option value="SIP"
                            >Systematic Investment Plan(SIP)</option
                        >
                        <option value="RD">Recurring Deposit(RD)</option>
                        <option value="FD">Fixed Deposit(FD)</option>
                        <option value="other">Other</option>
                    </select> -->
                </div>
            </div>
            {#if toolsValue == "Systematic Investment Plan(SIP)"}
                <div class="pb-4">
                    <div class="flex flex-col gap-2">
                        <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                            Your risk appetite <span
                                class="font-Paragraph text-minParaFont lg:text-subParaFont"
                                >(risk level)</span
                            >
                        </p>

                        <Select
                            selectId="frequency"
                            classFont="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2"
                            optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
                            chevronColor="text-black pr-2"
                            options={["Low", "Medium", "High"]}
                            bind:selectedValue={riskLevel}
                            on:change={() => {
                                toolFunction();
                            }}
                        />

                        <!-- <select
                            bind:value={riskLevel}
                            on:change={() => {
                                toolFunction();
                            }}
                            class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
                        >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select> -->
                    </div>
                </div>
            {/if}

            <div class="pb-4">
                <div class="flex flex-col gap-2">
                    <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                        Saving Goal <span
                            class="font-Paragraph text-minParaFont lg:text-subParaFont"
                            >(Target Amount)</span
                        >
                    </p>
                    <CurrencyFormateInput bind:inputsValue={savingsGoal} placeHolder="Enter value" 
                            
                    />
                    <!-- <div
                        class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                    >
                        <p class="p-2 font-FourthHead">₹</p>
                        <input
                            on:wheel={(event) => event.currentTarget.blur()}
                            bind:value={savingsGoal}
                            class="w-full pt-2 pb-2 pl-0 pr-2 outline-none"
                            type="number"
                        />
                    </div> -->
                </div>
                {#if savingsGoal > 0}
                    <p class=" text-xs text-black">
                        {toWords.convert(savingsGoal)}
                    </p>
                {/if}
            </div>

            {#if toolsValue == "Systematic Investment Plan(SIP)"}
                <div class=" grid md:grid-cols-2 gap-4 pb-4">
                    <div class=" ">
                        <div class="flex flex-col gap-2">
                            <p
                                class="font-FourthHead text-minParaFont lg:text-paraFont"
                            >
                                Deposit <span
                                    class="font-Paragraph text-minParaFont lg:text-paraFont"
                                    >(₹)</span
                                >
                            </p>
                            <CurrencyFormateInput bind:inputsValue={monthlyContribution} placeHolder="Enter value" 
                                onInput={()=> {
                                
                                monthlyContributionError = "";
                               
                                }}
                            />
                           
                        </div>
                        {#if monthlyContributionError}
                            <p class=" text-xs text-dangerColor">
                                {monthlyContributionError}
                            </p>
                        {:else if monthlyContribution > 0}
                            <p class=" text-xs text-black">
                                {toWords.convert(monthlyContribution)}
                            </p>
                        {/if}
                    </div>
                    <div>
                        <div class="flex flex-col gap-2">
                            <p
                                class="font-FourthHead text-minParaFont lg:text-paraFont"
                            >
                                Deposit Frequency
                            </p>

                            <Select
                                selectId="frequency"
                                classFont="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2"
                                optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
                                chevronColor="text-black pr-2"
                                options={[
                                    "Monthly",
                                    "Quarterly",
                                    "Half-Yearly",
                                    "Yearly",
                                ]}
                                bind:selectedValue={investmentFrequency}
                            />
                            <!-- <select
                                bind:value={investmentFrequency}
                                class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
                            >
                                <option value="monthly">Monthly</option>
                                <option value="quarterly">Quarterly</option>
                                <option value="half-yearly">Half-Yearly</option>
                                <option value="yearly">Yearly</option>
                            </select> -->
                        </div>
                    </div>
                </div>
            {:else}
                <div class="pb-4">
                    <div class="flex flex-col gap-2">
                        <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                            Monthly contribution <span
                                class="font-FourthHead text-minParaFont lg:text-paraFont"
                                >(₹)</span
                            >
                        </p>
                        <CurrencyFormateInput bind:inputsValue={monthlyContribution} placeHolder="Enter value" 
                                onInput={()=> {
                                
                                monthlyContributionError = "";
                               
                                }}
                            />
                        
                    </div>
                    {#if monthlyContributionError}
                        <p class=" text-xs text-dangerColor">
                            {monthlyContributionError}
                        </p>
                    {:else if monthlyContribution > 0}
                        <p class=" text-xs text-black">
                            {toWords.convert(monthlyContribution)}
                        </p>
                    {/if}
                </div>
            {/if}

            <div class="pb-4">
                <div class="flex flex-col gap-2">
                    <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                        Expected annual return <span
                            class="font-Paragraph text-minParaFont lg:text-subParaFont"
                            >(Rate of Interest)</span
                        >
                    </p>
                    <div
                        class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                    >
                        <p class="p-2 font-FourthHead">%</p>
                        <input
                            on:wheel={(event) => event.currentTarget.blur()}
                            bind:value={annualInterestRate}
                            on:input={() => {
                                annualInterestRateError = "";
                            }}
                            class="w-full pt-2 pb-2 pl-0 pr-2 outline-none"
                            type="number"
                        />
                    </div>
                </div>
                {#if annualInterestRateError}
                    <p class="text-xs text-dangerColor">
                        {annualInterestRateError}
                    </p>
                {/if}
            </div>
            <div class=" ">
                <div class="flex flex-col gap-2">
                    <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                        Compound Interest Frequency
                    </p>

                    <Select
                        selectId="frequency"
                        classFont="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-white text-black border border-black rounded-none py-2"
                        optionClass="font-Paragraph text-minParaFont lg:text-paraFont pl-2 bg-black text-white"
                        chevronColor="text-black pr-2"
                        options={[
                            "Monthly",
                            "Quarterly",
                            "Half-Yearly",
                            "Yearly",
                        ]}
                        bind:selectedValue={compoundFrequency}
                    />
                    <!-- <select
                        bind:value={compoundFrequency}
                        class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
                    >
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="half-yearly">Half-Yearly</option>
                        <option value="yearly">Yearly</option>
                    </select> -->
                </div>
                {#if compoundFrequency != "Quarterly"}
                    <p class=" mt-2 font-Paragraph text-subParaFont text-black">
                        * Most Indian banks calculate interest on a quarterly
                        basis
                    </p>
                {/if}
            </div>

            <div class="text-center pt-[1rem]">
                <button
                    class="w-full rounded-full bg-btnBg border px-[3rem] py-3 font-Paragraph text-minParaFont lg:text-paraFont hover:opacity-90 md:w-auto"
                    on:click={calculateMonthsToSave}>Calculate</button
                >
            </div>
        </div>

        <div
            id="resultView"
            class="flex flex-col py-[2rem] lg:py-[4rem] gap-[2rem] lg:gap-[4rem] bg-darkColor col-span-12 md:col-span-6"
        >
            <!-- <h1 class="text-white text-center font-ThirdHead text-minSubHead md:text-miniHeadFont py-3">
                Total Savings Over Time</h1> -->

            <div
                class="flex flex-wrap items-center justify-center gap-2 text-center text-black p-[2rem] bg-mainBg border-x border-darkColor border-dotted lg:border-none w-full mx-auto"
            >
                <span
                    class="font-FifthHead text-miniHeadFont md:text-mobHeadFont"
                    >{requiredTenure} months</span
                > <span class="w-full">({convertMonths(requiredTenure)})</span>
                <span class="font-Paragraph text-minParaFont lg:text-paraFont"
                    >To achieve your goal amount of</span
                >
                <span class="bg-btnBg px-2 font-FourthHead"
                    >₹ {Math.round(maturityAmount).toLocaleString(
                        "en-IN",
                    )}</span
                >
            </div>
            <div class="flex flex-col gap-4 bg-black p-6">
                <div
                    class="flex justify-between text-center border-b border-gray-700 pb-5 py-2"
                >
                    <p
                        class=" font-FifthHead text-minParaFont lg:text-paraFont text-white"
                    >
                        Total durations
                    </p>
                    <p
                        class="font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead text-white"
                    >
                        {requiredTenure} months
                    </p>
                </div>
                <div
                    class="flex justify-between text-center border-b border-gray-700 pb-5 py-2"
                >
                    <p
                        class=" font-FifthHead text-minParaFont lg:text-paraFont text-white"
                    >
                        Total deposit Amount
                    </p>
                    <p
                        class=" font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead text-white"
                    >
                        ₹ {Math.round(totalInvestment).toLocaleString("en-IN")}
                    </p>
                </div>
                <div class="flex justify-between text-center py-2">
                    <p
                        class="font-FifthHead text-minParaFont lg:text-paraFont text-white"
                    >
                        Total Interest Amount
                    </p>
                    <p
                        class="font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead text-white"
                    >
                        ₹ {Math.round(totalReturns).toLocaleString("en-IN")}
                    </p>
                </div>
            </div>

            <!-- <div
                class="mt-[1rem] flex flex-col items-center justify-center gap-2 text-center text-white md:mt-0"
            >


                    <div class="result">
                        To achieve your goal amount of <span class="text-btnBg font-FifthHead">₹ {Math.round(maturityAmount).toLocaleString("en-IN")} </span> in <br>
                        <span class="text-btnBg font-FifthHead text-mobSubHead">
                            {requiredTenure} months  
                        </span>
                        <span>({convertMonths(requiredTenure)})</span>
                    </div>
               
            </div> -->
        </div>
    </div>
</section>

<style>
    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button {
        -webkit-appearance: none;
        margin: 0;
    }

    /* Hide spinners for Firefox */
    input[type="number"] {
        -moz-appearance: textfield;
    }
    /* scrollbar css  */
    /* width */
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
        background: black;
    }

    /* Handle on hover */
    ::-webkit-scrollbar-thumb:hover {
        background: #555;
    }
</style>
