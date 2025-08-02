<!-- <script>
  import { goto } from "$app/navigation";
  import Anchor from "$lib/components/Anchor.svelte";
  import SecondPageLayout from "$lib/components/SecondPageLayout.svelte";
  import { blogs } from "$lib/data/allBlogs";
  import { blogCategories } from "$lib/data/blogCategory";

  let budgetCategory = blogCategories[0];
  let budgetBlogs = blogs.budget;

  function handleClick(slug) {
    goto(`/knowledge/budget/${slug}`);
  }
</script>

<SecondPageLayout
  pageData={{
    coverImage: budgetCategory.image,
    coverAlt: "hero-cover",
    classStyle: "object-cover xl:h-[90svh] 3xl:max-h-[60svh]",
    heading: "Budget blogs",
    sourceName: "undefined",
    originalSource: "",
  }}
>
  <div
    class="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[2rem] 3xl:gap-[3rem] py-[4rem] lg:py-0 lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] w-full"
  >
    {#each budgetBlogs as type}
      <div
        class="flex flex-col gap-4 rounded group overflow-hidden bg-darkColor shadow-[10px_10px_10px_rgba(0,0,0,0.15)]"
      >
        <div>
          <img
            src={type.coverImage}
            alt={type.coverAlt}
            class="w-full h-[10rem] 3xl:h-[15rem] max-h-[25rem] object-top object-cover aspect-square transition-transform duration-100 ease-in group-hover:scale-105"
          />
        </div>
        <div class="flex flex-col gap-4 px-4 pb-4">
          <h3 class="font-FourthHead text-miniSubHead text-white">
            {@html type.title}
          </h3>

          <div>
            <button
              type="button"
              on:click={() => handleClick(type.slug)}
              class={type.coverImage ? "text-linkColor" : "text-dangerColor"}
              >Know more</button
            >
           
          </div>
        </div>
      </div>
    {/each}
  </div>
</SecondPageLayout> -->
