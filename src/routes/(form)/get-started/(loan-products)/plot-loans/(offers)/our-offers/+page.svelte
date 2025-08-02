<script lang="ts">
  import { applicationData } from "$lib/store/stores.js";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import NewPlotLoanOfferCard from "$lib/components/NewPlotLoanOfferCard.svelte";
  import RadioSelection from "$lib/components/RadioSelection.svelte";
  import Modal from "$lib/components/OfferModal.svelte";
  import { notifications, selectedBanks } from "$lib/store/cart/cart";
  import { quintOut } from "svelte/easing";
  import { clickOutside } from "$lib/actions/clickOutside";
  import { fly, slide } from "svelte/transition";
  import BtPlotLoanOfferCard from "$lib/components/BtPlotLoanOfferCard.svelte";
  import RazorpayCheckout from "$lib/components/RazorpayCheckout.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { plotLoanFeature } from "$lib/data/features.js";

  export let data;

  $: Applications = data.Application;
  let userNumber = page.data.user?.mobileNumber;

  let isCheckOut = false;
  let isLoading = false;
  let isMobile = false;
  let loaderValue = true;
  let isFixed = false;
  let showAllCard = false;
  let showFilter = false;
  let showInput = false;
  let clicked = false;

  let detailShow: any[] = [];
  let loadedBankCardData: any[] = [];
  let timeout: any;
  let reportPurchased: any;
  let dialogBox: any;
  let dataOfObject: any;
  let TenureOptions = 0;
  let SelectedBankName = "";
  let originalOffsetTop = 0;
  let mobOriginalOffsetTop: any = null;
  let paymentStatus = "";
  let requireDownPayment = 0;

  const now = new Date();
  const appliedDate = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const appliedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const sortOptions = [
    { label: "Decreasing interest rate", value: "Decreasing interest rate" },
    { label: "Increasing interest rate", value: "Increasing interest rate" },
    { label: "Decreasing loan amount", value: "Minimum loan amount" },
    { label: "Increasing loan amount", value: "Maximum loan amount" },
  ];

  $: {
    if ($applicationData.BankCardData) {
      detailShow = new Array($applicationData.BankCardData.length).fill(false);
    }
  }

  function checkMobile() {
    isMobile = window.innerWidth <= 768;
  }

  function handleOutsideClick() {
    showFilter = false;
  }

  function handleClick() {
    showInput = true;
    clicked = !clicked;
  }

  const handleSelect = (selectedValue) => {
    applicationData.sortBy = selectedValue;
    SelectedBankName = "";
    filterBanks();
    showFilter = false;
  };

  function deleteItems(index) {
    $selectedBanks.splice(index, 1);
    $selectedBanks = $selectedBanks;
  }

  // Auto-clear the notification after 5 seconds when it changes
  $: if ($notifications.message) {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      notifications.set({ message: "", color: "" });
    }, 2000);
  }
  const handleScroll = () => {
    const scrollPosition = window.scrollY; // Get the current scroll position

    if (scrollPosition >= originalOffsetTop && !isMobile) {
      isFixed = true; // Fix the navbar when it touches the top
    } else if (scrollPosition >= mobOriginalOffsetTop && isMobile) {
      isFixed = true; // Restore the navbar to its original position
    } else {
      isFixed = false;
    }
  };

  async function callApi() {
    try {
      const response = await fetch("/api/offerCalculation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify($applicationData),
      });

      if (response.ok) {
        dataOfObject = await response.json();
        loaderValue = false;
        $applicationData.BankCardData = dataOfObject.data?.BankCardData;
        loadedBankCardData = dataOfObject.data?.BankCardData;
        $applicationData.idealEligibility = dataOfObject.data?.BankCardData;
        TenureOptions = dataOfObject.data?.TenureOptions;
        $applicationData.applicantsEligibilityData =
          dataOfObject.data?.applicantsEligibilityData;
        loaderValue = false;
      } else {
        ////console.log('Failed to update value');
      }
    } catch (error) {
      // console.log("Error:", error);
    }
  }

  function filterBanks() {
    if ($applicationData.sortBy != "filter the results") {
      $applicationData.BankCardData = loadedBankCardData;
      if ($applicationData.sortBy == "Decreasing interest rate") {
        $applicationData.BankCardData = $applicationData.BankCardData.sort(
          (a, b) => b.InterestRate - a.InterestRate
        );
      } else if ($applicationData.sortBy == "Increasing interest rate") {
        $applicationData.BankCardData = $applicationData.BankCardData.sort(
          (a, b) => a.InterestRate - b.InterestRate
        );
      } else if ($applicationData.sortBy == "Maximum loan amount") {
        $applicationData.BankCardData = $applicationData.BankCardData.sort(
          (a, b) =>
            (a.SanctionAmount > 0 ? a.SanctionAmount : a.LoanEligibility) -
            (b.SanctionAmount > 0 ? b.SanctionAmount : b.LoanEligibility)
        );
      } else if ($applicationData.sortBy == "Minimum loan amount") {
        $applicationData.BankCardData = $applicationData.BankCardData.sort(
          (a, b) =>
            (b.SanctionAmount > 0 ? b.SanctionAmount : b.LoanEligibility) -
            (a.SanctionAmount > 0 ? a.SanctionAmount : a.LoanEligibility)
        );
      }
    } else if (SelectedBankName) {
      $applicationData.BankCardData = loadedBankCardData;
      if (
        SelectedBankName.toLowerCase() == "sb" ||
        SelectedBankName.toLowerCase() == "sbi"
      ) {
        $applicationData.BankCardData = $applicationData.BankCardData.filter(
          (item) => item.BankName == "State Bank of India"
        );
      } else if (
        SelectedBankName.toLowerCase() == "pnb" ||
        SelectedBankName.toLowerCase() == "pn"
      ) {
        $applicationData.BankCardData = $applicationData.BankCardData.filter(
          (item) =>
            item.BankName == "Punjab National Bank" ||
            item.BankName == "PNB Housing Finance"
        );
      } else {
        $applicationData.BankCardData = $applicationData.BankCardData.filter(
          (item) =>
            item.BankName.toLowerCase().includes(SelectedBankName.toLowerCase())
        );
      }
    } else {
      $applicationData.BankCardData = loadedBankCardData;
    }
  }

  onMount(async () => {
    if ($applicationData) {
      callApi();
    }

    checkMobile();
    const handleResize = () => checkMobile();
    window.addEventListener("resize", handleResize);

    $applicationData.sortBy = "filter the results";
    const filterCard = document.getElementById("filterCard");
    const mobFilter = document.getElementById("mobFilter");
    $applicationData.sortBy = "filter the results";
    if (filterCard || mobFilter) {
      const filterCardRect = filterCard.getBoundingClientRect();
      const mobFilterRect = mobFilter.getBoundingClientRect();
      originalOffsetTop = filterCardRect.top + window.scrollY;
      mobOriginalOffsetTop = mobFilterRect.top + window.scrollY;
      window.addEventListener("scroll", handleScroll);

      return () => {
        window.removeEventListener("scroll", handleScroll); // Cleanup listener
        window.removeEventListener("scroll", handleScroll);
      };
    }
  });

  $: {
    if ($applicationData.propCost < 3333333) {
      requireDownPayment = +Math.ceil($applicationData.propCost * 0.9).toFixed(
        0
      );
    }
    if (
      $applicationData.propCost > 3333333 &&
      $applicationData.propCost < 9375000
    ) {
      requireDownPayment = +Math.ceil($applicationData.propCost * 0.8).toFixed(
        0
      );
    }
    if ($applicationData.propCost > 9375000) {
      requireDownPayment = +Math.ceil($applicationData.propCost * 0.75).toFixed(
        0
      );
    }
    if ($applicationData.agreementSellValue < 3333333) {
      requireDownPayment = +Math.ceil(
        $applicationData.agreementSellValue * 0.9
      ).toFixed(0);
    }
    if (
      $applicationData.agreementSellValue > 3333333 &&
      $applicationData.agreementSellValue < 9375000
    ) {
      requireDownPayment = +Math.ceil(
        $applicationData.agreementSellValue * 0.8
      ).toFixed(0);
    }
    if ($applicationData.agreementSellValue > 9375000) {
      requireDownPayment = +Math.ceil(
        $applicationData.agreementSellValue * 0.75
      ).toFixed(0);
    }
  }

  async function buyNow(banks) {
    isLoading = true;

    try {
      const bankList = Array.isArray(banks) ? banks : [banks];

      if (!Array.isArray($applicationData.appliedThroughDigitalDSA)) {
        $applicationData.appliedThroughDigitalDSA = [];
      }

      for (const bank of bankList) {
        const existingIndex =
          $applicationData.appliedThroughDigitalDSA.findIndex(
            (entry) => entry.BankName === bank.BankName
          );

        const purchasedFields = {
          isPurchased: "Purchased",
          purchasedDate: appliedDate,
          purchasedTime: appliedTime,
          amount: 499,
        };

        if (existingIndex !== -1) {
          // Update existing entry
          Object.assign(
            $applicationData.appliedThroughDigitalDSA[existingIndex],
            purchasedFields
          );
        } else {
          // Add new bank with purchase details
          $applicationData.appliedThroughDigitalDSA.push({
            ...bank,
            ...purchasedFields,
          });
        }
      }

      // Submit updated data
      const response = await fetch("/api/submitApplication", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationData: $applicationData,
          userNumber,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error submitting data:", errorData);
      }
    } catch (error) {
      console.error("Error during submission:", error);
    } finally {
      isLoading = false;
    }
  }

  async function handleStatus(event) {
    const { state, message } = event.detail;
    // console.log("Received status:", state, message);
    paymentStatus = state;

    // if (state === "payment_completed") {
    //   console.log("success hua hai");
    // }
  }

  $: {
    Array(Applications).map((item) => {
      item.map((app) => {
        if (app.ApplicationId == $applicationData.ApplicationId) {
          let applications = app;
          if (applications.bankAddedCart) {
            applications.bankAddedCart.map((purchasedBank) => {
              if (
                $selectedBanks.some(
                  (bank) => purchasedBank.BankName == bank.BankName
                )
              ) {
                reportPurchased = purchasedBank;
              }
            });
          }
        }
      });
    });
  }
