<script>
export let headingMag="";
 
 export let selectedValue = "";
  export let onChange = () => {};
 

</script>
        <select
        
            class=" w-28 md:w-full font-Paragraph text-minParaFont outline-none bg-white {selectedValue == "" ? "text-gray-400":"text-black"}  "
            bind:value={selectedValue}
        
            on:change={onChange}
            
            >
            <option class="" value="" disabled selected hidden
                >Select option</option
            >
            <option value="0">No CIBIL</option>
            <option value="1">650-699</option>
            <option value="2">700-729</option>
            <option value="3">730-749</option>
            <option value="4">750-779</option>
            <option value="5">780-799</option>
            <option value="6">more than 800</option>
        </select>
        

