import { getDb } from '../utils/db';
import { GameInput } from '../schemas/game.schema';
import { ObjectId } from 'mongodb';

interface GetAllOptions {
  search?: string;
  genre?: string;
  platform?: string;
  minRating?: number;
  addedBy?: string;
}

export class GameService {
  private static get collection() {
    return getDb().collection('games');
  }

  static async getAll(options: string | GetAllOptions = {}) {
    let query: any = {};
    
    // Handle legacy string search or options object
    const search = typeof options === 'string' ? options : options.search;
    const genre = typeof options === 'object' ? options.genre : undefined;
    const platform = typeof options === 'object' ? options.platform : undefined;
    const minRating = typeof options === 'object' ? options.minRating : undefined;
    const addedBy = typeof options === 'object' ? options.addedBy : undefined;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { genre: { $regex: search, $options: 'i' } },
        { developer: { $regex: search, $options: 'i' } },
      ];
    }

    if (genre && genre !== 'all') {
      query.genre = { $regex: genre, $options: 'i' };
    }

    if (platform && platform !== 'all') {
      query.platform = { $regex: platform, $options: 'i' };
    }

    if (minRating !== undefined && !isNaN(minRating)) {
      query.rating = { $gte: minRating };
    }

    if (addedBy) {
      query.addedBy = addedBy;
    }

    return await this.collection.find(query).toArray();
  }

  static async getById(id: string) {
    return await this.collection.findOne({ _id: new ObjectId(id) });
  }

  static async create(input: GameInput) {
    const result = await this.collection.insertOne({
      ...input,
      createdAt: new Date(),
    });
    return { id: result.insertedId, ...input };
  }

  static async update(id: string, input: Partial<GameInput>) {
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...input, updatedAt: new Date() } }
    );
    return { id, ...input };
  }

  static async delete(id: string) {
    await this.collection.deleteOne({ _id: new ObjectId(id) });
    return { success: true };
  }

  static async count() {
    return await this.collection.countDocuments();
  }

  static async getByIds(ids: string[]) {
    if (!ids || ids.length === 0) return [];
    const objectIds = ids.map(id => new ObjectId(id));
    return await this.collection.find({ _id: { $in: objectIds } }).toArray();
  }
}
