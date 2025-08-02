import type { RequestHandler } from '@sveltejs/kit';
import { FileCounterData } from '$lib/database/mongo';
import { json } from '@sveltejs/kit';

// Default counter values
const defaultCounters = {
  applications: 2300,
  loan: 675,
  cities: 80,
  lender: 50
};

// GET handler: Fetch counter data or return defaults
export const GET: RequestHandler = async () => {
  try {
    const counters = await FileCounterData.findOne(
      { id: 'counterData' },
      { projection: { id: 1, applications: 1, loan: 1, cities: 1, lender: 1 } }
    );

    if (!counters) {
      return json(defaultCounters, {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
          'ETag': `"${Date.now()}"`
        }
      });
    }

    return json(counters, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=300',
        'ETag': `"${Date.now()}"`
      }
    });
  } catch (err) {
    console.error('Error fetching counters:', err);
    return json(defaultCounters, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=300',
        'ETag': `"${Date.now()}"`
      }
    });
  }
};