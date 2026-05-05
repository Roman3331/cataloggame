import { Context } from 'hono';
import { RatingService } from '../services/rating.service';
import { ratingSchema } from '../schemas/rating.schema';
import { broadcastComment } from '../utils/ws';

export class RatingController {
  static async rate(c: Context) {
    try {
      const user = c.get('user');
      const body = await c.req.json();
      
      const validation = ratingSchema.safeParse(body);
      if (!validation.success) {
        return c.json({ error: validation.error.errors[0].message }, 400);
      }

      const result = await RatingService.rate({
        ...validation.data,
        userId: user.id,
      });

      // Broadcast the new average rating
      broadcastComment(validation.data.gameId, { rating: result.average }, 'UPDATE_RATING');

      return c.json(result, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async getUserRating(c: Context) {
    try {
      const user = c.get('user');
      const gameId = c.req.param('gameId');
      
      const rating = await RatingService.getUserRating(gameId, user.id);
      return c.json(rating, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }
}
