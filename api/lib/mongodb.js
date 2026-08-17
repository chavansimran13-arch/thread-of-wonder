import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb+srv://adityaghune007_db_user:whfkA6bjkgCzDitf@cluster0.ekyxkrs.mongodb.net/thread_of_wonder?retryWrites=true&w=majority&appName=Cluster0';
const options = {};

let client;
let clientPromise;

if (!global._mongoClientPromise) {
  client = new MongoClient(uri, options);
  global._mongoClientPromise = client.connect().catch((err) => {
    delete global._mongoClientPromise;
    throw err;
  });
}
clientPromise = global._mongoClientPromise;

export default async function getDatabase() {
  try {
    const connectedClient = await clientPromise;
    return connectedClient.db('thread_of_wonder');
  } catch (err) {
    delete global._mongoClientPromise;
    throw err;
  }
}
