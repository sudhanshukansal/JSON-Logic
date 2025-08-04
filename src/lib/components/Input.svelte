<script lang="ts">
  export let type = 'text';
  export let value = '';
  export let placeholder = '';
  export let prefix = '';
  export let suffix = '';
  export let disabled = false;
  export let readonly = false;
</script>

<div class="relative">
  {#if prefix}
    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <span class="text-gray-500 sm:text-sm">{prefix}</span>
    </div>
  {/if}
  
  <input
    {type}
    {value}
    {placeholder}
    {disabled}
    {readonly}
    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm
      {prefix ? 'pl-8' : 'pl-3'}
      {suffix ? 'pr-8' : 'pr-3'}
      {disabled ? 'bg-gray-100 cursor-not-allowed' : ''}"
    on:input
    on:change
    on:blur
    on:focus
  />
  
  {#if suffix}
    <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
      <span class="text-gray-500 sm:text-sm">{suffix}</span>
    </div>
  {/if}
</div> 