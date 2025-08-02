<script>
    export let placeHolder = "Enter Value ";
    export let inputsValue = ""; // Stores value without commas
    export let onChange = () => {};
    export let onInput = () => {};

    const formatIndianNumber = (value) => {
        if (value === "" || isNaN(value)) return "";
        return new Intl.NumberFormat("en-IN").format(value);
    };

    const handleInputLoanAmount = (event) => {
        const rawValue = event.target.value.replace(/[^0-9]/g, "");
        inputsValue = rawValue !== "" ? parseFloat(rawValue) : "0";
        event.target.value = rawValue !== "" ? formatIndianNumber(inputsValue) : "";
    };
   
</script>
  
<div class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont">
    <p class="p-2">₹</p>
    <input
        placeholder={placeHolder}
        value={inputsValue !== "" ? formatIndianNumber(inputsValue) : ""}
        on:input={handleInputLoanAmount}
        on:wheel={(event) => event.currentTarget.blur()}
        on:input={onInput}
        on:change={onChange}
        class="w-full pt-2 pb-2 pl-0 pr-2 outline-none"
        type="text"
    />
</div>