</script>

{#if !loaderValue}
  <section class="z-10 mx-auto md:py-[2rem] relative w-full">
    <div class=" mx-auto">
      <div class="lg:hidden">
        <h3
          class="uppercase font-FourthHead text-miniSubHead sm:text-minSubHead md:text-minHeadFont text-center"
        >
          Personalized Offers
        </h3>
      </div>

      <div class="flex mt-4 md:mt-[2rem] flex-col rounded-md overflow-hidden">
        <div
          id="filterCard"
          class="{isFixed
            ? 'fixed top-0  md:w-11/12 xl:w-8/12 2xl:w-7/12 hidden md:grid'
            : 'hidden md:grid w-full'} justify-between items-center mx-auto bg-white md:backdrop-blur-md p-4 shadow-md rounded-md border border-fadeColor/50 z-50 grid-cols-2 lg:grid-cols-3"
        >
          <div class="flex items-center gap-4 w-[15rem]">
            <!-- filter  -->
            <div class="relative">
              <button
                type="button"
                class="bg-btnBg hover:bg-btnBg/80 py-2 px-3 rounded-md"
                on:click={() => (showFilter = !showFilter)}
              >
                <i class="fa-solid fa-filter"></i>
              </button>

              {#if showFilter}
                <div
                  use:clickOutside={handleOutsideClick}
                  in:slide={{ duration: 300 }}
                  out:slide={{ duration: 400 }}
                  class="absolute top-full left-0 mt-2 z-50"
                >
                  <div class="relative">
                    <!-- Arrow -->
                    <div
                      class="absolute -top-[6px] left-4 w-3 h-3 bg-white rotate-45 border-t border-l border-gray-300 z-10"
                    ></div>

                    <!-- Dropdown -->
                    <div
                      class="bg-white shadow-md rounded-md border border-gray-300 px-3 w-[14rem]"
                    >
                      <RadioSelection
                        options={sortOptions}
                        bind:value={$applicationData.sortBy}
                        on:select={handleSelect}
                      />
                    </div>
                  </div>
                </div>
              {/if}
            </div>

            <!-- search by banks  -->
            <div class="w-full relative">
              <input
                class="bg-white border border-fadeColor/50 outline-none font-Paragraph text-minParaFont md:text-subParaFont rounded-md py-2 pl-[2.2rem] w-full focus:ring-1 ring-btnBg"
                type="text"
                bind:value={SelectedBankName}
                on:input={() => {
                  ($applicationData.sortBy = "filter the results"),
                    filterBanks();
                }}
                placeholder="Any specific bank"
              />
              <div
                class="absolute top-0 bg-btnBg text-black h-full p-4 rounded-l-md"
              >
                <span
                  class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  ><i class="fa-solid fa-magnifying-glass"></i></span
                >
              </div>
            </div>
          </div>

          <div class="hidden lg:block">
            <h3 class="font-FourthHead text-miniHeadFont text-center">
              Personalized Offers
            </h3>
          </div>

          <div class="flex items-center gap-4 justify-self-end">
            <div class="flex gap-2 items-center relative">
              <select
                name=""
                id=""
                class="shadow-md border inset-1 py-2 rounded-md outline-none focus:ring-1 ring-btnBg pl-[3rem] pr-2 font-FifthHead text-miniParaFont"
              >
                <option value={$applicationData.mortgageYear}
                  >{`${$applicationData.mortgageYear} yr`}</option
                >
              </select>
              <div
                class="absolute left-0 top-0 h-full rounded-l-lg bg-btnBg px-2 w-12 flex justify-center items-center"
              >
                <p class="font-FourthHead text-minParaFont">Term</p>
              </div>
            </div>
            {#if plotLoanFeature.cartNavbar || $applicationData.LoanName === "Plot Loan"}
              <div class="flex flex-col gap-2 relative">
                <button
                  type="button"
                  on:click={() => {
                    isCheckOut = !isCheckOut;
                  }}
                  class="flex flex-col gap-2 bg-btnBg hover:bg-btnBg/80 items-center p-2 rounded-md shadow-md"
                >
                  <div class="relative flex items-center gap-2">
                    <p class="font-FourthHead text-minParaFont cursor-pointer">
                      Go to Cart
                    </p>

                    <img src="/pngs/bag.png" alt="bag-icon" class="size-5" />

                    <div
                      class="bg-btnBg border shadow-md border-black rounded-full w-4 h-4 md:w-6 md:h-6 absolute -top-4 -right-4 flex justify-center items-center font-FourthHead text-leastMiniFont"
                    >
                      <div class="relative overflow-hidden">
                        {#key $selectedBanks.length}
                          <p class="animate-slide-up">
                            {$selectedBanks.length}
                          </p>
                        {/key}
                      </div>
                    </div>
                  </div>
                </button>
                {#key notifications}
                  <p
                    class="animate-slide-up font-Paragraph text-leastMiniFont text-end absolute -bottom-4 right-2"
                    style="color: {$notifications.color}"
                  >
                    {$notifications.message}
                  </p>
                {/key}
              </div>
            {/if}
          </div>
        </div>
        <div
          class={`${
            isFixed
              ? "py-[3.2rem] mx-auto text-center font-FourthHead text-subParaFont "
              : " "
          } hidden md:block `}
        ></div>

        <!-- mobile filters -->
        <div
          id="mobFilter"
          class="{isFixed
            ? 'fixed top-0 grid w-full px-1 md:hidden'
            : 'grid md:hidden w-full'} bg-white md:backdrop-blur-md shadow-md rounded-md border border-fadeColor/50 p-2 px-3 z-50 mx-auto grid-cols-2 gap-3"
        >
          <div class="flex items-center gap-2">
            <!-- filter  -->
            <div class="relative w-auto">
              <button
                type="button"
                class="bg-btnBg hover:bg-btnBg/80 px-3 py-1 border rounded-md"
                on:click={() => (showFilter = !showFilter)}
              >
                <i class="fa-solid fa-filter text-miniParaFont"></i>
              </button>

              {#if showFilter}
                <div
                  use:clickOutside={handleOutsideClick}
                  in:slide={{ duration: 300 }}
                  out:slide={{ duration: 400 }}
                  class="absolute top-full left-0 mt-2 z-50"
                >
                  <div class="relative">
                    <!-- Arrow -->
                    <div
                      class="absolute -top-[6px] left-4 w-3 h-3 bg-white rotate-45 border-t border-l border-gray-300 z-10"
                    ></div>

                    <!-- Dropdown -->
                    <div
                      class="bg-white shadow-md rounded-md border border-gray-300 px-3 w-[14rem]"
                    >
                      <RadioSelection
                        options={sortOptions}
                        bind:value={$applicationData.sortBy}
                        on:select={handleSelect}
                      />
                    </div>
                  </div>
                </div>
              {/if}
            </div>

            <!-- search by banks  -->
            <div
              class="relative border border-fadeColor/50 rounded-md w-full flex items-center h-full search-wrapper {clicked
                ? 'expanded'
                : ''}"
            >
              <button
                type="button"
                class="bg-btnBg text-black h-full px-2 cursor-pointer flex items-center justify-center"
                on:click={handleClick}
              >
                <i class="fa-solid fa-magnifying-glass text-miniParaFont"></i>
              </button>

              {#if showInput}
                <input
                  class="bg-white outline-none font-Paragraph text-miniParaFont md:text-subParaFont w-full py-2"
                  type="text"
                  bind:value={SelectedBankName}
                  on:input={() => {
                    $applicationData.sortBy = "filter the results";
                    filterBanks();
                  }}
                  placeholder="Any specific bank"
                  transition:fly={{ x: 0, duration: 300 }}
                />
              {/if}
            </div>
          </div>

          <!-- cart and tenure  -->
          <div class="flex items-center gap-2 justify-self-end">
            <div>
              <select
                name=""
                id=""
                class="shadow-md border inset-1 p-2 rounded-md outline-none focus:ring-1 ring-btnBg text-miniParaFont"
              >
                <option value={$applicationData.mortgageYear}
                  >{`${$applicationData.mortgageYear} yr`}</option
                >
              </select>
            </div>
            {#if plotLoanFeature.cartNavbar || $applicationData.LoanName === "Plot Loan"}
              <button
                type="button"
                on:click={() => {
                  isCheckOut = !isCheckOut;
                }}
                class="flex flex-col gap-2 bg-btnBg hover:bg-btnBg/80 items-center p-3 rounded-md shadow-md"
              >
                <div class="relative flex items-center gap-2">
                  <img src="/pngs/bag.png" alt="bag-icon" class="size-3" />

                  <div
                    class="bg-btnBg border shadow-md border-black rounded-full w-4 h-4 md:w-6 md:h-6 absolute -top-4 -right-4 flex justify-center items-center font-FourthHead text-leastMiniFont"
                  >
                    <div class="relative overflow-hidden">
                      {#key $selectedBanks.length}
                        <p class="animate-slide-up">
                          {$selectedBanks.length}
                        </p>
                      {/key}
                    </div>
                  </div>
                </div>
              </button>
            {/if}
          </div>
        </div>

        <!-- {@html $selectedCheckList} -->
        <div
          class={`${
            isFixed
              ? "py-[0.9rem] mx-auto text-center font-FourthHead text-subParaFont"
              : " "
          } md:hidden `}
        ></div>

        <div
          class="flex flex-row md:flex-col gap-4 carousel-track overflow-y-hidden snap-x snap-mandatory scroll-smooth pb-4 sm:p-0 relative w-full pt-4"
        >
          {#if $applicationData.BankCardData}
            {#each $applicationData.BankCardData as bank, i}
              {#if $applicationData.PlotLoanActivity == "New Loan" && (bank.LoanEligibility > 0 || bank.SanctionAmount > 0)}
                {#if bank.LoanTenure / 12 >= $applicationData.mortgageYear}
                  <div class="flex flex-col gap-4">
                    <NewPlotLoanOfferCard
                      applications={Applications}
                      {paymentStatus}
                      {data}
                      {i}
                      {bank}
                      bind:isCheckOut
                    />
                  </div>
                {/if}
              {:else if $applicationData.PlotLoanActivity != "New Loan" && (bank.LoanEligibility > 0 || bank.SanctionAmount > 0) && !$applicationData.hasOwnProperty("ExtraConstructionLoan")}
                {#if bank.LoanTenure / 12 >= $applicationData.mortgageYear}
                  <div class="flex flex-col gap-4">
                    <NewPlotLoanOfferCard
                      applications={Applications}
                      {paymentStatus}
                      {data}
                      {i}
                      {bank}
                      bind:isCheckOut
                    />
                  </div>
                {/if}
              {:else if $applicationData.PlotLoanActivity != "New Loan" && (bank.LoanEligibility > 0 || bank.SanctionAmount > 0) && $applicationData.ExtraConstructionLoan == "Yes"}
                {#if bank.LoanTenure / 12 >= $applicationData.mortgageYear}
                  <div class="flex flex-col gap-4">
                    <BtPlotLoanOfferCard
                      applications={Applications}
                      {paymentStatus}
                      {data}
                      {i}
                      {bank}
                      bind:isCheckOut
                    />
                  </div>
                {/if}
              {/if}
            {/each}
          {/if}
        </div>
      </div>
    </div>
  </section>
{:else}
  <div class=" fixed inset-0 flex items-center justify-center z-50">
    <Loader />
  </div>
{/if}

<Modal
  bind:showModal={isCheckOut}
  bind:dialog={dialogBox}
  modalTitle="Order Summary"
>
  {#if $selectedBanks.length > 0}
    <div class="w-full pt-4 pb-2 flex flex-col gap-[4rem]">
      <div class="flex flex-col gap-2">
        {#each $selectedBanks as selected, i (selected.bank)}
          <div
            transition:fly={{
              y: 10,
              opacity: 0,
              duration: 300,
              easing: quintOut,
            }}
            class="flex justify-between items-center"
          >
            <p
              class="font-FifthHead md:font-FourthHead text-minParaFont md:text-subParaFont"
            >
              {selected.bank}
            </p>
            <div class="flex gap-2 items-center">
              <button type="button" on:click={() => deleteItems(i)}>
                <i class="fa-solid fa-trash"></i>
              </button>
              <p class="font-Paragraph text-subParaFont md:text-paraFont">
                ₹ {selected.amount}
              </p>
            </div>
          </div>
        {/each}
      </div>
      {#if $selectedBanks.length > 1}
        <div class="border-t border-borderColor">
          <div class="flex justify-between pt-2">
            <p
              class="font-FifthHead md:font-FourthHead text-minParaFont md:text-subParaFont"
            >
              Total
            </p>
            <p class="font-Paragraph text-subParaFont md:text-paraFont">
              ₹{$selectedBanks.reduce((sum, item) => sum + item.amount, 0)}
            </p>
          </div>
        </div>
      {/if}
      <RazorpayCheckout
        planName="DownLoad Report"
        amount={$selectedBanks.reduce((sum, item) => sum + item.amount, 0)}
        description="payment to download detailed Loan Report"
        buttonText="Pay Now"
        onClick={() => (isCheckOut = !isCheckOut)}
      />
    </div>
  {:else}
    <div class="flex flex-col gap-4 justify-center mx-auto min-h-[10rem]">
      <div class="relative flex justify-center items-center mx-auto">
        <img src="/pngs/cart.png" alt="cart-icon" class="size-18 md:size-8" />
        <div
          class="bg-btnBg rounded-full w-8 h-8 md:w-6 md:h-6 absolute -bottom-2 -right-2 flex justify-center items-center font-FourthHead text-miniParaFont"
        >
          <div class="relative overflow-hidden">
            <p class="animate-slide-up">{$selectedBanks.length}</p>
          </div>
        </div>
      </div>
      <p class="font-FourthHead text-minParaFont text-center">
        Your Cart is Empty
      </p>
    </div>
  {/if}
</Modal>

<style>
  .animate-slide-up {
    animation: slide-up 0.3s ease-in-out;
  }

  @keyframes slide-up {
    0% {
      transform: translateY(100%);
      opacity: 0;
    }
    100% {
      transform: translateY(0%);
      opacity: 1;
    }
  }
  .carousel-track {
    scrollbar-width: none;
  }
  .carousel-track::-webkit-scrollbar {
    display: none;
  }

  .search-wrapper {
    width: 2.5rem;
    transition: width 0.3s ease;
    overflow: hidden;
  }

  .search-wrapper.expanded {
    width: 100%;
  }
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    margin: 0;
  }
</style>
