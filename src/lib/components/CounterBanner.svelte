<script>
  import { onMount } from "svelte";
  import { gsap } from "gsap";
  import { page } from "$app/state";

  let applications = 0;
  let cities = 0;
  let loan = 0;
  let lender = 0;
  let counterData = null;

  async function fetchCounters() {
    try {
      let data = page.data.counterData;
      if (data) {
        data = JSON.parse(data)?.[0] || {};
      } else {
        const res = await fetch("/api/updateCounters");
        if (!res.ok) {
          throw new Error("Failed to fetch counters");
        }
        data = await res.json();
      }

      counterData = data;

      // console.log(counterData, "Counter Data Fetched");

      // Animate counters in a timeline
      const tl = gsap.timeline();
      tl.to(
        { count: applications },
        {
          count: counterData.applications || 2300,
          duration: 1,
          ease: "power1.out",
          onUpdate: function () {
            applications = Math.round(this.targets()[0].count);
          },
        }
      )
        .to(
          { count: cities },
          {
            count: counterData.cities || 80,
            duration: 1,
            ease: "power1.out",
            onUpdate: function () {
              cities = Math.round(this.targets()[0].count);
            },
          },
          "-=0.8"
        )
        .to(
          { count: loan },
          {
            count: counterData.loan || 675,
            duration: 1,
            ease: "power1.out",
            onUpdate: function () {
              loan = Math.round(this.targets()[0].count);
            },
          },
          "-=0.8"
        )
        .to(
          { count: lender },
          {
            count: 100 || 100,
            duration: 1,
            ease: "power1.out",
            onUpdate: function () {
              lender = Math.round(this.targets()[0].count);
            },
          },
          "-=0.8"
        );
    } catch (err) {
      console.error(err.message);
      counterData = { applications: 2300, cities: 80, loan: 675, lender: 100 };
      // Trigger animation with fallback values
      gsap.to(
        { count: applications },
        {
          count: counterData.applications,
          duration: 1,
          ease: "power1.out",
          onUpdate: function () {
            applications = Math.round(this.targets()[0].count);
          },
        }
      );
      // Repeat for other counters
    }
  }

  onMount(() => {
    fetchCounters();
  });
</script>

{#if !counterData}
  <div
    class="flex justify-start items-start gap-[1rem] md:gap-[3rem] md:w-[80%]"
  >
    <div class="animate-pulse h-6 w-20 bg-gray-200"></div>
    <div class="animate-pulse h-6 w-20 bg-gray-200"></div>
    <div class="animate-pulse h-6 w-20 bg-gray-200"></div>
    <div class="animate-pulse h-6 w-20 bg-gray-200"></div>
  </div>
{:else}
  <div
    id="counter-container"
    class="flex justify-start items-start gap-[1rem] md:gap-[3rem] md:w-[80%]"
  >
    <div class="flex flex-col gap-1">
      <p class="font-ThirdHead text-subParaFont md:text-minSubHead">
        {applications}<span><sup class="text-black">+</sup></span>
      </p>
      <p class="font-SubPara text-minParaFont">Applications</p>
    </div>

    <div class="flex flex-col gap-1">
      <p class="font-ThirdHead text-subParaFont md:text-minSubHead">
        {cities}<span><sup class="text-black">+</sup></span>
      </p>
      <p class="font-SubPara text-minParaFont">Cities</p>
    </div>

    <div class="flex flex-col gap-1">
      <p class="font-ThirdHead text-subParaFont md:text-minSubHead">
        {Math.round(loan)}Cr
        <span><sup class="text-black">+</sup></span>
      </p>
      <p class="font-SubPara text-minParaFont">Disbursed</p>
    </div>

    <div class="flex flex-col gap-1">
      <p class="font-ThirdHead text-subParaFont md:text-minSubHead">
        {lender}<span><sup class="text-black">+</sup></span>
      </p>
      <p class="font-SubPara text-minParaFont">Lender's</p>
    </div>
  </div>
{/if}
