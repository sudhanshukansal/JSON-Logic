<!-- <script lang="ts">
  export let groupVal: string = "";
  export let groupName: string;
  export let groupValue: string;
  export let showValue: string = ""; // optional fallback

  export let groupId: string;
  export let emoji: string = "";
  export let onClick = () => {};
  export let onChange = () => {};
  export let className = "";

  function handleClick(event) {
    if (!groupVal || groupVal !== groupValue) {
      onClick(event);
    }
  }

  
</script>

<div class="flex w-full items-center">
  <label
    for={groupId}
    class={`relative cursor-pointer font-Paragraph text-para flex border px-4 w-full py-[0.8rem] rounded-md border-iconColor items-center ${className}`}
  >
    <input
      type="radio"
      id={groupId}
      name={groupName}
      class="sr-only"
      bind:group={groupVal}
      value={groupValue}
      on:click={handleClick}
      on:change={onChange}
    />

    {#if groupVal === groupValue}
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center">
          <i class="fa-solid fa-circle-check"></i>
          <span class="ml-2">{@html showValue || groupValue}</span>
        </div>
        {#if emoji}
          <i class="{emoji} text-xl text-white"></i>
        {/if}
      </div>
    {:else}
      <div class="flex items-center">
        <i class="fa-regular fa-circle border-iconColor"></i>
        <span class="ml-2">{@html showValue || groupValue}</span>
      </div>
    {/if}
  </label>
</div>

<style>
  label:has(input:checked) {
    background-color: black;
    color: white;
    border: 2px solid #fcb650;
  }
</style> -->


<script lang="ts">
  export let groupVal: string = "";
  export let groupName: string;
  export let groupValue: string;
  export let showValue: string = ""; // optional fallback

  export let customLabel: string = ""; // NEW — display label instead of groupValue if provided

  export let groupId: string;
  export let emoji: string = "";
  export let onClick = () => {};
  export let onChange = () => {};
  export let className = "";

  function handleClick(event) {
    if (!groupVal || groupVal !== groupValue) {
      onClick(event);
    }
  }

  $: renderLabel = customLabel || showValue || groupValue;
</script>

<div class="flex w-full items-center">
  <label
    for={groupId}
    class={`relative cursor-pointer font-Paragraph text-para flex border px-4 w-full py-[0.8rem] rounded-md border-iconColor items-center ${className}`}
  >
    <input
      type="radio"
      id={groupId}
      name={groupName}
      class="sr-only"
      bind:group={groupVal}
      value={groupValue}
      on:click={handleClick}
      on:change={onChange}
    />

    {#if groupVal === groupValue}
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center">
          <i class="fa-solid fa-circle-check"></i>
          <span class="ml-2">{@html renderLabel}</span>
        </div>
        {#if emoji}
          <i class="{emoji} text-xl text-white"></i>
        {/if}
      </div>
    {:else}
      <div class="flex items-center">
        <i class="fa-regular fa-circle border-iconColor"></i>
        <span class="ml-2">{@html renderLabel}</span>
      </div>
    {/if}
  </label>
</div>

<style>
  label:has(input:checked) {
    background-color: black;
    color: white;
    border: 2px solid #fcb650;
  }
</style>
