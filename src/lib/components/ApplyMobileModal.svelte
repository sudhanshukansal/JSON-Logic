<script lang="ts">
    export let showModal: boolean;
    export let dialog: HTMLDialogElement;
    export let modalTitle = "";
  
    // Auto toggle dialog based on showModal
    $: if (dialog) {
      showModal ? openDialog() : closeDialog();
    }
  
    function openDialog() {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    }
  
    function enableScroll() {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  
    function closeDialog() {
      dialog.close();
      document.documentElement.style.overflow = "";
    }
  
    export function closeModal() {
      showModal = false; // triggers the $: block above
      enableScroll();
    }
  
    // function handleOutsideClick(event: MouseEvent) {
    //   if (event.target === dialog) closeModal();
    // }
  
    // When <dialog> is closed (e.g., via ESC), restore scroll
    const handleClose = () => {
      document.documentElement.style.overflow = "";
    };
  </script>
  
  <dialog
    bind:this={dialog}
    class="p-0 shadow-lg backdrop:bg-black/30 w-[90%] sm:w-[30rem] md:min-w-[30rem]"
    on:close={handleClose}
    aria-modal="true"
  >
    <!-- Backdrop layer -->
    <div
      class="fixed inset-0 bg-black/30 z-10"
      tabindex="0"
      role="button"
      aria-label="Close modal"
      on:click={closeModal}
      on:keydown={(e) =>
        e.key === "Enter" || e.key === " " ? closeModal() : null}
    />
  
    <!-- Actual modal content -->
    <div
      class="transition-all duration-300 ease-in-out transform bg-white p-3 sm:p-6 shadow-md relative z-20 lg:min-w-[30rem]"
      class:opacity-100={showModal}
      class:scale-100={showModal}
      class:opacity-0={!showModal}
      class:scale-95={!showModal}
      aria-hidden="true"
      on:click|stopPropagation
    >
      <div class="flex items-center">
        {#if modalTitle}
          <h2 class="font-FourthHead text-subParaFont md:text-miniSubHead">
            {modalTitle}
          </h2>
        {/if}
  
        <button
          type="button"
          class="absolute z-20 top-1 right-2 p-2 cursor-pointer hover:text-btnBg"
          aria-label="Close"
          on:click={closeModal}
        >
          <i class="fa-solid fa-xmark text-subParaFont lg:text-minSubHead"></i>
        </button>
      </div>
  
      <slot />
    </div>
  </dialog>
  