import { Context } from 'hono';
import { CommentService } from '../services/comment.service';
import { UserService } from '../services/user.service';
import { commentSchema } from '../schemas/comment.schema';
import { broadcastComment } from '../utils/ws';

export class CommentController {
  static async getByGameId(c: Context) {
    try {
      const gameId = c.req.param('gameId');
      const comments = await CommentService.getByGameId(gameId);
      return c.json(comments, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async create(c: Context) {
    try {
      const userFromContext = c.get('user');
      const body = await c.req.json();
      
      const validation = commentSchema.safeParse(body);
      if (!validation.success) {
        return c.json({ error: validation.error.errors[0].message }, 400);
      }

      const fullUser = await UserService.getProfile(userFromContext.id);
      
      const comment = await CommentService.create({
        ...validation.data,
        userId: userFromContext.id,
        username: userFromContext.username,
        userAvatar: fullUser?.avatar,
      });

      // Broadcast to WebSocket clients
      broadcastComment(validation.data.gameId, { comment }, 'NEW_COMMENT');

      return c.json(comment, 201);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async delete(c: Context) {
    try {
      const id = c.req.param('id');
      const user = c.get('user');
      
      const deletedComment = await CommentService.delete(id, user.id);
      if (!deletedComment) {
        return c.json({ error: 'Comment not found or unauthorized' }, 404);
      }
      
      // Broadcast deletion to WebSocket clients
      broadcastComment(deletedComment.gameId, { commentId: id }, 'DELETE_COMMENT');
      
      return c.json({ success: true }, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }
}
