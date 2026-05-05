import { MongoClient, Db } from 'mongodb';

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const dbName = process.env.MONGO_DB_NAME || 'gamecatalog';

let db: Db;

export async function connectToDatabase() {
  if (db) return db;

  const client = new MongoClient(uri);
  await client.connect();
  console.log('Connected to MongoDB');
  
  db = client.db(dbName);
  return db;
}

export function getDb() {
  if (!db) throw new Error('Database not initialized');
  return db;
}
