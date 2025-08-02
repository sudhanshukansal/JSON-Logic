<script>
  import { budgetData } from "$lib/store/stores";
  import Select from "./Select.svelte";
  import { onMount } from "svelte";
  let dropdownData = [
    "Weekly",
    "Fortnightly",
    "Monthly",
    "Quarterly",
    "Annually",
  ];
  let InvestmentsAndSavings = [
    { name: "Superannuation contributions", value: "", duration: "Monthly" },
    { name: "Regular savings plan", value: "", duration: "Monthly" },
    { name: "Investments", value: "", duration: "Monthly" },
    { name: "Personal insurance", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let CreditAndloans = [
    { name: "Personal loan repayments", value: "", duration: "Monthly" },
    { name: "Credit card interest payments", value: "", duration: "Monthly" },
    { name: "HECS/HELP debt payments", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let HealthAndfitness = [
    { name: "Medical bills", value: "", duration: "Monthly" },
    { name: "Pharmacy", value: "", duration: "Monthly" },
    { name: "Dentist", value: "", duration: "Monthly" },
    { name: "Health insurance", value: "", duration: "Monthly" },
    { name: "Vitamins", value: "", duration: "Monthly" },
    { name: "Club & gym fees", value: "", duration: "Monthly" },
    { name: "Sporting team/association fees", value: "", duration: "Monthly" },
    { name: "Chiropractor & Physiotherapist", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let Incidentals = [
    // { name: "Cigarettes & tobacco", value: "", duration: "Monthly" },
    { name: "Magazines & newspapers", value: "", duration: "Monthly" },
    { name: "Coffee", value: "", duration: "Monthly" },
    // { name: "Lunches", value: "", duration: "Monthly" },
    { name: "Eating out", value: "", duration: "Monthly" },
    // { name: "Alcohol", value: "", duration: "Monthly" },
    // { name: "Entertainment", value: "", duration: "Monthly" },
    { name: "Taxis", value: "", duration: "Monthly" },
    { name: "Dry cleaning", value: "", duration: "Monthly" },
    { name: "Haircuts", value: "", duration: "Monthly" },
    { name: "Clothing", value: "", duration: "Monthly" },
    { name: "Shoes & accessories", value: "", duration: "Monthly" },
    { name: "Hobbies", value: "", duration: "Monthly" },
    { name: "Holidays", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let Gift = [
    { name: "Gifts", value: "", duration: "Monthly" },
    { name: "Donations", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  $: if ($budgetData) {
    if ($budgetData.lifeStyleDataArray?.length === 0) {
      $budgetData.lifeStyleDataArray.push({
        "Investment & savings": InvestmentsAndSavings,
        "Credit & loans": CreditAndloans,
        "Health & fitness": HealthAndfitness,
        Incidentals: Incidentals,
        Gift: Gift,
      });
      $budgetData.lifeStyleDataArray = [...$budgetData.lifeStyleDataArray];
    }
  }
  const regex = /^[1-9][0-9]*$/;

  // Function to toggle accordion
  const toggleDropdown = (event, index) => {
    event.preventDefault();
    const summaryElement = event.currentTarget;
    const icon = summaryElement.querySelector(".faq-icon");
    const detailsElement = summaryElement.parentElement;

    // Toggle current dropdown open/close state
    const isOpen = detailsElement.hasAttribute("open");
    if (isOpen) {
      detailsElement.removeAttribute("open");
      icon.classList.remove("fa-angle-up");
      icon.classList.add("fa-angle-down");
    } else {
      detailsElement.setAttribute("open", "true");
      icon.classList.remove("fa-angle-down");
      icon.classList.add("fa-angle-up");
    }
  };

  const updateFaqIcons = () => {
    document.querySelectorAll("details").forEach((details) => {
      const icon = details.querySelector(".faq-icon");
      if (icon) {
        if (details.hasAttribute("open")) {
          icon.classList.remove("fa-angle-down");
          icon.classList.add("fa-angle-up");
        } else {
          icon.classList.remove("fa-angle-up");
          icon.classList.add("fa-angle-down");
        }
      }
    });
  };

  onMount(() => {
    const detailsElements = document.querySelectorAll("details");

    // Ensure the first FAQ is open initially
    if (detailsElements.length > 0) {
      detailsElements[0].setAttribute("open", "true");
    }

    detailsElements.forEach((details) => {
      details.addEventListener("toggle", () => {
        if (details.open) {
          // Close all other details
          detailsElements.forEach((el) => {
            if (el !== details) {
              el.removeAttribute("open");
            }
          });
        }

        // Update the FAQ icons after state change
        updateFaqIcons();
      });
    });

    // Set initial FAQ icon states
    updateFaqIcons();
  });
</script>

<div class="pb-5 grid gap-1">
  {#if $budgetData.lifeStyleDataArray?.length > 0}
    {#each $budgetData.lifeStyleDataArray as categoryGroup, indexValue}
      {#each Object.entries(categoryGroup) as [categoryName, items]}
        <div class=" px-3 pt-[2rem]">
          <p class="font-FourthHead text-subParaFont md:text-miniSubHead py-2 bg-white px-3 mb-[1rem]">
            {categoryName}
          </p>
          <div class="grid lg:grid-cols-2 lg:gap-x-[3rem] xl:gap-x-[6rem] gap-y-4 items-center py-[1rem]">
            {#each items as item, index}
              <div
                class="grid xs:grid-cols-2 sm:justify-center items-center gap-4 border-b pb-6 border-gray-300"
              >
                <div class="font-FourthHead text-minParaFont md:text-paraFont">
                  {#if index == 0}
                    <span>
                      <span class="text-dangerColor"></span> {item.name}</span
                    >
                  {:else}
                    <span>
                      <span class="text-dangerColor"></span> {item.name}</span
                    >
                  {/if}
                </div>
                <div
                  class="grid grid-cols-2 gap-4 font-Paragraph text-minParaFont md:text-paraFont"
                >
                  <div
                    class="flex items-center justify-center gap-2 bg-white border-black pl-2 font-Paragraph text-minParaFont md:text-paraFont"
                  >
                    <span>₹</span>
                    <input
                      bind:value={item.value}
                      on:input={() => {
                        if (!regex.test(item.value)) {
                          item.value = item.value.slice(0, -1);
                        }
                      }}
                      class="w-full bg-white p-2 outline-none"
                    />
                  </div>
                  <Select
                    selectId="itemDuration"
                    classFont="font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-black text-white rounded-none py-2"
                    optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                    chevronColor="text-white "
                    options={dropdownData}
                    bind:selectedValue={item.duration}
                    on:change={() => {
                      $budgetData.lifeStyleDataArray = [
                        ...$budgetData.lifeStyleDataArray,
                      ];
                    }}
                  />
                </div>
              </div>
            {/each}
          </div>
        </div>

        <!-- {#if indexValue == 0}
          <details class="" open>
            <summary
              on:click={(e) => toggleDropdown(e)}
              class="cursor-pointer list-none"
            >
              <div
                class="font-Paragraph text-minParaFont md:text-paraFont py-2 px-3 bg-black text-white mx-auto flex w-full items-center justify-between gap-4"
              >
                <p class="">
                  {categoryName}
                </p>
                <div class="icon-container justify-self-end text-mobSubHead">
                  <span><i class="fa-solid fa-angle-down faq-icon"></i></span>
                </div>
              </div>
            </summary>

            <div
              class="grid md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8 py-[2rem] px-3"
            >
              {#each items as item, index}
                <div class="grid gap-2">
                  <div
                    class="font-FourthHead text-minParaFont md:text-paraFont"
                  >
                    {#if index == 0}
                      <span>
                        <span class="text-dangerColor"></span> {item.name}</span
                      >
                    {:else}
                      <span>
                        <span class="text-dangerColor"></span> {item.name}</span
                      >
                    {/if}
                  </div>
                  <div
                    class="grid grid-cols-2 font-Paragraph text-minParaFont md:text-paraFont"
                  >
                    <Select
                      selectId="itemDuration"
                      classFont="font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-black text-white rounded-none py-2"
                      optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                      chevronColor="text-white "
                      options={dropdownData}
                      bind:selectedValue={item.duration}
                      on:change={() => {
                        $budgetData.lifeStyleDataArray = [
                          ...$budgetData.lifeStyleDataArray,
                        ];
                      }}
                    />
                    <div class="">
                      <input
                        bind:value={item.value}
                        on:input={() => {
                          if (!regex.test(item.value)) {
                            item.value = item.value.slice(0, -1);
                          }
                        }}
                        class="w-full border border-black bg-white p-2 outline-none"
                      />
                    </div>

                  
                  </div>
                </div>
              {/each}
            </div>
          </details>
        {:else}
          <details class="">
            <summary
              on:click={(e) => toggleDropdown(e)}
              class="cursor-pointer list-none"
            >
              <div
                class="font-Paragraph text-minParaFont md:text-paraFont py-2 px-3 bg-black text-white mx-auto flex w-full items-center justify-between gap-4"
              >
                <p class="">
                  {categoryName}
                </p>
                <div class="icon-container justify-self-end text-mobSubHead">
                  <span><i class="fa-solid fa-angle-down faq-icon"></i></span>
                </div>
              </div>
            </summary>

            <div
              class="grid md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8 py-[2rem] px-3"
            >
              {#each items as item, index}
                <div class="grid gap-2">
                  <div
                    class="font-FourthHead text-minParaFont md:text-paraFont"
                  >
                    {#if index == 0}
                      <span>
                        <span class="text-dangerColor"></span> {item.name}</span
                      >
                    {:else}
                      <span>
                        <span class="text-dangerColor"></span> {item.name}</span
                      >
                    {/if}
                  </div>
                  <div
                    class="grid grid-cols-2 font-Paragraph text-minParaFont md:text-paraFont"
                  >
                    <Select
                      selectId="itemDuration"
                      classFont="font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-black text-white rounded-none py-2"
                      optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                      chevronColor="text-white "
                      options={dropdownData}
                      bind:selectedValue={item.duration}
                      on:change={() => {
                        $budgetData.lifeStyleDataArray = [
                          ...$budgetData.lifeStyleDataArray,
                        ];
                      }}
                    />
                    <div class="">
                      <input
                        bind:value={item.value}
                        on:input={() => {
                          if (!regex.test(item.value)) {
                            item.value = item.value.slice(0, -1);
                          }
                        }}
                        class="w-full border border-black bg-white p-2 outline-none"
                      />
                    </div>

                    
                  </div>
                </div>
              {/each}
            </div>
          </details>
        {/if} -->
      {/each}
    {/each}
  {/if}
</div>
