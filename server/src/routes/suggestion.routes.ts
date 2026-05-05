import { Hono } from 'hono';
import { SuggestionController } from '../controllers/suggestion.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const suggestionRoutes = new Hono();

// User routes
suggestionRoutes.post('/', authMiddleware, SuggestionController.submit);

// Admin routes (should be protected by role check ideally)
suggestionRoutes.get('/admin/list', authMiddleware, SuggestionController.getAll);
suggestionRoutes.post('/admin/:id/approve', authMiddleware, SuggestionController.approve);
suggestionRoutes.post('/admin/:id/reject', authMiddleware, SuggestionController.reject);

export default suggestionRoutes;
