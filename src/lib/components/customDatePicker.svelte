<script lang="ts">
  import { applicationData } from "$lib/store/stores";

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  let AgeArray: number[] = [];
  export let selectedFullDate = "";

  export let startYear = currentYear - 80;
  export let endYear = currentYear - 18;

  // Populate AgeArray correctly
  for (let year = startYear; year <= endYear; year++) {
    AgeArray.unshift(String(currentYear - year));
  }

  // Default values
  let yearValue = "Year";
  let dayValue = currentDay.toString();
  let ageValue = "";

  function calculateDOB() {
    let birthYear = currentYear - Number(ageValue);
    yearValue = birthYear.toString();
    selectedFullDate = `${currentMonth}/${dayValue}/${yearValue}`;
  }

  function updateAgeFromDate() {
    if (!selectedFullDate) return;

    let parts = selectedFullDate.split("/");

    let birthYear = parts[2];
    ageValue = (currentYear - birthYear).toString();

    ageValue = ageValue;
  }

  $: if (selectedFullDate) {
    updateAgeFromDate();
  }
</script>

<div class="w-full relative">
  <div
    class="h-full bg-black flex px-[1.4rem] justify-center items-center w-5 text-white absolute top-0 left-0 rounded-tl-md rounded-bl-md border border-black"
  >
    <i class="fa-solid fa-calendar-days"></i>
  </div>
  <div
    class="pl-10 w-full inline-flex justify-center py-2 md:py-3 border border-black rounded-md"
  >
    <div class="w-full">
      <select
        class="px-2 bg-transparent w-full outline-none font-Paragraph text-leastPara md:text-subParaFont"
        bind:value={ageValue}
        on:change={calculateDOB}
      >
        <!-- {#if !selectedFullDate}
					<option value="">Select Your Age</option>
				{:else} -->
        {#each AgeArray as age}
          <option value={age}>{age} years</option>
        {/each}
        <!-- {/if} -->
      </select>
    </div>
  </div>
</div>

<style>
  * {
    box-sizing: border-box;
    -ms-overflow-style: none;
    scrollbar-width: none;
  }

  .picker-window {
    position: absolute;
    border-top: 2px solid black;
    border-bottom: 2px solid black;
    height: 2.5em;
    top: 50%;
    transform: translateY(-65%);
    width: calc(90%);
    left: calc(6%);
    pointer-events: none;
  }

  .picker {
    width: 100%;
    display: inline-grid;
    box-shadow: 0 0.5vw 2vw -5px rgba(black, 0.2);
    padding-left: 35px;
    padding-top: 10px;
    padding-bottom: 10px;
    position: relative;

    grid-template-columns: repeat(4, fit-content(500px));
    font-weight: 400;
    color: rgb(213, 218, 223);
  }

  .picker:before,
  .picker:after {
    content: "";
    position: absolute;
    width: 100%;
    height: 2.2em;
    pointer-events: none;
  }
  .picker:before {
    top: -0.2em;
    background: linear-gradient(white, rgba(white, 0.7));
  }
  .picker:after {
    bottom: -0.2em;
    height: 2.4em;
    background: linear-gradient(rgba(white, 0.7), white);
  }

  ul {
    max-height: 3em;
    overflow-y: scroll;
    margin: 0 auto;
    scroll-snap-type: y mandatory;
    padding-bottom: 3em;
    padding-top: 3em;
    text-align: center;
  }
  li {
    scroll-snap-align: center;
    width: 100%;
    height: 2.4em;
    text-align: center;
    word-spacing: 0.2em;
  }
  .selected {
    color: #fcb650;
  }
</style>
