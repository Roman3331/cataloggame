import { getDb } from '../utils/db';
import { CommentInput } from '../schemas/comment.schema';
import { ObjectId } from 'mongodb';

export class CommentService {
  private static get collection() {
    return getDb().collection('comments');
  }

  static async getByGameId(gameId: string) {
    return await this.collection.aggregate([
      { $match: { gameId } },
      {
        $addFields: {
          userObjectId: { $toObjectId: '$userId' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'userObjectId',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      {
        $addFields: {
          userAvatar: { $arrayElemAt: ['$userDetails.avatar', 0] }
        }
      },
      { $project: { userDetails: 0, userObjectId: 0 } },
      { $sort: { createdAt: -1 } }
    ]).toArray();
  }

  static async create(input: CommentInput & { userId: string; username: string; userAvatar?: string }) {
    const result = await this.collection.insertOne({
      ...input,
      createdAt: new Date(),
    });
    return { _id: result.insertedId, ...input, createdAt: new Date() };
  }

  static async delete(id: string, userId: string) {
    const comment = await this.collection.findOne({ _id: new ObjectId(id), userId });
    if (!comment) return null;

    const result = await this.collection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0 ? comment : null;
  }
}
