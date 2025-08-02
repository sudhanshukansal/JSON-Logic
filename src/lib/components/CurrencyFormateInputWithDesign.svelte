<script>
 
  export let placeHolder = "Enter Value ";
  export let inputsValue = ""; // Stores value without commas
  export let headingValue = "";
  export let onChange = () => {};
  export let onInput = () => {};

  export let headingMag=""

  const formatIndianNumber = (value) => {
    if (value === "" || isNaN(value)) return "";
    return new Intl.NumberFormat("en-IN").format(value);
  };

  const handleInputLoanAmount = (event) => {
    const rawValue = event.target.value.replace(/[^0-9]/g, "");
    inputsValue = rawValue !== "" ? parseFloat(rawValue) : "";
    event.target.value = rawValue !== "" ? formatIndianNumber(inputsValue) : "";
  };

</script>

<div class="flex flex-col justify-between">
  <label for="" class="font-FifthHead md:text-minParaFont text-leastPara px-1">{headingValue}</label>  
                        
  <div >
   
    
    <input
      type="text"
      placeholder={placeHolder}
      value={inputsValue !== "" ? formatIndianNumber(inputsValue) : ""}
      on:input={handleInputLoanAmount}
      on:wheel={(event) => event.currentTarget.blur()}
      on:input={onInput}
      on:change={onChange}
      
      class="w-full  rounded px-2 py-1 focus:outline-none font-Paragraph text-minParaFont  " 
      inputmode="numeric"
    
    />
    </div>
</div>
