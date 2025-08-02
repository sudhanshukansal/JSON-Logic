<script lang="ts">
  import { notifications, selectedBanks } from "$lib/store/cart/cart";
  import { roundnum } from "$lib/utils/roundNum";
  import { slide } from "svelte/transition";
  import { applicationData } from "$lib/store/stores";
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import { homeLoanFeature } from "$lib/data/features";
  import { tick } from "svelte";

  export let bank = {};
  export let applications = {};
  export let cardWidth = "w-full";
  export let showAllCard = false;
  export let i;
  export let data;
  export let isCheckOut;
  export let paymentStatus;

  let userNumber = page.data.user?.mobileNumber;

  let showMore = false;
  let isLoading = false;
  let reportPurchased: string;
  let applied: string;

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

  function buyNowToggle(item) {
    const index = $selectedBanks.findIndex(
      (bank) => bank.BankName === item.BankName
    );

    if (index !== -1) {
      $selectedBanks.splice(index, 1);
      $selectedBanks = [...$selectedBanks];
      notifications.set({
        message: "Item Removed from Cart",
        color: "#ef4444",
      });
    } else {
      $selectedBanks = [...$selectedBanks, item];
      notifications.set({
        message: "Added to Cart",
        color: "#ffcc00",
      });
    }

    // Only show checkout if at least 1 bank is selected
    isCheckOut = $selectedBanks.length > 0;
  }

  function toggleCart(item) {
    let data = {
      ...item,
      amount: 499,
    };

    if ($selectedBanks.some((item) => item.BankName == data.BankName)) {
      let deletedIndex = $selectedBanks.findIndex(
        (item) => item.BankName == data.BankName
      );
      $selectedBanks.splice(deletedIndex, 1);
      $selectedBanks = [...$selectedBanks];
      notifications.set({
        message: "Item Removed",
        color: "#ef4444",
      });
    } else {
      $selectedBanks = [...$selectedBanks, data];
      notifications.set({
        message: "Added to Cart",
        color: "#ffcc00",
      });
    }
  }

  let reportFeatureList = [
    {
      title: "Approval Probability",
      icon: "/pngs/approvalProbab.png",
      iconAltName: "approvalProbab-icon",
    },
    {
      title: "Income & CIBIL Score Analysis",
      icon: "/pngs/cibilAnlysis.png",
      iconAltName: "cibilAnlysis-icon",
    },
    {
      title: "Smart Alternatives",
      icon: "/pngs/smartAlter.png",
      iconAltName: "smartAlter-icon",
    },
    {
      title: "Simplified Jargon",
      icon: "/pngs/simpleJargon.png",
      iconAltName: "simpleJargon-icon",
    },
    {
      title: "Comparison with Top 2 Banks",
      icon: "/pngs/compareBanks.png",
      iconAltName: "compareBanks-icon",
    },
    {
      title: "Do's & Don'ts",
      icon: "/pngs/dosNdonts.png",
      iconAltName: "dosNdonts-icon",
    },
    {
      title: "Fees & Charges",
      icon: "/pngs/feeCarges.png",
      iconAltName: "feeCarges-icon",
    },
    {
      title: "Pre & Post Disbursal Support",
      icon: "/pngs/preSupport.png",
      iconAltName: "preSupport-icon",
    },
  ];

  async function handleSubmit(bank) {
    isLoading = true;

    try {
      if (!Array.isArray($applicationData.appliedThroughDigitalDSA)) {
        $applicationData.appliedThroughDigitalDSA = [];
      }

      // Add applied fields
      const appliedFields = {
        isApplied: "Applied",
        appliedDate: appliedDate,
        appliedTime: appliedTime,
      };

      const existingIndex = $applicationData.appliedThroughDigitalDSA.findIndex(
        (entry) => entry.BankName === bank.BankName
      );

      if (existingIndex !== -1) {
        // Merge new applied fields into existing record
        Object.assign(
          $applicationData.appliedThroughDigitalDSA[existingIndex],
          appliedFields
        );
      } else {
        // Add new entry
        $applicationData.appliedThroughDigitalDSA.push({
          ...bank,
          ...appliedFields,
        });
      }

      const response = await fetch("/api/submitApplication", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ applicationData: $applicationData, userNumber }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error during submission:", errorData);
      } else {
        await Promise.all([
          tick(),
          new Promise((resolve) => setTimeout(resolve, 1000)),
        ]);
        goto("/apply-through-DigitalDSA");
      }
    } catch (error) {
      console.error("Error during submission:", error);
    } finally {
      isLoading = false;
    }
  }

  // check weather the user has applied for the same bank or not
  $: {
    Array(applications).map((item) => {
      item.map((app) => {
        if (app.ApplicationId == $applicationData.ApplicationId) {
          let applications = app;
          if (applications.appliedThroughDigitalDSA) {
            applications.appliedThroughDigitalDSA.map((appliedBank) => {
              if (appliedBank.BankName == bank.BankName) {
                applied = appliedBank.isApplied;

                if (appliedBank.isPurchased) {
                  reportPurchased = appliedBank.isPurchased;
                }
              }
            });
          }
        }
      });
    });
  }
</script>

