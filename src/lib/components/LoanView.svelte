<script>
  import Button from "./Button.svelte";

  export let contents = {};
</script>

<section
   class="py-[4rem] lg:py-0 lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] w-full border-b border-borderColor"
>
  <div class="flex flex-col gap-[2rem] w-full">
    <div class="flex flex-col gap-2">
      {#if contents.heading}
        <h2 class="font-ThirdHead text-sectionHeading">
          {@html contents.heading}
        </h2>
      {/if}
      {#if contents.para}
        <p class="font-Paragraph text-subPara">{@html contents.para}</p>
      {/if}
    </div>

    <div
     class="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-{contents.xlGridCol} gap-4"
    >
      {#each contents.listItem as list}
        <div class="text-black group py-[3rem] border border-borderColor px-2">
          <div
            class="flex flex-col justify-center items-center h-full gap-[2rem]"
          >
            <div class="bg-grayColor p-3 rounded-full group-hover:bg-btnBg/30">
              <img src={list.icon} alt={list.altName} class="h-[1.5rem]" />
            </div>
            <div class="flex flex-col gap-4">
              <p class="font-FourthHead text-cardHeading text-center">
                {list.title}
              </p>
              <p class="font-SubPara text-subPara text-center">
                {list.desc}
              </p>
            </div>

            <div class="w-[90%] md:w-auto">
              <Button
                btnName={list.btnName}
                link={list.link}
                btnClassStyle={list.btnClass}
              />
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>
</section>
