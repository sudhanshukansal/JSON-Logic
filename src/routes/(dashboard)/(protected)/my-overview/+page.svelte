<script>
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import ApplicationsStatus from "$lib/components/ApplicationsStatus.svelte";
  import RecentActivity from "$lib/components/RecentActivity.svelte";
  import { mockLoanOffers, mockRecentActivities } from "$lib/data/mockData.js";
  import SuggestedLoanCard from "$lib/components/SuggestedLoanCard.svelte";
  import { goto } from "$app/navigation";
  import Seo from "$lib/components/Seo.svelte";

  let userName = page.data.user?.name?.split(" ")[0] || "";
  let formattedName =
    userName.charAt(0).toUpperCase() + userName.slice(1).toLowerCase();

  let stats = { open: 0, inProgress: 0, closed: 0 };
  let recentTickets = [];

  export let data;
  $: Applications = data?.Application;

  // $: console.log(Applications, "data");
  let applicationLength = 0;
  let assessmentLength = 0;

  $: {
    applicationLength = 0;
    assessmentLength = 0;

    Applications.forEach((app) => {
      if (Array.isArray(app.bankAddedCart) && app.bankAddedCart.length > 0) {
        assessmentLength += app.bankAddedCart.length;
      }

      if (
        Array.isArray(app.appliedThroughDigitalDSA) &&
        app.appliedThroughDigitalDSA.length > 0
      ) {
        applicationLength += app.appliedThroughDigitalDSA.length;
      }
    });
  }

  let pendingLength = 0;
  let approvedLength = 0;
  let rejectedLength = 0;
  $: {
    pendingLength = 0;
    Applications.forEach((app) => {
      if (app.status === "Pending") {
        pendingLength++;
      }
      if (app.status === "Approved") {
        approvedLength++;
      }
      if (app.status === "Rejected") {
        rejectedLength++;
      }
    });
  }
  $: formattedAssessmentLength =
    reportCount < 10 ? `0${reportCount}` : `${reportCount}`;
  $: formattedApplicationLength =
    appliedCount < 10 ? `0${appliedCount}` : `${appliedCount}`;
  //   $:console.log(formattedApplicationLength, "appLen");

  let isOpen = true; // Define the isOpen variable with a default value
  let isOpened = true; // Define the isOpened variable with a default value
  let isOpenPdf = true; // Define the isOpenPdf variable with a default value
  let isOpenTicket = true; // Define the isOpenTicket variable with a default value

  onMount(async () => {
    const response = await fetch("/api/tickets");
    const tickets = await response.json();
    stats.open = tickets.filter((t) => t.status === "Open").length;
    stats.inProgress = tickets.filter((t) => t.status === "In Progress").length;
    stats.closed = tickets.filter((t) => t.status === "Closed").length;
    recentTickets = tickets.slice(0, 3);
  });

  $: appliedCount = Applications.reduce((count, item) => {
    return (
      count +
      item.appliedThroughDigitalDSA.reduce((innerCount, under) => {
        return (
          innerCount + Array(under).filter((bank) => bank.isApplied).length
        );
      }, 0)
    );
  }, 0);
  $: reportCount = Applications.reduce((count, item) => {
    return (
      count +
      item.appliedThroughDigitalDSA.reduce((innerCount, under) => {
        return (
          innerCount + Array(under).filter((bank) => bank.isPurchased).length
        );
      }, 0)
    );
  }, 0);
  // $: console.log(reportCount, "appl");
</script>

<!-- <PdfTestPage /> -->

<Seo
  title="My Overview - Digital DSA"
  description="View your loan applications, assessments, and more on your personalized dashboard."
  keywords="loan applications, assessments, digital dsa, user dashboard"
  author="Digital DSA Team"
  url="https://digitaldsa.com/my-overview"
  image="/images/overview.png"
  type="website"
  twitterHandle="@DigitalDSA"
/>

