import { Hono } from 'hono';
import { CommentController } from '../controllers/comment.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const commentRoutes = new Hono();

commentRoutes.get('/:gameId', CommentController.getByGameId);
commentRoutes.post('/', authMiddleware, CommentController.create);
commentRoutes.delete('/:id', authMiddleware, CommentController.delete);

export default commentRoutes;
