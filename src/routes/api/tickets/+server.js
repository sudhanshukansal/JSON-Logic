import { json } from "@sveltejs/kit";
import { ticketData } from "$lib/database/mongo.js";

export async function GET() {
  try {
    // console.log('GET /api/tickets: Fetching tickets');
    const tickets = await ticketData.find({}).sort({ createdAt: -1 }).toArray();
    return json(
      tickets.map((ticket) => ({
        id: ticket.id,
        product: ticket.product || "",
        subject: ticket.subject || "",
        message: ticket.message || "",
        status: ticket.status || "Open",
        createdAt: ticket.createdAt || new Date().toISOString(),
        replies: ticket.replies || [],
        attachments: ticket.attachments || [],
      })),
      { status: 200 }
    );
  } catch (err) {
    // console.error('GET /api/tickets error:', err.stack);
    return json(
      { error: "Failed to fetch tickets", details: err.message },
      { status: 500 }
    );
  }
}

export async function POST({ request }) {
  try {
    // console.log('POST /api/tickets: Request received');
    const data = await request.formData();

    const product = data.get("product")?.toString() || "";
    const subject = data.get("subject")?.toString() || "";
    const message = data.get("message")?.toString() || "";

    if (!product || !subject || !message) {
      // console.log('POST /api/tickets: Missing required fields');
      return json({ error: "Missing required fields" }, { status: 400 });
    }

    const attachments = [];
    for (let [key, value] of data.entries()) {
      if (key.startsWith("attachment") && value instanceof File) {
        attachments.push({
          filename: value.name,
          contentType: value.type,
          size: value.size,
        });
      }
    }

    const ticket = {
      id: `TICKET-${Date.now()}`,
      product,
      subject,
      message,
      status: "Open",
      createdAt: new Date().toISOString(),
      replies: [],
      attachments,
    };

    // console.log('POST /api/tickets: Inserting ticket:', ticket);
    const result = await ticketData.insertOne(ticket);
    // console.log('POST /api/tickets: Ticket inserted with ID:', ticket.id);
    return json({ ...ticket, _id: result.insertedId }, { status: 201 });
  } catch (err) {
    console.error("POST /api/tickets error:", err.stack);
    return json(
      { error: "Failed to create ticket", details: err.message },
      { status: 500 }
    );
  }
}
