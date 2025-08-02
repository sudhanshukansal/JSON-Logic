<script>
  
  import { onMount } from "svelte";
  import { slide } from "svelte/transition";
  import SelectNavigator from "$lib/components/SelectNavigator.svelte";

 

  let plannerNumber = 1;

  const Calculators = [
    {
      id: 1,
      label: "Part-Payment Planner",
      link: "/planners/part-payment-planner",
    },
    {
      id: 2,
      label: "Flexible EMI Planner",
      link: "/planners/flexible-emi-planner",
    },
    {
      id: 3,
      label: "Both (Part-Payments & EMI Planners)",
      link: "/planners/both",
    },
    {
      id: 4,
      label: "Budget Planner",
      link: "/planners/budget-planner",
    },
  ];

  function checkScreenWidth() {
    showCalculator = window.innerWidth >= 1024;
  }
  $: {
    if (!selectedCal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }
  onMount(() => {
    checkScreenWidth(); // Check on mount

    window.addEventListener("resize", checkScreenWidth);
    return () => window.removeEventListener("resize", checkScreenWidth);
  });

  let showCalculator = false;
  let selectedCal = "";

  $: showCalculator = selectedCal !== "";
</script>

<section class="bg-white h-screen">
  <div>
    {#if !selectedCal}
      <div
        id="calCover"
        transition:slide={{ duration: 400 }}
        class="md:hidden bg-white flex flex-col pt-[8rem] h-full fixed top-[3.5rem] left-0 w-full z-30"
        style="transform: none;"
      >
        <SelectNavigator
        innerPlaceHolder="Select a Planners"
          bind:selectedValue={selectedCal}
          options={Calculators}
          icon="/icons/badge.svg"
          iconBg = "bg-black"
        />
      </div>
    {/if}
  </div>
  <div>
    {#if selectedCal}
      <div class="md:hidden bg-white flex flex-col left-0 w-full z-30 pt-1">
        <SelectNavigator
        innerPlaceHolder="Select a Planners"
          bind:selectedValue={selectedCal}
          options={Calculators}
          icon="/icons/badge.svg"
            iconBg = "bg-black"
        />
      </div>
    {/if}
  </div>
</section>
