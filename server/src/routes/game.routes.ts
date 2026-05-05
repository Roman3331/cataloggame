import { Hono } from 'hono';
import { GameController } from '../controllers/game.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const gameRoutes = new Hono();

gameRoutes.get('/', GameController.getAll);
gameRoutes.get('/stats', GameController.getStats);
gameRoutes.get('/:id', GameController.getById);
gameRoutes.put('/:id', authMiddleware, GameController.update);

export default gameRoutes;
