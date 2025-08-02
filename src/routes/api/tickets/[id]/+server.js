import { json } from "@sveltejs/kit";
import { ticketData } from "$lib/database/mongo";

export async function PATCH({ params, request }) {
  try {
    // console.log('PATCH /api/tickets/[id]: Request received for ID:', params.id);
    const { reply, status } = await request.json();

    if (!params.id) {
      // console.log('PATCH /api/tickets/[id]: No ID provided');
      return json({ error: "Ticket ID required" }, { status: 400 });
    }

    const update = {};
    if (reply)
      update.$push = {
        replies: { message: reply, createdAt: new Date().toISOString() },
      };
    if (status) update.$set = { status: "closed" };
    if (Object.keys(update).length === 0) {
      // console.log('PATCH /api/tickets/[id]: No updates provided');
      return json({ error: "No updates provided" }, { status: 400 });
    }

    // console.log('PATCH /api/tickets/[id]: Querying ticket with ID:', params.id);
    const result = await ticketData.updateOne({ id: params.id }, update);
    // console.log('PATCH /api/tickets/[id]: Update result:', result);

    if (result.matchedCount === 0) {
      // console.log('PATCH /api/tickets/[id]: No ticket matched for ID:', params.id);
      return json({ error: "Ticket not found" }, { status: 404 });
    }

    const updatedTicket = await ticketData.findOne({ id: params.id });
    // console.log('PATCH /api/tickets/[id]: Ticket updated with ID:', params.id);
    return json(
      {
        id: updatedTicket.id,
        product: updatedTicket.product || "",
        subject: updatedTicket.subject || "",
        message: updatedTicket.message || "",
        status: updatedTicket.status || "Open",
        createdAt: updatedTicket.createdAt || new Date().toISOString(),
        replies: updatedTicket.replies || [],
        attachments: updatedTicket.attachments || [],
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("PATCH /api/tickets/[id] error:", err.stack);
    return json(
      { error: "Failed to update ticket", details: err.message },
      { status: 500 }
    );
  }
}
