import * as WebSocket from 'ws';
import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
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
  RoomsUpdateMessage,
  GameStartedMessage,
  GameStateUpdatedMessage,
  TurnStartDrawMessage,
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
    
    
    // ルートエンドポイント
    this.app.get('/', (req: express.Request, res: express.Response) => {
      res.json({
        message: 'Poke Server API',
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
        this.handleCreateRoom(ws, playerId, message.playerName || '');
        break;
      case 'get_rooms':
        this.handleGetRooms(ws);
        break;
      case 'join_room':
        this.handleJoinRoom(ws, playerId, message.roomId as RoomId, message.playerName || '');
        break;
      case 'leave_room':
        this.handleLeaveRoom(ws, playerId);
        break;
      case 'start_game':
        this.handleStartGame(ws, playerId);
        break;
      case 'turn_end':
        this.handleTurnEnd(ws, playerId, message.roomId as RoomId);
        break;
      case 'play_card':
        this.handlePlayCard(ws, playerId, message);
        break;
      default:
        break;
      }
    } catch (error) {
      console.error(`Failed to parse message from ${playerId}:`, error);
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
  private handleCreateRoom(ws: WebSocket, playerId: PlayerId, playerName: string): void {
    const room = this.roomManager.createRoom();
    
    // プレイヤーオブジェクトを作成
    const player = new Player(playerId, playerName, ws);
    
    // 作成者を自動的にルームに参加させる
    this.roomManager.joinRoom(player, room.id);
    
    const roomCreatedMessage: RoomCreatedMessage = { type: 'room_created', roomId: room.id };
    this.sendMessage(ws, roomCreatedMessage);
    
    // 作成者にルーム参加成功通知も送信（作成者のみなのでplayers配列は作成者1人）
    const players = [{ playerId: playerId, playerName: playerName || 'Unknown' }];
    const roomJoinedMessage: RoomJoinedMessage = { 
      type: 'room_joined', 
      roomId: room.id,
      players: players
    };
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
  private handleJoinRoom(ws: WebSocket, playerId: PlayerId, roomId: RoomId, playerName: string): void {
    // プレイヤーオブジェクトを作成
    const player = new Player(playerId, playerName, ws);
    
    const success = this.roomManager.joinRoom(player, roomId);
    if (success) {
      // ルーム内の全プレイヤー情報を取得
      const roomPlayers = this.roomManager.getRoomPlayers(roomId);
      const players = roomPlayers.map(p => ({ playerId: p.id, playerName: p.name }));
      
      const roomJoinedMessage: RoomJoinedMessage = { 
        type: 'room_joined', 
        roomId: roomId,
        players: players
      };
      this.sendMessage(ws, roomJoinedMessage);
      this.broadcastRoomUpdate();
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

  // ルーム内の特定のプレイヤーにメッセージ送信
  private sendToPlayer(playerId: PlayerId, message: ServerToClientMessage): void {
    const playerWs = this.playerConnections.get(playerId);
    if (playerWs) {
      this.sendMessage(playerWs, message);
    }
  }

  // ゲーム開始ハンドラー
  private handleStartGame(ws: WebSocket, playerId: PlayerId): void {
    const roomId = this.roomManager.getPlayerRoom(playerId);
    if (!roomId) return;

    const success = this.roomManager.startGame(roomId);
    if (!success) return;

    const gameState = this.roomManager.getGameState(roomId);
    if (!gameState) return;

    const roomPlayers = this.roomManager.getRoomPlayers(roomId);
    const gameStartedMessage: GameStartedMessage = {
      type: 'game_started',
      roomId: roomId,
      players: roomPlayers.map(p => ({ playerId: p.id, playerName: p.name })),
      gameState: gameState
    };
    
    this.broadcastToRoom(roomId, gameStartedMessage);
  }

  // ターン終了ハンドラー（ドロー処理含む）
  private handleTurnEnd(ws: WebSocket, playerId: PlayerId, roomId: RoomId): void {
    console.log(`🔄 Turn end requested by ${playerId} in room ${roomId}`);
    
    // ターン終了の処理を実行（内部で自動ドロー処理も実行される）
    const success = this.roomManager.endPlayerTurn(roomId, playerId);
    
    if (success) {
      // 更新されたゲーム状態を取得
      const gameState = this.roomManager.getGameState(roomId);
      if (gameState) {
        const roomPlayers = this.roomManager.getRoomPlayers(roomId);
        
        // ゲーム状態更新をブロードキャスト
        const gameStateUpdatedMessage: GameStateUpdatedMessage = {
          type: 'game_state_updated',
          roomId: roomId,
          gameState: gameState,
          reason: 'turn_change'
        };
        
        this.broadcastToRoom(roomId, gameStateUpdatedMessage);
        
        // デバッグ情報をログ出力
        const currentTurnPlayer = gameState.currentTurnPlayerId;
        console.log(`📊 Current turn player: ${currentTurnPlayer}`);
      }
    }
  }

  private handlePlayCard(ws: WebSocket, playerId: PlayerId, message: ClientToServerMessage): void {
    const { roomId, cardIndex, targetZone, benchIndex } = message;
    
    if (!roomId || cardIndex === undefined || !targetZone) {
      console.error('Invalid play card request - missing required fields');
      return;
    }

    console.log(`🎴 Play card requested by ${playerId} in room ${roomId}, cardIndex: ${cardIndex}, targetZone: ${targetZone}, benchIndex: ${benchIndex}`);
    
    const success = this.roomManager.playCardToZone(roomId, playerId, cardIndex, targetZone, benchIndex);
    
    if (success) {
      // 更新されたゲーム状態を取得
      const gameState = this.roomManager.getGameState(roomId);
      if (gameState) {
        const roomPlayers = this.roomManager.getRoomPlayers(roomId);
        
        // 配置先に応じてreasonを決定
        const reason = targetZone === 'battlefield' ? 'card_played_battlefield' : 'card_played_bench';
        
        // ゲーム状態更新をブロードキャスト
        const gameStateUpdatedMessage: GameStateUpdatedMessage = {
          type: 'game_state_updated',
          roomId: roomId,
          gameState: gameState,
          reason: reason
        };
        
        this.broadcastToRoom(roomId, gameStateUpdatedMessage);
        
        const zoneText = targetZone === 'battlefield' ? 'battlefield' : `bench slot ${benchIndex}`;
        console.log(`📊 Card played successfully by ${playerId} to ${zoneText}`);
      }
    } else {
      console.log(`❌ Failed to play card by ${playerId}`);
    }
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