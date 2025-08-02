<script>
  import { applicationData } from "$lib/store/stores";
  import { goto } from "$app/navigation";

  export let data;
  $: Applications = data?.Application || [];

  let applied = [];
  $: {
    applied = [];
    Applications.map((app) => {
      if (
        Array.isArray(app.appliedThroughDigitalDSA) &&
        app.appliedThroughDigitalDSA.length > 0
      ) {
        applied.push(app);
      }
    });
  }

  let appliedLength = 0;
  $: {
    appliedLength = 0;
    applied.forEach((application) => {
      if (
        application.appliedThroughDigitalDSA &&
        Array.isArray(application.appliedThroughDigitalDSA)
      ) {
        application.appliedThroughDigitalDSA.forEach((bankItem) => {
          // console.log(bankItem.BankName);
          appliedLength += 1;
        });
      }
    });
  }

  // Pagination variables
  let currentPage = 1;
  let itemsPerPage = 5;
  $: totalPages = Math.ceil(appliedLength / itemsPerPage);

  // Function to change page
  function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
      currentPage = page;
    }
  }

  // Get paginated applications
  $: paginatedApplications = [];
  $: {
    let count = 0;
    let startIndex = (currentPage - 1) * itemsPerPage;
    let endIndex = startIndex + itemsPerPage;
    paginatedApplications = [];

    for (let i = 0; i < applied.length; i++) {
      const application = applied[i];
      if (
        application.appliedThroughDigitalDSA &&
        Array.isArray(application.appliedThroughDigitalDSA)
      ) {
        for (let j = 0; j < application.appliedThroughDigitalDSA.length; j++) {
          if (count >= startIndex && count < endIndex) {
            paginatedApplications.push({
              application: application,
              bankItem: application.appliedThroughDigitalDSA[j],
              index: count,
            });
          }
          count++;
          if (count >= endIndex) break;
        }
        if (count >= endIndex) break;
      }
    }
  }

  let searchQuery = "";
  let selectedStatus = "All";

  const statusOptions = [
    "All",
    "Pending",
    "Processing",
    "Approved",
    "Rejected",
    "Disbursed",
  ];

  function sendToTheOffer(app, LoanName) {
    $applicationData = app;
    if (LoanName === "Personal Loan") {
      goto("/get-started/collateral-free-loans/our-offers");
    }
  }
</script>

<div class="max-w-7xl mx-auto fade-in">
  <div
    class="flex flex-col sm:flex-row items-start md:items-center justify-between mb-6 gap-4"
  >
    <div>
      <h1 class="text-title font-FourthHead text-gray-800">
        Loan Applications
      </h1>
      <p class="text-gray-600 text-leastPara md:text-subPara">
        Manage and track all your loan applications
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
      <div
        class="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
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

        <div class="flex items-center space-x-3">
          <div class="relative">
            <select
              bind:value={selectedStatus}
              class="appearance-none pl-4 pr-10 py-2 rounded-lg border border-gray-300 bg-white outline-none focus:ring-2 focus:ring-btnBg font-Paragraph text-para"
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
            class="btn-outline flex items-center font-Paragraph text-para"
          >
            <i class="fa-solid fa-filter mr-2"></i>
            Filters
          </button>
        </div>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[800px]">
        <thead>
          <tr class="bg-gray-50">
            <th
              class="px-6 py-3 text-left text-leastPara font-FourthHead text-gray-500 uppercase tracking-wider"
              >Lender</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-FourthHead text-gray-500 uppercase tracking-wider"
              >Loan ID</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-FourthHead text-gray-500 uppercase tracking-wider"
              >Loan Type</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-FourthHead text-gray-500 uppercase tracking-wider"
              >Date</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-FourthHead text-gray-500 uppercase tracking-wider"
              >Time</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-FourthHead text-gray-500 uppercase tracking-wider"
              >Interest</th
            >

            <th
              class="px-6 py-3 text-center text-leastPara font-FourthHead text-gray-500 uppercase tracking-wider"
              >Status</th
            >
            <th
              class="px-6 py-3 text-center text-leastPara font-FourthHead text-gray-500 uppercase tracking-wider"
              >Action</th
            >
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          {#each paginatedApplications as item}
            <tr class="hover:bg-gray-50">
              <td class="px-6 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <span class="text-gray-900 font-FourthHead text-para"
                    >{item.bankItem.BankName}</span
                  >
                </div>
              </td>
              <td
                class="px-6 py-3 whitespace-nowrap text-gray-900 font-Paragraph text-para text-center"
                >{item.application.LoanID}</td
              >
              <td
                class="px-6 py-3 whitespace-nowrap text-center font-Paragraph text-para"
                >{item.application.LoanName}</td
              >
              <td
                class="px-6 py-3 whitespace-nowrap text-center font-Paragraph text-para"
                >{item.bankItem.date}</td
              >
              <td
                class="px-6 py-3 whitespace-nowrap text-center font-Paragraph text-para"
                >{item.bankItem.time}</td
              >
              <td
                class="px-6 py-3 whitespace-nowrap font-Paragraph text-para text-center"
                >{`${item.bankItem.InterestRate}%`}</td
              >

              <td
                class="px-6 py-3 whitespace-nowrap font-Paragraph text-para text-center"
              >
                <span>
                  {item.application.status}
                </span>
              </td>
              <td class="px-6 py-3 whitespace-nowrap font-Paragraph text-para">
                <div class="flex space-x-2 justify-center">
                  <button
                    class="p-1 hover:text-btnBg rounded"
                    title="View"
                    on:click={() => {
                      sendToTheOffer(
                        item.application,
                        item.application.LoanName
                      );
                    }}
                  >
                    <i class="fa-solid fa-eye"></i>
                  </button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <div
      class="px-6 py-4 flex items-center justify-between border-t border-gray-200"
    >
      <div class="text-leastPara text-gray-500">
        Showing {Math.min(appliedLength, (currentPage - 1) * itemsPerPage + 1)} -
        {Math.min(appliedLength, currentPage * itemsPerPage)} of {appliedLength}
        applications
      </div>
      <div class="flex space-x-2">
        <button
          class="px-3 py-1 border border-gray-300 rounded text-para disabled:opacity-50"
          on:click={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>

        <button
          class={`px-3 py-1 bg-btnBg/30 text-black border"
             rounded text-para`}
        >
          {currentPage}
        </button>

        <button
          class="px-3 py-1 border border-gray-300 rounded text-para disabled:opacity-50"
          on:click={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  </div>
</div>
