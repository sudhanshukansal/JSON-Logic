<script lang="ts">
  import InputField from "./InputField.svelte";
  import Modal from "./Modal.svelte";
  export let options = []; // List of all banks
  export let selectedOptions = []; // List of selected banks
  export let titleAvailable = "Available Banks";
  export let titleSelected = "Selected Banks";
  export let valueKey = "id"; // Unique key
  export let labelKey = "name"; // Label key
  export let excludeOptions = ["Select bank name", "Select option"];
  export let disabled = false;
  export let onChangeHandler = (event = null) => {};
  let showModal = false;
  let dialogBox;

  function handleClick(event) {
    event.preventDefault();
    showModal = false;
    enableScroll();
  }

  function enableScroll() {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }

  let search = "";

  // Get label for display
  function getLabel(option) {
    return typeof option === "object" ? option[labelKey] || "Unknown" : option;
  }

  // Get unique value
  function getValue(option) {
    return typeof option === "object"
      ? option[valueKey] || option[labelKey]
      : option;
  }

  // Toggle selection logic
  function toggleSelection(option) {
    const value = getValue(option);
    const index = selectedOptions.findIndex((o) => getValue(o) === value);

    if (index !== -1) {
      // If already selected, remove from selected options
      selectedOptions = selectedOptions.filter((o) => getValue(o) !== value);
    } else {
      // Otherwise, add to selected options
      selectedOptions = [...selectedOptions, option];
    }
  }

  function unselectAll() {
    selectedOptions = [];
    showModal = false;
    enableScroll();
  }

  $: availableOptions = options
    .filter((option) => !excludeOptions.includes(getLabel(option))) // Exclude unwanted
    .filter(
      (option) => !selectedOptions.some((o) => getValue(o) === getValue(option))
    ) // Remove selected
    .filter((option) =>
      getLabel(option).toLowerCase().includes(search.toLowerCase())
    );
</script>

<div class="flex flex-col gap-4 font-Paragraph text-subParaFont">
  <InputField
    inputType="text"
    name="bankLists"
    bind:bindValue={search}
    on:change={(event) => onChangeHandler(event)}
    label="Choose banks"
    iconSrc="/icons/FD.svg"
    altIcon="user-icon"
    {disabled}
  />

  {#if !disabled}
    <div class="grid gap-4 grid-cols-2">
      <!-- Available Banks -->
      <div class="border h-60 overflow-y-auto relative">
        <h2
          class="text-center bg-darkColor text-white font-Paragraph text-navFont py-2 sticky top-0"
        >
          {titleAvailable}
        </h2>
        <ul class="pt-2">
          {#each availableOptions as option (getValue(option))}
            <li class="">
              <button
                type="button"
                on:click={() => toggleSelection(option)}
                class="w-full flex items-center gap-2 p-2 cursor-pointer hover:bg-gray-100"
              >
                <input
                  type="checkbox"
                  checked={selectedOptions.some(
                    (o) => getValue(o) === getValue(option)
                  )}
                  on:change={() => toggleSelection(option)}
                  class="cursor-pointer"
                  on:click|stopPropagation
                />
                {getLabel(option)}
              </button>
            </li>
          {/each}
        </ul>
      </div>

      <!-- Selected Banks -->
      <div class="border h-60 overflow-y-auto relative">
        <div
          class="flex w-full bg-darkColor text-white mx-auto justify-center sticky top-0 py-2 items-center"
        >
          <h2 class="text-center font-Paragraph text-navFont">
            {titleSelected} ({selectedOptions.length})
          </h2>
          <button
            type="button"
            on:click={() => (showModal = true)}
            class="absolute right-2 hover:text-dangerColor py-2"
          >
            Unselect All
          </button>
        </div>
        <ul class="pt-2">
          {#each selectedOptions as option (getValue(option))}
            <li
              on:click={() => toggleSelection(option)}
              class="cursor-pointer p-2 hover:bg-gray-100 rounded-md"
            >
              <label class="flex items-center gap-2 w-full cursor-pointer">
                <input
                  type="checkbox"
                  checked
                  on:change={() => toggleSelection(option)}
                  class="cursor-pointer"
                  on:click|stopPropagation
                />
                {getLabel(option)}
              </label>
            </li>
          {/each}
        </ul>
      </div>
    </div>
  {/if}
</div>

{#if showModal}
  <Modal bind:showModal bind:dialog={dialogBox}>
    <div class="flex flex-col gap-6 w-full">
      <!-- Modal Header -->
      <h2
        class="text-paraFont md:text-minSubHead font-FourthHead text-gray-800"
      >
        Are you sure you want to delete the list?
      </h2>

      <!-- Modal Body -->
      <p
        class="font-Paragraph text-minParaFont md:text-subParaFont text-gray-600"
      >
        If you are accept then you've been loss all your selected bank list.
      </p>

      <!-- Modal Actions -->
      <div class="flex justify-end items-center gap-4 mt-4">
        <button
          type="button"
          class="w-full rounded-full border px-[1rem] py-2 md:px-[2rem] md:py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto bg-btnBg text-black"
          on:click={unselectAll}>Yes</button
        >

        <button
          type="button"
          class="w-full rounded-full border px-[1rem] py-2 md:px-[2rem] md:py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto border-iconColor text-black"
          on:click={handleClick}>No</button
        >
      </div>
    </div>
  </Modal>
{/if}

<style>
  input[type="checkbox"] {
    margin-right: 8px;
  }
  /* Vertical scrollbar */
  ::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }

  /* Track */
  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  /* Handle */
  ::-webkit-scrollbar-thumb {
    background: #fcb650;
  }

  /* Handle on hover */
  ::-webkit-scrollbar-thumb:hover {
    background: #555;
  }
</style>
