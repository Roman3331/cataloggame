import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { connectToDatabase } from './src/utils/db';
import authRoutes from './src/routes/auth.routes';
import adminRoutes from './src/routes/admin.routes';
import gameRoutes from './src/routes/game.routes';
import commentRoutes from './src/routes/comment.routes';
import ratingRoutes from './src/routes/rating.routes';
import userRoutes from './src/routes/user.routes';
import suggestionRoutes from './src/routes/suggestion.routes';
import { serveStatic } from 'hono/bun';
import { upgradeWebSocket, websocket, addClient, removeClient } from './src/utils/ws';

const app = new Hono();
const port = parseInt(process.env.PORT || '3100');

// Static files
app.use('/uploads/*', serveStatic({ root: './public' }));

// WebSocket route (must be before middlewares that might interfere)
app.get('/ws/:gameId', upgradeWebSocket((c) => {
  const gameId = c.req.param('gameId');
  return {
    onOpen(evt, ws) {
      if (gameId) {
        addClient(ws, gameId);
        console.log(`✅ Client connected to game: ${gameId}`);
      }
    },
    onClose(evt, ws) {
      removeClient(ws);
      if (gameId) {
        console.log(`❌ Client disconnected from game: ${gameId}`);
      }
    },
  };
}));

// Middleware (applied after WS to avoid interference)
app.use('*', logger());
app.use('/api/*', cors({ 
  origin: '*', 
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

// Routes
app.route('/api/auth', authRoutes);
app.route('/api/admin', adminRoutes);
app.route('/api/games', gameRoutes);
app.route('/api/comments', commentRoutes);
app.route('/api/ratings', ratingRoutes);
app.route('/api/users', userRoutes);
app.route('/api/suggestions', suggestionRoutes);

app.get('/', (c) => c.text('Game Catalog API is running!'));

// Database connection
await connectToDatabase().then(() => {
  console.log('Database connected successfully');
}).catch((err) => {
  console.error('Database connection failed:', err);
});

// Export default for Bun to handle serving (best for hot-reload)
export default {
  port: port,
  fetch: app.fetch,
  websocket,
};
