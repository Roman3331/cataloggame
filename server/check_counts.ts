import { connectToDatabase, getDb } from './src/utils/db';

async function check() {
  try {
    await connectToDatabase();
    const db = getDb();
    const games = await db.collection('games').countDocuments();
    const users = await db.collection('users').countDocuments();
    const suggestions = await db.collection('suggestions').countDocuments();
    console.log(JSON.stringify({ games, users, suggestions }));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit();
  }
}

check();
