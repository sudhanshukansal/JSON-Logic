import { AgentList } from "$lib/database/mongo";
import { json } from "@sveltejs/kit";

export async function POST({ request }) {
    try {
        const { agentMobile } = await request.json();

        // Query database
        const agentExists = await AgentList.findOne({ agentMobile: agentMobile });

        if (agentExists !== null) {
            return json({ agentExists: true, message: "Unavailable" }, { status: 200 });
        }

        return json({ agentExists: false, message: "Available" }, { status: 200 });

    } catch (error) {
        console.error(error);
        return json({ error: "Something went wrong." }, { status: 500 });
    }
}


