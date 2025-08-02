<script>
  export let supportHeading = "";
  // export let supportpara;s
  export let colSpan = 1;
  export let colSpanText = 2;
</script>

<section class="grid lg:grid-cols-3 gap-[2rem] items-start pt-[4rem] pb-[8rem] ">
  <div class="lg:col-span-{colSpan} grid gap-4">
    {#if supportHeading}
      <p
        class="font-ThirdHead text-mobSubHead md:text-start md:text-miniHeadFont lg:text-minHeadFont"
      >
        {supportHeading}
      </p>
    {/if}
    <slot name="para" />
  </div>

  <div
    class="lg:col-span-{colSpanText} grid md:gap-[2rem] font-Paragraph text-subParaFont justify-self-end "
  >
    <slot />
  </div>
</section>