<!-- desktop view  -->
<div class="hidden md:flex flex-col gap-[1rem] pt-2 w-full">
  <div class="flex flex-col w-full bg-white rounded-lg shadow-md relative">
    <div class="w-full p-4 flex flex-col gap-[1rem]">
      <div
        class="shadow-mainBg/50 bg-gray-100 w-[30vw] sm:w-[20vw] md:w-[8rem] absolute left-0 top-0 p-2 border rounded-tl-md border-borderColor shadow-md flex justify-center items-center"
      >
        <div class="absolute top-0 left-0 h-full w-1 bg-btnBg"></div>
        <img
          class="h-[1rem] md:h-[1.5rem]"
          src={bank.BankLogo}
          alt="bankLogo"
          loading="lazy"
        />
      </div>

      <!-- add to cart  -->
      {#if $applicationData.LoanName === "Home Loan" && reportPurchased != "Purchased"}
        <div class="px-2 absolute right-0 top-0 md:top-1">
          <div class="px-2 py-3">
            {#if $selectedBanks.some((item) => item.BankName == bank.BankName)}
              <div class=" flex gap-1">
                <button
                  type="button"
                  class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                  on:click={() => {
                    toggleCart(bank);
                  }}
                  ><span>
                    <i class="fa-solid fa-check-square text-btnBg"></i></span
                  >
                  Add Report to Cart
                </button>
              </div>
            {:else}
              <div class=" flex gap-1">
                <button
                  type="button"
                  class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                  on:click={() => {
                    toggleCart(bank);
                  }}
                >
                  <span
                    ><i class="fa-regular fa-square border-iconColor"></i></span
                  >
                  Add Report to Cart
                </button>
              </div>
            {/if}
          </div>
        </div>
      {/if}

      <div class="flex flex-col gap-2 pt-[2.5rem] md:pt-[2rem]">
        <h2
          class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
        >
          Sanction Details
        </h2>

        <div class="grid grid-cols-3 gap-3 lg:gap-[2rem]">
          <div
            class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
          >
            <div class="flex flex-col gap-1 lg:gap-2">
              <div class="flex gap-2 items-center">
                <img
                  src="/pngs/loanType.png"
                  alt="loan type-icon"
                  class="h-[1.5rem] hidden md:block"
                />
                <div class="relative">
                  <div>
                    <p
                      class="text-leastMiniFont sm:text-miniParaFont md:text-minParaFont font-Paragraph md:font-FourthHead"
                    >
                      Sanctionable Amount
                    </p>
                  </div>
                  <button class="absolute -top-2 hidden lg:-right-5">
                    <img
                      src="/pngs/ques.png"
                      alt="ques-icon"
                      class="h-[1rem] hidden md:block"
                    />
                  </button>
                </div>
              </div>

              <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                <p
                  class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                >
                  {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString(
                    "en-IN"
                  )}`}
                </p>
              </div>
            </div>
            <button class="absolute top-2 hidden right-2">
              <img src="/pngs/ques.png" alt="ques-icon" class="h-[1rem]" />
            </button>
          </div>

          <div
            class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
          >
            <div class="flex flex-col gap-1 lg:gap-2">
              <div class="flex gap-2 items-center">
                <img
                  src="/pngs/estimateEmi.png"
                  alt="roi-icon"
                  class="h-[1.5rem] hidden md:block"
                />
                <div class="relative">
                  <p
                    class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                  >
                    Estimate EMI
                  </p>
                  <button class="absolute -top-2 hidden lg:-right-5">
                    <img
                      src="/pngs/ques.png"
                      alt="ques-icon"
                      class="h-[1rem] hidden md:block"
                    />
                  </button>
                </div>
              </div>

              <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                <p
                  class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                >
                  {`₹ ${roundnum(bank.TotalEMI, 100).toLocaleString("en-IN")}`}
                </p>
              </div>
            </div>
            <button class="absolute top-2 hidden right-2">
              <img src="/pngs/ques.png" alt="ques-icon" class="h-[1rem]" />
            </button>
          </div>

          <div
            class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
          >
            <div class="flex flex-col gap-1 lg:gap-2">
              <div class="flex gap-2 items-center">
                <img
                  src="/pngs/roi.png"
                  alt="roi-icon"
                  class="h-[1.5rem] hidden md:block"
                />
                <div class="relative">
                  <p
                    class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                  >
                    ROI
                  </p>
                  <button class="absolute -top-2 hidden lg:-right-5">
                    <img
                      src="/pngs/ques.png"
                      alt="ques-icon"
                      class="h-[1rem] hidden md:block"
                    />
                  </button>
                </div>
              </div>

              <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                <p
                  class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                >
                  {`${bank.InterestRate}%`}
                </p>
              </div>
            </div>
            <button class="absolute top-2 hidden right-2">
              <img src="/pngs/ques.png" alt="ques-icon" class="h-[1rem]" />
            </button>
          </div>
        </div>
      </div>

      <!-- disbursal  -->
      <div class="flex flex-col gap-2">
        <h2
          class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
        >
          Disbursal Details
        </h2>

        {#if bank.TopUpDetails?.TopUpAmount > 0 && !bank.TopUpDetails?.LapEMI > 0}
          <div class="grid grid-cols-2 gap-4">
            {#if $applicationData.selectSingleBank !== bank.BankName}
              <div
                class="flex flex-col gap-4 p-4 inset-1 border rounded-md shadow-md {bank
                  .TopUpDetails?.TopUpAmount > 0
                  ? 'col-span-1'
                  : 'col-span-2'}"
              >
                <div class="flex justify-between items-center">
                  <div class="flex gap-2 items-center">
                    <div
                      class="flex flex-col md:gap-1 w-8 h-8 lg:w-10 lg:h-10 p-2 bg-[#eff6ff] rounded-full relative"
                    >
                      <img
                        src="/pngs/newHome.png"
                        alt="market-icon"
                        class="h-3 hidden sm:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                      />
                    </div>
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      As Outstanding
                    </p>
                  </div>
                </div>
                <div class="grid grid-cols-1 gap-2">
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>Loan Amount</p>
                    <p class="font-FifthHead">
                      {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>EMI</p>
                    <p class="font-FifthHead">
                      {`₹ ${roundnum(bank.EmiOfPrincipalOutstanding, 100).toLocaleString("en-IN")}`}
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>ROI</p>
                    <p class="font-FifthHead">
                      {`${bank.InterestRate}%`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >p.a</span
                      >
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>Tenure</p>
                    <p class="font-FifthHead">
                      {`${bank.LoanTenure / 12}`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >Years</span
                      >
                    </p>
                  </div>
                </div>
              </div>
            {/if}
            <div
              class="flex flex-col gap-4 p-4 inset-1 border rounded-md shadow-md"
            >
              <div class="flex justify-between items-center">
                <div class="flex gap-2 items-center">
                  <div
                    class="flex flex-col md:gap-1 w-8 h-8 lg:w-10 lg:h-10 p-2 bg-[#ecfdf5] rounded-full relative"
                  >
                    <img
                      src="/pngs/add.png"
                      alt="market-icon"
                      class="h-3 hidden sm:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                    />
                  </div>
                  <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                    As Top-Up Loan
                  </p>
                </div>
                <div class="hidden gap-2">
                  <img
                    src="/pngs/calender.png"
                    alt="tenure-icon"
                    class="h-[1.4rem]"
                  />
                  <p class="font-FifthHead">
                    {`${bank.TopUpDetails?.TopUpTenure}`}
                    <span
                      class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                      >Yrs</span
                    >
                  </p>
                </div>
              </div>

              <div class="grid grid-cols-1 gap-2">
                <div
                  class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                >
                  <p>Loan Amount</p>
                  <p class="font-FifthHead">
                    {`₹ ${roundnum(bank.TopUpDetails?.TopUpAmount, 100).toLocaleString("en-IN")}`}
                  </p>
                </div>
                <div
                  class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                >
                  <p>EMI</p>
                  <p class="font-FifthHead">
                    {`₹ ${roundnum(bank.TopUpDetails?.TopUpEmi, 100).toLocaleString("en-IN")}`}
                  </p>
                </div>
                <div
                  class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                >
                  <p>ROI</p>
                  <p class="font-FifthHead">
                    {`${bank.TopUpDetails?.TopUpInterst}%`}
                    <span
                      class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                      >p.a</span
                    >
                  </p>
                </div>
                <div
                  class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                >
                  <p>Tenure</p>
                  <p class="font-FifthHead">
                    {`${bank.TopUpDetails?.TopUpTenure / 12}`}
                    <span
                      class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                      >Years</span
                    >
                  </p>
                </div>
              </div>
            </div>
          </div>
        {/if}

        {#if bank.TopUpDetails?.TopUpAmount > 0 && bank.TopUpDetails?.LapEMI > 0}
          <div
            class="grid {$applicationData.selectSingleBank !== bank.BankName
              ? 'grid-cols-3'
              : 'grid-cols-2'} gap-4"
          >
            {#if bank.TopUpDetails?.TopUpAmount > 0}
              {#if $applicationData.selectSingleBank !== bank.BankName}
                <div
                  class="flex flex-col gap-4 p-4 inset-1 border rounded-md shadow-md {bank
                    .TopUpDetails?.TopUpAmount > 0
                    ? 'col-span-1'
                    : 'col-span-2'}"
                >
                  <div class="flex justify-between items-center">
                    <div class="flex gap-2 items-center">
                      <div
                        class="flex flex-col md:gap-1 w-8 h-8 lg:w-10 lg:h-10 p-2 bg-[#eff6ff] rounded-full relative"
                      >
                        <img
                          src="/pngs/newHome.png"
                          alt="market-icon"
                          class="h-3 hidden sm:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                      >
                        As Outstanding
                      </p>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 gap-2">
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Loan Amount</p>
                      <p class="font-FifthHead">
                        {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>EMI</p>
                      <p class="font-FifthHead">
                        {`₹ ${roundnum(bank.EmiOfPrincipalOutstanding, 100).toLocaleString("en-IN")}`}
                        <!-- {`₹ ${roundnum(bank.currentEMIs, 100).toLocaleString("en-IN")}`} -->
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>ROI</p>
                      <p class="font-FifthHead">
                        {`${bank.InterestRate}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Tenure</p>
                      <p class="font-FifthHead">
                        {`${bank.LoanTenure / 12}`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >Years</span
                        >
                      </p>
                    </div>
                  </div>
                </div>
              {/if}
              <!-- top-up  -->
              <div
                class="flex flex-col gap-4 p-4 inset-1 border rounded-md shadow-md"
              >
                <div class="flex justify-between items-center">
                  <div class="flex gap-2 items-center">
                    <div
                      class="flex flex-col md:gap-1 w-8 h-8 lg:w-10 lg:h-10 p-2 bg-[#ecfdf5] rounded-full relative"
                    >
                      <img
                        src="/pngs/add.png"
                        alt="market-icon"
                        class="h-3 hidden sm:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                      />
                    </div>
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      As Top-Up Loan
                    </p>
                  </div>
                  <div class="hidden gap-2">
                    <img
                      src="/pngs/calender.png"
                      alt="tenure-icon"
                      class="h-[1.4rem]"
                    />
                    <p class="font-FifthHead">
                      {`${bank.TopUpDetails?.TopUpTenure}`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >Yrs</span
                      >
                    </p>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-2">
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>Loan Amount</p>
                    <p class="font-FifthHead">
                      {`₹ ${roundnum(bank.TopUpDetails?.TopUpAmount, 100).toLocaleString("en-IN")}`}
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>EMI</p>
                    <p class="font-FifthHead">
                      {`₹ ${roundnum(bank.TopUpDetails?.TopUpEmi, 100).toLocaleString("en-IN")}`}
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>ROI</p>
                    <p class="font-FifthHead">
                      {`${bank.TopUpDetails?.TopUpInterst}%`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >p.a</span
                      >
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>Tenure</p>
                    <p class="font-FifthHead">
                      {`${bank.TopUpDetails?.TopUpTenure / 12}`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >Years</span
                      >
                    </p>
                  </div>
                </div>
              </div>
            {/if}

            {#if bank.TopUpDetails?.LapEMI > 0}
              <div
                class="flex flex-col gap-4 p-4 inset-1 border rounded-md shadow-md col-span-2 sm:col-span-1"
              >
                <div class="flex justify-between items-center">
                  <div class="flex gap-2 items-center">
                    <div
                      class="flex flex-col md:gap-1 w-8 h-8 lg:w-10 lg:h-10 p-2 bg-[#ecfdf5] rounded-full relative"
                    >
                      <img
                        src="/pngs/add.png"
                        alt="market-icon"
                        class="h-3 hidden sm:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                      />
                    </div>
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      As LAP
                    </p>
                  </div>
                  <div class="hidden gap-2">
                    <img
                      src="/pngs/calender.png"
                      alt="tenure-icon"
                      class="h-[1.4rem]"
                    />
                    <p class="font-FifthHead">
                      {`${bank.TopUpDetails?.TopUpTenure / 12}`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >Yrs</span
                      >
                    </p>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-2">
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>Loan Amount</p>
                    <p class="font-FifthHead">
                      {`₹ ${roundnum(bank.TopUpDetails?.LapAmount, 100).toLocaleString("en-IN")}`}
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>EMI</p>
                    <p class="font-FifthHead">
                      {`₹ ${roundnum(bank.TopUpDetails?.LapEMI, 100).toLocaleString("en-IN")}`}
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>Interest Rate</p>
                    <p class="font-FifthHead">
                      {`${bank.TopUpDetails?.LAPInterest}%`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >p.a</span
                      >
                    </p>
                  </div>
                  <div
                    class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                  >
                    <p>Tenure</p>
                    <p class="font-FifthHead">
                      {`${bank.TopUpDetails?.TopUpTenure / 12}`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >Years</span
                      >
                    </p>
                  </div>
                </div>
              </div>
            {/if}
          </div>
        {/if}
      </div>
    </div>

    <div
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 justify-center items-center gap-2 sm:gap-4 w-full p-2 sm:p-3 lg:p-4 bg-slate-100 border-b relative overflow-hidden place-content-center mx-auto mt-4 border-t border-x"
    >
      <button
        on:click={() =>
          (showMore = showMore === bank.BankName ? null : bank.BankName)}
        class="bg-btnBg text-black flex items-center gap-2 justify-center text-center font-FourthHead text-miniParaFont md:text-subParaFont {showMore ===
        bank.BankName
          ? 'rounded-lg'
          : 'rounded-lg'} p-2 sm:p-2 lg:py-3 sm:px-[3rem] lg:px-[2rem] sm:col-span-2 lg:col-start-2 lg:col-span-2"
      >
        {#if $applicationData.LoanName === "Personal Loan"}
          Get Full Report <span class="font-FourthHead">@499</span>
        {:else}
          Coming Soon
        {/if}
        <span>
          <i
            class={`fa-solid fa-angle-${showMore === bank.BankName ? "up" : "down"}`}
          ></i>
        </span>
      </button>

      {#if applied}
        <button
          class="bg-green-500 text-white p-2 sm:p-2 lg:py-3 sm:px-[3rem] font-FourthHead text-miniParaFont md:text-subParaFont lg:col-span-2 flex items-center justify-center rounded-lg cursor-not-allowed"
          >Applied</button
        >
      {:else}
        <button
          on:click={async () => {
            await handleSubmit(bank);
          }}
          class="border border-btnBg p-2 sm:p-2 lg:py-3 sm:px-[3rem] rounded-lg font-FourthHead text-miniParaFont md:text-subParaFont hover:bg-btnBg lg:col-span-2 flex items-center justify-center"
          disabled={isLoading}
        >
          {#if isLoading}
            <svg
              class="animate-spin h-5 w-5 mr-2 text-gray-500"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Applying...
          {:else}
            Apply Through Us
          {/if}
        </button>
      {/if}
    </div>

    {#if showMore === bank.BankName}
      <div
        class="bg-slate-800 p-2 md:p-4 rounded-bl-lg rounded-br-lg relative border-t border-x pt-4"
        in:slide={{ duration: 500 }}
        out:slide={{ duration: 500 }}
      >
        <div class="grid gap-4 w-full">
          <div class="grid grid-cols-4 gap-3 order-2">
            {#each reportFeatureList as featureList}
              <dt
                class="text-miniParaFont font-FifthHead bg-white p-2 flex flex-col items-center gap-4 rounded-lg inset-1 border text-center"
              >
                <div class="h-[1.7rem]">
                  <img
                    src={featureList.icon}
                    alt={featureList.icon}
                    class="h-full"
                  />
                </div>
                <p>{featureList.title}</p>
              </dt>
            {/each}
          </div>
          <div
            class="flex gap-2 justify-between w-full mx-auto items-center text-white"
          >
            <p class="font-FifthHead text-minParaFont">Report Features</p>
            {#if homeLoanFeature.buyNowButton || $applicationData.LoanName === "Personal Loan"}
              <div>
                {#if reportPurchased}
                  <button
                    class="bg-green-500 px-[2rem] text-white py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                    >Purchased</button
                  >
                {:else}
                  <button
                    on:click={() => {
                      // buyNowToggle(bank);
                    }}
                    class="bg-btnBg px-[2rem] text-black py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                    >{#if $applicationData.LoanName === "Personal Loan"}
                      Get Full Report
                    {:else}
                      Coming Soon
                    {/if}</button
                  >
                {/if}
              </div>
            {/if}
          </div>
        </div>
      </div>
    {/if}
  </div>

  {#if showAllCard && i > 0}
    <div class="flex flex-col w-full bg-white rounded-lg shadow-md">
      <div
        class="px-1 md:p-6 relative w-full flex flex-col gap-4 md:gap-[1rem]"
      >
        <div
          class="shadow-mainBg/50 bg-gray-100 w-[30vw] sm:w-[20vw] md:w-[8rem] absolute left-0 top-0 p-2 border rounded-tl-md border-borderColor shadow-md flex justify-center items-center"
        >
          <div class="absolute top-0 left-0 h-full w-1 bg-btnBg"></div>
          <img
            class="h-[1rem] md:h-[1.5rem]"
            src={bank.BankLogo}
            alt="bankLogo"
            loading="lazy"
          />
        </div>

        <!-- add to cart  -->
        {#if $applicationData.LoanName === "Home Loan" && reportPurchased != "Purchased"}
          <div class="px-2 absolute right-0 top-0 md:top-1">
            <div class="px-2 py-3">
              {#if $selectedBanks.some((item) => item.BankName == bank.BankName)}
                <div class=" flex gap-1">
                  <button
                    type="button"
                    class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                    on:click={() => {
                      toggleCart(bank);
                    }}
                    ><span>
                      <i class="fa-solid fa-check-square text-btnBg"></i></span
                    >
                    Add Report to Cart
                  </button>
                </div>
              {:else}
                <div class=" flex gap-1">
                  <button
                    type="button"
                    class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                    on:click={() => {
                      toggleCart(bank);
                    }}
                  >
                    <span
                      ><i class="fa-regular fa-square border-iconColor"
                      ></i></span
                    >
                    Add Report to Cart
                  </button>
                </div>
              {/if}
            </div>
          </div>
        {/if}

        <!-- loan-details  -->
        <div class="w-full pt-[2.5rem] md:pt-[2rem] flex flex-col gap-[2rem]">
          <div class="flex flex-col gap-2">
            <h2
              class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
            >
              Sanction Details
            </h2>

            <div class="grid grid-cols-3 gap-3 lg:gap-[2rem]">
              <div
                class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
              >
                <div class="flex flex-col gap-1 md:gap-2">
                  <div class="flex gap-2 items-center">
                    <img
                      src="/pngs/rupee.png"
                      alt="leaf-icon"
                      class="h-[1.5rem] hidden md:block"
                    />
                    <div class="relative">
                      <div>
                        <p
                          class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                        >
                          Required Amount
                        </p>
                      </div>
                      <button class="absolute -top-2 hidden lg:-right-5">
                        <img
                          src="/pngs/ques.png"
                          alt="ques-icon"
                          class="h-[1rem] hidden md:block"
                        />
                      </button>
                    </div>
                  </div>

                  <div class="flex flex-col lg:gap-1 md:pl-[2rem]">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap text-[#3e61bc]"
                    >
                      {#if $applicationData.topUpAmount > 0}
                        {`₹ ${roundnum($applicationData.topUpAmount + bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                      {:else}
                        {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                      {/if}
                    </p>
                  </div>
                </div>
                <button class="absolute top-2 hidden right-2">
                  <img src="/pngs/ques.png" alt="ques-icon" class="h-[1rem]" />
                </button>
              </div>

              <div
                class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
              >
                <div class="flex flex-col gap-1 lg:gap-2">
                  <div class="flex gap-2 items-center">
                    <img
                      src="/pngs/loanType.png"
                      alt="tenure-icon"
                      class="h-[1.5rem] hidden md:block"
                    />
                    <div class="relative">
                      <div>
                        <p
                          class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                        >
                          Sanctionable Amount
                        </p>
                      </div>
                      <button class="absolute -top-2 hidden lg:-right-5">
                        <img
                          src="/pngs/ques.png"
                          alt="ques-icon"
                          class="h-[1rem] hidden md:block"
                        />
                      </button>
                    </div>
                  </div>

                  <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString(
                        "en-IN"
                      )}`}
                    </p>
                  </div>
                </div>
                <button class="absolute top-2 hidden right-2">
                  <img src="/pngs/ques.png" alt="ques-icon" class="h-[1rem]" />
                </button>
              </div>

              <div
                class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
              >
                <div class="flex flex-col gap-1 lg:gap-2">
                  <div class="flex gap-2 items-center">
                    <img
                      src="/pngs/estimateEmi.png"
                      alt="roi-icon"
                      class="h-[1.5rem] hidden md:block"
                    />
                    <div class="relative">
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                      >
                        Estimate EMI
                      </p>
                      <button class="absolute -top-2 hidden lg:-right-5">
                        <img
                          src="/pngs/ques.png"
                          alt="ques-icon"
                          class="h-[1rem] hidden md:block"
                        />
                      </button>
                    </div>
                  </div>

                  <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.TotalEMI, 100).toLocaleString("en-IN")}`}
                    </p>
                  </div>
                </div>
                <button class="absolute top-2 hidden right-2">
                  <img src="/pngs/ques.png" alt="ques-icon" class="h-[1rem]" />
                </button>
              </div>
            </div>
          </div>

          <!-- disbursal  -->
          <div class="flex flex-col gap-2">
            <h2
              class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
            >
              Disbursal Structure
            </h2>
            {#if bank.principalOutstanding > 0 && !bank.TopUpDetails?.TopUpAmount}
              <div class="flex flex-col">
                <div class="flex justify-between w-full">
                  <div class="flex gap-2 items-center">
                    <p
                      class="font-FourthHead text-minParaFont lg:text-paraFont"
                    >
                      As Home Loan
                    </p>
                  </div>
                  <div class="flex items-center gap-2">
                    <p class="font-FourthHead text-miniParaFont">Tenure</p>
                    <p class="font-FifthHead">
                      {`${bank.LoanTenure / 12}`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >Yrs</span
                      >
                    </p>
                  </div>
                </div>
                <div class="grid grid-cols-3 gap-3 lg:gap-[2rem]">
                  <div
                    class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
                  >
                    <div class="flex flex-col gap-1 md:gap-2">
                      <div class="flex gap-2 items-center">
                        <img
                          src="/pngs/rupee.png"
                          alt="leaf-icon"
                          class="h-[1.5rem] hidden md:block"
                        />
                        <div class="relative">
                          <div>
                            <p
                              class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                            >
                              Loan Amount
                            </p>
                          </div>
                        </div>
                      </div>

                      <div class="flex flex-col lg:gap-1 md:pl-[2rem]">
                        <p class="font-FifthHead">
                          {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
                  >
                    <div class="flex flex-col gap-1 md:gap-2">
                      <div class="flex gap-2 items-center">
                        <img
                          src="/pngs/rupee.png"
                          alt="leaf-icon"
                          class="h-[1.5rem] hidden md:block"
                        />
                        <div class="relative">
                          <div>
                            <p
                              class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                            >
                              EMI
                            </p>
                          </div>
                        </div>
                      </div>

                      <div class="flex flex-col lg:gap-1 md:pl-[2rem]">
                        <p
                          class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`₹ ${roundnum(bank.currentEMIs, 100).toLocaleString("en-IN")}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
                  >
                    <div class="flex flex-col gap-1 md:gap-2">
                      <div class="flex gap-2 items-center">
                        <img
                          src="/pngs/rupee.png"
                          alt="leaf-icon"
                          class="h-[1.5rem] hidden md:block"
                        />
                        <div class="relative">
                          <div>
                            <p
                              class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                            >
                              ROI
                            </p>
                          </div>
                        </div>
                      </div>

                      <div class="flex flex-col lg:gap-1 md:pl-[2rem]">
                        <p
                          class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`${bank.InterestRate}%`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            {/if}

            <div
              class="grid grid-cols-2 {bank.TopUpDetails?.LapEMI > 0
                ? 'grid-cols-3'
                : ''} gap-4"
            >
              {#if bank.TopUpDetails?.TopUpAmount > 0}
                <div
                  class="flex flex-col gap-4 p-4 inset-1 border rounded-md shadow-md {bank
                    .TopUpDetails?.TopUpAmount > 0
                    ? 'col-span-1'
                    : 'col-span-2'}"
                >
                  <div class="flex justify-between items-center">
                    <div class="flex gap-2 items-center">
                      <div
                        class="flex flex-col md:gap-1 w-8 h-8 lg:w-10 lg:h-10 p-2 bg-[#eff6ff] rounded-full relative"
                      >
                        <img
                          src="/pngs/newHome.png"
                          alt="market-icon"
                          class="h-3 hidden sm:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                      >
                        As Home Loan
                      </p>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 gap-2">
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Loan Amount</p>
                      <p class="font-FifthHead">
                        {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>EMI</p>
                      <p class="font-FifthHead">
                        {`₹ ${roundnum(bank.currentEMIs, 100).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>ROI</p>
                      <p class="font-FifthHead">
                        {`${bank.InterestRate}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Tenure</p>
                      <p class="font-FifthHead">
                        {`${bank.LoanTenure / 12}`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >Years</span
                        >
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  class="flex flex-col gap-4 p-4 inset-1 border rounded-md shadow-md"
                >
                  <div class="flex justify-between items-center">
                    <div class="flex gap-2 items-center">
                      <div
                        class="flex flex-col md:gap-1 w-8 h-8 lg:w-10 lg:h-10 p-2 bg-[#ecfdf5] rounded-full relative"
                      >
                        <img
                          src="/pngs/add.png"
                          alt="market-icon"
                          class="h-3 hidden sm:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                      >
                        As Top-Up Loan
                      </p>
                    </div>
                    <div class="hidden gap-2">
                      <img
                        src="/pngs/tenure.png"
                        alt="tenure-icon"
                        class="h-[1.4rem]"
                      />
                      <p class="font-FifthHead">
                        {`${bank.TopUpDetails?.TopUpTenure}`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >Yrs</span
                        >
                      </p>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 gap-2">
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Loan Amount</p>
                      <p class="font-FifthHead">
                        {`₹ ${roundnum(bank.TopUpDetails?.TopUpAmount, 100).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>EMI</p>
                      <p class="font-FifthHead">
                        {`₹ ${roundnum(bank.TopUpDetails?.TopUpEmi, 100).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>ROI</p>
                      <p class="font-FifthHead">
                        {`${bank.TopUpDetails?.TopUpInterst}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Tenure</p>
                      <p class="font-FifthHead">
                        {`${bank.TopUpDetails?.TopUpTenure}`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >Years</span
                        >
                      </p>
                    </div>
                  </div>
                </div>
              {/if}

              {#if bank.TopUpDetails?.LapEMI > 0}
                <div
                  class="flex flex-col gap-4 p-4 inset-1 border rounded-md shadow-md col-span-2 sm:col-span-1"
                >
                  <div class="flex justify-between items-center">
                    <div class="flex gap-2 items-center">
                      <div
                        class="flex flex-col md:gap-1 w-8 h-8 lg:w-10 lg:h-10 p-2 bg-[#ecfdf5] rounded-full relative"
                      >
                        <img
                          src="/pngs/add.png"
                          alt="market-icon"
                          class="h-3 hidden sm:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                        />
                      </div>
                      <p
                        class="font-FourthHead text-minParaFont lg:text-paraFont"
                      >
                        As LAP
                      </p>
                    </div>
                    <div class="hidden gap-2">
                      <img
                        src="/pngs/tenure.png"
                        alt="tenure-icon"
                        class="h-[1.4rem]"
                      />
                      <p class="font-FifthHead">
                        {`${bank.TopUpDetails?.TopUpTenure}`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >Yrs</span
                        >
                      </p>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 gap-2">
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Loan Amount</p>
                      <p class="font-FifthHead">
                        {`₹ ${roundnum(bank.TopUpDetails?.LapAmount, 100).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>EMI</p>
                      <p class="font-FifthHead">
                        {`₹ ${roundnum(bank.TopUpDetails?.LapEMI, 100).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Interest Rate</p>
                      <p class="font-FifthHead">
                        {`${bank.TopUpDetails?.LAPInterest}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                    </div>
                    <div
                      class="flex justify-between items-center text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph"
                    >
                      <p>Tenure</p>
                      <p class="font-FifthHead">
                        {`${bank.TopUpDetails?.TopUpTenure}`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >Years</span
                        >
                      </p>
                    </div>
                  </div>
                </div>
              {/if}
            </div>
          </div>
        </div>
      </div>

      <div
        class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 justify-center items-center gap-2 sm:gap-4 w-full p-2 sm:p-3 lg:p-4 bg-slate-100 relative overflow-hidden place-content-center mx-auto mt-4 border-t border-x"
      >
        <button
          on:click={() =>
            (showMore = showMore === bank.BankName ? null : bank.BankName)}
          class="bg-btnBg text-black flex items-center gap-2 justify-center text-center font-FourthHead text-miniParaFont md:text-subParaFont {showMore ===
          bank.BankName
            ? 'rounded-lg'
            : 'rounded-lg'} p-2 sm:p-2 lg:py-3 sm:px-[3rem] lg:px-[2rem] sm:col-span-2 lg:col-start-2 lg:col-span-2"
        >
          {#if $applicationData.LoanName === "Personal Loan"}
            Get Full Report <span class="font-FourthHead">@499</span>
          {:else}
            Coming Soon
          {/if}
          <span>
            <i
              class={`fa-solid fa-angle-${showMore === bank.BankName ? "up" : "down"}`}
            ></i>
          </span>
        </button>

        {#if applied}
          <button
            class="bg-green-500 text-white p-2 sm:p-2 lg:py-3 sm:px-[3rem] font-FourthHead text-miniParaFont md:text-subParaFont lg:col-span-2 flex items-center justify-center rounded-lg cursor-not-allowed"
            >Applied</button
          >
        {:else}
          <button
            on:click={async () => {
              await handleSubmit(bank);
            }}
            class="border border-btnBg p-2 sm:p-2 lg:py-3 sm:px-[3rem] rounded-lg font-FourthHead text-miniParaFont md:text-subParaFont hover:bg-btnBg lg:col-span-2 flex items-center justify-center"
            disabled={isLoading}
          >
            {#if isLoading}
              <svg
                class="animate-spin h-5 w-5 mr-2 text-gray-500"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Applying...
            {:else}
              Apply Through Us
            {/if}
          </button>
        {/if}
      </div>

      {#if showMore === bank.BankName}
        <div
          class="bg-slate-800 p-2 md:p-4 rounded-bl-lg rounded-br-lg relative border-t border-x pt-4"
          in:slide={{ duration: 500 }}
          out:slide={{ duration: 500 }}
        >
          <div class="grid gap-4 w-full">
            <div class="grid grid-cols-4 gap-3 order-2">
              {#each reportFeatureList as featureList}
                <dt
                  class="text-miniParaFont font-FifthHead bg-white p-2 flex flex-col items-center gap-4 rounded-lg inset-1 border text-center"
                >
                  <div class="h-[1.7rem]">
                    <img
                      src={featureList.icon}
                      alt={featureList.icon}
                      class="h-full"
                    />
                  </div>
                  <p>{featureList.title}</p>
                </dt>
              {/each}
            </div>
            <div
              class="flex gap-2 justify-between w-full mx-auto items-center text-white"
            >
              <p class="font-FifthHead text-minParaFont">Report Features</p>
              {#if homeLoanFeature.buyNowButton || $applicationData.LoanName === "Personal Loan"}
                <div>
                  {#if reportPurchased}
                    <button
                      class="bg-green-500 px-[2rem] text-white py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >Purchased</button
                    >
                  {:else}
                    <button
                      on:click={() => {
                        // buyNowToggle(bank);
                      }}
                      class="bg-btnBg px-[2rem] text-black py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{#if $applicationData.LoanName === "Personal Loan"}
                        Get Full Report
                      {:else}
                        Coming Soon
                      {/if}</button
                    >
                  {/if}
                </div>
              {/if}
            </div>
          </div>
        </div>
      {/if}
    </div>
  {/if}
</div>

<!-- tablet -->
<div
  class="hidden md:hidden mt-2 {cardWidth} mx-auto sm:flex flex-col gap-4 relative"
>
  <div class="mx-1 bg-white relative rounded-lg shadow-md w-full">
    <div class="p-5">
      <!-- header  -->
      <div>
        <div
          class="shadow-mainBg/50 bg-gray-100 w-[18vw] absolute left-0 top-0 p-2 border rounded-tl-md border-borderColor shadow-md flex justify-center items-center"
        >
          <div class="absolute top-0 left-0 h-full w-1 bg-btnBg"></div>
          <img
            class="h-[1rem]"
            src={bank.BankLogo}
            alt="bankLogo"
            loading="lazy"
          />
        </div>
        <!-- add cart  -->
        {#if $applicationData.LoanName === "Home Loan" && reportPurchased != "Purchased"}
          <div class="px-2 absolute right-0 top-2">
            <div class="">
              {#if $selectedBanks.some((item) => item.BankName == bank.BankName)}
                <div class="flex gap-1">
                  <button
                    type="button"
                    class="h-5 px-1 flex items-center gap-2 text-miniParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                    on:click={() => {
                      toggleCart(bank);
                    }}
                    ><span>
                      <i class="fa-solid fa-check-square text-btnBg"></i></span
                    >
                    Add Report to Cart
                  </button>
                </div>
              {:else}
                <div class=" flex gap-1">
                  <button
                    type="button"
                    class="h-5 px-1 flex items-center gap-2 text-miniParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                    on:click={() => {
                      toggleCart(bank);
                    }}
                  >
                    <span
                      ><i class="fa-regular fa-square border-iconColor"
                      ></i></span
                    >
                    Add Report to Cart
                  </button>
                </div>
              {/if}
            </div>
          </div>
        {/if}
      </div>

      <!-- main  -->
      <div class="pt-[2rem]">
        <div class="grid grid-cols-2 gap-[2rem] col-span-2">
          <div class="col-span-2 grid items-center gap-[1rem] relative">
            <div class="flex flex-col gap-2">
              <div class="flex flex-col gap-1">
                <h2
                  class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
                >
                  Sanction Details
                </h2>
                <div class="w-full h-[1px] bg-slate-300"></div>
              </div>
              <div class="grid grid-cols-3 justify-between gap-[2rem]">
                <div class="flex flex-col min-w-[8rem]">
                  <div class="h-[1.8rem]">
                    <img
                      src="/pngs/loanType.png"
                      alt="roi-icon"
                      class="h-[1.5rem]"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString(
                        "en-IN"
                      )}`}
                    </p>
                    <p
                      class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      Sanctionable Amount
                    </p>
                  </div>
                </div>

                <div
                  class="flex flex-col gap-2 justify-self-center min-w-[8rem]"
                >
                  <div>
                    <img
                      src="/pngs/estimateEmi.png"
                      alt="tenure-icon"
                      class="h-[1.4rem]"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.TotalEMI, 100).toLocaleString("en-IN")}`}
                    </p>
                    <p
                      class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      EMI Estimate
                    </p>
                  </div>
                </div>

                <div class="flex flex-col gap-2 justify-self-end min-w-[8rem]">
                  <div>
                    <img
                      src="/pngs/roi.png"
                      alt="tenure-icon"
                      class="h-[1.4rem]"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`${bank.InterestRate}%`}
                    </p>
                    <p
                      class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      ROI
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <div class="flex flex-col gap-1">
                <h2
                  class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
                >
                  Disbursal Structure
                </h2>
                <div class="w-full h-[1px] bg-slate-300"></div>
              </div>

              {#if bank.TopUpDetails?.TopUpAmount > 0 && !bank.TopUpDetails?.LapEMI > 0}
                <div class="grid gap-[1.8rem]">
                  {#if $applicationData.selectSingleBank !== bank.BankName}
                    <div
                      class="col-span-2 grid grid-cols-3 justify-between gap-[1rem] items-center"
                    >
                      <div class="flex flex-col gap-1 min-w-[8rem]">
                        <div class="h-[1.4rem]">
                          <img
                            src="/pngs/mutualFund.png"
                            alt="leaf-icon"
                            class="h-full"
                          />
                        </div>

                        <div class="flex flex-col">
                          <p
                            class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                          >
                            {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                          </p>
                          <p
                            class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                          >
                            As Outstanding
                          </p>
                        </div>
                      </div>

                      <div
                        class="flex flex-col gap-1 min-w-[8rem] justify-self-center"
                      >
                        <div class="h-[1.4rem]">
                          <img
                            src="/pngs/estimateEmi.png"
                            alt="roi-icon"
                            class="h-full"
                          />
                        </div>

                        <div class="flex flex-col">
                          <p
                            class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                          >
                            {`₹ ${roundnum(bank.EmiOfPrincipalOutstanding, 100).toLocaleString("en-IN")}`}
                          </p>
                          <p
                            class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                          >
                            EMI Estimate
                          </p>
                        </div>
                      </div>

                      <div
                        class="flex flex-col gap-1 min-w-[8rem] justify-self-end"
                      >
                        <div class="h-[1.4rem]">
                          <img
                            src="/pngs/roi.png"
                            alt="roi-icon"
                            class="h-full"
                          />
                        </div>

                        <div class="flex flex-col">
                          <p
                            class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                          >
                            {`${bank.InterestRate}%`}
                            <span
                              class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                              >p.a</span
                            >
                          </p>
                          <p
                            class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                          >
                            ROI
                          </p>
                        </div>
                      </div>
                    </div>
                  {/if}

                  <div
                    class="col-span-2 grid grid-cols-3 justify-between gap-[1rem] items-center"
                  >
                    <div class="flex flex-col gap-1 min-w-[8rem]">
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/mutualFund.png"
                          alt="leaf-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`₹ ${roundnum(bank.TopUpDetails?.TopUpAmount, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          As Top-Up Loan
                        </p>
                      </div>
                    </div>
                    <div
                      class="flex flex-col gap-1 min-w-[8rem] justify-self-center"
                    >
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/estimateEmi.png"
                          alt="roi-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`₹ ${roundnum(bank.TopUpDetails?.TopUpEmi, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          EMI Estimate
                        </p>
                      </div>
                    </div>
                    <div
                      class="flex flex-col gap-1 min-w-[8rem] justify-self-end"
                    >
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/roi.png"
                          alt="roi-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`${bank.TopUpDetails?.TopUpInterst}%`}
                          <span
                            class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                            >p.a</span
                          >
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          ROI
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              {/if}

              {#if bank.TopUpDetails?.TopUpAmount > 0 && bank.TopUpDetails?.LapEMI > 0}
                <div class="grid gap-[1.8rem]">
                  {#if $applicationData.selectSingleBank !== bank.BankName}
                    <div
                      class="col-span-2 grid grid-cols-3 justify-between gap-[1rem] items-center"
                    >
                      <div class="flex flex-col gap-1 min-w-[8rem]">
                        <div class="h-[1.4rem]">
                          <img
                            src="/pngs/mutualFund.png"
                            alt="leaf-icon"
                            class="h-full"
                          />
                        </div>

                        <div class="flex flex-col">
                          <p
                            class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                          >
                            {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                          </p>
                          <p
                            class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                          >
                            As Outstanding
                          </p>
                        </div>
                      </div>

                      <div
                        class="flex flex-col gap-1 min-w-[8rem] justify-self-center"
                      >
                        <div class="h-[1.4rem]">
                          <img
                            src="/pngs/estimateEmi.png"
                            alt="roi-icon"
                            class="h-full"
                          />
                        </div>

                        <div class="flex flex-col">
                          <p
                            class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                          >
                            {`₹ ${roundnum(bank.EmiOfPrincipalOutstanding, 100).toLocaleString("en-IN")}`}
                          </p>
                          <p
                            class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                          >
                            EMI Estimate
                          </p>
                        </div>
                      </div>

                      <div
                        class="flex flex-col gap-1 min-w-[8rem] justify-self-end"
                      >
                        <div class="h-[1.4rem]">
                          <img
                            src="/pngs/roi.png"
                            alt="roi-icon"
                            class="h-full"
                          />
                        </div>

                        <div class="flex flex-col">
                          <p
                            class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                          >
                            {`${bank.InterestRate}%`}
                            <span
                              class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                              >p.a</span
                            >
                          </p>
                          <p
                            class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                          >
                            ROI
                          </p>
                        </div>
                      </div>
                    </div>
                  {/if}
                  <div
                    class="col-span-2 grid grid-cols-3 justify-between gap-[1rem] items-center"
                  >
                    <div class="flex flex-col gap-1 min-w-[8rem]">
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/mutualFund.png"
                          alt="leaf-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`₹ ${roundnum(bank.TopUpDetails?.TopUpAmount, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          As Top-Up Loan
                        </p>
                      </div>
                    </div>
                    <div
                      class="flex flex-col gap-1 min-w-[8rem] justify-self-center"
                    >
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/estimateEmi.png"
                          alt="roi-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`₹ ${roundnum(bank.TopUpDetails?.TopUpEmi, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          EMI Estimate
                        </p>
                      </div>
                    </div>
                    <div
                      class="flex flex-col gap-1 min-w-[8rem] justify-self-end"
                    >
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/roi.png"
                          alt="roi-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`${bank.TopUpDetails?.TopUpInterst}%`}
                          <span
                            class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                            >p.a</span
                          >
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          ROI
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    class="col-span-2 grid grid-cols-3 justify-between gap-[1rem] items-center"
                  >
                    <div class="flex flex-col gap-1 min-w-[8rem]">
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/coins.png"
                          alt="leaf-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`₹ ${roundnum(bank.TopUpDetails?.LapAmount, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          As LAP
                        </p>
                      </div>
                    </div>
                    <div
                      class="flex flex-col gap-1 min-w-[8rem] justify-self-center"
                    >
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/estimateEmi.png"
                          alt="roi-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`₹ ${roundnum(bank.TopUpDetails?.LapEMI, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          EMI Estimate
                        </p>
                      </div>
                    </div>
                    <div
                      class="flex flex-col gap-1 min-w-[8rem] justify-self-end"
                    >
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/roi.png"
                          alt="roi-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`${bank.TopUpDetails?.LAPInterest}%`}
                          <span
                            class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                            >p.a</span
                          >
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          ROI
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              {/if}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- action-btn  -->
    <div
      class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 justify-center items-center gap-2 sm:gap-4 w-full p-2 sm:p-3 lg:p-4 border-b shadow-md bg-slate-100 relative overflow-hidden place-content-center mx-auto mt-4"
    >
      <button
        on:click={() =>
          (showMore = showMore === bank.BankName ? null : bank.BankName)}
        class="bg-btnBg text-black flex items-center gap-2 justify-center text-center font-FourthHead text-miniParaFont md:text-subParaFont {showMore ===
        bank.BankName
          ? ''
          : ''} p-2 sm:p-2 lg:py-3 sm:px-[3rem] lg:px-[2rem] md:col-span-2 lg:col-start-2 lg:col-span-2"
      >
        Coming Soon
        <span>
          <i
            class={`fa-solid fa-angle-${showMore === bank.BankName ? "up" : "down"}`}
          ></i>
        </span>
      </button>

      {#if applied}
        <button
          class="bg-green-500 text-white p-2 sm:p-2 lg:py-3 sm:px-[3rem] font-FourthHead text-miniParaFont md:text-subParaFont lg:col-span-2 flex items-center justify-center cursor-not-allowed"
          >Applied</button
        >
      {:else}
        <button
          on:click={async () => {
            await handleSubmit(bank);
          }}
          class="border border-btnBg p-2 sm:p-2 lg:py-3 sm:px-[3rem] font-FourthHead text-miniParaFont md:text-subParaFont hover:bg-btnBg lg:col-span-2 flex items-center justify-center"
          disabled={isLoading}
        >
          {#if isLoading}
            <svg
              class="animate-spin h-5 w-5 mr-2 text-gray-500"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Applying...
          {:else}
            Apply Through Us
          {/if}
        </button>
      {/if}
    </div>

    {#if showMore === bank.BankName}
      <div
        class="bg-slate-800 p-2 md:p-4 md:h-[12rem] rounded-bl-lg rounded-br-lg relative border-t pt-4"
        in:slide={{ duration: 500 }}
        out:slide={{ duration: 500 }}
      >
        <div class="grid gap-4 w-full">
          <div class="grid grid-cols-4 gap-3 order-2">
            {#each reportFeatureList as featureList}
              <dt
                class="text-leastMiniFont font-FifthHead bg-white p-2 flex flex-col items-center gap-2 rounded-lg inset-1 border text-center"
              >
                <div class="h-[1.7rem]">
                  <img
                    src={featureList.icon}
                    alt={featureList.icon}
                    class="h-full"
                  />
                </div>
                <p>{featureList.title}</p>
              </dt>
            {/each}
          </div>
          <div
            class="flex gap-2 justify-between w-full mx-auto items-center text-white"
          >
            {#if homeLoanFeature.buyNowButton || $applicationData.LoanName === "Personal Loan"}
              <div>
                {#if reportPurchased}
                  <button
                    class="bg-green-500 px-[2rem] text-white py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                    >Purchased</button
                  >
                {:else}
                  <button
                    on:click={() => {
                      // buyNowToggle(bank);
                    }}
                    class="bg-btnBg px-[2rem] text-black py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                  >
                    {#if $applicationData.LoanName === "Personal Loan"}
                      Get Full Report
                    {:else}
                      Coming Soon
                    {/if}
                  </button>
                {/if}
              </div>
            {/if}
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>

<!-- mobile  -->
<div class="sm:hidden flex flex-col gap-4 relative {cardWidth}">
  <div class="bg-white relative rounded-lg shadow-md w-full">
    <div class="p-2">
      <div>
        <div
          class="shadow-mainBg/50 bg-gray-100 w-[18vw] absolute left-0 top-0 px-2 py-1 border rounded-tl-md border-borderColor shadow-md flex justify-center items-center"
        >
          <div class="absolute top-0 left-0 h-full w-1 bg-btnBg"></div>
          <img
            class="h-[1rem]"
            src={bank.BankLogo}
            alt="bankLogo"
            loading="lazy"
          />
        </div>
        <!-- add cart  -->
        {#if $applicationData.LoanName === "Home Loan" && reportPurchased != "Purchased"}
          <div class="px-2 absolute right-0 top-2">
            <div class="">
              {#if $selectedBanks.some((item) => item.BankName == bank.BankName)}
                <div class="flex gap-1">
                  <button
                    type="button"
                    class="h-5 px-1 flex items-center gap-2 text-miniParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                    on:click={() => {
                      toggleCart(bank);
                    }}
                    ><span>
                      <i class="fa-solid fa-check-square text-btnBg"></i></span
                    >
                    Add Report to Cart
                  </button>
                </div>
              {:else}
                <div class=" flex gap-1">
                  <button
                    type="button"
                    class="h-5 px-1 flex items-center gap-2 text-miniParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                    on:click={() => {
                      toggleCart(bank);
                    }}
                  >
                    <span
                      ><i class="fa-regular fa-square border-iconColor"
                      ></i></span
                    >
                    Add Report to Cart
                  </button>
                </div>
              {/if}
            </div>
          </div>
        {/if}
      </div>

      <div class="grid grid-cols-2 gap-[2rem] col-span-2 pt-[1.5rem]">
        <div class="col-span-2 grid items-center gap-[1rem] relative">
          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 mt-4">
              <div class="w-full h-[1px] bg-slate-300"></div>
              <h2
                class="font-FourthHead text-miniParaFont md:text-miniSubHead lg:text-minSubHead pt-4"
              >
                Sanction Details
              </h2>
            </div>
            <div
              class="grid grid-cols-2 justify-between gap-[2rem] items-center"
            >
              <div class="flex gap-1 min-w-[8rem]">
                <div class="h-[1.4rem]">
                  <img
                    src="/pngs/loanType.png"
                    alt="loan type-icon"
                    class="h-full"
                  />
                </div>

                <div class="flex flex-col">
                  <p
                    class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                  >
                    {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString(
                      "en-IN"
                    )}`}
                  </p>
                  <p
                    class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                  >
                    Sanctionable Amount
                  </p>
                </div>
              </div>

              <div class="flex gap-1 min-w-[8rem]">
                <div class="h-[1.4rem]">
                  <img
                    src="/pngs/roi.png"
                    alt="loan type-icon"
                    class="h-full"
                  />
                </div>

                <div class="flex flex-col">
                  <p
                    class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                  >
                    {`${bank.InterestRate}%`}
                  </p>
                  <p
                    class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                  >
                    ROI
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1 mt-4">
              <div class="w-full h-[1px] bg-slate-300"></div>
              <h2
                class="font-FourthHead text-miniParaFont md:text-miniSubHead lg:text-minSubHead pt-4"
              >
                Disbursal Structure
              </h2>
            </div>

            {#if bank.TopUpDetails?.TopUpAmount > 0 && !bank.TopUpDetails?.LapEMI > 0}
              <!-- <div class="grid grid-cols-2 justify-between gap-[2rem]">
                <div class="flex flex-col gap-1 min-w-[8rem]">
                  <div class="h-[1.8rem]">
                    <img src="/pngs/leaf.png" alt="leaf-icon" class="h-full" />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.TopUpDetails?.TopUpAmount, 100).toLocaleString("en-IN")}`}
                    </p>
                    <p
                      class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      Loan Amount
                    </p>
                  </div>
                </div>

                <div class="flex flex-col justify-self-start min-w-[8rem]">
                  <div class="h-[1.8rem]">
                    <img
                      src="/pngs/roi.png"
                      alt="roi-icon"
                      class="h-[1.5rem]"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.TopUpDetails?.TopUpEmi, 100).toLocaleString("en-IN")}`}
                    </p>
                    <p
                      class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      EMI Estimate
                    </p>
                  </div>
                </div>

                <div
                  class="flex flex-col gap-2 justify-self-start min-w-[8rem]"
                >
                  <div>
                    <img
                      src="/pngs/tenure.png"
                      alt="tenure-icon"
                      class="h-[1.4rem]"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`${bank.TopUpDetails?.TopUpInterst}%`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >p.a</span
                      >
                    </p>
                    <p
                      class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      ROI
                    </p>
                  </div>
                </div>

                <div
                  class="flex flex-col gap-2 justify-self-start min-w-[8rem]"
                >
                  <div>
                    <img
                      src="/pngs/tenure.png"
                      alt="tenure-icon"
                      class="h-[1.4rem]"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`${bank.TopUpDetails?.TopUpTenure / 12}`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >Yrs</span
                      >
                    </p>
                    <p
                      class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      Tenure
                    </p>
                  </div>
                </div>
              </div> -->
              <div class="grid grid-cols-2 gap-[2rem]">
                {#if $applicationData.selectSingleBank !== bank.BankName}
                  <div class="flex gap-1 min-w-[8rem]">
                    <div class="h-[1.4rem]">
                      <img
                        src="/pngs/mutualFund.png"
                        alt="leaf-icon"
                        class="h-full"
                      />
                    </div>

                    <div class="flex flex-col">
                      <p
                        class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                      >
                        {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                      </p>
                      <p
                        class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        As Outstanding
                      </p>
                    </div>
                  </div>
                  <div class="flex gap-1 min-w-[8rem]">
                    <div class="h-[1.4rem]">
                      <img src="/pngs/roi.png" alt="roi-icon" class="h-full" />
                    </div>

                    <div class="flex flex-col">
                      <p
                        class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                      >
                        {`${bank.InterestRate}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                      <p
                        class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        ROI
                      </p>
                    </div>
                  </div>
                {/if}
                <div class="flex gap-1 min-w-[8rem]">
                  <div class="h-[1.4rem]">
                    <img
                      src="/pngs/mutualFund.png"
                      alt="leaf-icon"
                      class="h-full"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.TopUpDetails?.TopUpAmount, 100).toLocaleString("en-IN")}`}
                    </p>
                    <p
                      class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      As Top-Up Loan
                    </p>
                  </div>
                </div>
                <div class="flex gap-1 min-w-[8rem]">
                  <div class="h-[1.4rem]">
                    <img src="/pngs/roi.png" alt="roi-icon" class="h-full" />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`${bank.TopUpDetails?.TopUpInterst}%`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >p.a</span
                      >
                    </p>
                    <p
                      class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      ROI
                    </p>
                  </div>
                </div>
              </div>
            {/if}

            {#if bank.TopUpDetails?.TopUpAmount > 0 && bank.TopUpDetails?.LapEMI > 0}
              <div class="grid gap-[2rem]">
                {#if $applicationData.selectSingleBank !== bank.BankName}
                  <div
                    class="col-span-2 grid grid-cols-2 justify-between gap-[2rem] items-center"
                  >
                    <div class="flex gap-1 min-w-[8rem]">
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/mutualFund.png"
                          alt="leaf-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`₹ ${roundnum(bank.principalOutstanding, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          As Outstanding
                        </p>
                      </div>
                    </div>
                    <div class="flex gap-1 min-w-[8rem]">
                      <div class="h-[1.4rem]">
                        <img
                          src="/pngs/roi.png"
                          alt="roi-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                        >
                          {`${bank.InterestRate}%`}
                          <span
                            class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                            >p.a</span
                          >
                        </p>
                        <p
                          class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          ROI
                        </p>
                      </div>
                    </div>
                  </div>
                {/if}
                <div
                  class="col-span-2 grid grid-cols-2 justify-between gap-[2rem] items-center"
                >
                  <div class="flex gap-1 min-w-[8rem]">
                    <div class="h-[1.4rem]">
                      <img
                        src="/pngs/mutualFund.png"
                        alt="leaf-icon"
                        class="h-full"
                      />
                    </div>

                    <div class="flex flex-col">
                      <p
                        class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                      >
                        {`₹ ${roundnum(bank.TopUpDetails?.TopUpAmount, 100).toLocaleString("en-IN")}`}
                      </p>
                      <p
                        class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        As Top-Up Loan
                      </p>
                    </div>
                  </div>
                  <div class="flex gap-1 min-w-[8rem]">
                    <div class="h-[1.4rem]">
                      <img src="/pngs/roi.png" alt="roi-icon" class="h-full" />
                    </div>

                    <div class="flex flex-col">
                      <p
                        class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                      >
                        {`${bank.TopUpDetails?.TopUpInterst}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                      <p
                        class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        ROI
                      </p>
                    </div>
                  </div>
                </div>
                <div
                  class="col-span-2 grid grid-cols-2 justify-between gap-[2rem] items-center"
                >
                  <div class="flex gap-1 min-w-[8rem]">
                    <div class="h-[1.4rem]">
                      <img
                        src="/pngs/coins.png"
                        alt="leaf-icon"
                        class="h-full"
                      />
                    </div>

                    <div class="flex flex-col">
                      <p
                        class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                      >
                        {`₹ ${roundnum(bank.TopUpDetails?.LapAmount, 100).toLocaleString("en-IN")}`}
                      </p>
                      <p
                        class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        As LAP
                      </p>
                    </div>
                  </div>
                  <div class="flex gap-1 min-w-[8rem]">
                    <div class="h-[1.4rem]">
                      <img src="/pngs/roi.png" alt="roi-icon" class="h-full" />
                    </div>

                    <div class="flex flex-col">
                      <p
                        class="text-miniParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                      >
                        {`${bank.TopUpDetails?.LAPInterest}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                      <p
                        class="text-newLeastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        ROI
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            {/if}
          </div>
        </div>
      </div>
    </div>

    <div
      class="col-span-2 bg-white shadow-md border-t inset-1 px-2 py-3 flex flex-col gap-1 mt-[1rem]"
    >
      <div class="flex items-start gap-3">
        <div class="flex flex-col gap-1 mt-4">
          <div class="flex items-center text-center gap-1 bg-slate-200 px-2">
            <h2
              class="font-FourthHead text-leastMiniFont md:text-miniSubHead lg:text-minSubHead text-center"
            >
              Detailed Report Available <span
                class="font-FourthHead text-minParaFont">@ ₹499</span
              >
            </h2>
          </div>
          <div class="">
            <p
              class="font-FourthHead text-leastMiniFont md:text-miniSubHead lg:text-minSubHead"
            >
              Report Features :
            </p>
          </div>
          <ul class="font-Paragraph text-newLeastMiniFont flex flex-col gap-1">
            <li>✔ Detailed Disbursal Details& Steps</li>
            <li>✔ Know Your Chances of Approval</li>
            <li>
              ✔ Compare with <span class="font-FourthHead"
                >2 Top Alternatives</span
              >
            </li>
            <li>✔ Personalized Loan Profile Analysis</li>
            <li>✔ Guaranteed ₹20,000 Savings on Extra Costs</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- action-btn  -->
    <div
      class="grid grid-cols-2 gap-2 font-FourthHead text-miniParaFont col-span-2 bg-slate-100 p-3 relative"
    >
      {#if applied}
        <button
          class="bg-green-500 text-white py-2 w-full flex items-center justify-center cursor-not-allowed"
          >Applied</button
        >
      {:else}
        <button
          class="border border-btnBg py-2 w-full flex items-center justify-center"
          on:click={async () => {
            await handleSubmit(bank);
          }}
          disabled={isLoading}
        >
          {#if isLoading}
            <svg
              class="animate-spin h-5 w-5 mr-2 text-gray-500"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Applying...
          {:else}
            Apply now
          {/if}
        </button>
      {/if}

      <div class="">
        {#if reportPurchased}
          <button
            class="bg-green-500 text-white py-2 w-full font-FifthHead text-miniParaFont"
            >Purchased</button
          >
        {:else}
          <button
            class="bg-btnBg py-2 w-full font-FifthHead text-miniParaFont"
            on:click={() => {
              // buyNowToggle(bank);
            }}
          >
            {#if $applicationData.LoanName === "Personal Loan"}
              Get Full Report
            {:else}
              Coming Soon
            {/if}
          </button>
        {/if}
      </div>
    </div>
  </div>
</div>
