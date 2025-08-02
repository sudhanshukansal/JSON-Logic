<script lang="ts">
  export let onChange = () => {};

  export let minValue = 19;
  export let maxAge = 80;

  export let ageValue = 0;
  let AgeArray: number[] = [];

  // Populate the AgeArray reactively
  $: AgeArray = Array.from(
    { length: maxAge - minValue + 1 },
    (_, i) => minValue + i
  );

</script>


<div class="relative w-full mx-auto">
  <!-- Container for icon and select -->
  <div class="relative flex items-center w-full">
    <!-- Icon -->
    <div
      class="absolute left-0 flex items-center justify-center w-10 h-full bg-gray-800 text-white rounded-l-md border-r border-gray-700"
    >
      <i class="fa-solid fa-calendar-days"></i>
    </div>
    <!-- Select Dropdown -->
    <select
      class="w-full pl-12 pr-4 py-2 md:py-3 bg-white border border-black rounded-md text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-btnBg appearance-none cursor-pointer"
      bind:value={ageValue}
      on:change={onChange}
      aria-label="Select age"
    >
      <option value={0} disabled>Select Age</option>
      {#each AgeArray as age}
        <option value={age}>{age} years</option>
      {/each}
    </select>
    <!-- Custom Dropdown Arrow -->
    <div
      class="absolute right-3 pointer-events-none flex items-center justify-center"
    >
      <svg
        class="w-4 h-4 text-gray-500"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 9l-7 7-7-7"
        ></path>
      </svg>
    </div>
  </div>
</div>

<style>
  /* Remove default browser styles for select */
  select {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
  }

  /* Optional: Add hover effect for better UX */
  select:hover {
    background-color: #f9fafb;
  }
</style>
