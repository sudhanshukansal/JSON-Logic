<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  export let value = '';
  export let placeholder = '';
  export let min: number | undefined = undefined;
  export let max: number | undefined = undefined;
  export let suffix = '';
  export let disabled = false;
  
  const dispatch = createEventDispatcher();
  
  function handleChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const newValue = target.value;
    
    // Validate min/max
    if (min !== undefined && Number(newValue) < min) {
      return;
    }
    if (max !== undefined && Number(newValue) > max) {
      return;
    }
    
    dispatch('change', newValue);
  }
</script>

<div class="relative">
  <input
    type="number"
    {value}
    {placeholder}
    {min}
    {max}
    {disabled}
    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm
      {suffix ? 'pr-8' : 'pr-3'}
      {disabled ? 'bg-gray-100 cursor-not-allowed' : ''}"
    on:input={handleChange}
  />
  
  {#if suffix}
    <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
      <span class="text-gray-500 sm:text-sm">{suffix}</span>
    </div>
  {/if}
</div> 