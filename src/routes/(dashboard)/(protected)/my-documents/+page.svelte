<script lang="ts">
  import PdfPersonalLoan from "$lib/components/PdfPersonalLoan.svelte";
  import { applicationData } from "$lib/store/stores";
  import { onMount, tick } from "svelte";
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import DashboardDocs from "$lib/components/DashboardDocs.svelte";

  // let isLoading = false;
  let loadingBankId = null;
  let error: string | null = null;

  export let data;
  $: Applications = data.Application;
  $: loanId = "";
  $: bankName = "";
  $: loanName = "";
  $: submittedDate = "";
  // $: console.log(purchaseAmount, "purchased amt");

  // $: console.log(Applications, "Applications from mypdf");
  $: {
    if (Applications && Array(Applications)) {
      Applications.forEach((app) => {
        loanId = app.LoanID;
        loanName = app.LoanName;
        submittedDate = app.submittedAt; // Assuming submittedAt is a date string in ISO format

        app.bankAddedCart?.forEach((bank) => {
          bankName = bank.BankName;
          purchaseAmount = bank.amount;
        });
      });
    }
  }
  $: userData = data.user;
  $: userMobile = userData?.mobileNumber;
  // $: console.log(purchasedreports, "purchasedreports");

  let qrCodeUrl = "";
  let qrError = "";
  let redirectUrl = "";

  async function generateQRCode(doc) {
    try {
      // Send POST request to the API endpoint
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
          doc: doc,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to generate QR code");
      }

      // Update state with the response data
      qrCodeUrl = result.qrCodeUrl;
      redirectUrl = result.redirectUrl; // Update the redirectUrl
    } catch (err) {
      qrError = err.message;
    } finally {
      // loading = false;
    }
  }

  onMount(async () => {
    applicationData.set(Applications);

    // generateQRCode();
  });

  async function openPDFInViewer(doc, application) {
    loadingBankId = doc?.BankName;
    error = null;

    if (!doc?.BankName) {
      error = "Error: Invalid document data.";
      console.error("openPDFInViewer: Invalid doc", doc);
      return;
    }

    await generateQRCode(doc);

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
            bank: doc,
            qrCode: qrCodeUrl,
            redirectUrl: redirectUrl,
          },
        });
        await tick();

        const printSection = container.querySelector("#print-section");

        if (!printSection) throw new Error("Print section not found.");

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
      } catch (err) {
        error = "Failed to generate PDF. Please try again.";
        console.error("openPDFInViewer (inner):", err.message, err.stack);
      } finally {
        document.body.removeChild(container);
        loadingBankId = null;
      }
    } catch (err) {
      error = "Failed to generate PDF. Please try again.";
      console.error("openPDFInViewer (outer):", err.message, err.stack);
      loadingBankId = null;
    }
  }

  function sendToTheOffer(app, LoanName) {
    // console.log(app, "app from the fn");
    // delete app.ApplicationId;
    $applicationData = app;
    if (LoanName === "Personal Loan") {
      goto("/get-started/collateral-free-loans/our-offers");
    }
  }

  $: datePart = submittedDate.split(",")[0]; // "5/21/2025"
  // $: console.log(datePart, "datePart");

  // Step 2: Create a Date object from just the date
  $: dateOnly = new Date(datePart);
  // console.log(dateOnly, "dateOnly");
  let formattedDate = "";
  $: {
    if (datePart) {
      formattedDate = dateOnly
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-");
    }
  }

  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }
  let loadingApplications = {};
  let applicationAction = "";
  let userNumber = page.data.user?.mobileNumber;
  async function handleSubmit(offerData) {
    // Set loading state for this specific bank
    loadingApplications[offerData.BankName] = true;

    try {
      const response = await fetch("/api/submitApplication", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationData: offerData,
          userNumber,
          applicationAction: "added",
        }),
      });
      // console.log(offerData, "offerData");

      if (response.ok) {
        const result = await response.json();
        // console.log("Submission successful:", result);
        applicationAction = result.applicationAction;
        goto("./apply-through-DigitalDSA");

        Applications = Applications.map((app) => {
          if (
            app.ApplicationId === offerData.ApplicationId &&
            app.LoanName === offerData.LoanName
          ) {
            // Find the specific bank offer within this application
            // console.log(app, "app from okay");
            const updatedBankAddedCart = app.bankAddedCart.map((bankOffer) => {
              if (bankOffer.BankName === offerData.BankName) {
                return {
                  ...bankOffer,
                  applicationAction: result.applicationAction,
                };
              }
              return bankOffer;
            });
            return { ...app, bankAddedCart: updatedBankAddedCart };
          }
          return app;
        });
      } else {
        const errorData = await response.json();
        console.error("Submission failed:", errorData);
      }
    } catch (error) {
      console.error("Error during submission:", error);
    } finally {
      // Reset loading state for only this specific bank
      loadingApplications[offerData.BankName] = false;
    }
  }
</script>

