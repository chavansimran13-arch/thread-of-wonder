import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb+srv://tow_user:tow_secure_pass_2026@cluster0.tow.mongodb.net/thread_of_wonder?retryWrites=true&w=majority';
const options = {};

let client;
let clientPromise;

if (!global._mongoClientPromise) {
  client = new MongoClient(uri, options);
  global._mongoClientPromise = client.connect();
}
clientPromise = global._mongoClientPromise;

export default async function getDatabase() {
  const connectedClient = await clientPromise;
  return connectedClient.db('thread_of_wonder');
}
