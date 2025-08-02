<script>
  export let options = []; // List of options to select from
  export let placeholder = ""; // Placeholder text
  export let disabled = false; // If the dropdown should be disabled
  export let icon = ""; // Icon to display in the dropdown

  let selectedValues = []; // Selected options
  let showOptions = false;

  // Toggle the visibility of the dropdown
  const toggleDropdown = () => {
    showOptions = !showOptions;
  };

  // Handle option selection
  const toggleOption = (option) => {
    if (selectedValues.includes(option)) {
      selectedValues = selectedValues.filter((item) => item !== option);
    } else {
      selectedValues = [...selectedValues, option];
    }
  };

  // Check if an option is selected
  const isSelected = (option) => selectedValues.includes(option);

  // Computed value to display selected options as a comma-separated string
  $: selectedValuesString = selectedValues.join(", ");
</script>

<div class="relative w-full">
  <div class="w-full relative text-black">
    <!-- The input will display a comma-separated list of selected values -->
    <input
      id="selectId"
      type="text"
      readonly
      on:click={toggleDropdown}
      on:blur={() => (showOptions = false)}
      bind:value={selectedValuesString}
      class={`border-1 peer block w-full border py-[0.6rem] pl-[3rem] pr-4 font-Paragraph text-minParaFont md:text-paraFont text-black outline-none focus:border-btnBg focus:ring-0 ${
        disabled
          ? "cursor-not-allowed bg-gray-100"
          : "cursor-pointer border-[#0000003A] bg-white"
      }`}
      {disabled}
    />
    <label
      for="selectId"
      class="absolute left-11 top-2 z-10 origin-[0] -translate-y-4 scale-75 transform cursor-text select-none px-2 font-Paragraph text-paraFont"
    >
      {placeholder}
    </label>

    <span class="absolute right-2 top-1/2 transform -translate-y-1/2 text-xl">
      <i
        class={`fa-solid fa-angle-down text-sm transition-transform duration-200`}
      ></i>
    </span>
  </div>

  {#if showOptions}
    <ul
      class="absolute w-full bg-white text-black shadow-md cursor-pointer z-50 top-full rounded-b max-h-[40svh] overflow-auto font-Paragraph text-minParaFont md:text-paraFont"
    >
      {#each options as option, index}
        <li
          class="py-2 px-4 {isSelected(option)
            ? 'bg-black text-white'
            : ''} border-b"
          role="option"
          tabindex="0"
          aria-selected={isSelected(option)}
          on:click={() => toggleOption(option)}
          on:keydown={(event) => event.key === "Enter" && toggleOption(option)}
        >
          {option}
        </li>
      {/each}
    </ul>
  {/if}
</div>
