<script lang="ts">
  import { applicationData } from "$lib/store/stores.js";
  import { notifications, selectedBanks } from "$lib/store/cart/cart";
  import { fly, slide } from "svelte/transition";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import NewOfferCard from "$lib/components/NewOfferCard.svelte";
  import Modal from "$lib/components/OfferModal.svelte";
  import NotIdentifiedOfferCard from "$lib/components/NotIdentifiedOfferCard.svelte";
  import BtOfferCard from "$lib/components/BTOfferCard.svelte";
  import { quintOut } from "svelte/easing";
  import RadioSelection from "$lib/components/RadioSelection.svelte";
  import { clickOutside } from "$lib/actions/clickOutside";
  import TopUpHlOfferCard from "$lib/components/TopUpHLOfferCard.svelte";
  import RazorpayCheckout from "$lib/components/RazorpayCheckout.svelte";
  import Loader from "$lib/components/Loader.svelte";
  import { homeLoanFeature } from "$lib/data/features.js";
  import OfferPageModelIncomeSelection from "$lib/components/OfferPageModelIncomeSelection.svelte";
  import { downloadPdf, progress } from "$lib/utils/pdfDownload";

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
  ////////// code for typing style ///////////////////
  let showIncomeModel = false;
  const fullText =
    "We’ve checked your Turnover/Gross Receipt, Net Profit, Depreciation, and Interest on Loan, and used the highest value for the calculation. Which self-employed applicant is responsible for repaying the loan? Want to choose a different income type?";
  let displayedText = "";
  let index = 0;

  const typingSpeed = 50; // milliseconds per character
  let typingDone = false; // ✅ Boolean value to track typing completion

  function type() {
    if (index < fullText.length) {
      displayedText += fullText[index];
      index++;
      setTimeout(type, typingSpeed);
    } else {
      typingDone = true; // ✅ Set to true when typing completes
    }
  }

  $: {
    if ($applicationData.BankCardData) {
      detailShow = new Array($applicationData.BankCardData.length).fill(false);
    }
  }

  function checkMobile() {
    isMobile = window.innerWidth <= 768;
  }

  async function callApi() {
    try {
      const res = await fetch("/api/offerCalculation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify($applicationData),
      });
      if (res.ok) {
        dataOfObject = await res.json();
        $applicationData.BankCardData = dataOfObject.data?.BankCardData;
        loaderValue = false;
        type();
      }
    } catch (err) {
      console.error("API error:", err);
    }
  }

  $: if (dataOfObject) {
    if (
      $applicationData.LoanType !== "New Loan" &&
      $applicationData.LoanType === "Top-up Only"
    ) {
      const idx = $applicationData.BankCardData.findIndex(
        (b) => b.BankName === $applicationData.selectSingleBank
      );
      if (idx > -1) {
        const [matched] = $applicationData.BankCardData.splice(idx, 1);
        $applicationData.BankCardData.unshift(matched);
      }
    }

    loadedBankCardData = dataOfObject.data?.BankCardData;
    TenureOptions = dataOfObject.data?.TenureOptions;
    $applicationData.applicantsEligibilityData =
      dataOfObject.data?.applicantsEligibilityData;
  }

  function filterBanks() {
    $applicationData.BankCardData = loadedBankCardData;
    const { sortBy } = $applicationData;

    if (sortBy !== "filter the results") {
      $applicationData.BankCardData.sort((a, b) => {
        const rateA = a.InterestRate;
        const rateB = b.InterestRate;
        const loanA =
          a.SanctionAmount > 0 ? a.SanctionAmount : a.LoanEligibility;
        const loanB =
          b.SanctionAmount > 0 ? b.SanctionAmount : b.LoanEligibility;

        if (sortBy === "Decreasing interest rate") return rateB - rateA;
        if (sortBy === "Increasing interest rate") return rateA - rateB;
        if (sortBy === "Maximum loan amount") return loanB - loanA;
        if (sortBy === "Minimum loan amount") return loanA - loanB;
        return 0;
      });
    } else if (SelectedBankName) {
      const bank = SelectedBankName.toLowerCase();
      $applicationData.BankCardData = $applicationData.BankCardData.filter(
        (item) => {
          if (bank === "sbi" || bank === "sb")
            return item.BankName === "State Bank of India";
          if (bank === "pnb" || bank === "pn")
            return ["Punjab National Bank", "PNB Housing Finance"].includes(
              item.BankName
            );
          return item.BankName.toLowerCase().includes(bank);
        }
      );
    }
  }

  const handleScroll = () => {
    const y = window.scrollY;
    if (y >= originalOffsetTop && !isMobile) isFixed = true;
    else if (y >= mobOriginalOffsetTop && isMobile) isFixed = true;
    else isFixed = false;
  };

  function showAllbanks() {
    showAllCard = !showAllCard;
  }

  function deleteItems(index) {
    $selectedBanks.splice(index, 1);
    $selectedBanks = $selectedBanks;
  }

  $: if ($notifications.message) {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      notifications.set({ message: "", color: "" });
    }, 2000);
  }

  const handleSelect = (val) => {
    applicationData.sortBy = val;
    SelectedBankName = "";
    filterBanks();
    showFilter = false;
  };

  function handleOutsideClick() {
    showFilter = false;
  }

  function handleClick() {
    showInput = true;
    clicked = !clicked;
  }

  onMount(() => {
    //mobile check and resize listener
    checkMobile();
    const handleResize = () => checkMobile();
    window.addEventListener("resize", handleResize);

    // filterCard and mobFilter scroll listener
    const filterCard = document.getElementById("filterCard");
    const mobFilter = document.getElementById("mobFilter");
    $applicationData.sortBy = "filter the results";

    if (filterCard || mobFilter) {
      originalOffsetTop =
        filterCard?.getBoundingClientRect().top + window.scrollY || 0;
      mobOriginalOffsetTop =
        mobFilter?.getBoundingClientRect().top + window.scrollY || 0;
      window.addEventListener("scroll", handleScroll);
    }

    // API call delay
    setTimeout(async () => {
      if ($applicationData) {
        await callApi();
      }
    }, 300);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
    };
  });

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

    paymentStatus = state;

    if (state === "payment_completed") {
      // console.log("success hua hai");
    }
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
    {#if $applicationData.anyBusinessman == "Yes"}
      <div class=" ">
        {#if $applicationData.takeHighestIncome == "Yes"}
          <p
            class="font-Paragraph text-paraFont bg-gradient-to-r from-green-600 via-blue-500 to-purple-600 bg-clip-text text-transparent"
          >
            {displayedText}
          </p>
        {/if}
        {#if typingDone || $applicationData.takeHighestIncome == "Self selected by user"}
          <div class=" flex gap-3">
            <span class=" font-FourthHead text-paraFont">Click here.. </span>
            <button
              class="blinking-cursor text-miniParaFont font-Paragraph text-blue-600 underline underline-offset-2 hover:text-blue-800"
              on:click={() => {
                (showIncomeModel = true),
                  (displayedText = ""),
                  (typingDone = false);
              }}
            >
              Change Income Type
            </button>
          </div>
        {/if}
        <OfferPageModelIncomeSelection
          bind:show={showIncomeModel}
          bind:loaderValue
          onClick={() => {
            callApi();
            typingDone = true;
          }}
        />
      </div>
    {/if} 
    <!-- <div class="no-print">
      <div class="inline-block">
        <div class="relative w-full">
          <div class="bg-gray-300 h-2 rounded-lg w-full"></div>
          <div
            class="bg-green-300 h-2 rounded-lg absolute top-0 left-0 transition-all duration-500"
            style="width: {$progress}%"
          ></div>
        </div>

        <button
          on:click={() => downloadPdf("Home Loan")}
          class="border mt-2 bg-blue-200 p-2">Download Home Loan guide</button
        >
      </div>
    </div> -->
    {#if !showIncomeModel}
      <div class="mx-auto">
        <div class="lg:hidden">
          <h3
            class="uppercase font-FourthHead text-miniSubHead sm:text-minSubHead md:text-minHeadFont text-center"
          >
            Personalized Offers
          </h3>
        </div>

        <div class="flex sm:mt-4 md:mt-0 flex-col rounded-md w-full">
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

            <!-- cart and tenure  -->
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
              {#if homeLoanFeature.cartNavbar || $applicationData.LoanName === "Home Loan"}
                <div class="flex flex-col gap-2 relative">
                  <button
                    type="button"
                    on:click={() => {
                      isCheckOut = !isCheckOut;
                    }}
                    class="flex flex-col gap-2 bg-btnBg hover:bg-btnBg/80 items-center p-2 rounded-md shadow-md"
                  >
                    <div class="relative flex items-center gap-2">
                      <p
                        class="font-FourthHead text-minParaFont cursor-pointer"
                      >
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
              {#if homeLoanFeature.cartNavbar || $applicationData.LoanName === "Home Loan"}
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

          <!-- <button on:click={()=>{
     
        goto('/pdf-guide?pageData=Home Loan')
      }  }>
        clicks
      </button> -->
          <!-- {@html $selectedCheckList} -->
          <div
            class={`${
              isFixed
                ? "py-[0.9rem] mx-auto text-center font-FourthHead text-subParaFont"
                : " "
            } md:hidden `}
          ></div>

          <!-- New Component added  -->
          <div
            class="flex {showAllCard
              ? 'flex-col'
              : 'flex-row'} md:flex-col gap-4 carousel-track overflow-y-hidden snap-x snap-mandatory scroll-smooth pb-4 sm:p-0 relative w-full pt-4"
          >
            {#if $applicationData.BankCardData}
              {#each $applicationData.BankCardData as bank, i}
                {#if $applicationData.LoanType == "New Loan" && $applicationData.propertyIdentified == "Yes" && (bank.LoanEligibility > 0 || bank.SanctionAmount > 0)}
                  {#if bank.LoanTenure / 12 >= $applicationData.mortgageYear}
                    <div class="flex flex-col gap-4">
                      <NewOfferCard
                        applications={Applications}
                        {paymentStatus}
                        {data}
                        {i}
                        {bank}
                        bind:isCheckOut
                      />
                    </div>
                  {/if}
                {:else if $applicationData.LoanType == "New Loan" && $applicationData.propertyIdentified == "No" && (bank.LoanEligibility > 0 || bank.SanctionAmount > 0)}
                  <NotIdentifiedOfferCard
                    applications={Applications}
                    {paymentStatus}
                    {data}
                    {i}
                    {bank}
                    bind:isCheckOut
                  />
                {:else if $applicationData.LoanType != "New Loan" && $applicationData.LoanType != "Top-up Only" && (bank.LoanEligibility > 0 || bank.SanctionAmount > 0)}
                  {#if bank.BankName != $applicationData.selectSingleBank}
                    <BtOfferCard
                      applications={Applications}
                      {paymentStatus}
                      {data}
                      {i}
                      {bank}
                      bind:isCheckOut
                    />
                  {/if}
                {:else if $applicationData.LoanType != "New Loan" && $applicationData.LoanType == "Top-up Only" && (bank.LoanEligibility > 0 || bank.SanctionAmount > 0)}
                  {#if bank.BankName == $applicationData.selectSingleBank}
                    <div class="flex flex-col gap-2 w-full">
                      <TopUpHlOfferCard
                        cardWidth={"w-[99vw]"}
                        applications={Applications}
                        {paymentStatus}
                        {data}
                        {i}
                        {bank}
                        bind:isCheckOut
                      />

                      <div class="px-1">
                        <button
                          type="button"
                          on:click={() => {
                            showAllbanks();
                          }}
                          class="font-FifthHead text-miniParaFont underline underline-offset-4 hover:no-underline decoration-btnBg"
                          >View All BT with Top-up offers from other Banks <span
                            ><i
                              class={`fa-solid ${!showAllCard ? "fa-angles-down" : "fa-angles-up"}`}
                            ></i></span
                          ></button
                        >
                      </div>
                    </div>
                  {:else if $applicationData.showResultOfBtWithTopUp == "Yes"}
                    <div class="flex flex-col gap-2 w-full">
                      <TopUpHlOfferCard
                        cardWidth={"w-[99vw]"}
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
          <!-- View All BT with Top-up offers from other Banks  -->
          {#if $applicationData.BankCardData && showAllCard}
            <div
              class="flex flex-row md:flex-col gap-4 carousel-track overflow-x-auto overflow-y-hidden snap-x snap-mandatory scroll-smooth pb-4 sm:p-0 relative w-full pt-4"
            >
              {#each $applicationData.BankCardData as bank, i}
                {#if bank.BankName !== $applicationData.selectSingleBank}
                  <div class=" ">
                    <TopUpHlOfferCard
                      cardWidth={"w-[85vw]"}
                      applications={Applications}
                      {paymentStatus}
                      {data}
                      {i}
                      {bank}
                      bind:isCheckOut
                    />
                  </div>
                {/if}
              {/each}
            </div>
          {/if}
        </div>
      </div>
    {/if}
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
        {#each $selectedBanks as selected, i}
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
              {selected.BankName}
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
        on:status={handleStatus}
        planName="Download Report"
        amount={$selectedBanks.length * 499}
        description="Payment to download detailed Loan Report"
        buttonText="Pay Now"
        onClick={async () => {
          isCheckOut = false;
          await buyNow($selectedBanks);
        }}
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

  .blinking-cursor {
    animation: blink 3s steps(2, start) infinite;
    font-weight: bold;
    color: currentColor;
  }

  @keyframes blink {
    25% {
      opacity: 1;
    }
    50% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
</style>
