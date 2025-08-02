import { json } from '@sveltejs/kit';
import { getQuestionsCollection } from '$lib/server/db';
import { ObjectId } from 'mongodb';

export async function GET({ params }) {
  const collection = await getQuestionsCollection();
  const question = await collection.findOne({ _id: new ObjectId(params.id) });
  
  if (!question) {
    return json({ error: 'Question not found' }, { status: 404 });
  }
  
  return json({
    ...question,
    id: question._id.toString()
  });
}

export async function PUT({ params, request }) {
  const updates = await request.json();
  const collection = await getQuestionsCollection();
  
  delete updates.id;
  
  await collection.updateOne(
    { _id: new ObjectId(params.id) },
    { $set: updates }
  );
  
  return json({ success: true });
}

export async function DELETE({ params }) {
  const collection = await getQuestionsCollection();
  
  await collection.deleteOne({ _id: new ObjectId(params.id) });
  
  return json({ success: true });
}