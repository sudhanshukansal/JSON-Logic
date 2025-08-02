
<script lang="ts">
  export let groupVal: string[]; // Selected checkbox values array
  export let groupName: string; // Name for the checkbox group
  export let groupValue: string[]; // Multiple values for checkboxes
  export let groupId: string; // Unique identifier for the checkbox group
  export let onChange = () => {}; // Callback for change event
  export let className = ""; // Custom classes
  export let checkColor = "btnBg"; // Checkbox check color
  export let disabled: boolean = false;

  function handleChange(event: Event) {
    if (disabled) return; // Prevent interaction when disabled

    const checkbox = event.target as HTMLInputElement;
    const value = checkbox.value;

    if (checkbox.checked) {
      // Ensure the value is added only once
      groupVal = [...new Set([...groupVal, value])];
    } else {
      // Remove unchecked value
      groupVal = groupVal.filter((item) => item !== value);
    }

    onChange();
  }
</script>

<div class="grid items-center gap-2">
  {#each groupValue as value}
    <label
      for={value}
      class={`relative flex items-center gap-2 ${className} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <!-- Hidden native checkbox -->
      <input
        type="checkbox"
        id={value}
        name={groupName}
        class="sr-only"
        {value}
        checked={groupVal.includes(value)}
        on:change={handleChange}
        {disabled}
      />

      <!-- Custom checkbox display - it should not toggle when disabled -->
      {#if groupVal.includes(value)}
        <span><i class="fa-solid fa-check-square text-{checkColor}"></i></span>
      {:else}
        <span><i class="fa-regular fa-square border-iconColor"></i></span>
      {/if}

      <span class="ml-2 font-Paragraph text-subParaFont">{value}</span>
    </label>
  {/each}
</div>
