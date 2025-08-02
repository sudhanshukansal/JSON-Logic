<script lang="ts">
  export let icon;
  export let title: string;
  export let description: string;
  export let link: string;
  //   export
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<a
  href={link}
  class="bg-white text-black rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex justify-center flex-col items-center gap-2 p-2 min-h-[6rem]"
>
  <div class="w-10 h-10 flex items-center justify-center">
    <svelte:component this={icon} class="w-6 h-6 text-black" />
  </div>
  <h3 class="font-Paragraph text-leastPara text-center">{title}</h3>
  <!-- <p class="text-leastPara font-Paragraph">{description}</p> -->
</a>
