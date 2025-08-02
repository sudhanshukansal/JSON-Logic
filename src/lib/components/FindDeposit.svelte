<script>
    import { onMount } from "svelte";
    import { ToWords } from "to-words";
    import Select from "./Select.svelte";
    import CurrencyFormateInput from "./CurrencyFormateInput.svelte";
    const toWords = new ToWords();
    let goalAmount = 1000000; // Default goal amount
    let annualRate = 6; // Default interest rate (in %)
    let tenure = 10; // Default tenure (years)
    let compoundingFrequency = "12"; // Default: Monthly compounding
    let monthlyDeposit = 0;
    let totalDeposit = 0;
    let totalInterestEarned = 0;
    let resultGoalAmount = 0;
    let resultInTenure = 0;
    let occupationArray = ["Government", "Private", "Business", "Other"];
    let ageValue = 25;
    let maxAge = 62;
    let selectedOccupations = "Government";
    let tempSelectedValue = "Monthly";
    function findMaxAge() {
        if (selectedOccupations == "Government") {
            maxAge = 65;
        } else if (selectedOccupations == "Private") {
            maxAge = 60;
        } else if (selectedOccupations == "Business") {
            maxAge = 70;
        }
        if (ageValue > maxAge) {
            ageValue = maxAge;
        }
        if (tenure > maxAge - ageValue) {
            tenure = maxAge - ageValue;
        }
    }
    let compoundInterestFrequency = [
        {
            value: 12,
            label: "Monthly",
        },
        {
            value: 4,
            label: "Quarterly",
        },
        {
            value: 2,
            label: "Half-Yearly",
        },
        {
            value: 1,
            label: "Annually",
        },
    ];

    let toolsValue = "Systematic Investment Plan(SIP)";
    let riskLevel = "High";

    let goalAmountError = "";
    let interestError = "";
    let tenureError = "";
    let ageError = "";

    function toolFunction() {
        interestError = "";

        if (toolsValue == "Systematic Investment Plan(SIP)") {
            if (riskLevel == "Low") {
                annualRate = 8;
            } else if (riskLevel == "Medium") {
                annualRate = 10;
            } else {
                annualRate = 15;
            }
        } else if (toolsValue == "Recurring Deposit(RD)") {
            annualRate = 7;
        } else if (toolsValue == "Fixed Deposit(FD)") {
            annualRate = 9;
        } else if (toolsValue == "Other") {
            annualRate = undefined;
        }
    }

    function validate() {
        toolFunction();
        if (goalAmount < 50000) {
            goalAmountError = "Value should be grater than 50 Thousand";
        } else if (goalAmount > 500000000) {
            goalAmountError = "Value should be less than 500 Crore";
        }
        if (annualRate < 1 || annualRate == undefined) {
            interestError = "Value should be grater than 1 %";
        } else if (annualRate > 100000) {
            interestError = "Value should be less than 100000 ";
        }
        if (tenure <= 1) {
            tenureError = "Value should be grater than equal to 1 year ";
        } else if (tenure > 80) {
            tenureError = "Value should be less than 80 years";
        }
        if (ageValue < 18) {
            ageError = "value should be greater than 18 Years";
        } else if (ageValue > 100) {
            ageError = "Enter valid age ";
        }

        if (
            goalAmountError == "" &&
            interestError == "" &&
            tenureError == "" &&
            ageError == ""
        ) {
            return true;
        } else {
            return false;
        }
    }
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

    function calculateMonthlyDeposit() {
        if (validate()) {
            resultGoalAmount = goalAmount;
            resultInTenure = tenure;
            let monthlyInterest = annualRate / 100; // Convert percentage to decimal
            let frequency = Number(compoundingFrequency); // Compounding frequency per year

            let t = tenure;

            let numerator = Math.round(
                goalAmount * (monthlyInterest / frequency),
            );

            let denominator =
                Math.pow(1 + monthlyInterest / frequency, frequency * t) - 1;
            denominator = parseFloat(denominator.toFixed(2));

            if (denominator > 0) {
                monthlyDeposit = numerator / denominator;
                monthlyDeposit = (monthlyDeposit * frequency) / 12;
                totalDeposit = monthlyDeposit * (tenure * 12);
                totalInterestEarned = goalAmount - totalDeposit;
            } else {
                monthlyDeposit = 0;
                totalDeposit = 0;
            }
            scrollFunction();
        }
    }

    onMount(() => {
        calculateMonthlyDeposit();
    });
</script>

