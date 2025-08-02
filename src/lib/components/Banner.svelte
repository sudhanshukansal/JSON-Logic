<script lang="ts">
  import { onMount, tick } from "svelte";
  import { goto } from "$app/navigation";

  const dummyData = [
    {
      title: "⚖️ Supreme Court's Latest Judgment on Property Ownership 🏛️ ",
      btnName: "Instantly Verify Your Status",
      link: "/assessment",
    }
  ];

  interface DummyData {
    title: string;
    btnName: string;
    link: string;
  }

  // Initialize with one copy to ensure immediate rendering
  let duplicatesDummyData: DummyData[] = [...dummyData];

  onMount(async () => {
    await tick();
    // Use three copies for seamless looping
    duplicatesDummyData = [...dummyData, ...dummyData, ...dummyData];
  });
</script>

<div class="mx-auto relative py-2 overflow-hidden w-full text-white">
  {#if duplicatesDummyData.length === 0}
    <p class="text-dangerColor">No data to display. Check dummyData.</p>
  {:else}
    <div class="logos-slide inline-flex whitespace-nowrap animate-scroll ">
      {#each duplicatesDummyData as data, i}
        <div class="logo-item flex-shrink-0 mx-4 " key={i}>
          <div class="flex gap-2 items-center">
            <p class="font-Paragraph text-para">{data.title}</p>
            <button
              class="border rounded-full border-btnBg px-4 py-2 font-Paragraph text-leastPara"
              on:click={() => goto(data.link)}
            >
              {data.btnName}
            </button>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  :root {
    --scroll-duration: 15s; /* Adjustable speed */
  }

  @keyframes scroll {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(-33.33%); /* For 3x duplication */
    }
  }

  .logos-slide {
    display: inline-flex;
    width: max-content;
    will-change: transform; /* Optimize animation */
  }

  .animate-scroll {
    animation: scroll var(--scroll-duration) linear infinite;
  }

  .animate-scroll:hover {
    animation-play-state: paused;
  }

  /* .logo-item {
    min-width: 200px; 
  } */
</style>
