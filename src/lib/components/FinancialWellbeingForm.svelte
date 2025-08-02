<script lang="ts">
  import Radio from "$lib/components/Radio.svelte";
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";

  let loaderValue = false;
  export let questionData = {
    question: "I can enjoy life because I manage my money well.",
    subQuestion: "How well does this describe you:",
    selectionName: [
      "Not at all",
      "Very little",
      "Somewhat",
      "Very well",
      "Completely",
    ],
  };

  let selectedValue = "";
  export let value = -1;
  export let pageNumber = 1;
  onMount(() => {
    if (value >= 0) {
      selectedValue = questionData.selectionName[value];
    }
  });
  let checkedNext = false;
  let checkBack = false;
  function NextButton() {
    checkedNext = true;
    loaderValue = true;
    setTimeout(() => {
      value = questionData.selectionName.findIndex(
        (val) => val == selectedValue
      );
      loaderValue = false;
      if (pageNumber < 10) {
        pageNumber = pageNumber + 1;
      } else if (pageNumber == 10) {
        {
          goto("/financial-wellbeing/result");
        }
      }
    }, 800);
  }
  function backButton() {
    checkBack = true;
    loaderValue = true;
    setTimeout(() => {
      loaderValue = false;
      if (pageNumber > 1) {
        pageNumber = pageNumber - 1;
      } else {
        goto("/financial-wellbeing");
      }
    }, 800);
  }
  let iconsFace = [
    "fa-solid fa-face-sad-tear",
    "fa-solid fa-face-frown",
    "fa-solid fa-face-meh",
    "fa-solid fa-face-smile",
    "fa-solid fa-face-laugh",
  ];
</script>

<div class="flex flex-col gap-2 flex-start w-full">
  <div class="flex flex-col md:gap-2 gap-1 flex-start w-full mt-2 md:mt-[2rem]">
    <h3 class="font-FourthHead text-subParaFont lg:text-paraFont">
      {@html questionData.question}
    </h3>
    {#if questionData.subQuestion}
      <p class="font-Paragraph text-minParaFont">
        {@html questionData.subQuestion}
      </p>
    {/if}
  </div>

  {#each questionData.selectionName as item, i}
    <div class="">
      <Radio
        groupName={String(i) + { item }}
        groupValue={item}
        groupId={String(i) + { item }}
        bind:groupVal={selectedValue}
        onClick={() => {}}
        emoji={iconsFace[i]}
      />
    </div>
  {/each}
</div>

<!-- Next and Back button -->
<div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
  <button
    type="button"
    id="backBtn"
    class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subParaFont rounded-md back-button test {checkBack
      ? 'checked'
      : ''}"
    on:click={() => {
      backButton();
    }}>Back</button
  >
  {#if selectedValue && pageNumber <= 9}
    <button
      type="button"
      id="nextBtn"
      class="md:w-4/12 font-Paragraph text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
        ? 'checked'
        : ''}"
      on:click={() => {
        NextButton();
      }}>Next</button
    >
  {:else if selectedValue && pageNumber == 10}
    <button
      type="button"
      id="nextBtn"
      class="md:w-4/12 font-Paragraph text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect {checkedNext
        ? 'checked'
        : ''}"
      on:click={() => {
        NextButton();
      }}>Get result</button
    >
  {/if}
</div>

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }

  .next-button.checked {
    background-color: rgba(0, 0, 0, 0.05);
    box-shadow: rgba(0, 0, 0, 0.16) 0px 2px 2px;
  }

  .glowEffect {
    width: 220px;
    height: 50px;
    border: none;
    outline: none;
    color: #fff;
    cursor: pointer;
    position: relative;
    z-index: 0;
    border-radius: 10px;
  }

  .glowEffect:before {
    content: "";
    background: linear-gradient(
      45deg,
      #ff0000,
      #ff7300,
      #fffb00,
      #48ff00,
      #00ffd5,
      #002bff,
      #7a00ff,
      #ff00c8,
      #ff0000
    );
    position: absolute;
    top: -2px;
    left: -2px;
    background-size: 400%;
    z-index: -1;
    filter: blur(5px);
    width: calc(100% + 4px);
    height: calc(100% + 4px);
    animation: glowing 20s linear infinite;
    opacity: 1; /* Set the opacity to 1 by default */
    transition: opacity 0.3s ease-in-out;
    border-radius: 10px;
  }

  .glowEffect:active {
    color: #000;
  }

  .glowEffect:active:after {
    background: transparent;
  }

  .glowEffect:after {
    z-index: -1;
    content: "";
    position: absolute;
    width: 100%;
    height: 100%;
    background: #111;
    border: 2px solid #fcb650;
    left: 0;
    top: 0;
    border-radius: 10px;
  }

  @keyframes glowing {
    0% {
      background-position: 0 0;
    }
    50% {
      background-position: 400% 0;
    }
    100% {
      background-position: 0 0;
    }
  }
</style>
