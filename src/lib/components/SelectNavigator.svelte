<script>
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";

  export let placeholder = "";
  export let pxValue = 2;
  export let plValue = 12;
  export let showOptions = false;
  export let selectedValue = "";
  export let icon = ``;
  export let options = [];
  export let iconBg = `bg-btnBg`;
  export let inputClass = `bg-btnBg`
  export let arrowClass = `bg-btnBg`;
  export let innerPlaceHolder=""

  let inputRef;
  let dropdownRef;
  let rotate = false;

  function activateOptions() {
    rotate = !rotate;
    showOptions = !showOptions;
  }

  function selectOption(option) {
    selectedValue = option.label;
    showOptions = false;
    rotate = false;

    if (option.link) {
      setTimeout(() => {
        goto(option.link);
      }, 300);
    }
  }

  function handleClickOutside(event) {
    if (
      inputRef &&
      !inputRef.contains(event.target) &&
      dropdownRef &&
      !dropdownRef.contains(event.target)
    ) {
      showOptions = false;
      rotate = false;
    }
  }

  onMount(() => {
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  });
</script>

<div class="w-full">
  <div class="w-full relative">
    <div class="w-full relative text-black">
      <input
      id="inputId"
        type="text"
        placeholder={innerPlaceHolder}
        readonly
        on:click={activateOptions}
        bind:value={selectedValue}
        class="placeholder-black placeholder:font-Paragraph border-1 peer block w-full border border-[#0000003A] {inputClass}  text-black py-[0.8rem] pl-[3rem] pr-4 font-FifthHead text-paraFont outline-none focus:border-btnBg focus:ring-0 cursor-pointer"
        bind:this={inputRef}
      />

      {#if placeholder}
        
        <label
        for="inputId"
          class="absolute left-11 top-2 z-10 origin-[0] -translate-y-4 scale-75 transform cursor-text select-none bg-btnBg px-2 font-Paragraph text-paraFont text-black duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-4 peer-focus:scale-75 peer-focus:px-2 border-y border-r border-btnBg"
        >
          {placeholder}
        </label>
      {/if}

      <!-- svelte-ignore a11y-click-events-have-key-events -->
      <!-- svelte-ignore a11y-no-static-element-interactions -->
      <span
        class="absolute right-0 top-1/2 transform -translate-y-1/2 text-xl {arrowClass} border-[#0000003A] border-y border-r border-l outline-none h-full px-2 flex justify-center items-center peer-focus:border-btnBg"
        on:click={(event) => {
          event.stopPropagation();
          activateOptions();
        }}
      >
        <i
          class={`fa-solid fa-angle-down text-sm transition-transform duration-200 ${rotate ? "rotate-180" : ""}`}
        ></i>
      </span>

      <div
        class="absolute top-0 left-0 flex h-full w-11 items-center justify-center font-FifthHead text-black {iconBg}"
      >
        <img src={icon} alt="icon" class="h-5 w-5" />
      </div>
    </div>

    {#if showOptions}
      <ul
        class="absolute w-full bg-black text-white shadow-md cursor-pointer z-50 top-full mt-1 rounded-b max-h-[40svh] overflow-auto font-Paragraph text-minParaFont md:text-paraFont"
        bind:this={dropdownRef}
      >
        {#each options as option}
          <li
            class="hover:bg-btnBg border-b border-iconColor p-{pxValue} p-4"
            on:click={() => selectOption(option)}
          >
            {option.label}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>

<style>
  ::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }
  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }
  ::-webkit-scrollbar-thumb {
    background: #fcb650;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: #555;
  }
</style>
