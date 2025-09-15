import * as WebSocket from 'ws';
import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
import { swaggerSpec, swaggerUi, swaggerOptions } from './swagger';

const PORT = process.env.PORT || 8080;

class PokeServer {
  private wss: WebSocket.Server;
  private server: import('http').Server;
  private app: express.Application;

  constructor(port: number) {
    // Express アプリケーション設定
    this.app = express();
    this.app.use(cors());
    this.app.use(express.json());
    
    // Swagger UI設定
    this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));
    
    // ルートエンドポイント
    this.app.get('/', (req: express.Request, res: express.Response) => {
      res.json({
        message: 'Poke Server API',
        documentation: `http://localhost:${port}/api-docs`,
        websocket: `ws://localhost:${port}`
      });
    });

    // HTTPサーバー作成
    this.server = createServer(this.app);
    
    // WebSocketサーバー設定
    this.wss = new WebSocket.Server({ server: this.server });
    
    this.setupWebSocketHandlers();
    
    this.server.listen(port, () => {
      console.log(`🚀 Poke Server running on port ${port}`);
      console.log(`📚 API Documentation: http://localhost:${port}/api-docs`);
      console.log(`🔌 WebSocket: ws://localhost:${port}`);
    });
  }

  private setupWebSocketHandlers(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      const clientId = this.generateClientId();
      console.log(`🔌 Client connected: ${clientId}`);
      
      ws.on('message', (data: WebSocket.Data) => {
        this.handleMessage(ws, clientId, data);
      });

      ws.on('close', (code: number) => {
        console.log(`🔌 Client disconnected: ${clientId} (${code})`);
      });

      ws.on('error', (error: Error) => {
        console.error(`❌ WebSocket error for ${clientId}:`, error);
      });

      // Send welcome message
      this.sendMessage(ws, {
        type: 'welcome',
        clientId: clientId,
        message: 'Connected to Poke Server'
      });
    });
  }

  private handleMessage(ws: WebSocket, clientId: string, data: WebSocket.Data): void {
    try {
      const message = JSON.parse(data.toString());
      console.log(`📨 Message from ${clientId}:`, message);

      switch (message.type) {
      case 'poke':
        this.handlePoke(ws, clientId, message);
        break;
      case 'ping':
        this.sendMessage(ws, { type: 'pong', timestamp: Date.now() });
        break;
      case 'broadcast':
        this.broadcast(message.payload, clientId);
        break;
      default:
        this.sendMessage(ws, {
          type: 'error',
          message: `Unknown message type: ${message.type}`
        });
      }
    } catch (error) {
      console.error(`❌ Failed to parse message from ${clientId}:`, error);
      this.sendMessage(ws, {
        type: 'error',
        message: 'Invalid JSON format'
      });
    }
  }

  private handlePoke(ws: WebSocket, clientId: string, message: { type: string; target?: string; message?: string }): void {
    const response = {
      type: 'poke_response',
      from: clientId,
      target: message.target || 'server',
      message: message.message || 'poke!',
      timestamp: Date.now()
    };

    if (message.target === 'all') {
      this.broadcast(response, clientId);
    } else {
      this.sendMessage(ws, response);
    }
  }

  private broadcast(message: Record<string, unknown>, excludeClientId?: string): void {
    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        this.sendMessage(client as WebSocket, {
          ...message,
          type: 'broadcast',
          from: excludeClientId,
          timestamp: Date.now()
        });
      }
    });
  }

  private sendMessage(ws: WebSocket, message: Record<string, unknown>): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private generateClientId(): string {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getStats(): { connectedClients: number; serverUptime: number } {
    return {
      connectedClients: this.wss.clients.size,
      serverUptime: process.uptime()
    };
  }
}

// Start the server
new PokeServer(Number(PORT));

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully...');
  process.exit(0);
});

export default PokeServer;