<section class="w-full mx-auto">
    <div
        class="grid justify-center md:px-2 lg:px-0 grid-cols-12 gap-4 lg:gap-[2rem]"
    >
        <div
            class="relative grid gap-4 md:gap-8 bg-mainBg py-4 lg:py-6 px-3 shadow-md w-full col-span-12 md:col-span-6"
        >
            <div class=" grid xl:grid-cols-2 grid-cols-1 gap-4 pb-4">
                <div>
                    <div class="flex flex-col gap-2 pb-2 lg:pb-0">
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
                            on:change={() => {
                                findMaxAge;
                            }}
                        />
                        <!-- <select
                            bind:value={selectedOccupations}
                            on:change={() => {
                                findMaxAge;
                            }}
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
                                bind:value={ageValue}
                                on:input={() => {
                                    findMaxAge(), (ageError = "");
                                }}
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
            <div class=" grid grid-cols-1 gap-4">
                <div class=" pb-4">
                    <div class="flex flex-col gap-2">
                        <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                            Saving Goal
                            <span
                                class="font-Paragraph text-minParaFont lg:text-paraFont"
                                >(Target Amount)</span
                            >
                        </p>
                        <CurrencyFormateInput bind:inputsValue={goalAmount} placeHolder="Enter value" 
                                onInput={()=> {
                                
                                goalAmountError = "";
                       
                            }}
                        />
                        
                    </div>
                    {#if goalAmountError}
                        <p class=" text-xs text-dangerColor">
                            {goalAmountError}
                        </p>
                    {:else if goalAmount > 0}
                        <p class=" text-xs text-black">
                            {toWords.convert(goalAmount)}
                        </p>
                    {/if}
                </div>
                <div class=" pb-4">
                    <div class="flex flex-col gap-2">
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
            </div>
            {#if toolsValue == "Systematic Investment Plan(SIP)"}
                <div class=" pb-4">
                    <div class="flex flex-col gap-2">
                        <p
                            class="font-FourthHead text-minParaFont lg:text-paraFont"
                        >
                            Your risk appetite<span
                                class="font-Paragraph text-minParaFont lg:text-paraFont"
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
            <div class=" pb-4">
                <div class="flex flex-col gap-2">
                    <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                        Annual Interest Rate
                    </p>
                    <div
                        class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                    >
                        <p class="p-2 font-FourthHead">%</p>
                        <input
                            on:wheel={(event) => event.currentTarget.blur()}
                            bind:value={annualRate}
                            on:input={() => {
                                interestError = "";
                            }}
                            class="w-full pt-2 pb-2 pl-0 pr-2 outline-none"
                            type="number"
                        />
                    </div>
                </div>
                {#if interestError}
                    <p class=" text-xs text-dangerColor">
                        {interestError}
                    </p>
                {/if}
            </div>

            <div class=" pb-4">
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
                            "Annually",
                        ]}
                        bind:selectedValue={tempSelectedValue}
                        on:change={() => {
                            let tempData = compoundInterestFrequency.find(
                                (item) => item.label == tempSelectedValue,
                            );
                            compoundingFrequency = tempData.value;
                        }}
                    />
                    <!-- <select
                        bind:value={compoundingFrequency}
                        class="w-full border border-black p-2 font-Paragraph text-minParaFont lg:text-paraFont outline-none"
                    >
                        <option value="12">Monthly</option>
                        <option value="4">Quarterly</option>
                        <option value="2">Half-Yearly</option>
                        <option value="1">Annually</option>
                    </select> -->
                </div>
            </div>
            <div class="">
                <div class="flex flex-col gap-2">
                    <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                        Tenure
                    </p>
                    <div
                        class="flex items-center border border-black bg-white font-Paragraph text-minParaFont lg:text-paraFont"
                    >
                        <input
                            on:wheel={(event) => event.currentTarget.blur()}
                            bind:value={tenure}
                            on:input={() => {
                                tenureError = "";
                            }}
                            class="w-full ml-2 pt-2 pb-2 pl-0 pr-2 outline-none"
                            type="number"
                        />
                        <p class="p-2">Years</p>
                    </div>
                </div>
                {#if tenureError}
                    <p class=" text-xs text-dangerColor">
                        {tenureError}
                    </p>
                {/if}
            </div>

            <div class="text-center pt-[1rem]">
                <button
                    class="w-full rounded-full bg-btnBg border px-[3rem] py-3 font-Paragraph text-minParaFont lg:text-paraFont hover:opacity-90 md:w-auto"
                    on:click={calculateMonthlyDeposit}>Calculate</button
                >
            </div>
        </div>

        <div
            id="resultView"
            class="flex flex-col py-[2rem] lg:py-[4rem] gap-[2rem] lg:gap-[4rem] bg-darkColor col-span-12 md:col-span-6"
        >
            <div
                class="flex flex-wrap items-center justify-center gap-2 text-center text-black p-[2rem] bg-mainBg border-x border-darkColor border-dotted lg:border-none w-full mx-auto"
            >
                <p
                    class="w-full font-FifthHead text-miniHeadFont md:text-mobHeadFont"
                >
                    ₹ {Math.round(monthlyDeposit).toLocaleString("en-IN")}
                </p>

                <p
                    class=" max-w-[20rem] font-Paragraph text-minParaFont lg:text-paraFont"
                >
                    monthly deposit is required to achieve your goal amount in
                    <span class="bg-btnBg px-2 font-FourthHead">
                        {Math.round(resultInTenure).toLocaleString("en-IN")}
                        years
                    </span>
                </p>
            </div>

            <div class="flex flex-col gap-4 bg-black p-6 w-auto">
                <div
                    class="flex justify-between text-center border-b border-gray-700 pb-5 py-2"
                >
                    <p
                        class="font-FifthHead text-minParaFont lg:text-paraFont text-white"
                    >
                        Monthly Deposit
                    </p>
                    <p
                        class="font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead text-white"
                    >
                        ₹ {Math.round(monthlyDeposit).toLocaleString("en-IN")}
                    </p>
                </div>
                <div
                    class="flex justify-between text-center border-b border-gray-700 pb-5 py-2"
                >
                    <p
                        class="font-FifthHead text-minParaFont lg:text-paraFont text-white"
                    >
                        Interest Earned
                    </p>
                    <p
                        class="font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead text-white"
                    >
                        ₹ {Math.round(totalInterestEarned).toLocaleString(
                            "en-IN",
                        )}
                    </p>
                </div>
                <div class="flex justify-between text-center py-2">
                    <p
                        class="font-FifthHead text-minParaFont lg:text-paraFont text-white"
                    >
                        Total deposit
                    </p>
                    <p
                        class="font-FourthHead text-paraFont md:text-miniSubHead lg:text-minSubHead text-white"
                    >
                        ₹ {Math.round(totalDeposit).toLocaleString("en-IN")}
                    </p>
                </div>
            </div>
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
