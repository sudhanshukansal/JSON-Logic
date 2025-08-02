<script>
    export let questionData=
    {
        headingFirst:"How accurately do the following statements reflect you or your circumstances?",
        headingSecond:"I’m able to enjoy life thanks to how I manage my finances",
        selectionName:["Not at all","Very little","Somewhat","Very well","Completely"]
    }

    export let selectedValuePoint=""
    let selectedValue = ""
    

</script>
<section>
    <div class=" lg:px-44 px-3 py-8 lg:py-44 lg:border-b border-gray-400 ">
        <div class=" lg:w-[65%] md:w-[70%] w-full ">
            <h1 class="font-Paragraph lg:text-paraFont text-subParaFont">{questionData.headingFirst}</h1>
            <h3 class=" lg:font-FifthHead lg:text-minHeadFont font-Paragraph text-miniSubHead md:py-6 py-3">{questionData.headingSecond}</h3>
            <div class=" lg:block hidden">
                <div class=" grid md:grid-cols-5 gap-2">
                    {#each questionData.selectionName as item, index }
                        <button on:click={()=> {selectedValue = item; selectedValuePoint = index}} class=" border   {selectedValuePoint == index ? "border-btnBg ":" border-gray-300 hover:border-black "} ">
                            <div class=" font-Paragraph text-paraFont">
                                <div class=" text-center py-8 h-24  ">{item}</div>
                                {#if selectedValuePoint == index}
                                <div class=" text-center py-2  border-t border-gray-300  bg-btnBg "> <i class="fa-solid text-black text-xl fa-check"></i></div>
                                {:else}
                               
                                <div class=" text-center py-2  border-t border-gray-300 bg-[#f4f4f4]">Select</div>
                                {/if}
                            </div>
                        </button>
                    {/each}
                    
                </div>
            </div>
            <div class="lg:hidden block ">
                <div class=" grid gap-2">
                    {#each questionData.selectionName as item, index }
                        <button on:click={()=> {selectedValue = item; selectedValuePoint = index}} class=" border   {selectedValuePoint == index ? "border-btnBg ":" border-gray-300 hover:border-black "} ">
                            <div class=" font-Paragraph text-paraFont pl-3 flex justify-between ">
                                <div class=" text-center py-2  ">{item}</div>
                                {#if selectedValuePoint == index}
                                <div class=" text-center py-2 px-3   bg-btnBg "> <i class="fa-solid text-black text-xl fa-check"></i></div>
                                {/if}
                            </div>
                        </button>
                    {/each}
                    
                </div>

            </div>
           
        </div>
        
    </div>
    
</section>