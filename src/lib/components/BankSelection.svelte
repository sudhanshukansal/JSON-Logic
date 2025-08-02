<script lang="ts">
  import { crossfade } from "svelte/transition";
  import { quintOut } from "svelte/easing";
  import { bankData } from "$lib/data/classificationWiseBankData";

  let search = "";
  export let filteredBank = "AllBanks";
  export let notShowNbfcBanks = "No";
  export let selectedBank: string[] = [];

  let availableBanks: string[] = [];

  const [send, receive] = crossfade({
    duration: d => Math.sqrt(d * 200),
    fallback(node, params) {
      const style = getComputedStyle(node);
      const transform = style.transform === "none" ? "" : style.transform;
      return {
        duration: 600,
        easing: quintOut,
        css: t => `transform: ${transform} scale(${t}); opacity: ${t};`,
      };
    },
  });

  // Filter available banks whenever selectedBank, search, or filteredBank changes
  $: {
    const baseBanks = bankData.filter(
      bank =>
        bank.Name !== "Select bank name" &&
        bank.Name !== "Other" &&
        !selectedBank.includes(bank.Name) &&
        (
          filteredBank === "AllBanks" ||
          bank.Classification === filteredBank
        ) &&
        (notShowNbfcBanks !== "Yes" || bank.Classification !== "NBFC")
    );

    availableBanks = baseBanks
      .map(bank => bank.Name)
      .filter(name => name.toLowerCase().includes(search.toLowerCase()));
  }

  function callOnAvailableBank(bank: string, index: number) {
    selectedBank = [...selectedBank, bank];
    search = ""; // reset search for better UX
  }

  function callOnSelectedBank(bank: string, index: number) {
    selectedBank = selectedBank.filter((_, i) => i !== index);
  }

  
</script>

<div class="flex flex-col gap-4 border-black md:border md:bg-btnBg md:p-2">
  <div class="grid grid-cols-2 gap-2">
    <!-- Available Banks -->
    <div class="border bg-white border-black rounded h-[60svh] overflow-y-auto flex flex-col">
      <div class="sticky top-0 bg-black text-white text-center py-2 font-semibold z-10 font-FourthHead text-subPara md:text-subParaFont">
        Available Banks
      </div>
      <div>
        <div class="px-2 md:px-4 py-3 border-b border-gray-200 shadow shadow-gray-50">
          <input
            type="text"
            placeholder="Search banks..."
            bind:value={search}
            class="p-1 md:p-2 bg-slate-100 text-black font-Paragraph text-leastPara rounded border border-black outline-none w-full"
          />
        </div>
        <div>
          <ul class="flex flex-col gap-2 md:px-4 md:py-4 p-2">
            {#each availableBanks as bank, index (bank)}
              <li
                class="md:p-2 p-1 bg-white md:border border-black rounded-md cursor-pointer"
                on:click={() => callOnAvailableBank(bank, index)}
                in:receive={{ key: bank }}
                out:send={{ key: bank }}
              >
                <span class="flex items-center gap-4 font-Paragraph text-leastPara">
                  <i class="md:block hidden fa-regular fa-square"></i>{bank}
                </span>
              </li>
            {/each}
          </ul>
        </div>
      </div>
    </div>

    <!-- Selected Banks -->
    <div class="border bg-white border-black rounded h-[60svh] overflow-y-auto flex flex-col">
      <div class="sticky top-0 bg-black text-white text-center py-2 font-semibold z-10 font-FourthHead text-subPara md:text-subParaFont">
        Selected Banks ({selectedBank.length})
      </div>
      <ul class="flex flex-col gap-2 md:py-4 p-2">
        {#each selectedBank as bank, index (bank)}
          <li
            class="md:p-2 p-1 md:border rounded-md cursor-pointer md:bg-black md:text-white text-black"
            on:click={() => callOnSelectedBank(bank, index)}
            in:receive={{ key: bank }}
            out:send={{ key: bank }}
          >
            <span class="flex items-center gap-2 font-Paragraph text-leastPara">
              <i class="md:block hidden fa-solid text-btnBg fa-square-check"></i>{bank}
            </span>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</div>

<style>
  /* Scrollbar */
  ::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }

  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  ::-webkit-scrollbar-thumb {
    background: #555;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: #555;
  }
</style>
