import * as WebSocket from 'ws';
import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
import { swaggerSpec, swaggerUi, swaggerOptions } from './swagger';
import { RoomManager } from './RoomManager';
import { 
  RoomId, 
  PlayerId, 
  ClientToServerMessage, 
  ServerToClientMessage,
  WelcomeMessage,
  PongMessage,
  RoomCreatedMessage,
  RoomJoinedMessage,
  PlayerJoinedMessage,
  RoomsUpdateMessage,
  GameStartedMessage,
  ErrorMessage,
  Player
} from './types';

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
      const welcomeMessage: WelcomeMessage = {
        type: 'welcome',
        clientId: playerId,
        message: 'Connected to Poke Server'
      };
      this.sendMessage(ws, welcomeMessage);
    });
  }

  private handleMessage(ws: WebSocket, playerId: PlayerId, data: WebSocket.Data): void {
    try {
      const message: ClientToServerMessage = JSON.parse(data.toString());
      console.log(`📨 Message from ${playerId}:`, message);

      switch (message.type) {
      case 'ping': {
        const pongMessage: PongMessage = { type: 'pong', timestamp: Date.now() };
        this.sendMessage(ws, pongMessage);
        break;
      }
      case 'create_room':
        this.handleCreateRoom(ws, playerId, message.playerName);
        break;
      case 'get_rooms':
        this.handleGetRooms(ws);
        break;
      case 'join_room':
        this.handleJoinRoom(ws, playerId, message.roomId as RoomId, message.playerName);
        break;
      case 'leave_room':
        this.handleLeaveRoom(ws, playerId);
        break;
      case 'start_game':
        this.handleStartGame(ws, playerId);
        break;
      default: {
        const errorMessage: ErrorMessage = {
          type: 'error',
          message: `Unknown message type: ${(message as { type?: string }).type}`
        };
        this.sendMessage(ws, errorMessage);
      }
      }
    } catch (error) {
      console.error(`❌ Failed to parse message from ${playerId}:`, error);
      this.sendMessage(ws, {
        type: 'error',
        message: 'Invalid JSON format'
      });
    }
  }

  private broadcast(message: ServerToClientMessage): void {
    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        this.sendMessage(client as WebSocket, message);
      }
    });
  }

  private sendMessage(ws: WebSocket, message: ServerToClientMessage): void {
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
  private handleCreateRoom(ws: WebSocket, playerId: PlayerId, playerName?: string): void {
    const room = this.roomManager.createRoom();
    
    // プレイヤーオブジェクトを作成
    const player = new Player(playerId, playerName || `Player_${playerId}`, ws);
    
    // 作成者を自動的にルームに参加させる
    this.roomManager.joinRoom(player, room.id);
    
    const roomCreatedMessage: RoomCreatedMessage = { type: 'room_created', roomId: room.id };
    this.sendMessage(ws, roomCreatedMessage);
    
    // 作成者にルーム参加成功通知も送信
    const roomJoinedMessage: RoomJoinedMessage = { type: 'room_joined', roomId: room.id };
    this.sendMessage(ws, roomJoinedMessage);
    
    this.broadcastRoomUpdate();
  }

  // ルーム一覧取得ハンドラー
  private handleGetRooms(ws: WebSocket): void {
    const rooms = this.roomManager.getRoomList();
    const roomsUpdateMessage: RoomsUpdateMessage = { type: 'rooms_update', rooms };
    this.sendMessage(ws, roomsUpdateMessage);
  }

  // ルーム参加ハンドラー
  private handleJoinRoom(ws: WebSocket, playerId: PlayerId, roomId: RoomId, playerName?: string): void {
    // プレイヤーオブジェクトを作成
    const player = new Player(playerId, playerName || `Player_${playerId}`, ws);
    
    const success = this.roomManager.joinRoom(player, roomId);
    if (success) {
      // 参加者に成功通知
      const roomJoinedMessage: RoomJoinedMessage = { type: 'room_joined', roomId: roomId };
      this.sendMessage(ws, roomJoinedMessage);
      
      // ルーム内の他のプレイヤーに参加通知
      this.broadcastPlayerJoined(roomId, player);
      
      // 全プレイヤーにルーム一覧更新通知
      this.broadcastRoomUpdate();
    } else {
      const errorMessage: ErrorMessage = { type: 'error', message: 'Room not found' };
      this.sendMessage(ws, errorMessage);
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
    const roomsUpdateMessage: RoomsUpdateMessage = { type: 'rooms_update', rooms };
    this.broadcast(roomsUpdateMessage);
  }

  // ルーム内のプレイヤーにブロードキャスト
  private broadcastToRoom(roomId: RoomId, message: ServerToClientMessage, excludePlayerId?: PlayerId): void {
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

  // プレイヤー参加通知（各受信者に個別のメッセージを送信）
  private broadcastPlayerJoined(roomId: RoomId, joinedPlayer: Player): void {
    const roomPlayers = this.roomManager.getRoomPlayers(roomId);
    const memberCount = roomPlayers.length;
    
    roomPlayers.forEach(player => {
      if (player.id !== joinedPlayer.id) {
        const memberWs = this.playerConnections.get(player.id);
        if (memberWs) {
          const playerJoinedMessage: PlayerJoinedMessage = {
            type: 'player_joined',
            myPlayerId: player.id,
            joinedPlayer: { id: joinedPlayer.id, name: joinedPlayer.name },
            roomId: roomId,
            memberCount: memberCount
          };
          this.sendMessage(memberWs, playerJoinedMessage);
        }
      }
    });
  }

  // ゲーム開始ハンドラー
  private handleStartGame(ws: WebSocket, playerId: PlayerId): void {
    const roomId = this.roomManager.getPlayerRoom(playerId);
    if (!roomId) {
      const errorMessage: ErrorMessage = { type: 'error', message: 'Not in a room' };
      this.sendMessage(ws, errorMessage);
      return;
    }

    // ゲーム開始処理
    const success = this.roomManager.startGame(roomId);
    if (!success) {
      const errorMessage: ErrorMessage = { 
        type: 'error', 
        message: 'Cannot start game. Need at least 2 players.' 
      };
      this.sendMessage(ws, errorMessage);
      return;
    }

    // ゲーム状態を取得
    const gameState = this.roomManager.getGameState(roomId);
    if (!gameState) {
      const errorMessage: ErrorMessage = { type: 'error', message: 'Failed to initialize game state' };
      this.sendMessage(ws, errorMessage);
      return;
    }

    // ゲーム開始通知をルーム内全員に送信
    const roomPlayers = this.roomManager.getRoomPlayers(roomId);
    const gameStartedMessage: GameStartedMessage = {
      type: 'game_started',
      roomId: roomId,
      players: roomPlayers.map(p => ({ id: p.id, name: p.name })),
      gameState: gameState
    };
    
    this.broadcastToRoom(roomId, gameStartedMessage);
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