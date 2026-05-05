import { getDb } from '../utils/db';
import { RatingInput } from '../schemas/rating.schema';
import { ObjectId } from 'mongodb';

export class RatingService {
  private static get collection() {
    return getDb().collection('ratings');
  }

  private static get gameCollection() {
    return getDb().collection('games');
  }

  static async rate(input: RatingInput & { userId: string }) {
    // 1. Update or Insert rating
    await this.collection.updateOne(
      { gameId: input.gameId, userId: input.userId },
      { $set: { ...input, updatedAt: new Date() } },
      { upsert: true }
    );

    // 2. Recalculate average rating
    const ratings = await this.collection.find({ gameId: input.gameId }).toArray();
    const average = ratings.reduce((acc, curr) => acc + curr.value, 0) / ratings.length;
    
    const roundedAverage = Math.round(average * 10) / 10;

    // 3. Update game document
    await this.gameCollection.updateOne(
      { _id: new ObjectId(input.gameId) },
      { $set: { rating: roundedAverage } }
    );

    return { average: roundedAverage, count: ratings.length };
  }

  static async getUserRating(gameId: string, userId: string) {
    return await this.collection.findOne({ gameId, userId });
  }
}
