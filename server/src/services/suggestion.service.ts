import { ObjectId } from 'mongodb';
import { getDb } from '../utils/db';
import { GameService } from './game.service';

export interface GameSuggestion {
  _id?: ObjectId;
  userId: ObjectId;
  title: string;
  description: string;
  genre: string;
  platform: string[];
  image?: string;
  screenshots?: string[];
  releaseDate: string;
  developer?: string;
  publisher?: string;
  systemRequirements?: {
    minimum?: string;
    recommended?: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}

export class SuggestionService {
  private static get collection() {
    return getDb().collection('suggestions');
  }

  static async createSuggestion(userId: string, data: any) {
    const suggestion = {
      ...data,
      userId: new ObjectId(userId),
      status: 'pending',
      createdAt: new Date()
    };
    const result = await this.collection.insertOne(suggestion);
    return { id: result.insertedId, ...suggestion };
  }

  static async getAllSuggestions() {
    return await this.collection.find({}).sort({ createdAt: -1 }).toArray();
  }

  static async getSuggestionsByUser(userId: string) {
    return await this.collection.find({ userId: new ObjectId(userId) }).sort({ createdAt: -1 }).toArray();
  }

  static async getPendingSuggestions() {
    return await this.collection.find({ status: 'pending' }).sort({ createdAt: -1 }).toArray();
  }

  static async approveSuggestion(id: string) {
    const suggestion = await this.collection.findOne({ _id: new ObjectId(id) });
    if (!suggestion) throw new Error('Suggestion not found');

    // Add to games catalog
    const { _id, status, createdAt, ...gameData } = suggestion as any;
    await GameService.create({ 
      ...gameData, 
      addedBy: suggestion.userId.toString() 
    });

    // Update status
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: 'approved', processedAt: new Date() } }
    );
    
    return { success: true };
  }

  static async rejectSuggestion(id: string) {
    await this.collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: 'rejected', processedAt: new Date() } }
    );
    return { success: true };
  }

  static async count() {
    return await this.collection.countDocuments();
  }
}
