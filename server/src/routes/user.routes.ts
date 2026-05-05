import { Hono } from 'hono';
import { UserController } from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const userRoutes = new Hono();

userRoutes.get('/profile', authMiddleware, UserController.getProfile);
userRoutes.get('/games', authMiddleware, UserController.getMyGames);
userRoutes.get('/suggestions', authMiddleware, UserController.getMySuggestions);
userRoutes.put('/profile', authMiddleware, UserController.updateProfile);
userRoutes.post('/profile/avatar', authMiddleware, UserController.updateAvatar);
userRoutes.get('/wishlist', authMiddleware, UserController.getWishlist);
userRoutes.post('/wishlist/:gameId', authMiddleware, UserController.toggleWishlist);

export default userRoutes;
