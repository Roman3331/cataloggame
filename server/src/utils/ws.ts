import { createBunWebSocket } from 'hono/bun';

export const { upgradeWebSocket, websocket } = createBunWebSocket();

// Manual client tracking to avoid issues with Bun server instance and subscribe/publish
const clients = new Set<any>();

export const addClient = (ws: any, gameId: string) => {
  ws.gameId = gameId;
  clients.add(ws);
};

export const removeClient = (ws: any) => {
  clients.delete(ws);
};

export const broadcastComment = (gameId: string, data: any, type: 'NEW_COMMENT' | 'DELETE_COMMENT' | 'UPDATE_RATING' = 'NEW_COMMENT') => {
  const message = JSON.stringify({ type, ...data });
  let count = 0;
  clients.forEach((client) => {
    if (client.gameId === gameId) {
      try {
        client.send(message);
        count++;
      } catch (err) {
        console.error('Failed to send WS message:', err);
        clients.delete(client);
      }
    }
  });
  console.log(`📢 Broadcasted ${type} to ${count} clients for game ${gameId}`);
};
