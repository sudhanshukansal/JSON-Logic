<script>
  export let card = [];
</script>

<div class="grid grid-cols-3 gap-y-10 cursor-pointer">
  {#each card as items}
    <div class="w-full p-4 group">
      <!-- Icon and Heading Row -->
      <div class="flex items-start justify-between">
        <!-- Icon on the left -->
        <img src={items.icon} alt="icon" class="w-8 h-8" />

        <!-- Title and Arrow on right -->
        <div class="flex-1 ml-4">
          <div class="flex justify-between items-center">
            <h2 class="font-FourthHead text-miniSubHead text-gray-900 transition ">
              {items.heading}
            </h2>
            <i class="fa-solid fa-angle-right faq-icon transition-transform duration-200 group-hover:rotate-90"></i>
          </div>

          <!-- Subheadings under the title -->
          <ul class="space-y-1 mt-2">
            {#each items.subItems as item (item.label)}
              <li>
                <a
                  href={item.href}
                  class="font-SubPara text-subParaFont hover:underline transition duration-150"
                >
                  {item.label}
                </a>
              </li>
            {/each}
          </ul>
        </div>
      </div>
    </div>
  {/each}
</div>

