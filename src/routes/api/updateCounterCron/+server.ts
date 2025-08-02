import { FileCounterData } from '$lib/database/mongo';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ request }) => {
  try {
    // Check for API key
    // const apiKey = request.headers.get('x-api-key');
    // const expectedApiKey = process.env.CRON_API_KEY || 'your-default-secure-key';
    // if (apiKey !== expectedApiKey) {
    //   return new Response(JSON.stringify({ error: 'Unauthorized access' }), { 
    //     status: 401,
    //     headers: { 'Content-Type': 'application/json' }
    //   });
    // }

    // Fetch current counter data
    const currentData = await FileCounterData.findOne({ id: 'counterData' });
  
    if (!currentData) {
      return new Response(JSON.stringify({ error: 'Counters not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Generate increments
    const randomIncrement = Math.floor(Math.random() * 3) + 2; // 2 to 4

    // Calculate loan increment between 0.7 to 1.2 crore per application
    const loanAmountPerApplication = Math.random() * 0.5 + 0.7; // Random value between 0.7 and 1.2
    const loanIncrement = Math.round(loanAmountPerApplication * randomIncrement)

    // Update counters
    const updateResult = await FileCounterData.findOneAndUpdate(
      { id: 'counterData' },
      {
        $inc: {
          applications: randomIncrement,
          loan: Math.round(loanIncrement)
        }
      },
      { returnDocument: 'after' }
    );

    if (!updateResult) {
      return new Response(JSON.stringify({ error: 'Failed to update counters' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Log the update for monitoring

    // if (citiesIncrement) console.log('Added a new city');
    // if (lenderIncrement) console.log('Added a new lender');

    return new Response(JSON.stringify({
      message: 'Counters updated successfully',
      data: {
        applications: updateResult.applications,
        loan: updateResult.loan,
        cities: updateResult.cities,
        lender: updateResult.lender
      },
      increments: {
        applications: randomIncrement,
        loan: loanIncrement,
        cities: 0,
        lender: 0
      }
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
      }
    });
  } catch (error) {
    console.error('Error updating counters:', error);
    // if (process.env.SLACK_WEBHOOK_URL) {
    //   await fetch(process.env.SLACK_WEBHOOK_URL, {
    //     method: 'POST',
    //     body: JSON.stringify({ text: `Counter update failed: ${error.message}` })
    //   });
    // }
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};