<script>
  import { budgetData } from "$lib/store/stores";
  import { onMount } from "svelte";
  import Select from "./Select.svelte";
  let dropdownData = [
    "Weekly",
    "Fortnightly",
    "Monthly",
    "Quarterly",
    "Annually",
  ];
  let home = [
    { name: "Home loan EMI", value: "", duration: "Monthly" },
    { name: "Home insurance", value: "", duration: "Monthly" },
    // { name: "Strata fees", value: "", duration: "Monthly" },
    // {
    //   name: "Furniture/electronics",
    //   value: "",
    //   duration: "Monthly",
    // },
    { name: "Maintenance", value: "", duration: "Monthly" },
    { name: "Rent", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let bill = [
    { name: "Electricity", value: "", duration: "Monthly" },
    { name: "Water rates", value: "", duration: "Monthly" },
    { name: "Gas", value: "", duration: "Monthly" },
    // { name: "Local council rates", value: "", duration: "Monthly" },
    { name: "Telephone", value: "", duration: "Monthly" },
    // { name: "Telephone (mobile)", value: "", duration: "Monthly" },
    { name: "Internet access", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let food = [
    { name: "Groceries", value: "", duration: "Monthly" },
    { name: "Milk", value: "", duration: "Monthly" },
    { name: "Fruit & vegetables", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let transport = [
    { name: "Public transport", value: "", duration: "Monthly" },
    { name: "Car/Bike loan EMI", value: "", duration: "Monthly" },
    { name: "Petrol/Diesel", value: "", duration: "Monthly" },
    { name: "Parking", value: "", duration: "Monthly" },
    { name: "Car registration", value: "", duration: "Monthly" },
    { name: "Car insurance", value: "", duration: "Monthly" },
    // { name: "Third party insurance", value: "", duration: "Monthly" },
    { name: "Maintenance", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let children = [
    { name: "School fees", value: "", duration: "Monthly" },
    // { name: "School costs", value: "", duration: "Monthly" },
    { name: "Child care", value: "", duration: "Monthly" },
    // { name: "Babysitting", value: "", duration: "Monthly" },
    { name: "Other expenses", value: "", duration: "Monthly" },
  ];
  let pet = [
    { name: "Pet", value: "", duration: "Monthly" },

    { name: "Other expenses", value: "", duration: "Monthly" },
  ];

  $: if ($budgetData) {
    if ($budgetData.homeExpensesData?.length === 0) {
      $budgetData.homeExpensesData.push({
        Home: home,
        Bill: bill,
        Food: food,
        Transport: transport,
        Children: children,
        Pet: pet,
      });
      $budgetData.homeExpensesData = [...$budgetData.homeExpensesData];
    }
  }
  const regex = /^[1-9][0-9]*$/;

  let isOpen = false;
  // Function to toggle accordion
  const toggleDropdown = (event, index) => {
    event.preventDefault();
    const summaryElement = event.currentTarget;
    const icon = summaryElement.querySelector(".faq-icon");
    const detailsElement = summaryElement.parentElement;

    // Toggle current dropdown open/close state
    isOpen = detailsElement.hasAttribute("open");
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
  {#if $budgetData.homeExpensesData?.length > 0}
    {#each $budgetData.homeExpensesData as categoryGroup, indexValue}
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
                      <span class="text-dangerColor"></span>
                      {item.name}</span
                    >
                  {:else}
                    <span>
                      <span class="text-dangerColor"></span>
                      {item.name}</span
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
                      class="w-full bg-white p-2 outline-none "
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
                      $budgetData.homeExpensesData = [
                        ...$budgetData.homeExpensesData,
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
                        <span class="text-dangerColor"></span>
                        {item.name}</span
                      >
                    {:else}
                      <span>
                        <span class="text-dangerColor"></span>
                        {item.name}</span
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
                        $budgetData.homeExpensesData = [
                          ...$budgetData.homeExpensesData,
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
                        <span class="text-dangerColor"></span>
                        {item.name}</span
                      >
                    {:else}
                      <span>
                        <span class="text-dangerColor"></span>
                        {item.name}</span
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
                        $budgetData.homeExpensesData = [
                          ...$budgetData.homeExpensesData,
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

<!--  {#if $budgetData.homeExpensesData?.length > 0}
    <div class="w-full flex flex-col gap-4">

      <div class="hidden md:flex w-full justify-between items-center">
        {#each $budgetData.homeExpensesData as categoryGroup}
          {#each Object.keys(categoryGroup) as categoryName}
            <div
              class="font-Paragraph text-minParaFont md:text-paraFont cursor-pointer py-2 px-4 border border-gray-300 w-full text-center"
              on:click={() => selectCategory(categoryName)}
              class:bg-btnBg={selectedCategory === categoryName}
              class:text-black={selectedCategory === categoryName}
              class:bg-black={selectedCategory !== categoryName}
              class:text-white={selectedCategory !== categoryName}
            >
              {categoryName}
            </div>
          {/each}
        {/each}
      </div>


      <div class="md:hidden block">
        <Select
          selectId="categorySelect"
          classFont="font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-black text-white rounded-none py-2"
          optionClass="font-Paragraph text-minParaFont md:text-paraFont bg-white text-black"
          chevronColor="text-white"
          options={categoryOptions}
          bind:selectedValue={selectedCategory}
          on:change={handleCategoryChange}
        />
      </div>

      {#each $budgetData.homeExpensesData as categoryGroup}
        {#each Object.entries(categoryGroup) as [categoryName, items]}
          {#if selectedCategory === categoryName}
            <div
              class="w-full grid xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-8 py-[2rem] px-3"
            >
              {#each items as item}
                <div class="grid gap-2">
                  <div
                    class="font-FourthHead text-minParaFont md:text-paraFont text-lg font-semibold"
                  >
                    {item.name}
                  </div>
                  <div
                    class="grid grid-cols-2 font-Paragraph text-minParaFont md:text-paraFont"
                  >
                    <Select
                      selectId="itemDuration"
                      classFont="font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-black text-white rounded-none py-2"
                      optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                      chevronColor="text-white"
                      options={dropdownData}
                      bind:selectedValue={item.duration}
                      on:change={() => {
                        $budgetData.homeExpensesData = [
                          ...$budgetData.homeExpensesData,
                        ];
                      }}
                    />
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
              {/each}
            </div>
          {/if}
        {/each}
      {/each}
    </div>
  {/if}-->
