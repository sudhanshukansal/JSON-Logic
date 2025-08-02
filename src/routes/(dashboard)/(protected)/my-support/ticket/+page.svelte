<script>
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";

  let tickets = [];
  let selectedTicket = null;
  let reply = "";
  let submitting = false;
  let loading = false;
  let error = "";

  onMount(async () => {
    await fetchTickets();
  });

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

  function selectTicket(ticket) {
    selectedTicket = ticket;
    reply = "";
  }

  function closeDetails() {
    selectedTicket = null;
  }
</script>

<div class="mx-auto md:p-6 bg-white">
  <div class="flex flex-col mt-1 mb-6">
    <h2 class="text-2xl font-bold text-gray-800">Your Support Tickets</h2>
    <p class="text-gray-600 text-sm">
      Manage and respond to your support tickets below.
    </p>
  </div>

  <div class="flex flex-col lg:flex-row gap-6">
    <!-- Tickets List -->
    <div class="w-full lg:w-1/2">
      {#if loading}
        <p class="text-gray-600">Loading tickets...</p>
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
        <div class="space-y-4 p-2 max-h-[50vh] md:max-h-[70vh] overflow-y-auto">
          {#each tickets as ticket (ticket.id)}
            <button
              on:click={() => selectTicket(ticket)}
              class="w-full p-3 bg-gray-50 rounded-md border border-gray-200 text-left hover:bg-gray-100 transition-colors {selectedTicket?.id ===
              ticket.id
                ? 'ring-2 ring-btnBg'
                : ''}"
            >
              <p class="font-FifthHead">
                <span class="font-Paragraph">Ticket ID :</span>
                {ticket.id}
              </p>
              <p class="font-FifthHead">
                <span class="font-Paragraph">Subject :</span>
                {ticket.subject}
              </p>
              <p class="font-FifthHead">
                <span class="font-Paragraph">Status :</span>
                {ticket.status}
              </p>
              <p class="text-xs text-gray-500 mt-1">
                {new Date(ticket.createdAt).toLocaleString()}
              </p>
            </button>
          {/each}
        </div>
      {/if}
    </div>

    <!-- Ticket Details -->
    <div class="w-full lg:w-2/3">
      {#if selectedTicket}
        <div class="p-4 bg-gray-50 rounded-md border border-gray-200">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-FourthHead text-btnBg">
              #{selectedTicket.id}
            </h3>
            <button
              on:click={closeDetails}
              class="text-gray-600 hover:text-gray-800">&times;</button
            >
          </div>
          <div class="space-y-4">
            <p class="font-FourthHead">
              <span class="text-paraFont font-Paragraph">Product :</span>
              {selectedTicket.product || "N/A"}
            </p>
            <p class="font-FourthHead">
              <span class="text-paraFont font-Paragraph">Subject :</span>
              {selectedTicket.subject || "N/A"}
            </p>
            <p class="font-FourthHead">
              <span class="text-paraFont font-Paragraph">Message :</span>
              {selectedTicket.message || "N/A"}
            </p>
            <p class="font-FourthHead">
              <span class="text-paraFont font-Paragraph">Status :</span>
              {selectedTicket.status}
            </p>
            {#if selectedTicket.replies && selectedTicket.replies.length > 0}
              <div>
                <span class="text-paraFont">Replies :</span>
                <div
                  class="space-y-2 gap-10 flex w-full justify-between items-center mt-2 max-h-64 overflow-y-auto"
                >
                  {#each selectedTicket.replies as rep (rep.createdAt)}
                    <p class="p-2 text-gray-700 bg-yellow-50 rounded">
                      {rep.message}
                      <span class="text-xs text-gray-400"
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
              <label class="block text-sm font-medium text-gray-700 mb-1"
                >Add a Reply</label
              >
              <textarea
                bind:value={reply}
                rows="3"
                class="w-full p-2 border border-gray-300 rounded-md focus:ring-btnBg focus:border-btnBg bg-gray-50"
                placeholder="Type your reply here..."
              ></textarea>
            </div>
            <button
              type="submit"
              disabled={submitting || !reply.trim()}
              class="w-full p-2 bg-btnBg text-white rounded-md disabled:bg-gray-400 transition-colors flex items-center justify-center"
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
            <p class="text-red-600 bg-red-100 p-2 rounded mt-4">{error}</p>
          {/if}
        </div>
      {:else}
        <p class="text-gray-600 text-center">Select a ticket to view details</p>
      {/if}
    </div>
  </div>
</div>

<style>
  .max-w-4xl {
    margin-left: auto;
    margin-right: auto;
    max-width: 896px;
  }

  @media (min-width: 1024px) {
    .max-w-4xl {
      margin-left: 256px; /* Adjust based on sidebar width */
    }
  }

  /* Scrollbar styling for ticket list and replies */
  .overflow-y-auto::-webkit-scrollbar {
    width: 8px;
  }
  .overflow-y-auto::-webkit-scrollbar-thumb {
    background-color: #a0aec0;
    border-radius: 4px;
  }
  .overflow-y-auto::-webkit-scrollbar-track {
    background: #edf2f7;
  }
</style>
