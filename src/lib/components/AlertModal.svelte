<script>
    import { goto } from "$app/navigation";
    import { onMount } from "svelte";

  export let showModal;
   let dialog;

  export let previousDataIsAvailable = false; 

  export let dataLost = false; 

  $: {
    if (dialog && showModal) {
      dialog.showModal();
      disableScroll();
    } else if (dialog) {
      dialog.close();
      enableScroll();
    }
  }

  export function closeModal() {
    showModal = false;
    enableScroll();
  }

  function disableScroll() {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }

  function enableScroll() {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }
  function handleClose() {
    enableScroll();
  }


  

  onMount(() => {
    const timeout = setTimeout(() => {
        if(previousDataIsAvailable){
          window.history.back();
        }else if (dataLost){
          goto("/")

        }
    }, 8000); // 6seconds

    return () => {
      clearTimeout(timeout);
    };
  });
</script>

<dialog
  bind:this={dialog}
  on:close={handleClose}
  aria-modal="true"
  class="shadow-lg backdrop:bg-black/30"
>
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div class="" on:click|stopPropagation >
    <div class="relative flex justify-between items-center pt-2 px-2">
      <!-- logo -->
      <div class="flex flex-col items-center justify-center">
        <img
          src="/logo/logoBlack.svg"
          alt="digital-dsa-logo"
          class="h-[1.3rem] sm:h-[2rem]"
        />
        <div class="block">
          <p class="text-center sm:text-xs text-newLeastMiniFont sm:text-subParaFont">Digital DSA</p>
        </div>
      </div>
      
    </div>
    <div class="flex flex-col items-center pt-[0.2rem] pb-[1rem] px-[1rem]">
      <img
        src="/images/alert-modal-cover.png"
        alt="alert image"
        class="w-[10rem] sm:w-[15rem] pb-[2rem]"
      />

      <slot />
    </div>
    
  </div>
</dialog>

<style>
  @keyframes zoom {
    from {
      transform: scale(0.95);
    }
    to {
      transform: scale(1);
    }
  }
</style>
