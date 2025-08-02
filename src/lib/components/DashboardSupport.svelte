<script>
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";

  let searchQuery = "";
  let expandedFaq = null;
  let tickets = [];
  let selectedTicket = null;
  let reply = "";
  let submitting = false;
  let loading = false;
  let error = "";

  const faqs = [
    {
      id: 1,
      question: "How do I check my loan application status?",
      answer:
        'You can check your loan application status by logging into your account and navigating to the "Loan Applications" section. Here, you\'ll find a list of all your applications with their current status. You can also click on any application to view more detailed information.',
    },
    {
      id: 2,
      question: "What documents are required for KYC verification?",
      answer:
        "For KYC verification, you typically need to provide proof of identity (PAN card, Aadhar card, passport, etc.), proof of address (utility bills, rental agreement, etc.), income proof (salary slips, ITR, etc.), and bank statements for the last 6 months. The exact requirements may vary depending on the type of loan you're applying for.",
    },
    {
      id: 3,
      question: "How long does the loan approval process take?",
      answer:
        "The loan approval process typically takes 3-7 business days after all required documents have been submitted and verified. For some lenders and loan types, it may be faster with same-day approvals. Complex loans like home loans may take longer, up to 2-3 weeks.",
    },
    {
      id: 4,
      question: "Can I apply for multiple loans simultaneously?",
      answer:
        "Yes, you can apply for multiple loans simultaneously. However, keep in mind that each loan application will trigger a separate credit check, which may temporarily affect your credit score. Also, lenders will consider your total debt burden when evaluating your application.",
    },
    {
      id: 5,
      question: "How do I compare different loan offers?",
      answer:
        'Our platform allows you to compare different loan offers based on interest rates, processing fees, loan tenure, EMI amounts, and special features. You can use the comparison tool in the "Loan Offers" section to view these details side by side. For a more detailed analysis, you can purchase a comprehensive report for ₹500.',
    },
  ];

  async function fetchTickets() {
    loading = true;
    error = "";
    try {
      const response = await fetch("/api/tickets");
      if (!response.ok) throw new Error("Failed to fetch tickets");
      tickets = await response.json();
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }

  async function handleReply() {
    if (!selectedTicket || !reply.trim()) return;
    submitting = true;
    error = "";
    try {
      const response = await fetch(`/api/tickets/${selectedTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply }),
      });
      if (!response.ok) throw new Error("Failed to add reply");
      const updatedTicket = await response.json();
      selectedTicket.replies = [
        ...(selectedTicket.replies || []),
        { message: reply, createdAt: new Date().toISOString() },
      ];
      // Update the ticket in the list
      tickets = tickets.map((t) =>
        t.id === selectedTicket.id
          ? { ...t, replies: selectedTicket.replies }
          : t
      );
      reply = "";
    } catch (err) {
      error = err.message;
    } finally {
      submitting = false;
    }
  }

  onMount(async () => {
    await fetchTickets();
  });

  function selectTicket(ticket) {
    selectedTicket = ticket;
    reply = "";
  }

  function closeDetails() {
    selectedTicket = null;
  }
</script>

<div class="max-w-7xl mx-auto fade-in">
  <div
    class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4"
  >
    <div>
      <h1 class="font-FourthHead text-title text-gray-800">Support Center</h1>
      <p class="font-Paragraph text-para text-gray-600">
        Get help with your loan application process
      </p>
    </div>
    <div>
      <button
        type="button"
        on:click={() => {
          goto("/my-support/raise-ticket");
        }}
        class="bg-btnBg p-2 rounded-md flex items-center font-Paragraph text-para"
      >
        <i class="fa-solid fa-plus mr-2"></i>
        New Ticket
      </button>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-4 xl:grid-cols-3 gap-3">
    <div class="lg:col-span-2 xl:col-span-1 space-y-6">
      <div class="bg-white rounded-xl shadow overflow-hidden">
        <div class="p-4 border-b border-gray-200">
          <div class="relative">
            <i
              class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            ></i>
            <input
              type="text"
              placeholder="Search tickets..."
              bind:value={searchQuery}
              class="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div class="w-full">
          {#if loading}
            <p class="text-gray-600 text-center font-Paragraph text-para py-2">
              Loading tickets...
            </p>
          {:else if error}
            <p class="text-red-600 bg-red-100 p-2 rounded">{error}</p>
          {:else if tickets.length === 0}
            <p class="text-gray-600">
              No tickets found. <a
                href="/raise-ticket"
                class="text-blue-600 hover:underline">Raise a new one!</a
              >
            </p>
          {:else}
            <div
              class="space-y-4 p-2 max-h-[50vh] md:max-h-[70vh] overflow-y-auto"
            >
              {#each tickets as ticket (ticket.id)}
                <button
                  on:click={() => selectTicket(ticket)}
                  class="w-full p-3 rounded-md border border-gray-200 shadow-md text-left hover:bg-gray-100 transition-colors {selectedTicket?.id ===
                  ticket.id
                    ? 'ring-2 ring-btnBg'
                    : ''}"
                >
                  <div class="flex items-start justify-between">
                    <div class="flex flex-col gap-1">
                      <p class="font-FifthHead text-para">
                        <span class="font-Paragraph text-leastPara"
                          >Ticket ID :</span
                        >
                        {ticket.id}
                      </p>
                      <p class="font-FifthHead text-para">
                        <span class="font-Paragraph text-leastPara"
                          >Subject :</span
                        >
                        {ticket.subject}
                      </p>

                      <p
                        class="font-Paragraph text-leastPara text-gray-500 mt-1"
                      >
                        {new Date(ticket.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div class="bg-green-100 rounded-full px-3 py-1">
                      <p class="font-FifthHead text-leastPara text-green-800">
                        {ticket.status}
                      </p>
                    </div>
                  </div>
                </button>
              {/each}
            </div>
          {/if}
        </div>
      </div>

      <div class="bg-white rounded-xl shadow overflow-hidden">
        <div class="p-4 border-b border-gray-200">
          <h2 class="font-semibold text-gray-800">Contact Information</h2>
        </div>

        <div class="p-4 space-y-4">
          <div class="flex items-center">
            <div
              class="w-10 h-10 rounded-full bg-btnBg/10 flex items-center justify-center mr-3"
            >
              <img
                src="/pngs/phoneUnFilled.png"
                alt="phone-icon"
                class="w-5 h-5"
              />
            </div>
            <div>
              <p class="font-Paragraph text-para text-gray-500">
                Phone Support
              </p>
              <p class="font-Paragraph text-para"> 120-4994466</p>
            </div>
          </div>

          <div class="flex items-center">
            <div
              class="w-10 h-10 rounded-full bg-btnBg/10 flex items-center justify-center mr-3"
            >
              <img src="/pngs/mail.png" alt="mail-icon" class="h-4" />
            </div>
            <div>
              <p class="font-Paragraph text-para text-gray-500">
                Email Support
              </p>
              <p class="font-Paragraph text-para">support@digitaldsa.com</p>
            </div>
          </div>

          <div class="flex items-center">
            <div
              class="w-10 h-10 rounded-full bg-btnBg/10 flex items-center justify-center mr-3"
            >
              <img src="/pngs/clock.png" alt="phone-icon" class="w-5 h-5" />
            </div>
            <div>
              <p class="font-Paragraph text-para text-gray-500">
                Operating Hours
              </p>
              <p class="font-Paragraph text-para">Mon-Sat: 9:00 AM - 6:00 PM</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="lg:col-span-2 xl:col-span-2">
      <div class="">
        {#if selectedTicket}
          <div class="p-4 bg-white shadow-md rounded-md border border-gray-200">
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-subTitle font-FourthHead text-btnBg">
                #{selectedTicket.id}
              </h3>
              <button
                on:click={closeDetails}
                class="text-gray-600 hover:text-gray-800 text-subTitle font-Paragraph"
                >&times;</button
              >
            </div>
            <div class="space-y-2">
              <p class="font-FourthHead text-para">
                <span class="text-para font-Paragraph">Product :</span>
                {selectedTicket.product || "N/A"}
              </p>
              <p class="font-FourthHead text-para">
                <span class="text-para font-Paragraph">Subject :</span>
                {selectedTicket.subject || "N/A"}
              </p>
              <p class="font-FourthHead text-para">
                <span class="text-para font-Paragraph">Message :</span>
                {selectedTicket.message || "N/A"}
              </p>
              <p class="font-FourthHead text-para">
                <span class="text-para font-Paragraph">Status :</span>
                {selectedTicket.status}
              </p>
              {#if selectedTicket.replies && selectedTicket.replies.length > 0}
                <div>
                  <span class="text-para">Replies :</span>
                  <div
                    class="space-y-2 gap-10 flex w-full justify-between items-center mt-2 max-h-64 overflow-y-auto"
                  >
                    {#each selectedTicket.replies as rep (rep.createdAt)}
                      <p class="p-2 text-gray-700 bg-yellow-50 rounded">
                        {rep.message}
                        <span class="text-leastPara text-gray-400"
                          >({new Date(rep.createdAt).toLocaleString()})</span
                        >
                      </p>
                    {/each}
                  </div>
                </div>
              {/if}
            </div>

            <form on:submit|preventDefault={handleReply} class="mt-6 space-y-4">
              <div>
                <label
                  for=""
                  class="block text-sm font-FourthHead text-para text-gray-700 mb-1"
                  >Add a Reply</label
                >
                <textarea
                  bind:value={reply}
                  rows="3"
                  class="w-full p-2 border border-gray-300 rounded-md focus:ring-btnBg focus:border-btnBg bg-gray-50 outline-none"
                  placeholder="Type your reply here..."
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={submitting || !reply.trim()}
                class="w-full p-2 bg-btnBg text-white rounded-md disabled:bg-gray-400 transition-colors flex items-center justify-center font-Paragraph text-para"
              >
                {#if submitting}
                  <span
                    class="animate-spin h-5 w-5 mr-2 border-2 border-white border-t-transparent rounded-full"
                  ></span>
                  Submitting...
                {:else}
                  Send Reply
                {/if}
              </button>
            </form>

            {#if error}
              <p
                class="text-red-600 bg-red-100 p-2 rounded mt-4 font-Paragraph text-para"
              >
                {error}
              </p>
            {/if}
          </div>
        {:else}
          <div
            class="bg-white min-h-[20rem] rounded-md border flex justify-center items-center"
          >
            <p class="text-gray-600 text-center font-Paragraph text-para">
              Select a ticket to view details
            </p>
          </div>
        {/if}
      </div>

      <div class="bg-white rounded-xl shadow overflow-hidden mt-6">
        <div class="p-4 border-b border-gray-200">
          <h2 class="font-FourthHead text-sectionHeading text-gray-800">
            Frequently Asked Questions
          </h2>
        </div>

        <div class="p-4">
          <div class="space-y-2">
            {#each faqs as faq (faq.id)}
              <div class="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  on:click={() =>
                    (expandedFaq = expandedFaq === faq.id ? null : faq.id)}
                  class="w-full flex items-center justify-between p-4 text-left bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div class="flex items-center">
                   
                    <span class="font-Paragraph text-cardHeading text-gray-900"
                      >{faq.question}</span
                    >
                  </div>

                  <i
                    class="fa-solid fa-angle-{expandedFaq === faq.id
                      ? 'up'
                      : 'down'} text-gray-500"
                  ></i>
                </button>

                {#if expandedFaq === faq.id}
                  <div class="p-4 bg-white">
                    <p class="text-gray-600 font-Paragraph text-para">
                      {faq.answer}
                    </p>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
