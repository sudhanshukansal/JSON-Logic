


<script>
  import { onMount, tick } from "svelte";
  import { banks } from "$lib/data/banks";

  let duplicatedBanks = [];

  onMount(async () => {
    await tick();

    // Reset duplicatedBanks to ensure fresh animation
    duplicatedBanks = [];
    await tick(); // Wait for reactivity to remove old elements

    duplicatedBanks = [...$banks, ...$banks];

    // Restart animation by forcing a reflow
    const logosSlide = document.querySelector(".logos-slide");
    if (logosSlide) {
      logosSlide.style.animation = "none";
      void logosSlide.offsetWidth; // Force reflow
      logosSlide.style.animation = ""; // Restart animation
    }
  });
</script>

<section class="pt-4 overflow-hidden">
  <div class="logos-container bg-white py-2 mx-auto relative">
    <div class="logos-slide flex whitespace-nowrap animate-scroll">
      {#each duplicatedBanks as bank}
        <div class="logo-item flex-shrink-0 mx-12 h-[3rem] grid place-items-center">
          <img
            title={bank.name}
            src={bank.icon}
            alt="companyImg"
           class="h-[2rem] grayscale"
          />
        </div>
      {/each}
    </div>
  </div>
</section>

<style>
  @keyframes scroll {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(-50%);
    }
  }

  .logos-slide {
    display: flex;
    width: max-content;
  }

  .animate-scroll {
    animation: scroll 120s linear infinite;
  }
</style>
