<script lang="ts">
  export let groupVal: string = ""; // Single value
  export let groupName: string = "";
  export let value: string = "Yes"; // What to set when checked
  export let labelText: string = "I agree";
  export let onChange = () => {};
  export let className = "";
  export let checkColor = "btnBg";
  export let disabled: boolean = false;

  function handleChange(event: Event) {
    if (disabled) return;

    const checkbox = event.target as HTMLInputElement;
    groupVal = checkbox.checked ? value : "";

    onChange();
  }
</script>

<label
  for={groupName}
  class={`relative flex items-center gap-2 ${className} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
>
  <input
    type="checkbox"
    id={groupName}
    name={groupName}
    class="sr-only"
    {value}
    checked={groupVal === value}
    on:change={handleChange}
    {disabled}
  />

  {#if groupVal === value}
    <span><i class="fa-solid fa-check-square text-{checkColor}"></i></span>
  {:else}
    <span><i class="fa-regular fa-square border-iconColor"></i></span>
  {/if}

  <span class="ml-2 font-Paragraph text-subParaFont">{labelText}</span>
</label>
