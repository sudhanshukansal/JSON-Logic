<!-- <script>
  import { onMount, createEventDispatcher } from "svelte";

  export let placeholder = "";
  export let pxValue = 2;
  export let plValue = 12;
  export let showOptions = false;
  export let selectedValue = "";
  export let icon = ``;
  export let selectId = "";
  export let classFont = `font-Paragraph text-paraFont pl-[3rem] bg-white rounded py-[0.8rem]`;
  export let optionClass = `font-Paragraph text-paraFont pl-[3rem] bg-white text-black`;
  export let chevronColor = "";
  let inputRef;
  let dropdownRef;
  let rotate = false;
  export let options = [
    "Employed(Government)",
    "Employed(Private)",
    "Self-employed(Professional)",
    "Self-employed(Businessman)",
    "Self-employed(Others)",
    "Unemployed",
    "Pensioner",
    "Home-maker",
  ];
  export function activateOptions() {
    rotate = !rotate;
    showOptions = !showOptions;
  }

  const dispatch = createEventDispatcher();

  // Function to handle selection
  function selectOccupation(occupation) {
    selectedValue = occupation;
    showOptions = false;
    rotate = false;

    dispatch("change", selectedValue);
  }

  export function handleBlur() {
    dispatch("focusout", selectedValue);
  }

  // Function to handle clicks outside of the input or dropdown
  function handleClickOutside(event) {
    if (
      inputRef &&
      !inputRef.contains(event.target) &&
      dropdownRef &&
      !dropdownRef.contains(event.target)
    ) {
      showOptions = false; // Close the dropdown if clicked outside
      rotate = false;
    }
  }

  export function onChange(e) {}
  export function onFocusOut(e) {}

  onMount(() => {
    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  });
</script>

