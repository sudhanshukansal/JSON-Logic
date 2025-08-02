<!-- <script>
  export let options = [];
  export let bindValue; // for binding the value to an external store or variable
</script>

<ul class="flex flex-col font-Paragraph text-minParaFont divide-y">
  {#each options as { label, value }}
    <li class="pt-2">
      <button
        class="w-full text-left px-2 py-1 rounded-md cursor-pointer transition-colors duration-200"
        class:bg-black={bindValue === value}
        class:text-white={bindValue === value}
        on:click={() => (bindValue = value)}
        on:keydown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            bindValue = value;
          }
        }}
        role="radio"
        aria-checked={bindValue === value}
      >
        {label}
      </button>
    </li>
  {/each}
</ul> -->

<script>
  import { createEventDispatcher } from "svelte";

  export let options = [];
  export let value;

  const dispatch = createEventDispatcher();

  const handleSelect = (selectedValue) => {
    value = selectedValue;
    dispatch("select", selectedValue);
  };
</script>

<ul class="flex flex-col font-Paragraph text-minParaFont divide-y">
  {#each options as { label, value: optionValue }}
    <li class="py-2">
      <button
        class="w-full text-left px-2 py-1 rounded-md cursor-pointer transition-colors duration-200"
        class:bg-black={value === optionValue}
        class:text-white={value === optionValue}
        on:click={() => handleSelect(optionValue)}
        on:keydown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleSelect(optionValue);
          }
        }}
        role="radio"
        aria-checked={value === optionValue}
      >
        {label}
      </button>
    </li>
  {/each}
</ul>
