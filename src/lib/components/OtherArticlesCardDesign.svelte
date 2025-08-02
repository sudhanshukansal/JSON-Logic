<script>
  export let article = {};
</script>

<section>
  <div class="flex flex-col gap-[1rem] py-[2rem]">
    <h2
      class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont"
    >
      Other articles you may be interested in
    </h2>
    <div
      class="grid gap-[2rem] md:grid-cols-2 lg:gap-[3rem] lg:py-[2rem] xl:grid-cols-3"
    >
      {#each article as side, index}
        <a
          href={side.link}
          class="flex border border-dividerColor shadow-sm gap-2 hover:shadow-xl"
        >
          <div>
            <img
              src={side.otherArticleImg}
              alt={side.altName}
              class="aspect-square h-[6rem] object-cover"
            />
          </div>
          <div class="text-center content-center font-FifthHead">
            <h2>{side.title}</h2>
          </div>
        </a>
      {/each}
    </div>
  </div>
</section>
