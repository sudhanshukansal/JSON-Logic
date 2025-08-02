<script>
  import { hostName, isMobile } from "$lib/store/stores";
  import Modal from "./Modal.svelte";
  let showModal = false;
  let dialogBox;
  export let mobileFill = "#FFFFFF";

  function gotoHomePage() {
    window.location.href = "/";
  }

  function handleClick(event) {
    event.preventDefault(); // Prevent unwanted navigation if inside <a>
    showModal = false; // ✅ Close modal
    enableScroll(); // ✅ Restore scrolling
  }

  function enableScroll() {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }

  export let viewSide = "xs:absolute right-0  xs:top-1 md:top-3";
</script>

<div class={viewSide}>
  <button
    on:click={() => (showModal = true)}
    class="logo flex flex-col items-center z-20 text-black"
  >
    <div class="flex animate-rotate">
      <svg
        class="h-[1.2rem] xs:h-[1.5rem] md:h-[2rem]"
        viewBox="0 0 240 308"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M30.5 169.5H2H1V199C2.45627 205.335 3.18626 207.48 4.5 211.5C10.2202 222.646 13.4274 228.895 19 235C39.5123 255.816 50.7544 265.268 70.5 279.5C87.3287 291.375 97.2975 297.277 116 306.5V274C92.8974 261.06 80.6435 253.672 64 239.5C50.4881 228.981 43.961 221.47 34 205.5L30.5 193C29 180.5 30.5 169.5 30.5 169.5Z"
          style="fill: {$isMobile ? mobileFill : 'black'}"
        />
        <path
          d="M124 306.5V274L165.5 247C179.805 236.01 187.611 228.744 201 213C204.175 208.231 210 196 210 194.5V169.5H239V199C233.698 218.887 228.069 228.559 214 243C199.055 258.965 189.501 267.594 167 281.5C163.581 284.496 159.145 287.427 144.5 296C129.927 304.406 129.996 303.717 124 306.5Z"
         style="fill: {$isMobile ? mobileFill : 'black'}"
        />
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M2 22L116 1V265C96.5556 254.068 73 236 73 236C73 236 50.1412 216.703 38 196V44.5L30.5 45.5V139.5H2V22ZM86 36.5L67.5 40V189.5C75.2471 199.395 79.1562 202.72 86 208V36.5Z"
          style="fill: {$isMobile ? mobileFill : 'black'}"
        />
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M124 1V265C145.836 252.997 172 232.5 172 232.5C186.975 219.923 193.076 212.553 201 199L203 193V44.5L210 47.5V139.5H239V21L124 1ZM172 40L153.5 36.5V208L172 189.5V40Z"
          style="fill: {$isMobile ? mobileFill : 'black'}"
        />
        <path
          d="M30.5 193C29 180.5 30.5 169.5 30.5 169.5H2H1V199C2.45627 205.335 3.18626 207.48 4.5 211.5C10.2202 222.646 13.4274 228.895 19 235C39.5123 255.816 50.7544 265.268 70.5 279.5C87.3287 291.375 97.2975 297.277 116 306.5V274C92.8974 261.06 80.6435 253.672 64 239.5C50.4881 228.981 43.961 221.47 34 205.5M30.5 193C30.5 193 32.6332 200.618 34 205.5M30.5 193L34 205.5M210 169.5H239V199C233.698 218.887 228.069 228.559 214 243C199.055 258.965 189.501 267.594 167 281.5C163.581 284.496 159.145 287.427 144.5 296C129.927 304.406 129.996 303.717 124 306.5V274L165.5 247C179.805 236.01 187.611 228.744 201 213C204.175 208.231 210 196 210 194.5M210 169.5C210 169.5 210 193 210 194.5M210 169.5V194.5M2 22L116 1V265C96.5556 254.068 73 236 73 236C73 236 50.1412 216.703 38 196V44.5L30.5 45.5V139.5H2V22ZM67.5 40L86 36.5V208C79.1562 202.72 75.2471 199.395 67.5 189.5V40ZM124 1V265C145.836 252.997 172 232.5 172 232.5C186.975 219.923 193.076 212.553 201 199L203 193V44.5L210 47.5V139.5H239V21L124 1ZM153.5 36.5L172 40V189.5L153.5 208V36.5Z"
          stroke="black"
        />
      </svg>
    </div>

    <div class="flex flex-col justify-center items-center">
      <p
        class="text-[0.6rem] md:text-minParaFont font-FourthHead" 
          style="color: {$isMobile ? mobileFill : 'black'}"
      >
        {$hostName}
      </p>
    </div>
  </button>
</div>

{#if showModal}
  <Modal bind:showModal bind:dialog={dialogBox}>
    <div class="flex flex-col gap-6 w-full">
      <!-- Modal Header -->
      <h2
        class="text-paraFont md:text-minSubHead font-FourthHead text-gray-800"
      >
        Are you sure you want to leave?
      </h2>

      <!-- Modal Body -->
      <p
        class="font-Paragraph text-minParaFont md:text-subParaFont text-gray-600"
      >
        If you go back to the homepage, all your form data will be lost. This
        action cannot be undone.
      </p>

      <!-- Modal Actions -->
      <div class="flex justify-end items-center gap-4 mt-4">
        <button
          type="button"
          class="w-full rounded-full border px-[1rem] py-2 md:px-[2rem] md:py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto bg-btnBg text-black"
          on:click={handleClick}>Stay</button
        >

        <button
          type="button"
          class="w-full rounded-full border px-[1rem] py-2 md:px-[2rem] md:py-3 font-Paragraph text-subParaFont hover:opacity-90 md:w-auto border-iconColor text-black"
          on:click={gotoHomePage}>Leave</button
        >
      </div>
    </div>
  </Modal>
{/if}

<style>
  @keyframes rotateAnimation {
    0% {
      transform: rotateY(0deg);
    }
    45% {
      transform: rotateY(360deg);
    }
    100% {
      transform: rotateY(360deg); /* Hold the rotation */
    }
  }

  .animate-rotate {
    animation: rotateAnimation 3.1s linear infinite;
  }
</style>
