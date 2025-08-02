<script>
    import { goto } from "$app/navigation";
    import { financialWellbeingValue } from "$lib/store/stores";
    const currentYear = new Date().getFullYear();
    import FinancialWellbeingQuestion from "$lib/components/FinancialWellbeingQuestion.svelte";
    import {financialWellbeingArray} from "$lib/store/stores";
    import { onMount } from "svelte";
    let firstQuestion =
    {
        headingFirst:"How well does this describe you:",
        headingSecond:"I can enjoy life because I manage my money well.",
        selectionName:["Not at all","Very little","Somewhat","Very well","Completely"]
    }
    let secondQuestion =
    {
        headingFirst:"How well do the following statements describe you or your situation:",
        headingSecond:"I can manage a big unexpected expense (such as medical expenses, job loss etc.) without too much difficulty.",
        selectionName:["Not at all","Very little","Somewhat","Very well","Completely"]
    }
    let thirdQuestion =
    {
        headingFirst:"How much do you agree with this statement:",
        headingSecond:"I am able to manage my daily finances well.",
        selectionName:["Disagree strongly","Disagree","Neither agree or disagree","Agree","Agree strongly"]
    }
    let fourthQuestion =
    {
        headingFirst:" How much you agree with following financial statement:",
        headingSecond:"I feel comfortable managing my spending based on my income (monthly).",
        selectionName:["Disagree strongly","Disagree","Neither agree or disagree","Agree","Agree strongly"]
    }
    let fifthQuestion =
    {
        headingFirst:"Share your views on your financial planning with following statement:",
        headingSecond:"I am confident that I'll be able to fullfil my dream (house/ vehicle/ foreign trip /higher-education etc.) with in next few years.",
        selectionName:["Disagree strongly","Disagree","Neither agree or disagree","Agree","Agree strongly"]
    }
    let sixthQuestion =
    {
        headingFirst:"Share your views on your savings with following statement:",
        headingSecond:"I am confident that I am saving enough to meet my financial needs after retirement.",
        selectionName:["Disagree strongly","Disagree","Neither agree or disagree","Agree","Agree strongly"]
    }

    let firstAnswer=-1,secondAnswer=-1,thirdAnswer=-1,fourthAnswer= -1,fifthAnswer= -1,sixthAnswer=-1
    $financialWellbeingValue=0
    onMount(()=> {
        if($financialWellbeingArray){
            [firstAnswer,secondAnswer,thirdAnswer,fourthAnswer,fifthAnswer,sixthAnswer] = $financialWellbeingArray
        }
    })
    $:{
        
        if(firstAnswer >=0   && secondAnswer >=0   && thirdAnswer >=0   &&  fourthAnswer >=0    && fifthAnswer >=0 && sixthAnswer >=0){
            
            $financialWellbeingArray=[firstAnswer,secondAnswer,thirdAnswer,fourthAnswer,fifthAnswer,sixthAnswer]
             $financialWellbeingValue = (Number(firstAnswer)*4.15)+(Number(secondAnswer)*4.15)+(Number(thirdAnswer)*4.15)+(Number(fourthAnswer)*4.15)+(Number(fifthAnswer)*4.15) +(Number(sixthAnswer)*4.15)
        }
       
    }
    

</script>
<section>
    <div class=" bg-white h-18 flex justify-between sticky top-0 z-50 shadow">
        <div class="  border-gray-200 border-r px-8 py-2 ">
            <div class="  flex justify-center">
                <img
                    src="/logo/logoBlack.svg"
                    alt="digital-dsa-logo"
                    class=" h-[1.8rem] lg:h-[2.2rem]"
                />
            </div>

            <div class=" hidden sm:block">
                <p class="text-center font-FifthHead text-subParaFont"></p>
                <p class="font-SubPara text-minParaFont 2xl:flex hidden">
                    powered by EYantrik
                </p>
            </div>
        </div>
       
        <div class=" my-auto lg:w-80 w-10">
            <button class=" flex gap-1">
                <i class="fa-solid fa-xmark mt-1"></i> <span class="lg:block hidden">Close </span>
            </button>
             
        </div>
    </div>

</section>
<section>
   <FinancialWellbeingQuestion bind:questionData={firstQuestion} bind:selectedValuePoint={firstAnswer} />
   <FinancialWellbeingQuestion bind:questionData={secondQuestion} bind:selectedValuePoint={secondAnswer} />
   <FinancialWellbeingQuestion bind:questionData={thirdQuestion} bind:selectedValuePoint={thirdAnswer} />
   <FinancialWellbeingQuestion bind:questionData={fourthQuestion} bind:selectedValuePoint={fourthAnswer} />
   <FinancialWellbeingQuestion bind:questionData={fifthQuestion} bind:selectedValuePoint={fifthAnswer} />
   <FinancialWellbeingQuestion bind:questionData={sixthQuestion} bind:selectedValuePoint={sixthAnswer} />      
    <div>
        <div class=" lg:px-44 px-4 py-8 lg:py-44  ">
            <div class=" lg:w-[65%] md:w-[70%] w-full ">
                {#if firstAnswer >=0   && secondAnswer >=0   && thirdAnswer >=0   &&  fourthAnswer >=0    && fifthAnswer >=0  }
                    <div class=" flex gap-2">
                        <div class=" ">
                        <i class="fa-solid text-btnBg text-5xl fa-circle-check"></i>
                        </div>
                        <div class=" my-auto">
                            <p class=" font-Paragraph text-minHeadFont">Thanks for taking the survey</p>
                        </div>
                        
                    </div>
                    <p class=" font-Paragraph text-subParaFont py-3">Let's have a look at your result</p>
                    <div class=" py-8 ">
                        <button on:click={()=> {goto("/financial-wellbeing-result")}} class=" bg-btnBg  py-3 px-14 font-Paragraph text-paraFont rounded-full  hover:bg-btnBg/80 ">Get started</button>
                    </div>
                {:else}
                    <p class=" font-Paragraph text-minHeadFont">We're still missing some info.</p>
                    <p class=" font-FifthHead text-miniSubHead py-3">Update or add information in the places we've marked.</p>
                    <div class=" py-8 ">
                        <button  class="  py-3 px-16 font-Paragraph text-paraFont rounded-full border border-black hover:bg-[#f4f4f4] ">Review</button>
                    </div>
                {/if}
            </div>    
        </div> 
        
        <div class=" bg-black h-12">
            
            <div class=" flex justify-between">
                <p class=" font-FourthHead text-miniSubHead px-6 mt-3 text-white">Digital DSA</p>
                <p class=" font-Paragraph text-minParaFont px-6 my-auto text-white"><i class="fa-regular text-white fa-copyright"></i> <span>{currentYear}</span> Digital DSA</p>
            </div>
            
        </div>
   </div>
</section>