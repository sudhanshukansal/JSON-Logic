<script>
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";

  let originalOffsetTop = 0;
  let closeNavOffset = 0;
  let isFixed = false;
  export let closeNavPosition = "";
  export let calculators = [];
  export let activeId;
  export let loader = false;
  export let mdGridCols = `md:grid-cols-5`;
  export let moneyMapBool =  false;   // this is only for a money-map 

  const topHandleScroll = () => {
    if (window.innerWidth >= 768) {
      const scrollPosition = window.scrollY; // Get the current scroll position
      if (
        scrollPosition >= originalOffsetTop &&
        scrollPosition < closeNavOffset
      ) {
        isFixed = true; // Fix the navbar when it touches the top
       
      } else {
        isFixed = false; // Restore the navbar to its original position
      }
    }
  };

  onMount(() => {
    const calcNav = document.getElementById("stickyNav");
    const closeNav = document.getElementById(closeNavPosition);

    if (calcNav) {
      const navbarRect = calcNav.getBoundingClientRect();
      originalOffsetTop = navbarRect.top + window.scrollY;

      if (closeNav) {
        const closeNavRect = closeNav.getBoundingClientRect();
        closeNavOffset = closeNavRect.top + window.scrollY;
      } else {
        closeNavOffset = Number.MAX_VALUE; // Prevents sticky nav from disappearing
      }

      window.addEventListener("scroll", topHandleScroll);
    }

    return () => {
      window.removeEventListener("scroll", topHandleScroll);
    };
  });

  // const navigateTo = (id, link) => {
  //   loader = true;
  //   activeId = id;
  //   goto(link);
  // };

  const navigateTo = (id, link) => {
    loader = true;
    activeId = id;
    goto(link).then(() => {
      setTimeout(() => {
        const calcNav = document.getElementById("stickyNav");
        const closeNav = document.getElementById(closeNavPosition);



        if (calcNav) {
          originalOffsetTop =
            calcNav.getBoundingClientRect().top + window.scrollY;
        }
        if (closeNav) {
          closeNavOffset =
            closeNav.getBoundingClientRect().top + window.scrollY;
            
        } else {
          closeNavOffset = Number.MAX_VALUE;
        }
      }, 100); // Small delay to ensure DOM updates
    });
  };
</script>

<div
  id="stickyNav"
  class="{isFixed
    ? 'fixed top-0 shadow-md bg-white pb-2 z-50'
    : ' '} hidden w-full md:grid grid-cols-1 sm:grid-cols-2 {mdGridCols}"
>
  {#each calculators as calculator}
    <button
      class={`col-span-1 grid items-center justify-center  p-1 lg:p-[1rem]
                ${activeId === calculator.id ? "bg-black text-white" : "border border-darkColor"}`}
      on:click={() => navigateTo(calculator.id, calculator.link)}
      aria-label={`Navigate to ${calculator.label}`}
    >
      <p class="font-FifthHead text-subParaFont">
        {calculator.label}
      </p>
    </button>
  {/each}
</div>

<!-- This is a Shadow sticky -->
{#if moneyMapBool}
<div
class={`${
  isFixed
    ? "py-[4.5rem] lg:py-[5rem] xl:py-[4.5rem]  text-center font-FourthHead text-subParaFont lg:px-[.5rem] xl:px-[2rem]   "
    : " "
} `}
></div>
{:else}
<div
  class={`${
    isFixed
      ? "py-12 xl:py-10  text-center font-FourthHead text-subParaFont lg:px-[.5rem] xl:px-[2rem]   "
      : " "
  } `}
></div>
{/if}


<style>
  @media (min-width: 1401px) and (max-width: 2560px) {
    #stickyNav {
      width: 1360px;
    }
  }
  @media (min-width: 2560px) and (max-width: 3860px) {
    #stickyNav {
      width: 2000px;
    }
  }
  @media (min-width: 3861px) {
    #stickyNav {
      width: 3000px;
    }
  }

  @media (min-width: 1024px) and (max-width: 1400px) {
    /* #stickyNav {
      width: 95%;
    } */
    .fixed{
      width: 95vw;
     }
  }
</style>