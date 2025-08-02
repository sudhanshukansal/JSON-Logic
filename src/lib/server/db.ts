import { MongoClient } from 'mongodb';
import { MONGODB_URI } from '$env/static/private';

const client = new MongoClient(MONGODB_URI);
let connected = false;

export async function connectToDatabase() {
  if (connected) return client.db('quiz_platform');
  
  await client.connect();
  connected = true;
  
  return client.db('quiz_platform');
}

export async function getQuestionsCollection() {
  const db = await connectToDatabase();
  return db.collection('questions');
}