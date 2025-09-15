import * as WebSocket from 'ws';
import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
import { swaggerSpec, swaggerUi, swaggerOptions } from './swagger';
import { RoomManager } from './RoomManager';
import { RoomId, PlayerId } from './types';

const PORT = process.env.PORT || 8080;

class PokeServer {
  private wss: WebSocket.Server;
  private server: import('http').Server;
  private app: express.Application;
  private roomManager: RoomManager = new RoomManager();
  private playerConnections: Map<PlayerId, WebSocket> = new Map();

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
      const playerId = this.generateClientId() as PlayerId;
      console.log(`🔌 Player connected: ${playerId}`);
      
      // プレイヤー接続を登録
      this.playerConnections.set(playerId, ws);
      
      ws.on('message', (data: WebSocket.Data) => {
        this.handleMessage(ws, playerId, data);
      });

      ws.on('close', (code: number) => {
        console.log(`🔌 Player disconnected: ${playerId} (${code})`);
        // ルームからの退出とクリーンアップ
        this.roomManager.handlePlayerDisconnect(playerId);
        this.playerConnections.delete(playerId);
        this.broadcastRoomUpdate();
      });

      ws.on('error', (error: Error) => {
        console.error(`❌ WebSocket error for ${playerId}:`, error);
      });

      // Send welcome message
      this.sendMessage(ws, {
        type: 'welcome',
        clientId: playerId,
        message: 'Connected to Poke Server'
      });
    });
  }

  private handleMessage(ws: WebSocket, playerId: PlayerId, data: WebSocket.Data): void {
    try {
      const message = JSON.parse(data.toString());
      console.log(`📨 Message from ${playerId}:`, message);

      switch (message.type) {
      case 'ping':
        this.sendMessage(ws, { type: 'pong', timestamp: Date.now() });
        break;
      case 'create_room':
        this.handleCreateRoom(ws);
        break;
      case 'get_rooms':
        this.handleGetRooms(ws);
        break;
      case 'join_room':
        this.handleJoinRoom(ws, playerId, message.roomId as RoomId);
        break;
      case 'leave_room':
        this.handleLeaveRoom(ws, playerId);
        break;
      default:
        this.sendMessage(ws, {
          type: 'error',
          message: `Unknown message type: ${message.type}`
        });
      }
    } catch (error) {
      console.error(`❌ Failed to parse message from ${playerId}:`, error);
      this.sendMessage(ws, {
        type: 'error',
        message: 'Invalid JSON format'
      });
    }
  }

  private broadcast(message: Record<string, unknown>): void {
    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        this.sendMessage(client as WebSocket, message);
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

  // ルーム作成ハンドラー
  private handleCreateRoom(ws: WebSocket): void {
    const room = this.roomManager.createRoom();
    this.sendMessage(ws, { type: 'room_created', roomId: room.id });
    this.broadcastRoomUpdate();
  }

  // ルーム一覧取得ハンドラー
  private handleGetRooms(ws: WebSocket): void {
    const rooms = this.roomManager.getRoomList();
    this.sendMessage(ws, { type: 'rooms_update', rooms });
  }

  // ルーム参加ハンドラー
  private handleJoinRoom(ws: WebSocket, playerId: PlayerId, roomId: RoomId): void {
    const success = this.roomManager.joinRoom(playerId, roomId);
    if (success) {
      // 参加者に成功通知
      this.sendMessage(ws, { type: 'room_joined', roomId: roomId });
      
      // ルーム内の他のプレイヤーに参加通知
      this.broadcastToRoom(roomId, {
        type: 'player_joined',
        playerId: playerId,
        roomId: roomId,
        memberCount: this.roomManager.getRoomMembers(roomId).length
      }, playerId);
      
      // 全プレイヤーにルーム一覧更新通知
      this.broadcastRoomUpdate();
    } else {
      this.sendMessage(ws, { type: 'error', message: 'Room not found' });
    }
  }

  // ルーム退出ハンドラー
  private handleLeaveRoom(ws: WebSocket, playerId: PlayerId): void {
    const success = this.roomManager.leaveRoom(playerId);
    if (success) {
      this.broadcastRoomUpdate();
    }
  }

  // ルーム一覧更新をブロードキャスト
  private broadcastRoomUpdate(): void {
    const rooms = this.roomManager.getRoomList();
    this.broadcast({ type: 'rooms_update', rooms });
  }

  // ルーム内のプレイヤーにブロードキャスト
  private broadcastToRoom(roomId: RoomId, message: Record<string, unknown>, excludePlayerId?: PlayerId): void {
    const roomMembers = this.roomManager.getRoomMembers(roomId);
    roomMembers.forEach(memberId => {
      if (memberId !== excludePlayerId) {
        const memberWs = this.playerConnections.get(memberId);
        if (memberWs) {
          this.sendMessage(memberWs, message);
        }
      }
    });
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