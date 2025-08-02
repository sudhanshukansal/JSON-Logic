import { json } from '@sveltejs/kit';
import { allBanksData } from '$lib/database/mongo';

export async function GET() {
  const banks = await allBanksData.find({}, { projection: { BankName: 1, _id: 0 } }).toArray();
  return json(banks);
}
