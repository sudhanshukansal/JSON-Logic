import { json, type RequestHandler } from '@sveltejs/kit';
import { allBanksData } from '$lib/database/mongo';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const data = await request.json();

    if (!Array.isArray(data)) {
      return json({ error: 'Input must be an array of bank objects' }, { status: 400 });
    }

    
    const result = await allBanksData.insertMany(data);

    return json({ message: 'Banks inserted successfully', count: result.insertedCount });
  } catch (err) {
    return json({ error: 'Failed to insert banks' }, { status: 500 });
  }
};

