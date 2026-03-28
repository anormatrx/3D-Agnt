// server/websocket.js
import { WebSocketServer } from 'ws';

export function setupWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    console.log('🔌 WebSocket client connected');

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        
        // Broadcast to all connected clients
        wss.clients.forEach((client) => {
          if (client.readyState === 1) {
            client.send(JSON.stringify({
              type: 'broadcast',
              timestamp: new Date().toISOString(),
              data
            }));
          }
        });
      } catch (e) {
        console.error('WebSocket error:', e);
      }
    });

    ws.send(JSON.stringify({
      type: 'connected',
      message: 'WebSocket connection established'
    }));
  });

  return wss;
}
