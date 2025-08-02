<script>
  export let icon = "";
  export let altName = "";
  export let title = "";
  export let paragraph = "";
  export let subPara = "";
  export let onClick;
  export let linkName = "";
</script>

<div class="flex flex-col border">
  <div>
    {#if icon}
      <img
        src={icon}
        alt={altName}
        class="w-full h-[25svh] object-cover aspect-square"
      />
    {:else}
      <img
        src="images/family.jpg"
        alt={altName}
        class="w-full h-[25svh] object-cover aspect-square"
      />
    {/if}
  </div>
  <div class="flex flex-col gap-4 justify-between p-[1rem] h-full">
    <div class="flex flex-col gap-4">
      <h2 class="font-FourthHead text-miniSubHead">{title}</h2>
      <p class="font-SubPara text-subParaFont">{paragraph}</p>
      <p class="font-SubPara text-subParaFont">{subPara}</p>
    </div>
    <div>
        <a on:click={onClick} class="text-linkColor hover:underline cursor-pointer font-Paragraph text-subParaFont hover:opacity-90">{linkName}</a>
    </div>
  </div>
</div>
