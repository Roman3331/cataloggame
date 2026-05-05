import { Hono } from 'hono';
import { AdminController } from '../controllers/admin.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const adminRoutes = new Hono();

// All admin routes are protected by auth and admin middleware
adminRoutes.use('*', authMiddleware);
adminRoutes.use('*', adminMiddleware);

adminRoutes.post('/games', AdminController.createGame);
adminRoutes.put('/games/:id', AdminController.updateGame);
adminRoutes.delete('/games/:id', AdminController.deleteGame);

adminRoutes.get('/users', AdminController.getUsers);
adminRoutes.delete('/users/:id', AdminController.deleteUser);
adminRoutes.get('/stats', AdminController.getDashboardStats);

export default adminRoutes;
