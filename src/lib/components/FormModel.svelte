<script>
    export let open = false;
    export let onClose = () => {};
  </script>
  
  {#if open}
    <div class="backdrop">
      <div class="modal">
        <div class="header">
          <h2 class="font-FourthHead text-subPara">Read carefully</h2>
          <button on:click={onClose} class="close-btn font-Paragraph text-leastPara px-4 py-1">Close</button>
        </div>
        <div class="body">
          <slot />
        </div>
      </div>
    </div>
  {/if}
  
  <style>
    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.4);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }
  
    .modal {
      background: white;
      width: 90%;
      max-width: 900px;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      border-radius: 10px;
      overflow: hidden;
    }
  
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: .8rem;
      background: #f3f4f6;
      border-bottom: 1px solid #e5e7eb;
    }
  
    .body {
      padding: 1px;
      overflow-y: auto;
      flex-grow: 1;
    }
  
    .close-btn {
      background: #ef4444;
      color: white;
      border: none;
      /* padding: 0.2rem .2rem; */
      border-radius: 6px;
      cursor: pointer;
    }
  </style>
  