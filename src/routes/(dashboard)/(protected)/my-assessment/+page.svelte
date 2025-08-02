<script>
  import { applicationData } from "$lib/store/stores";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { fly, slide } from "svelte/transition";
  import { quintOut } from "svelte/easing";
  import { tick } from "svelte";
  import PdfPersonalLoan from "$lib/components/PdfPersonalLoan.svelte";
  import { getFormattedDateTime } from "$lib/utils/date.ts";
  import Modal from "$lib/components/OfferModal.svelte";
  import RazorpayCheckout from "$lib/components/RazorpayCheckout.svelte";
  import { selectedBanks } from "$lib/store/cart/cart";
  import Seo from "$lib/components/Seo.svelte";
  import { clickOutside } from "$lib/actions/clickOutside.js";
  import { Funnel } from "lucide-svelte";

  export let data;
  $: Applications = data?.Application || [];
  let userNumber = page.data.user?.mobileNumber;
  $: userData = data.user;
  $: userMobile = userData?.mobileNumber;

  let loadingBankId = null;
  let loadingApplyBankId = null;
  let isCheckout = false;
  let isLoading = false;
  let showMobileFilters = false;
  $: loanId = "";
  $: bankName = "";
  $: loanName = "";
  let qrCodeUrl = "";
  let redirectUrl = "";

  const statusOptions = ["All", "Applied", "Not Applied"];
  const { date: appliedDate, time: appliedTime } = getFormattedDateTime();
  const { date: purchasedDate, time: purchasedTime } = getFormattedDateTime();

  // Pagination variables
  let searchQuery = "";
  let selectedStatus = "All";
  let currentPage = 1;
  const itemsPerPage = 5;

  //filter applications based on search query and status
  $: filteredApplications = Applications.filter((app) => {
    if (
      selectedStatus === "Applied" &&
      !app.appliedThroughDigitalDSA?.some((bank) => bank.isApplied)
    ) {
      return false;
    }
    if (
      selectedStatus === "Not Applied" &&
      app.appliedThroughDigitalDSA?.some((bank) => bank.isApplied)
    ) {
      return false;
    }

    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();

      // Check if any bank name matches the search query
      const bankNameMatch = app.appliedThroughDigitalDSA?.some((bank) =>
        bank.BankName.toLowerCase().includes(searchLower)
      );

      // Check loan ID and loan name as well
      return (
        bankNameMatch ||
        app.LoanID.toLowerCase().includes(searchLower) ||
        app.LoanName.toLowerCase().includes(searchLower)
      );
    }

    return true;
  });

  $: paginatedApplications = filteredApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Update pagination display
  $: totalFilteredItems = filteredApplications.length;

  function nextPage() {
    if (currentPage * itemsPerPage < Applications.length) {
      currentPage++;
    }
  }

  function previousPage() {
    if (currentPage > 1) {
      currentPage--;
    }
  }

  $: if (searchQuery !== "" || selectedStatus !== "All") {
    currentPage = 1;
  }

  function sendToTheOffer(app, LoanName) {
    // console.log(app, "app from the fn");
    // delete app.ApplicationId;

    $applicationData = app;
    if (LoanName === "Personal Loan") {
      goto("/get-started/collateral-free-loans/our-offers");
    }
  }

  async function generateQRCode(bankItem) {
    try {
      const response = await fetch("/api/generate-qr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mobile: userMobile,
          url: page.url.origin,
          loanID: loanId,
          loanName: loanName,
          bankName: bankName,
          doc: bankItem,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        qrCodeUrl = data.qrCodeUrl;
        redirectUrl = data.redirectUrl;
      } else {
        console.error("Error generating QR code:", response.statusText);
      }
    } catch (error) {
      console.error("Error generating QR code:", error);
    }
  }

  async function openPDFInViewer(application, bankItem) {
    loadingBankId = bankItem.BankName;

    await generateQRCode(bankItem);

    try {
      await tick();

      const container = document.createElement("div");
      container.style.position = "absolute";
      container.style.left = "-9999px";
      document.body.appendChild(container);
      try {
        new PdfPersonalLoan({
          target: container,
          props: {
            application: application,
            bank: bankItem,
            qrCode: qrCodeUrl,
            redirectUrl: redirectUrl,
          },
        });
        await tick();

        const printSection = container.querySelector("#print-section");
        if (printSection) {
          const html2pdf = (await import("html2pdf.js")).default;

          const pdfBlob = await html2pdf()
            .from(printSection)
            .set({
              image: { type: "jpeg", quality: 0.98 },
              html2canvas: { scale: 1.5, useCORS: true },
              jsPDF: { format: "a4", orientation: "portrait" },
              pagebreak: { mode: ["css", "legacy"] },
            })
            .output("blob");
          const pdfUrl = URL.createObjectURL(pdfBlob);

          window.open(pdfUrl, "_blank");
          setTimeout(() => URL.revokeObjectURL(pdfUrl), 3000);
        } else {
          throw new Error("Print section not found.");
        }
      } catch (error) {
        console.error("Error opening PDF:", error);
      } finally {
        // container.remove();
        document.body.removeChild(container);
        loadingBankId = null;
      }
    } catch (error) {
      console.error("Error opening PDF:", error);
      loadingBankId = null;
    }
  }

  async function handleSubmit(application, selectedBank) {
    isLoading = true;
    loadingApplyBankId = selectedBank.BankName;

    try {
      if (!Array.isArray(application.appliedThroughDigitalDSA)) {
        application.appliedThroughDigitalDSA = [];
      }

      const appliedFields = {
        isApplied: "Applied",
        appliedDate: appliedDate,
        appliedTime: appliedTime,
      };

      const existingIndex = application.appliedThroughDigitalDSA.findIndex(
        (entry) => entry.BankName === selectedBank.BankName
      );

      // console.log(existingIndex, "existingIndex");

      if (existingIndex !== -1) {
        // Merge new applied fields into existing record
        Object.assign(
          application.appliedThroughDigitalDSA[existingIndex],
          appliedFields
        );
      } else {
        // Add new entry
        application.appliedThroughDigitalDSA.push({
          ...selectedBank,
          ...appliedFields,
        });
      }

      const response = await fetch("/api/submitApplication", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ applicationData: application, userNumber }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Submission failed");
      }

      goto("/apply-through-DigitalDSA");
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      isLoading = false;
      loadingApplyBankId = null;
    }
  }

  function paymentToggle(application, bankItem) {
    $applicationData = application;
    let payload = {
      ...bankItem,
      amount: 499,
    };
    $selectedBanks = [payload];
    isCheckout = true;
  }

  async function buyNow(banks) {
    if (!banks || !$applicationData) return;
    isLoading = true;

    try {
      // Initialize appliedThroughDigitalDSA array if it doesn't exist
      if (!$applicationData.appliedThroughDigitalDSA) {
        $applicationData.appliedThroughDigitalDSA = [];
      }

      // Create payload with purchase details
      const payload = {
        ...banks,
        isPurchased: "Purchased",
        purchasedDate: purchasedDate,
        purchasedTime: purchasedTime,
      };

      // Check if bank already exists in the array
      const existingBankIndex =
        $applicationData.appliedThroughDigitalDSA.findIndex(
          (bank) => bank.BankName === banks.BankName
        );

      // Update or add the bank
      if (existingBankIndex !== -1) {
        // Update existing bank with purchase info
        $applicationData.appliedThroughDigitalDSA[existingBankIndex] = {
          ...$applicationData.appliedThroughDigitalDSA[existingBankIndex],
          ...payload,
        };
      } else {
        // Add new bank
        $applicationData.appliedThroughDigitalDSA.push(payload);
      }

      // Submit to API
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
        throw new Error(errorData.message || "Purchase failed");
      }

      // Clear the cart on success
      $selectedBanks.length = 0;
    } catch (error) {
      console.error("Error during purchase:", error);
    } finally {
      isLoading = false;
      isCheckout = false;
    }
  }

  let paymentStatus = "";
  async function handleStatus(event) {
    const { state, message } = event.detail;
    // console.log("Received status:", state, message);
    paymentStatus = state;

    if (state === "payment_completed") {
      // console.log("success hua hai");
    }
  }

  const toggleDropdown = (event, index) => {
    event.preventDefault();
    const summaryElement = event.currentTarget;
    const icon = summaryElement.querySelector(".faq-icon");
    const detailsElement = summaryElement.parentElement;

    // Close all dropdowns except the clicked one
    document.querySelectorAll(".dropdown").forEach((otherDetails, idx) => {
      const otherIcon = otherDetails.querySelector(".faq-icon");

      if (idx !== index) {
        otherDetails.removeAttribute("open");
        if (otherIcon) {
          otherIcon.classList.remove("fa-angle-up");
          otherIcon.classList.add("fa-angle-down");
        }
      }
    });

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
    setTimeout(() => {
      detailsElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  function handleOutsideClick() {
    showMobileFilters = false;
  }

  // $: {
  //   if (paginatedApplications) {
  //     paginatedApplications.length = 0;
  //   }
  // }
</script>

<Seo
  title="Loan Assessments - Digital DSA"
  description="Manage and track all your loan assessments with ease. Get started today!"
  keywords="loan assessments, digital dsa, personal loan, home loan, loan management"
  author="Digital DSA Team"
  image="/images/loan-assessments.png"
  url={page.url.origin + page.url.pathname}
  type="website"
  twitterHandle="@DigitalDSA"
/>

<div class="max-w-7xl mx-auto fade-in">
  <div
    class="flex flex-col sm:flex-row items-start md:items-center justify-between mb-6 gap-4"
  >
    <div>
      <h1 class="text-title font-FourthHead text-gray-800">Loan Assessments</h1>
      <p class="text-gray-600 text-leastPara md:text-subPara">
        Manage and track all your loan assessments
      </p>
    </div>
    <div>
      <button
        class="bg-btnBg flex items-center p-2 rounded-md font-Paragraph text-para hover:opacity-80"
        on:click={() => {
          goto("/get-started/how-can-we-help");
        }}
      >
        <i class="fa-solid fa-plus mr-2"></i>
        New Assessment
      </button>
    </div>
  </div>

  <div class="bg-white rounded-xl shadow overflow-hidden mb-6">
    <div class="p-4 md:p-6 border-b border-gray-200">
      <div class="flex flex-row items-center justify-between gap-2 sm:gap-4">
        <div class="relative font-Paragraph text-para h-full" tabindex="-1">
          <button
            type="button"
            on:click={() => {
              showMobileFilters = !showMobileFilters;
            }}
            class="flex items-center p-2 focus:border-btnBg border-2 rounded-lg"
          >
            <!-- <i class="fa-solid fa-filter text-gray-400"></i> -->
            <Funnel size={15} />
            <span class="hidden sm:block px-2 ">Filters </span>
          </button>

          {#if showMobileFilters}
            <div
              class="absolute top-full left-0 bg-white shadow-lg rounded-lg mt-2 z-10 border-t w-[8rem] flex flex-col text-start"
              use:clickOutside={handleOutsideClick}
            >
              {#each statusOptions as status, index}
                <button
                  on:click={() => {
                    selectedStatus = status;
                    showMobileFilters = false; // Optional: close the dropdown
                  }}
                  class="list-none font-Paragraph text-para p-2 text-start {index <
                  status.length - 1
                    ? 'border-b'
                    : ''}"
                >
                  {status}
                </button>
              {/each}
            </div>
          {/if}
        </div>

        <div class="relative flex-1">
          <i
            class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          ></i>
          <input
            type="text"
            placeholder="Search by lender, loan type..."
            bind:value={searchQuery}
            class="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-btnBg outline-none font-Paragraph text-para"
          />
        </div>

        <!-- <div class="hidden sm:flex items-center sm:space-x-3">
          <div class="relative order-2 sm:order-1">
            <select
              bind:value={selectedStatus}
              class="appearance-none pl-4 pr-2 sm:pr-10 py-2 rounded-lg border border-gray-300 bg-white outline-none focus:ring-2 focus:ring-btnBg font-Paragraph text-para"
            >
              {#each statusOptions as status}
                <option value={status}>{status}</option>
              {/each}
            </select>

            <i
              class="fa-solid fa-angle-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
            ></i>
          </div>

          <button
            class="btn-outline flex items-center font-Paragraph text-para order-1 sm:order-2"
          >
            <i class="fa-solid fa-filter mr-2"></i>
            <span class="hidden sm:block">Filters </span>
          </button>
        </div> -->
      </div>
    </div>

    {#if paginatedApplications.length == 0}
      <div class="p-4 md:p-6 text-center">
        <p class="text-gray-600 font-Paragraph text-para">
          No applications found
        </p>
      </div>
    {:else}
      {#each paginatedApplications as item, index}
        <details class="border-spanColor border-b p-4 overflow-x-auto w-full">
          <summary
            class="list-none w-full whitespace-nowrap"
            on:click={(e) => toggleDropdown(e, index)}
          >
            <div class="pr-4 mx-auto flex w-full items-center gap-4">
              <div class="icon-container">
                <span>
                  <i class="fa-solid fa-angle-down faq-icon text-para"></i>
                </span>
              </div>
              <h2 class="font-FourthHead text-para">
                {item.LoanID} - {item.LoanName}
              </h2>
            </div>
          </summary>

          {#if item.appliedThroughDigitalDSA && item.appliedThroughDigitalDSA.length > 0}
            <!-- Horizontal scroll wrapper -->
            <div class="w-full overflow-x-auto">
              <!-- Header -->
              <div
                class="min-w-[600px] grid grid-cols-5 md:grid-cols-5 bg-gray-500 text-white text-center text-leastPara font-Paragraph uppercase tracking-wider"
              >
                <div class="px-2 py-1 order-1 md:order-1">Lender</div>
                <div class="px-2 py-1 order-2 md:order-4">Report</div>
                <div class="px-2 py-1 order-3 md:order-5">Action</div>
                <div class="px-2 py-1 order-5 md:order-2">Date</div>
                <div class="px-2 py-1 order-4 md:order-3">Time</div>
              </div>

              <!-- Rows -->
              {#each item.appliedThroughDigitalDSA as bankItem, index}
                <div
                  class="min-w-[600px] grid grid-cols-5 md:grid-cols-5 items-center text-center text-para font-Paragraph hover:bg-gray-50
        {index < item.appliedThroughDigitalDSA.length - 1 ? 'border-b' : ''}"
                >
                  <div class="px-2 py-2 order-1 whitespace-nowrap">
                    {bankItem.BankName}
                  </div>

                  <!-- Report Button -->
                  <div class="px-2 py-2 order-2 md:order-4 flex justify-center">
                    <button
                      type="button"
                      title="Download Report"
                      disabled={loadingBankId === bankItem.BankName}
                      class:disabled:opacity-50={loadingBankId ===
                        bankItem.BankName}
                      class="flex items-center gap-2 font-Paragraph text-leastPara px-4 py-1 rounded"
                      on:click={() => {
                        bankItem.isPurchased
                          ? openPDFInViewer(item, bankItem)
                          : paymentToggle(item, bankItem);
                      }}
                    >
                      {#if loadingBankId === bankItem.BankName}
                        <i
                          class="fa-solid fa-spinner fa-spin pr-2 text-leastPara"
                        ></i>
                      {:else}
                        <i class="fa-solid fa-download text-leastPara"></i>
                      {/if}
                      {bankItem.isPurchased ? "Download" : "Buy Now"}
                    </button>
                  </div>

                  <!-- Apply Button -->
                  <div class="px-2 py-2 order-3 md:order-5 whitespace-nowrap">
                    <button
                      type="button"
                      title="Apply for Loan"
                      disabled={loadingApplyBankId === bankItem.BankName}
                      class:disabled:opacity-50={loadingApplyBankId ===
                        bankItem.BankName}
                      class="px-4 py-1 rounded font-Paragraph text-leastPara"
                      on:click={async () => {
                        if (!bankItem.isApplied)
                          await handleSubmit(item, bankItem);
                      }}
                    >
                      <i
                        class="fa-solid {loadingApplyBankId ===
                        bankItem.BankName
                          ? 'fa-spinner fa-spin'
                          : 'fa-pen-to-square'} pr-2 text-leastPara"
                      ></i>
                      {bankItem.isApplied ? "Applied" : "Apply"}
                    </button>
                  </div>

                  <div class="px-2 py-2 order-5 md:order-2">
                    {bankItem.appliedDate}
                  </div>
                  <div class="px-2 py-2 order-4 md:order-3">
                    {bankItem.appliedTime}
                  </div>
                </div>
              {/each}
            </div>
          {/if}
        </details>
      {/each}

      <div class="flex justify-between items-center p-4 border-t">
        <span class="text-gray-600 font-Paragraph text-para">
          Showing {totalFilteredItems === 0
            ? 0
            : (currentPage - 1) * itemsPerPage + 1}
          to {Math.min(currentPage * itemsPerPage, totalFilteredItems)}
          of {totalFilteredItems}
        </span>

        <div class="flex gap-2">
          <button
            class="px-4 py-2 border rounded font-Paragraph text-para"
            class:opacity-50={currentPage === 1}
            class:cursor-not-allowed={currentPage === 1}
            on:click={previousPage}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <button
            class="px-4 py-2 border rounded font-Paragraph text-para"
            class:opacity-50={currentPage * itemsPerPage >= totalFilteredItems}
            class:cursor-not-allowed={currentPage * itemsPerPage >=
              totalFilteredItems}
            on:click={nextPage}
            disabled={currentPage * itemsPerPage >= totalFilteredItems}
          >
            Next
          </button>
        </div>
      </div>
    {/if}
  </div>
</div>

<Modal bind:showModal={isCheckout} modalTitle="Order Summary">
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
              <!-- <button type="button" on:click={() => deleteItems(i)}>
                <i class="fa-solid fa-trash"></i>
              </button> -->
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
          isCheckout = false;
          await buyNow($selectedBanks[0]);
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

<!-- sendToTheOffer(item, item.LoanName) -->

<style>
  details summary .icon-container .faq-icon {
    transition: transform 0.3s ease;
  }

  details[open] summary .icon-container .faq-icon {
    transform: rotate(180deg);
  }

  .fa-spinner.fa-spin {
    display: inline-block;
    width: 1rem;
    height: 1rem;
    line-height: 1;
    vertical-align: middle;
    animation: fa-spin 1s linear infinite;
  }

  @keyframes fa-spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
</style>