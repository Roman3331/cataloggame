import { ObjectId } from 'mongodb';
import { getDb } from '../utils/db';

export interface UserProfileUpdate {
  username?: string;
  bio?: string;
  location?: string;
  avatar?: string;
}

export class UserService {
  private static get collection() {
    return getDb().collection('users');
  }

  static async getProfile(userId: string) {
    const user = await this.collection.findOne(
      { _id: new ObjectId(userId) },
      { projection: { password: 0 } }
    );
    return user;
  }

  static async updateProfile(userId: string, updates: UserProfileUpdate) {
    const result = await this.collection.findOneAndUpdate(
      { _id: new ObjectId(userId) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after', projection: { password: 0 } }
    );
    return result;
  }

  static async count() {
    return await this.collection.countDocuments();
  }

  static async getAll() {
    return await this.collection.find({}, { projection: { password: 0 } }).toArray();
  }

  static async delete(id: string) {
    await this.collection.deleteOne({ _id: new ObjectId(id) });
    return { success: true };
  }

  static async toggleWishlist(userId: string, gameId: string) {
    const user = await this.collection.findOne({ _id: new ObjectId(userId) });
    const wishlist = user?.wishlist || [];
    const index = wishlist.indexOf(gameId);
    
    let update;
    if (index === -1) {
      update = { $addToSet: { wishlist: gameId } };
    } else {
      update = { $pull: { wishlist: gameId } };
    }
    
    await this.collection.updateOne({ _id: new ObjectId(userId) }, update);
    return { inWishlist: index === -1 };
  }
}