<div class="flex flex-col gap-[2rem] max-w-7xl mx-auto">
  <div class="flex flex-col gap-4">
    <header class="">
      <h1 class="font-ThirdHead text-mobSubHead lg:text-minHeadFont">
        Welcome back, {formattedName}
      </h1>
      <p class="font-Paragraph text-subParaFont text-gray-600">
        Here's what's happening with your loan applications today.
      </p>
    </header>
    <div class="grid grid-cols-2 xl:grid-cols-4 gap-[1rem] lg:gap-[2rem]">
      <button
        type="button"
        on:click={() => {
          goto("/my-assessment");
        }}
        class="flex justify-between items-center md:px-[1.5rem] p-[1rem] md:py-[2rem] bg-white shadow-fullShadow transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110 rounded-xl"
      >
        <div class="flex flex-col text-black">
          <p class="font-Paragraph text-para opacity-70">Assessments</p>
          <p
            class="font-FourthHead text-miniSubHead sm:text-mobSubHead text-start"
          >
            {formattedAssessmentLength}
          </p>
        </div>
        <div
          class="bg-[#EFF6FF] size-[2.5rem] md:w-[3rem] md:h-[3rem] rounded-full flex justify-center items-center"
        >
          <img
            src="/pngs/empProof.png"
            alt="empProof"
            class="h-[1.2rem] md:h-[1.5rem]"
          />
        </div>
      </button>

      <!-- total-applications  -->
      <button
        type="button"
        on:click={() => {
          goto("/my-application");
        }}
        class="flex justify-between items-center md:px-[1.5rem] p-[1rem] md:py-[2rem] rounded-xl bg-white shadow-fullShadow transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
      >
        <div class="flex flex-col text-black">
          <p class="font-Paragraph text-para opacity-70">Applied</p>
          <p
            class="font-FourthHead text-miniSubHead sm:text-mobSubHead text-start"
          >
            {formattedApplicationLength}
          </p>
        </div>
        <div
          class="bg-[#EFF6FF] size-[2.5rem] md:w-[3rem] md:h-[3rem] rounded-full flex justify-center items-center"
        >
          <img
            src="/pngs/empProof.png"
            alt="empProof"
            class="h-[1.2rem] md:h-[1.5rem]"
          />
        </div>
      </button>

      <!-- approval  -->
      <button
        type="button"
        class="flex justify-between items-center md:px-[1.5rem] p-[1rem] md:py-[2rem] rounded-xl bg-white shadow-fullShadow transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
      >
        <div class="flex flex-col text-black">
          <p class="font-Paragraph text-para opacity-70">Approvals</p>
          <p
            class="font-FourthHead text-miniSubHead sm:text-mobSubHead text-start"
          >
            {approvedLength}
          </p>
        </div>
        <div
          class="bg-[#F0FDF4] size-[2.5rem] md:w-[3rem] md:h-[3rem] rounded-full flex justify-center items-center"
        >
          <img
            src="/pngs/like.png"
            alt="like"
            class="h-[1.2rem] md:h-[1.5rem]"
          />
        </div>
      </button>

      <!-- Rejected -->
      <button
        type="button"
        class="flex justify-between items-center md:px-[1.5rem] p-[1rem] md:py-[2rem] rounded-xl bg-white shadow-fullShadow transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
      >
        <div class="flex flex-col text-black">
          <p class="font-Paragraph text-para opacity-70">Rejections</p>
          <p
            class="font-FourthHead text-miniSubHead sm:text-mobSubHead text-start"
          >
            {rejectedLength}
          </p>
        </div>
        <div
          class="bg-[#FEF2F2] size-[2.5rem] md:w-[3rem] md:h-[3rem] rounded-full flex justify-center items-center"
        >
          <img
            src="/pngs/dislike.png"
            alt="dislike"
            class="h-[1.2rem] md:h-[1.5rem]"
          />
        </div>
      </button>

      <!-- Disbursal  -->
      <button
        type="button"
        class="flex justify-between items-center md:px-[1.5rem] p-[1rem] md:py-[2rem] rounded-xl bg-white shadow-fullShadow transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
      >
        <div class="flex flex-col text-black">
          <p class="font-Paragraph text-para opacity-70">Pending</p>
          <p
            class="font-FourthHead text-miniSubHead sm:text-mobSubHead text-start"
          >
            {pendingLength}
          </p>
        </div>
        <div
          class="bg-[#FAF5FF] size-[2.5rem] md:w-[3rem] md:h-[3rem] rounded-full flex justify-center items-center"
        >
          <img
            src="/pngs/estimateEmi.png"
            alt="approval"
            class="h-[1.2rem] md:h-[1.5rem]"
          />
        </div>
      </button>

      <button
        type="button"
        class="flex justify-between items-center md:px-[1.5rem] p-[1rem] md:py-[2rem] rounded-xl bg-white shadow-fullShadow transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
      >
        <div class="flex flex-col text-black text-start">
          <p class="font-Paragraph text-para opacity-70">Disbursal</p>
          <p
            class="font-FourthHead text-miniSubHead sm:text-mobSubHead text-start"
          >
            ₹55 <span class="font-Paragraph text-leastPara">Lakh</span>
          </p>
        </div>
        <div
          class="bg-[#FAF5FF] size-[2.5rem] md:w-[3rem] md:h-[3rem] rounded-full flex justify-center items-center"
        >
          <img
            src="/pngs/approval.png"
            alt="approval"
            class="h-[1.2rem] md:h-[1.5rem]"
          />
        </div>
      </button>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
    <div class="lg:col-span-2 bg-white rounded-xl shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-lg font-semibold text-gray-800">Application Status</h2>
        <select class="text-sm border rounded-lg px-3 py-2">
          <option>Last 30 Days</option>
          <option>Last 90 Days</option>
          <option>Last Year</option>
        </select>
      </div>
      <ApplicationsStatus {data} />
    </div>
    <div class="bg-white rounded-xl shadow p-6">
      <h2 class="text-lg font-semibold text-gray-800 mb-6">Recent Activity</h2>
      <div class="space-y-4">
        {#each mockRecentActivities as activity}
          {#if activity.type === "application"}
            <RecentActivity
              type="application"
              title="New Application"
              description="Loan application submitted."
              time="2 hours ago"
            />
          {/if}
          {#if activity.type === "document"}
            <RecentActivity
              type="document"
              title="Document Verification"
              description="Your income proof documents need attention"
              time="3 hours ago"
            />
          {/if}
          {#if activity.type === "disbursement"}
            <RecentActivity
              type="disbursement"
              title="Disbursement"
              description="Loan disbursed."
              time="3 hours ago"
            />
          {/if}
          {#if activity.type === "approval"}
            <RecentActivity
              type="approval"
              title="Approval"
              description="Loan approved."
              time="4 hours ago"
            />
          {/if}
          {#if activity.type === "rejection"}
            <RecentActivity
              type="rejection"
              title="Rejection"
              description="Loan rejected."
              time="5 hours ago"
            />
          {/if}
        {/each}
      </div>
      <button
        class="w-full text-blue-600 text-sm font-medium mt-4 hover:text-blue-800"
      >
        View All Activities
      </button>
    </div>
  </div>

  <!-- <div class="mb-6">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-lg font-semibold text-gray-800">
        Recommended Loan Offers
      </h2>
      <button class="text-blue-600 text-sm font-medium hover:text-blue-800">
        View All Offers
      </button>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {#each mockLoanOffers as loanOffer}
        <SuggestedLoanCard
          lender={loanOffer.lender}
          lenderLogo={loanOffer.lenderLogo}
          type={loanOffer.type}
          amount={loanOffer.amount}
          interest={loanOffer.interest}
          tenure={loanOffer.tenure}
          processingFee={loanOffer.processingFee}
          features={loanOffer.features}
        />
      {/each}
    </div>
  </div> -->

  <!-- <section class="border rounded-xl ">
    <div class="border-b flex items-center justify-between bg-gray-100">
      <h2 class=" px-5 py-2 font-FifthHead">Applications</h2>
      <button
        type="button"
        class="px-5 cursor-pointer py-2"
        on:click={() => (isOpen = !isOpen)}
        style="transform: rotate({isOpen
          ? 180
          : 0}deg); transition: transform 0.3s;"
      >
        <i class="fas fa-angle-up"></i>
      </button>
    </div>

    <div
      class="overflow-hidden transition-all duration-300"
      style:max-height={isOpen ? "1000px" : "0"}
    >
      <div class="flex flex-col items-center justify-center h-32">
        <i class="fas fa-file-alt text-2xl text-gray-400"></i>
        <p>No active applications found</p>
        <button
          class="text-minParaFont mt-3 text-black bg-btnBg px-3 py-1 rounded-xl "
          on:click={() =>
            (window.location.href = "/get-started/how-can-we-help")}
          >Apply Now</button
        >
      </div>
    </div>
  </section> -->
  <!-- <section class="border rounded-xl  mt-10">
    <div class="border-b flex items-center justify-between bg-gray-100">
      <h2 class=" px-5 py-2 font-FifthHead">Appointment</h2>
      <button
        type="button"
        class="px-5 cursor-pointer py-2"
        on:click={() => (isOpened = !isOpened)}
        style="transform: rotate({isOpened
          ? 180
          : 0}deg); transition: transform 0.3s;"
      >
        <i class="fas fa-angle-up"></i>
      </button>
    </div>

    <div
      class="overflow-hidden transition-all duration-300"
      style:max-height={isOpened ? "1000px" : "0"}
    >
      <div class="flex flex-col items-center justify-center h-32">
        <i class="fas fa-file-alt text-2xl text-gray-400"></i>
        <p>No active appointment found</p>
        <button
          class="text-minParaFont mt-3 text-black bg-btnBg px-3 py-1 rounded-xl "
          on:click={() => (window.location.href = "/appointment")}
          >Book Now</button
        >
      </div>
    </div>
  </section>
  <section class="border rounded-xl  mt-10">
    <div class="border-b flex items-center justify-between bg-gray-100">
      <h2 class=" px-5 py-2 font-FifthHead">Download PDF</h2>
      <div
        class="px-5 cursor-pointer py-2"
        on:click={() => (isOpenPdf = !isOpenPdf)}
        style="transform: rotate({isOpenPdf
          ? 180
          : 0}deg); transition: transform 0.3s;"
      >
        <i class="fas fa-angle-up"></i>
      </div>
    </div>

    <div
      class="overflow-hidden transition-all duration-300"
      style:max-height={isOpenPdf ? "1000px" : "0"}
    >
      <div class="flex flex-col items-center justify-center h-32">
        <i class="fas fa-file-alt text-2xl text-gray-400"></i>
        <p>No PDF available for download</p>
      </div>
    </div>
  </section> -->
  <!-- <section class="border rounded-xl  mt-10">
    <div class="border-b flex items-center justify-between bg-gray-100">
      <h2 class=" px-5 py-2 font-FifthHead">Recent Tickets</h2>
      <div
        class="px-5 cursor-pointer py-2"
        on:click={() => (isOpenTicket = !isOpenTicket)}
        style="transform: rotate({isOpenTicket
          ? 180
          : 0}deg); transition: transform 0.3s;"
      >
        <i class="fas fa-angle-up"></i>
      </div>
    </div>
    <div
      class="overflow-hidden transition-all duration-300"
      style:max-height={isOpenTicket ? "1000px" : "0"}
    > -->
  <!-- <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 px-5 pt-4">
        <div class="p-4 bg-blue-50 rounded-xl  text-center">
          <p class="text-lg font-semibold text-blue-600">
            {stats.open}
          </p>
          <p class="text-sm text-gray-600">Open Tickets</p>
        </div>
        <div class="p-4 bg-yellow-50 rounded-xl  text-center">
          <p class="text-lg font-semibold text-yellow-600">
            {stats.inProgress}
          </p>
          <p class="text-sm text-gray-600">In Progress</p>
        </div>
        <div class="p-4 bg-green-50 rounded-xl  text-center">
          <p class="text-lg font-semibold text-green-600">
            {stats.closed}
          </p>
          <p class="text-sm text-gray-600">Closed Tickets</p>
        </div>
      </div> -->

  <!-- <div class="space-y-4 px-5">
        {#each recentTickets as ticket (ticket.id)}
          <div class="p-4 bg-gray-50 rounded-xl  border border-gray-200">
            <p>
              <span class="font-semibold">Ticket ID:</span>
              {ticket.id}
            </p>
            <p>
              <span class="font-semibold">Subject:</span>
              {ticket.subject}
            </p>
            <p>
              <span class="font-semibold">Status:</span>
              {ticket.status}
            </p>
          </div>
        {/each}
        <div class="flex pb-3 flex-row items-center justify-center gap-4 my-4">
          <button
            on:click={() => goto("/my-support/ticket")}
            class="p-2 text-minParaFont bg-blue-600 text-white rounded-xl  hover:bg-blue-700"
          >
            View All Tickets
          </button>
          <button
            on:click={() => goto("/my-support/raise-ticket")}
            class="p-2 text-minParaFont bg-green-600 text-white rounded-xl  hover:bg-green-700"
          >
            Raise New Ticket
          </button>
        </div>
      </div>
    </div>
  </section> -->
</div>
