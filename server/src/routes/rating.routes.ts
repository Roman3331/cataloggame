import { Hono } from 'hono';
import { RatingController } from '../controllers/rating.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const ratingRoutes = new Hono();

ratingRoutes.post('/', authMiddleware, RatingController.rate);
ratingRoutes.get('/:gameId', authMiddleware, RatingController.getUserRating);

export default ratingRoutes;