<div class="w-full relative">
  <div class="w-full relative">
    <div class="w-full relative text-black">
      <input
        id={selectId}
        type="text"
        readonly
        on:click={(e) => activateOptions(e)}
        on:change={(e) => onChange(e)}
		on:blur={handleBlur}
        on:focusout={(e) => onFocusOut(e)}
        bind:value={selectedValue}
        class="border-1 peer cursor-pointer block w-full border border-[#0000003A] pr-4 {classFont} text-black outline-none focus:border-btnBg focus:ring-0 w-full"
        bind:this={inputRef}
      />

      <label
        for="occupation"
        class="absolute left-11 top-2 z-10 origin-[0] -translate-y-4 scale-75 transform cursor-text select-none bg-transparent px-2 {classFont} text-gray-500 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-4 peer-focus:scale-75 peer-focus:px-2 peer-focus:text-btnBg"
      >
        {placeholder}</label
      >

      <span class="absolute right-2 top-1/2 transform -translate-y-1/2 text-xl">
        <i
          class={`fa-solid fa-angle-down ${chevronColor} text-sm transition-transform duration-200 ${rotate ? "rotate-180" : ""}`}
        ></i>
      </span>

      {#if icon}
        <div
          class="absolute top-0 left-0 flex h-full w-11 items-center justify-center rounded-l font-FifthHead text-black bg-btnBg"
        >
          <img src={icon} alt="icon" class="h-5 w-5" />
        </div>
      {/if}
    </div>

    {#if showOptions}
      <ul
        class="absolute w-full space-y-2 shadow-md cursor-pointer z-50 top-full mt-1 rounded-b max-h-[40svh] overflow-auto {optionClass}"
        bind:this={dropdownRef}
      >
        {#each options as occupation}
          <li
            class="hover:bg-btnBg border-b border-dividerColor p-{pxValue}"
            on:click={() => selectOccupation(occupation)}
          >
            {occupation}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div> -->

<script>
  import { onMount, createEventDispatcher } from "svelte";
  export let placeholder = "Select an option";
  export let selectId = "";
  export let selectedValue = "";
  export let options = [];
  export let classFont = `font-Paragraph text-paraFont pl-3 bg-white rounded py-2 border border-black`;
  export let optionClass = `font-Paragraph text-paraFont pl-3 bg-white text-black`;
  export let chevronColor = "text-gray-600";
  export let nestedOptions = [];
  export let onChange = () => {};
  export let selectedTitle = "";
  export let disabled = false;
  export let required = false;
  export let ariaLabel = "Dropdown menu";
  export let errorMessage = "";

  let inputRef;
  let dropdownRef;
  let showOptions = false;
  let rotate = false;
  let isMobile = false;
  let focusedOptionIndex = -1;
  let optionRefs = [];

  const dispatch = createEventDispatcher();

  function toggleDropdown() {
    if (disabled) return;
    rotate = !rotate;
    showOptions = !showOptions;
    if (showOptions) {
      focusedOptionIndex = -1; // Reset focus when opening
      setTimeout(() => {
        if (dropdownRef) dropdownRef.focus();
      }, 0);
    }
  }

  function selectOption(option, index) {
    selectedValue = option;
    showOptions = false;
    rotate = false;
    focusedOptionIndex = index;

    if (typeof onChange === "function") {
      onChange(selectedValue);
    }
    dispatch("change", selectedValue);
    inputRef.focus(); // Return focus to input
  }

  function nestedSelectOption(option, index) {
    selectedValue = option.value;
    selectedTitle = option.title;
    showOptions = false;
    rotate = false;
    focusedOptionIndex = index;

    if (typeof onChange === "function") {
      onChange(selectedValue);
    }
    dispatch("change", selectedValue);
    inputRef.focus();
  }

  function handleBlur() {
    dispatch("focusout", selectedValue);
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
      focusedOptionIndex = -1;
    }
  }

  function detectDevice() {
    isMobile = /Mobi|Android/i.test(navigator.userAgent);
  }

  function handleKeyDown(event) {
    if (disabled) return;

    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault();
        if (!showOptions) {
          toggleDropdown();
        } else if (focusedOptionIndex >= 0) {
          if (nestedOptions.length > 0) {
            nestedSelectOption(nestedOptions[focusedOptionIndex], focusedOptionIndex);
          } else if (options.length > 0) {
            if (typeof options[0] === "object" && "heading" in options[0]) {
              // Handle categorized options
              let flatOptions = options.flatMap((cat) => cat.items);
              selectOption(flatOptions[focusedOptionIndex], focusedOptionIndex);
            } else {
              selectOption(options[focusedOptionIndex], focusedOptionIndex);
            }
          }
        }
        break;
      case "ArrowDown":
        event.preventDefault();
        if (!showOptions) {
          toggleDropdown();
        } else {
          let maxIndex =
            nestedOptions.length > 0
              ? nestedOptions.length - 1
              : options[0]?.heading
              ? options.flatMap((cat) => cat.items).length - 1
              : options.length - 1;
          if (focusedOptionIndex < maxIndex) {
            focusedOptionIndex += 1;
            optionRefs[focusedOptionIndex]?.focus();
          }
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!showOptions) {
          toggleDropdown();
        } else if (focusedOptionIndex > 0) {
          focusedOptionIndex -= 1;
          optionRefs[focusedOptionIndex]?.focus();
        }
        break;
      case "Escape":
        event.preventDefault();
        showOptions = false;
        rotate = false;
        focusedOptionIndex = -1;
        inputRef.focus();
        break;
      case "Tab":
        if (showOptions) {
          event.preventDefault();
          showOptions = false;
          rotate = false;
          focusedOptionIndex = -1;
        }
        break;
    }
  }

  onMount(() => {
    detectDevice();
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  });

  $: selectedTitle =
    nestedOptions.find((opt) => opt.value === selectedValue)?.title ||
    options.find((opt) => opt === selectedValue) ||
    placeholder;

  $: optionRefs = [];
</script>

<div class="relative w-full" role="combobox" aria-expanded={showOptions} aria-controls="{selectId}-dropdown">
  {#if !(nestedOptions.length >= 1)}
    <div class="w-full relative text-black">
      <input
        id={selectId}
        type="text"
        readonly
        on:click={toggleDropdown}
        on:keydown={handleKeyDown}
        on:blur={handleBlur}
        bind:value={selectedValue}
        class="cursor-pointer block w-full border rounded-md {classFont} text-black outline-none focus:ring-2 ring-btnBg {disabled ? 'opacity-50 cursor-not-allowed' : ''} {errorMessage ? 'border-red-500' : ''}"
        bind:this={inputRef}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={errorMessage ? "true" : "false"}
        {disabled}
        {required}
      />
      <span class="absolute right-2 top-1/2 transform -translate-y-1/2 text-xl">
        <i
          class={`fa-solid fa-angle-down ${chevronColor} text-sm transition-transform duration-200 ${rotate ? "rotate-180" : ""}`}
        ></i>
      </span>
    </div>
  {:else}
    <div class="w-full relative text-black">
      <input
        id={selectId}
        type="text"
        readonly
        on:click={toggleDropdown}
        on:keydown={handleKeyDown}
        on:blur={handleBlur}
        bind:value={selectedTitle}
        class="cursor-pointer block w-full border rounded-md {classFont} text-black outline-none focus:ring-2 ring-btnBg {disabled ? 'opacity-50 cursor-not-allowed' : ''} {errorMessage ? 'border-red-500' : ''}"
        bind:this={inputRef}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={errorMessage ? "true" : "false"}
        {disabled}
        {required}
      />
      <span class="absolute right-2 top-1/2 transform -translate-y-1/2 text-xl">
        <i
          class={`fa-solid fa-angle-down ${chevronColor} text-sm transition-transform duration-200 ${rotate ? "rotate-180" : ""}`}
        ></i>
      </span>
    </div>
  {/if}

  {#if errorMessage}
    <p class="text-dangerColor text-sm mt-1">{errorMessage}</p>
  {/if}

  {#if showOptions}
    <ul
      id="{selectId}-dropdown"
      class="absolute font-Paragraph text-minParaFont lg:text-paraFont w-full shadow-lg cursor-pointer z-50 top-full mt-1 rounded max-h-[40svh] overflow-auto {optionClass} border border-gray-300 focus:outline-none"
      bind:this={dropdownRef}
      tabindex="-1"
      role="listbox"
      aria-activedescendant={focusedOptionIndex >= 0 ? `${selectId}-option-${focusedOptionIndex}` : undefined}
    >
      <!-- Categorized Options -->
      {#if Array.isArray(options) && options.length > 0 && typeof options[0] === "object" && "heading" in options[0]}
        {#each options as category, catIndex}
          <li class="bg-gray-100 text-gray-700 font-bold px-3 py-2 w-full" role="presentation">
            {category.heading}
          </li>
          {#each category.items as option, index}
            {@const globalIndex = options.slice(0, catIndex).reduce((sum, cat) => sum + cat.items.length, 0) + index}
            <li
              id="{selectId}-option-{globalIndex}"
              class="hover:bg-btnBg hover:text-black border-gray-200 p-3 transition-all ease-in-out duration-200 pl-6 {index < category.items.length - 1 ? 'border-b' : ''} {focusedOptionIndex === globalIndex ? 'bg-btnBg text-black' : ''}"
              on:click={() => selectOption(option, globalIndex)}
              on:keydown={handleKeyDown}
              bind:this={optionRefs[globalIndex]}
              tabindex="0"
              role="option"
              aria-selected={selectedValue === option}
            >
              {option}
            </li>
          {/each}
          {#if catIndex < options.length - 1}
            <li class="border-b border-gray-300" role="presentation"></li>
          {/if}
        {/each}
      <!-- Nested Options -->
      {:else if Array.isArray(nestedOptions) && nestedOptions.length}
        {#each nestedOptions as option, index}
          <li
            id="{selectId}-option-{index}"
            class="hover:bg-btnBg hover:text-black {index < nestedOptions.length - 1 ? 'border-b' : ''} border-gray-200 p-3 transition-all ease-in-out duration-200 {focusedOptionIndex === index ? 'bg-btnBg text-black' : ''}"
            on:click={() => nestedSelectOption(option, index)}
            on:keydown={handleKeyDown}
            bind:this={optionRefs[index]}
            tabindex="0"
            role="option"
            aria-selected={selectedValue === option.value}
          >
            {option.title}
          </li>
        {/each}
      <!-- Simple Options -->
      {:else if Array.isArray(options) && options.length}
        {#each options as option, index}
          <li
            id="{selectId}-option-{index}"
            class="hover:bg-btnBg hover:text-black {index < options.length - 1 ? 'border-b' : ''} border-gray-200 p-3 transition-all ease-in-out duration-200 {focusedOptionIndex === index ? 'bg-btnBg text-black' : ''}"
            on:click={() => selectOption(option, index)}
            on:keydown={handleKeyDown}
            bind:this={optionRefs[index]}
            tabindex="0"
            role="option"
            aria-selected={selectedValue === option}
          >
            {option}
          </li>
        {/each}
      {/if}
    </ul>
  {/if}
</div>

<style>
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  ::-webkit-scrollbar-thumb {
    background: #ffcc00;
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: #555;
  }

  li:focus {
    outline: none;
    background-color: #ffcc00;
    color: black;
  }

  @media (max-width: 640px) {
    ul {
      max-height: 50vh;
      font-size: 1.1rem;
      padding: 0.5rem 0;
    }

    li {
      padding: 0.75rem 1rem;
    }
  }
</style>


