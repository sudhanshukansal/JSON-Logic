<script lang="ts">
  export let options: Array<{label: string, value: string}> = [];
  export let value = '';
  export let placeholder = 'Select an option';
  export let disabled = false;
</script>

<select
  bind:value
  {disabled}
  class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm
    {disabled ? 'bg-gray-100 cursor-not-allowed' : ''}"
  on:change
>
  <option value="" disabled selected={!value}>
    {placeholder}
  </option>
  
  {#each options as option}
    <option value={option.value} selected={value === option.value}>
      {option.label}
    </option>
  {/each}
</select>