<!-- <div class="">
  <div class="container mx-auto md:px-4 py-1 md:py-6">
    <div class="mb-8">
      <div class="flex items-center space-x-3 mb-2">
        <h1 class="font-ThirdHead text-minSubHead lg:text-minHeadFont">
          Document Library
        </h1>
      </div>
      <p class="text-gray-600 text-sm">
        Access and download your important documents
      </p>
    </div>
    {#if Applications.length > 0}
      <div class="grid grid-cols-2 gap-4 xl:gap-[2rem] mt-8">
        {#each Applications as app}
          {#each app.bankAddedCart ?? [] as doc}
            <div
              class="group bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow flex flex-col"
            >
              <div class="flex flex-col space-y-4 md:space-y-0">
                <div
                  class="bg-blue-100 p-2 group-hover:bg-blue-200 transition-colors flex justify-between items-center"
                >
                  <img src={doc.BankLogo} alt="bank-name" class="h-[1.2rem]" />

                  {#if doc.applicationAction === "added" || doc.applicationAction === "updated"}
                    <div
                      class="bg-green-500 text-white px-2 py-1 font-Paragraph text-subPara rounded-md"
                    >
                      Applied
                    </div>
                  {:else}
                    <button
                      on:click={async () => {
                        await handleSubmit(doc);
                      }}
                      class="bg-btnBg px-2 py-1 font-Paragraph text-subPara rounded-md"
                      disabled={loadingApplications[doc.BankName]}
                    >
                      {#if loadingApplications[doc.BankName]}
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
                <div class="flex flex-col gap-4 p-4">
                  <div class="flex flex-col gap-4">
                    <div class="flex justify-between items-center">
                      <h2
                        class="text-paraFont font-FourthHead text-gray-900 mb-1"
                      >
                        {doc.BankName || "Unknown Bank"}
                      </h2>
                      <div class="flex flex-col">
                        <p class="font-Paragraph text-leastPara">
                          Submitted by
                        </p>
                        <p class="font-FourthHead text-leastPara">
                          {formattedDate}
                        </p>
                      </div>
                    </div>

                    <div class="grid grid-cols-2 xl:grid-cols-3 gap-4">
                      <div class="flex flex-col">
                        <p class="font-Paragraph text-para">Loan Name</p>
                        <p class="font-FourthHead text-para">
                          {`${app.LoanName}`}
                        </p>
                      </div>

                      <div
                        class="flex flex-col justify-self-end xl:justify-self-center"
                      >
                        <p class="font-Paragraph text-para">Loan Type</p>
                        <p class="font-FourthHead text-para">
                          {`${app.LoanType}`}
                        </p>
                      </div>

                      <div class="flex flex-col xl:justify-self-end">
                        <p class="font-Paragraph text-para text-end">Loan ID</p>
                        <p class="font-FourthHead text-para">
                          {app.LoanID}
                        </p>
                      </div>

                      <div
                        class="flex flex-col justify-self-end xl:justify-self-start"
                      >
                        <p class="font-Paragraph text-para">Sanction Amount</p>
                        <p
                          class="font-FourthHead text-para text-end xl:text-start"
                        >
                          {`₹ ${roundnum(
                            doc.SanctionAmount,
                            100
                          ).toLocaleString("en-IN")}`}
                        </p>
                      </div>
                      <div class="flex flex-col xl:justify-self-center">
                        <p class="font-Paragraph text-para">Tenure</p>
                        <p class="font-FourthHead text-para">
                          {doc?.LoanTenureInYearsandmonths
                            ? `${doc.LoanTenureInYearsandmonths.Years} Yrs${
                                doc.LoanTenureInYearsandmonths.Months > 0
                                  ? ` ${doc.LoanTenureInYearsandmonths.Months} Months`
                                  : ""
                              }`
                            : "0 Yrs"}
                        </p>
                      </div>
                      <div class="flex flex-col justify-self-end">
                        <p class="font-Paragraph text-para">ROI</p>
                        <p class="font-FourthHead text-para">
                          {`${doc.InterestRate} %`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="flex gap-2 items-center justify-center py-2 bg-blue-100"
                >
                  <div class="flex flex-col gap-1">
                    <button
                      on:click={() => openPDFInViewer(doc, app)}
                      class="flex font-Paragraph text-para justify-center items-center px-3 md:px-3 py-1.5 md:py-1 bg-btnBg hover:bg-yellow-400 text-black rounded-lg transition-all duration-200 group-hover:scale-105"
                      disabled={loadingBankId === doc.BankName}
                      class:disabled:opacity-50={loadingBankId === doc.BankName}
                    >
                      {#if loadingBankId === doc.BankName}
                        <i
                          class="fa-solid fa-spinner fa-spin pr-2 text-base leading-none"
                        ></i>
                        Report being generated
                      {:else}
                        <i
                          class="fa-solid fa-download pr-2 text-base leading-none"
                        ></i>
                        Download Report
                      {/if}
                    </button>
                    {#if error}
                      <p class="text-dangerColor text-sm mt-2">{error}</p>
                    {/if}
                  </div>
                  <div class="flex gap-2 justify-self-end">
                    <button
                      class="bg-transparent text-blue-500 hover:bg-blue-100 rounded-full p-2 text-para font-Paragraph"
                      title="View"
                      on:click={() => {
                        sendToTheOffer(app, app.LoanName);
                      }}
                    >
                      See Other Offer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          {/each}
        {/each}
      </div>
    {:else}
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
        <div class="text-center">
          <div
            class="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <i class="fa-solid fa-folder-open"></i>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">
            No Documents Available
          </h3>
          <p class="text-gray-600">
            There are currently no documents available for download.
          </p>
        </div>
      </div>
    {/if}
  </div>
</div> -->
<DashboardDocs {data} />

<style>
  .fa-spinner.fa-spin {
    display: inline-block;
    width: 1rem;
    height: 1rem;
    line-height: 1;
    vertical-align: middle;
    animation: fa-spin 1s linear infinite;
  }

  .fa-download {
    display: inline-block;
    width: 1rem;
    height: 1rem;
    line-height: 1;
    vertical-align: middle;
  }

  button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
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
