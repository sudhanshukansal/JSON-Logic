<script lang="ts">
  import { notifications, selectedBanks } from "$lib/store/cart/cart";
  import { roundnum } from "$lib/utils/roundNum";
  import { slide } from "svelte/transition";
  import { applicationData } from "$lib/store/stores";
  import { page } from "$app/state";
  import { unsecuredLoanFeature } from "$lib/data/features";
  import { goto } from "$app/navigation";
  import { _ } from "svelte-i18n";

  export let bank = {};
  export let applications = {};
  export let i;
  export let data;
  export let isCheckOut;
  export let paymentStatus;
  let showMore = false;
  let isLoading = false;
  let reportPurchased;
  let applied;
  let userNumber = page.data.user?.mobileNumber;
  let userEmail = page.data.user?.email;

  $: reportFeatureList = [
    {
      title: $_("collateral_offer.desktop_report_list.approval_probability"),
      icon: "/pngs/approvalProbab.png",
      iconAltName: "approvalProbab-icon",
    },
    {
      title: $_("collateral_offer.desktop_report_list.income_cibil"),
      icon: "/pngs/cibilAnlysis.png",
      iconAltName: "cibilAnlysis-icon",
    },
    {
      title: $_("collateral_offer.desktop_report_list.alternatives"),
      icon: "/pngs/smartAlter.png",
      iconAltName: "smartAlter-icon",
    },
    {
      title: $_("collateral_offer.desktop_report_list.jargon"),
      icon: "/pngs/simpleJargon.png",
      iconAltName: "simpleJargon-icon",
    },
    {
      title: $_("collateral_offer.desktop_report_list.compare_with_banks"),
      icon: "/pngs/compareBanks.png",
      iconAltName: "compareBanks-icon",
    },
    {
      title: $_("collateral_offer.desktop_report_list.do"),
      icon: "/pngs/dosNdonts.png",
      iconAltName: "dosNdonts-icon",
    },
    {
      title: $_("collateral_offer.desktop_report_list.fees"),
      icon: "/pngs/feeCarges.png",
      iconAltName: "feeCarges-icon",
    },
    {
      title: $_("collateral_offer.desktop_report_list.disbursal"),
      icon: "/pngs/preSupport.png",
      iconAltName: "preSupport-icon",
    },
  ];

  function buyNowToggle(item) {
    const data = {
      ...item,
      amount: 499,
    };
    const exists = $selectedBanks.some(
      (bank) => bank.BankName === data.BankName
    );

    if (!exists) {
      $selectedBanks = [...$selectedBanks, data];
      notifications.set({
        message: "Added to Cart",
        color: "#ffcc00",
      });
      isCheckOut = true;
    }
  }

  function toggleCart(item) {
    let data = {
      ...item,
      amount: 499,
    };

    const index = $selectedBanks.findIndex(
      (bank) => bank.BankName === data.BankName
    );

    if (index !== -1) {
      $selectedBanks.splice(index, 1);
      $selectedBanks = [...$selectedBanks];
      notifications.set({
        message: "Item Removed from Cart",
        color: "#ef4444",
      });
    } else {
      $selectedBanks = [...$selectedBanks, data];
      notifications.set({
        message: "Added to Cart",
        color: "#ffcc00",
      });
      isCheckOut = true;
    }

    // Only show checkout if at least 1 bank is selected
    // isCheckOut = $selectedBanks.length > 0;
  }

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
        body: JSON.stringify({
          applicationData: $applicationData,
          userNumber,
          userEmail,
          bank: bank.BankName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error during submission:", errorData);
      } else {
        // await Promise.all([
        //   tick(),
        //   new Promise((resolve) => setTimeout(resolve, 1000)),
        // ]);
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

  async function handlePdfDownload(bankData) {
    try {
      $applicationData.selectedBank = bankData;
      const storeData = $applicationData;

      // Extract the 'session' cookie value from document.cookie
      const sessionCookie = document.cookie
        .split("; ")
        .find((cookieStr) => cookieStr.startsWith("session="));
      const sessionData = sessionCookie ? sessionCookie.split("=")[1] : "";

      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ storeData, sessionData }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error("Error generating PDF:", errorData);
        notifications.set({
          message: "Failed to generate PDF",
          color: "#ef4444",
        });
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${bankData.BankName}_report.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      notifications.set({
        message: "PDF downloaded successfully",
        color: "#22c55e",
      });
    } catch (error) {
      console.error("Error during PDF download:", error);
      notifications.set({
        message: "Error downloading PDF",
        color: "#ef4444",
      });
    }
  }
</script>

<!-- new loan without specific requirement -->
{#if $applicationData.SpecificLoanRequirement == "No"}
  <div class="hidden md:flex flex-col sm:gap-[4rem] pt-2 w-full">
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

        {#if $applicationData.LoanName === "Personal Loan" && reportPurchased != "Purchased"}
          <div class="px-2 absolute right-0 top-0 md:top-2">
            <div class="px-2 py-3">
              {#if $selectedBanks.some((item) => item.BankName == bank.BankName)}
                <div class="flex gap-1">
                  <button
                    type="button"
                    class="h-5 px-1 flex items-center gap-2 text-minParaFont font-FifthHead md:font-FourthHead md:text-subParaFont"
                    on:click={() => {
                      toggleCart(bank);
                    }}
                    ><span>
                      <i class="fa-solid fa-check-square text-btnBg"></i></span
                    >
                    <!--{$_("collateral_offer.unsecured_new_loan.add_report_card")} -->
                    {$_("collateral_offer.unsecured_new_loan.add_report_card")}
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
                    {$_("collateral_offer.unsecured_new_loan.add_report_card")}
                  </button>
                </div>
              {/if}
            </div>
          </div>
        {/if}

        <div class="w-full pt-[2.5rem] md:pt-[2rem]">
          <h2
            class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
          >
            {$_("collateral_offer.unsecured_new_loan.loan_details")}
          </h2>

          <div class="grid grid-cols-3 gap-3 lg:gap-[2rem] mt-1 lg:mt-2">
            <div
              class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
            >
              <div class="flex flex-col gap-1 md:gap-2">
                <div class="flex gap-2 items-center">
                  <img
                    src="/pngs/loanType.png"
                    alt="loan type-icon"
                    class="h-[1.5rem] hidden md:block"
                  />
                  <div class="relative">
                    <div>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.sanction_amt")}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="flex flex-col lg:gap-1 md:pl-[2rem]">
                  <p
                    class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap text-[#3e61bc]"
                  >
                    {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString(
                      "en-IN"
                    )}`}
                  </p>
                </div>
              </div>
            </div>

            <div
              class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
            >
              <div class="flex flex-col gap-1 lg:gap-2">
                <div class="flex gap-2 items-center">
                  <img
                    src="/pngs/estimateEmi.png"
                    alt="tenure-icon"
                    class="h-[1.5rem] hidden md:block"
                  />
                  <div class="relative">
                    <div>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.emi")}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                  <p
                    class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                  >
                    {`₹ ${roundnum(bank.LoanEMI, 100).toLocaleString("en-IN")}`}
                  </p>
                </div>
              </div>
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
                      {$_("collateral_offer.unsecured_new_loan.int_rate")}
                    </p>
                  </div>
                </div>

                <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                  <p
                    class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                  >
                    {`${bank.InterestRate}%`}
                    <span
                      class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                      >p.a</span
                    >
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        class="grid grid-cols-2 lg:grid-cols-6 justify-center items-center gap-2 sm:gap-4 w-full p-2 sm:p-3 lg:p-4 bg-slate-100 relative overflow-hidden place-content-center mx-auto mt-4 border-t border-x"
      >
        <button
          on:click={() =>
            (showMore = showMore === bank.BankName ? null : bank.BankName)}
          class="bg-btnBg text-black flex items-center gap-2 justify-center text-center font-FourthHead text-miniParaFont md:text-subParaFont {showMore ===
          bank.BankName
            ? 'rounded-lg'
            : 'rounded-lg'} p-2 sm:p-2 lg:py-3 sm:px-[3rem] lg:px-[2rem] lg:col-start-2 lg:col-span-2"
        >
          {#if $applicationData.LoanName === "Personal Loan"}
            {@html $_("collateral_offer.unsecured_new_loan.get_full_report")}
          {:else}
            {@html $_("collateral_offer.unsecured_new_loan.coming_soon")}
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
            >{$_("collateral_offer.unsecured_new_loan.applied")}</button
          >
        {:else}
          <button
            on:click={async () => {
              await handleSubmit(bank);
            }}
            class="border border-btnBg p-2 sm:p-2 lg:py-3 sm:px-[3rem] font-FourthHead text-miniParaFont md:text-subParaFont hover:bg-btnBg lg:col-span-2 flex items-center justify-center rounded-lg"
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
              {$_("collateral_offer.unsecured_new_loan.applying")}
            {:else}
              {$_("collateral_offer.unsecured_new_loan.apply_through")}
            {/if}
          </button>
        {/if}
      </div>

      {#if showMore === bank.BankName && $applicationData.LoanName === "Personal Loan"}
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
              <p class="font-FifthHead text-minParaFont">
                {$_("collateral_offer.unsecured_new_loan.report_feature_title")}
              </p>
              {#if unsecuredLoanFeature.buyNowButton || $applicationData.LoanName === "Personal Loan"}
                <div>
                  {#if reportPurchased}
                    <button
                      class="bg-green-500 px-[2rem] text-white py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{$_(
                        "collateral_offer.unsecured_new_loan.purchased"
                      )}</button
                    >
                  {:else}
                    <button
                      on:click={() => {
                        buyNowToggle(bank);
                      }}
                      class="bg-btnBg px-[2rem] text-black py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{$_(
                        "collateral_offer.unsecured_new_loan.buy_now"
                      )}</button
                    >
                  {/if}
                </div>
              {/if}
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>

  <!-- tablet and less than 768  -->
  <div
    class="hidden md:hidden mt-2 shrink-0 snap-start sm:flex flex-col gap-4 relative w-[85vw] border-b shadow-md"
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
          {#if $applicationData.LoanName === "Personal Loan" && reportPurchased != "Purchased"}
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
                        <i class="fa-solid fa-check-square text-btnBg"
                        ></i></span
                      >
                      {$_(
                        "collateral_offer.unsecured_new_loan.add_report_card"
                      )}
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
                      {$_(
                        "collateral_offer.unsecured_new_loan.add_report_card"
                      )}
                    </button>
                  </div>
                {/if}
              </div>
            </div>
          {/if}
        </div>

        <!-- main  -->
        <div class="pt-[2.5rem]">
          <div class="grid grid-cols-2 gap-[2rem] col-span-2">
            <div class="col-span-2 grid items-center gap-[2rem] relative">
              <div class="flex flex-col gap-[2rem]">
                <h2
                  class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
                >
                  {$_("collateral_offer.unsecured_new_loan.loan_details")}
                </h2>
                <div class="grid grid-cols-3 justify-between gap-[2rem]">
                  {#if bank.SanctionAmount}
                    <div class="flex flex-col gap-1 min-w-[8rem]">
                      <div class="h-[1.8rem]">
                        <img
                          src="/pngs/loanType.png"
                          alt="loan type-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap text-[#3e61bc]"
                        >
                          {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          {#if $applicationData.SpecificLoanRequirement === "Yes"}
                            {$_(
                              "collateral_offer.unsecured_new_loan.required_amt"
                            )}
                          {:else}
                            {$_(
                              "collateral_offer.unsecured_new_loan.sanction_amt"
                            )}
                          {/if}
                        </p>
                      </div>
                    </div>
                  {/if}

                  <div class="flex flex-col justify-self-center min-w-[8rem]">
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
                        {`${bank.InterestRate}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.int_rate")}
                      </p>
                    </div>
                  </div>

                  <div
                    class="flex flex-col gap-2 justify-self-end min-w-[8rem]"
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
                        class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                      >
                        {`₹ ${roundnum(bank.LoanEMI, 100).toLocaleString("en-IN")}`}
                      </p>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.emi")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- action-btn  -->
      <div
        class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 justify-center items-center gap-2 sm:gap-4 w-full p-2 sm:p-3 lg:p-4 bg-slate-100 relative overflow-hidden place-content-center mx-auto mt-4"
      >
        <button
          on:click={() =>
            (showMore = showMore === bank.BankName ? null : bank.BankName)}
          class="bg-btnBg text-black flex items-center gap-2 justify-center text-center font-FourthHead text-miniParaFont md:text-subParaFont {showMore ===
          bank.BankName
            ? ''
            : ''} p-2 sm:p-2 lg:py-3 sm:px-[3rem] lg:px-[2rem]"
        >
          {#if $applicationData.LoanName === "Personal Loan"}
            {@html $_("collateral_offer.unsecured_new_loan.get_full_report")}
          {:else}
            {@html $_("collateral_offer.unsecured_new_loan.coming_soon")}
          {/if}
          <span>
            <i
              class={`fa-solid fa-angle-${showMore === bank.BankName ? "up" : "down"}`}
            ></i>
          </span>
        </button>

        {#if applied}
          <button
            class="bg-green-500 text-white p-2 sm:p-2 lg:py-3 sm:px-[3rem] font-FourthHead text-miniParaFont md:text-subParaFont lg:col-span-2 flex items-center justify-center cursor-not-allowed"
            >{$_("collateral_offer.unsecured_new_loan.applied")}</button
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
              {$_("collateral_offer.unsecured_new_loan.applying")}
            {:else}
              {$_("collateral_offer.unsecured_new_loan.apply_through")}
            {/if}
          </button>
        {/if}
      </div>

      {#if showMore === bank.BankName && $applicationData.LoanName === "Personal Loan"}
        <div
          class="bg-slate-800 p-2 md:p-4 md:h-[12rem] rounded-bl-lg rounded-br-lg relative border-t pt-4"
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
              {#if unsecuredLoanFeature.buyNowButton || $applicationData.LoanName === "Personal Loan"}
                <div>
                  {#if reportPurchased}
                    <button
                      class="bg-green-500 px-[2rem] text-white py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{$_(
                        "collateral_offer.unsecured_new_loan.purchased"
                      )}</button
                    >
                  {:else}
                    <button
                      on:click={() => {
                        buyNowToggle(bank);
                      }}
                      class="bg-btnBg px-[2rem] text-black py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{$_(
                        "collateral_offer.unsecured_new_loan.buy_now"
                      )}</button
                    >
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
  <div class="sm:hidden mt-2 shrink-0 snap-start w-[85vw] flex gap-4 relative">
    <div
      class="mx-1 bg-white relative rounded-lg shadow-md border border-btnBg w-full"
    >
      <div class="p-5">
        <!-- header  -->
        <div>
          <div
            class="shadow-mainBg/50 bg-gray-100 w-[20vw] sm:w-[20vw] md:w-[8rem] absolute left-0 top-0 p-2 border rounded-tl-md border-borderColor shadow-md flex justify-center items-center"
          >
            <div class="absolute top-0 left-0 h-full w-1 bg-btnBg"></div>
            <img
              class="h-[0.8rem] md:h-[1.5rem]"
              src={bank.BankLogo}
              alt="bankLogo"
              loading="lazy"
            />
          </div>
          <!-- add cart  -->
          <div class="px-2 absolute right-0 top-2">
            {#if $applicationData.LoanName === "Personal Loan" && reportPurchased != "Purchased"}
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
                        <i class="fa-solid fa-check-square text-btnBg"
                        ></i></span
                      >
                      {$_(
                        "collateral_offer.unsecured_new_loan.add_report_card"
                      )}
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
                      {$_(
                        "collateral_offer.unsecured_new_loan.add_report_card"
                      )}
                    </button>
                  </div>
                {/if}
              </div>
            {/if}
          </div>
        </div>

        <!-- main  -->
        <div class="pt-[2.5rem]">
          <div class="">
            <div class="  items-center gap-[2rem] relative">
              <div class="grid grid-cols-2 gap-[2rem]">
                {#if bank.SanctionAmount}
                  <div class="flex flex-col gap-1">
                    <div class="h-[1.8rem]">
                      <img
                        src="/pngs/loanType.png"
                        alt="loan type-icon"
                        class="h-full"
                      />
                    </div>

                    <div class="flex flex-col">
                      <p
                        class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap text-[#3e61bc]"
                      >
                        {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString("en-IN")}`}
                      </p>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        {#if $applicationData.SpecificLoanRequirement === "Yes"}
                          {$_(
                            "collateral_offer.unsecured_new_loan.required_amt"
                          )}
                        {:else}
                          <!--  {$_(
                            "collateral_offer.unsecured_new_loan.sanction_amt"
                          )} -->
                          {$_(
                            "collateral_offer.unsecured_new_loan.sanction_amt"
                          )}
                        {/if}
                      </p>
                    </div>
                  </div>
                {/if}

                <div class="flex flex-col">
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
                      {`${bank.InterestRate}%`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >p.a</span
                      >
                    </p>
                    <p
                      class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      {$_("collateral_offer.unsecured_new_loan.int_rate")}
                    </p>
                  </div>
                </div>

                <div class="flex flex-col gap-2">
                  <div>
                    <img
                      src="/pngs/estimateEmi.png"
                      alt="tenure-icon"
                      class="h-[1.4rem]"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.LoanEMI, 100).toLocaleString("en-IN")}`}
                    </p>
                    <p
                      class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      {$_("collateral_offer.unsecured_new_loan.emi")}
                    </p>
                  </div>
                </div>
              </div>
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
                <!-- Detailed Report Available <span
                  class="font-FourthHead text-minParaFont">@ ₹499</span
                > -->
                {@html $_("collateral_offer.mobile_report_price")}
              </h2>
            </div>
            <div class="">
              <p
                class="font-FourthHead text-leastMiniFont md:text-miniSubHead lg:text-minSubHead"
              >
                {@html $_("collateral_offer.mobile_feature_title")}
              </p>
            </div>
            <ul
              class="font-Paragraph text-newLeastMiniFont flex flex-col gap-1"
            >
              <li>
                {@html $_(
                  "collateral_offer.report_feature_list.disbursal_details"
                )}
              </li>
              <li>
                {@html $_(
                  "collateral_offer.report_feature_list.approval_chances"
                )}
              </li>
              <li>
                {@html $_(
                  "collateral_offer.report_feature_list.compare_with_alternatives"
                )}
              </li>
              <li>
                {@html $_(
                  "collateral_offer.report_feature_list.profile_analysis"
                )}
              </li>
              <li>{@html $_("collateral_offer.report_feature_list.saving")}</li>
            </ul>
          </div>
        </div>
      </div>
      <!-- action btn  -->
      <div
        class="grid grid-cols-2 gap-2 font-FourthHead text-miniParaFont col-span-2 bg-slate-100 p-3 relative"
      >
        {#if applied}
          <button
            class="bg-green-500 text-white py-2 w-full flex items-center justify-center cursor-not-allowed"
            >{$_("collateral_offer.unsecured_new_loan.applied")}</button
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
                class="animate-spin h-3 w-3 mr-2 text-gray-500"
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
              {$_("collateral_offer.unsecured_new_loan.applying")}
            {:else}
              {$_("collateral_offer.unsecured_new_loan.apply_through")}
            {/if}
          </button>
        {/if}

        <div class="">
          {#if reportPurchased}
            <button
              class="bg-green-500 text-white py-2 w-full font-FifthHead text-miniParaFont"
              >{$_("collateral_offer.unsecured_new_loan.purchased")}</button
            >
          {:else}
            <button
              class="bg-btnBg py-2 w-full font-FifthHead text-miniParaFont"
              on:click={() => {
                buyNowToggle(bank);
              }}
            >
              {#if $applicationData.LoanName === "Personal Loan"}
                {@html $_(
                  "collateral_offer.unsecured_new_loan.get_full_report"
                )}
              {:else}
                {@html $_("collateral_offer.unsecured_new_loan.coming_soon")}
              {/if}
            </button>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}

<!-- new loan with specific requirement -->
{#if bank.PropertyValue >= $applicationData.RequiredLoanAmount && $applicationData.SpecificLoanRequirement == "Yes"}
  <div class="hidden md:flex flex-col sm:gap-[4rem] pt-2 w-full">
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

        <div class="px-2 absolute right-0 top-0 md:top-2">
          <!-- {#if unsecuredLoanFeature.addtoCart || $applicationData.LoanName === "Personal Loan"} -->
          {#if $applicationData.LoanName === "Personal Loan" && reportPurchased != "Purchased"}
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
                    {$_("collateral_offer.unsecured_new_loan.add_report_card")}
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
                    {$_("collateral_offer.unsecured_new_loan.add_report_card")}
                  </button>
                </div>
              {/if}
            </div>
          {/if}
          <!-- {/if} -->
        </div>

        <div class="w-full pt-[2.5rem] md:pt-[2rem]">
          <h2
            class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
          >
            {$_("collateral_offer.unsecured_new_loan.loan_details")}
          </h2>

          <div class="grid grid-cols-3 gap-3 lg:gap-[2rem] mt-1 lg:mt-2">
            <div
              class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
            >
              <div class="flex flex-col gap-1 md:gap-2">
                <div class="flex gap-2 items-center">
                  <img
                    src="/pngs/loanType.png"
                    alt="loan type-icon"
                    class="h-[1.5rem] hidden md:block"
                  />
                  <div class="relative">
                    <div>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.required_amt")}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="flex flex-col lg:gap-1 md:pl-[2rem]">
                  <p
                    class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap text-[#3e61bc]"
                  >
                    {`₹ ${roundnum(
                      $applicationData.RequiredLoanAmount,
                      100
                    ).toLocaleString("en-IN")}`}
                  </p>
                </div>
              </div>
            </div>

            <div
              class="flex flex-col gap-[2rem] p-2 md:p-3 bg-white inset-1 border rounded-md shadow-md relative"
            >
              <div class="flex flex-col gap-1 lg:gap-2">
                <div class="flex gap-2 items-center">
                  <img
                    src="/pngs/estimateEmi.png"
                    alt="tenure-icon"
                    class="h-[1.5rem] hidden md:block"
                  />
                  <div class="relative">
                    <div>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-Paragraph md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.emi")}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                  <p
                    class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                  >
                    {`₹ ${roundnum(bank.LoanEMI, 100).toLocaleString("en-IN")}`}
                  </p>
                </div>
              </div>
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
                      {$_("collateral_offer.unsecured_new_loan.int_rate")}
                    </p>
                  </div>
                </div>

                <div class="flex flex-col md:gap-1 md:pl-[2rem]">
                  <p
                    class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                  >
                    {`${bank.InterestRate}%`}
                    <span
                      class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                      >p.a</span
                    >
                  </p>
                </div>
              </div>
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
            {@html $_("collateral_offer.unsecured_new_loan.get_full_report")}
          {:else}
            {@html $_("collateral_offer.unsecured_new_loan.coming_soon")}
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
            >{$_("collateral_offer.unsecured_new_loan.applied")}</button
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
              {$_("collateral_offer.unsecured_new_loan.applying")}
            {:else}
              {$_("collateral_offer.unsecured_new_loan.apply_through")}
            {/if}
          </button>
        {/if}
      </div>

      {#if showMore === bank.BankName && $applicationData.LoanName === "Personal Loan"}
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
              <p class="font-FifthHead text-minParaFont">
                {$_("collateral_offer.mobile_feature_title")}
              </p>
              {#if unsecuredLoanFeature.buyNowButton || $applicationData.LoanName === "Personal Loan"}
                <div>
                  {#if reportPurchased}
                    <button
                      class="bg-green-500 px-[2rem] text-white py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{$_(
                        "collateral_offer.unsecured_new_loan.purchased"
                      )}</button
                    >
                  {:else}
                    <button
                      on:click={() => {
                        buyNowToggle(bank);
                      }}
                      class="bg-btnBg px-[2rem] text-black py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{$_(
                        "collateral_offer.unsecured_new_loan.buy_now"
                      )}</button
                    >
                  {/if}
                </div>
              {/if}
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>

  <!-- tablet and less than 768  -->
  <div
    class="hidden md:hidden mt-2 shrink-0 snap-start sm:flex flex-col gap-4 relative w-[85vw] border-b shadow-md"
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
          {#if $applicationData.LoanName === "Personal Loan" && reportPurchased != "Purchased"}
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
                        <i class="fa-solid fa-check-square text-btnBg"
                        ></i></span
                      >
                      {$_(
                        "collateral_offer.unsecured_new_loan.add_report_card"
                      )}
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
                      {$_(
                        "collateral_offer.unsecured_new_loan.add_report_card"
                      )}
                    </button>
                  </div>
                {/if}
              </div>
            </div>
          {/if}
        </div>

        <!-- main  -->
        <div class="pt-[2.5rem]">
          <div class="grid grid-cols-2 gap-[2rem] col-span-2">
            <div class="col-span-2 grid items-center gap-[2rem] relative">
              <div class="flex flex-col gap-[2rem]">
                <h2
                  class="font-FourthHead text-minParaFont md:text-miniSubHead lg:text-minSubHead"
                >
                  {$_("collateral_offer.unsecured_new_loan.loan_details")}
                </h2>
                <div class="grid grid-cols-3 justify-between gap-[2rem]">
                  {#if bank.SanctionAmount}
                    <div class="flex flex-col gap-1 min-w-[8rem]">
                      <div class="h-[1.8rem]">
                        <img
                          src="/pngs/loanType.png"
                          alt="loan type-icon"
                          class="h-full"
                        />
                      </div>

                      <div class="flex flex-col">
                        <p
                          class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap text-[#3e61bc]"
                        >
                          {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString("en-IN")}`}
                        </p>
                        <p
                          class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                        >
                          {$_(
                            "collateral_offer.unsecured_new_loan.required_amt"
                          )}
                        </p>
                      </div>
                    </div>
                  {/if}

                  <div class="flex flex-col justify-self-center min-w-[8rem]">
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
                        {`${bank.InterestRate}%`}
                        <span
                          class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                          >p.a</span
                        >
                      </p>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.int_rate")}
                      </p>
                    </div>
                  </div>

                  <div
                    class="flex flex-col gap-2 justify-self-end min-w-[8rem]"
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
                        class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                      >
                        {`₹ ${roundnum(bank.LoanEMI, 100).toLocaleString("en-IN")}`}
                      </p>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.emi")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- action-btn  -->
      <div
        class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 justify-center items-center gap-2 sm:gap-4 w-full p-2 sm:p-3 lg:p-4 bg-slate-100 relative overflow-hidden place-content-center mx-auto mt-4"
      >
        <button
          on:click={() =>
            (showMore = showMore === bank.BankName ? null : bank.BankName)}
          class="bg-btnBg text-black flex items-center gap-2 justify-center text-center font-FourthHead text-miniParaFont md:text-subParaFont {showMore ===
          bank.BankName
            ? ''
            : ''} p-2 sm:p-2 lg:py-3 sm:px-[3rem] lg:px-[2rem]"
        >
          {#if $applicationData.LoanName === "Personal Loan"}
            {@html $_("collateral_offer.unsecured_new_loan.get_full_report")}
          {:else}
            {@html $_("collateral_offer.unsecured_new_loan.coming_soon")}
          {/if}
          <span>
            <i
              class={`fa-solid fa-angle-${showMore === bank.BankName ? "up" : "down"}`}
            ></i>
          </span>
        </button>

        {#if applied}
          <button
            class="bg-green-500 text-white p-2 sm:p-2 lg:py-3 sm:px-[3rem] font-FourthHead text-miniParaFont md:text-subParaFont lg:col-span-2 flex items-center justify-center cursor-not-allowed"
            >{$_("collateral_offer.unsecured_new_loan.applied")}</button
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
              {$_("collateral_offer.unsecured_new_loan.applying")}
            {:else}
              {$_("collateral_offer.unsecured_new_loan.apply_through")}
            {/if}
          </button>
        {/if}
      </div>

      {#if showMore === bank.BankName && $applicationData.LoanName === "Personal Loan"}
        <div
          class="bg-slate-800 p-2 md:p-4 md:h-[12rem] rounded-bl-lg rounded-br-lg relative border-t pt-4"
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
              <p class="font-FifthHead text-minParaFont">
                {$_("collateral_offer.mobile_feature_title")}
              </p>
              {#if unsecuredLoanFeature.buyNowButton || $applicationData.LoanName === "Personal Loan"}
                <div>
                  {#if reportPurchased}
                    <button
                      class="bg-green-500 px-[2rem] text-white py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{$_(
                        "collateral_offer.unsecured_new_loan.purchased"
                      )}</button
                    >
                  {:else}
                    <button
                      on:click={() => {
                        buyNowToggle(bank);
                      }}
                      class="bg-btnBg px-[2rem] text-black py-2 rounded-lg w-full font-FifthHead text-minParaFont"
                      >{$_(
                        "collateral_offer.unsecured_new_loan.buy_now"
                      )}</button
                    >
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
  <div class="sm:hidden mt-2 shrink-0 snap-start w-[85vw] flex gap-4 relative">
    <div
      class="mx-1 bg-white relative rounded-lg shadow-md border border-btnBg w-full"
    >
      <div class="p-5">
        <!-- header  -->
        <div>
          <div
            class="shadow-mainBg/50 bg-gray-100 w-[20vw] sm:w-[20vw] md:w-[8rem] absolute left-0 top-0 p-2 border rounded-tl-md border-borderColor shadow-md flex justify-center items-center"
          >
            <div class="absolute top-0 left-0 h-full w-1 bg-btnBg"></div>
            <img
              class="h-[0.8rem] md:h-[1.5rem]"
              src={bank.BankLogo}
              alt="bankLogo"
              loading="lazy"
            />
          </div>
          <!-- add cart  -->
          {#if $applicationData.LoanName === "Personal Loan" && reportPurchased != "Purchased"}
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
                        <i class="fa-solid fa-check-square text-btnBg"
                        ></i></span
                      >
                      {$_(
                        "collateral_offer.unsecured_new_loan.add_report_card"
                      )}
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
                      {$_(
                        "collateral_offer.unsecured_new_loan.add_report_card"
                      )}
                    </button>
                  </div>
                {/if}
              </div>
            </div>
          {/if}
        </div>

        <!-- main  -->
        <div class="pt-[2.5rem]">
          <div class="">
            <div class="  items-center gap-[2rem] relative">
              <div class="grid grid-cols-2 gap-[2rem]">
                {#if bank.SanctionAmount}
                  <div class="flex flex-col gap-1">
                    <div class="h-[1.8rem]">
                      <img
                        src="/pngs/loanType.png"
                        alt="loan type-icon"
                        class="h-full"
                      />
                    </div>

                    <div class="flex flex-col">
                      <p
                        class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap text-[#3e61bc]"
                      >
                        {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString("en-IN")}`}
                      </p>
                      <p
                        class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                      >
                        {$_("collateral_offer.unsecured_new_loan.required_amt")}
                      </p>
                    </div>
                  </div>
                {/if}

                <div class="flex flex-col">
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
                      {`${bank.InterestRate}%`}
                      <span
                        class="font-SubPara text-newLeastMiniFont md:text-miniParaFont"
                        >p.a</span
                      >
                    </p>
                    <p
                      class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      {$_("collateral_offer.unsecured_new_loan.int_rate")}
                    </p>
                  </div>
                </div>

                <div class="flex flex-col gap-2">
                  <div>
                    <img
                      src="/pngs/estimateEmi.png"
                      alt="tenure-icon"
                      class="h-[1.4rem]"
                    />
                  </div>

                  <div class="flex flex-col">
                    <p
                      class="text-minParaFont md:text-miniSubHead lg:text-minSubHead font-FourthHead text-wrap"
                    >
                      {`₹ ${roundnum(bank.LoanEMI, 100).toLocaleString("en-IN")}`}
                    </p>
                    <p
                      class="text-leastMiniFont md:text-miniParaFont lg:text-minParaFont font-SubPara md:font-FourthHead"
                    >
                      {$_("collateral_offer.unsecured_new_loan.emi")}
                    </p>
                  </div>
                </div>
              </div>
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
                {@html $_("collateral_offer.mobile_report_price")}
              </h2>
            </div>
            <div class="">
              <p
                class="font-FourthHead text-leastMiniFont md:text-miniSubHead lg:text-minSubHead"
              >
                {$_("collateral_offer.mobile_feature_title")} :
              </p>
            </div>
            <ul
              class="font-Paragraph text-newLeastMiniFont flex flex-col gap-1"
            >
              <li>
                {@html $_(
                  "collateral_offer.report_feature_list.disbursal_details"
                )}
              </li>
              <li>
                {@html $_(
                  "collateral_offer.report_feature_list.approval_chances"
                )}
              </li>
              <li>
                {@html $_(
                  "collateral_offer.report_feature_list.compare_with_alternatives"
                )}
              </li>
              <li>
                {@html $_(
                  "collateral_offer.report_feature_list.profile_analysis"
                )}
              </li>
              <li>{@html $_("collateral_offer.report_feature_list.saving")}</li>
            </ul>
          </div>
        </div>
      </div>
      <!-- action btn  -->
      <div
        class="grid grid-cols-2 gap-2 font-FourthHead text-miniParaFont col-span-2 bg-slate-100 p-3 relative"
      >
        {#if applied}
          <button
            class="bg-green-500 text-white py-2 w-full flex items-center justify-center cursor-not-allowed"
            >{$_("collateral_offer.unsecured_new_loan.applied")}</button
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
              {$_("collateral_offer.unsecured_new_loan.applying")}
            {:else}
              {$_("collateral_offer.unsecured_new_loan.apply_through")}
            {/if}
          </button>
        {/if}

        <div class="">
          {#if reportPurchased}
            <button
              class="bg-green-500 text-white py-2 w-full font-FifthHead text-miniParaFont"
              >{$_("collateral_offer.unsecured_new_loan.purchased")}</button
            >
          {:else}
            <button
              class="bg-btnBg py-2 w-full"
              on:click={() => {
                buyNowToggle(bank);
              }}
              >{$_(
                "collateral_offer.unsecured_new_loan.get_full_report"
              )}</button
            >
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}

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
</style>
