"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const WebSocket = __importStar(require("ws"));
const http_1 = require("http");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const swagger_1 = require("./swagger");
const RoomManager_1 = require("./RoomManager");
const PORT = process.env.PORT || 8080;
class PokeServer {
    constructor(port) {
        this.roomManager = new RoomManager_1.RoomManager();
        this.playerConnections = new Map();
        // Express アプリケーション設定
        this.app = (0, express_1.default)();
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json());
        // Swagger UI設定
        this.app.use('/api-docs', swagger_1.swaggerUi.serve, swagger_1.swaggerUi.setup(swagger_1.swaggerSpec, swagger_1.swaggerOptions));
        // ルートエンドポイント
        this.app.get('/', (req, res) => {
            res.json({
                message: 'Poke Server API',
                documentation: `http://localhost:${port}/api-docs`,
                websocket: `ws://localhost:${port}`
            });
        });
        // HTTPサーバー作成
        this.server = (0, http_1.createServer)(this.app);
        // WebSocketサーバー設定
        this.wss = new WebSocket.Server({ server: this.server });
        this.setupWebSocketHandlers();
        this.server.listen(port, () => {
            console.log(`🚀 Poke Server running on port ${port}`);
            console.log(`📚 API Documentation: http://localhost:${port}/api-docs`);
            console.log(`🔌 WebSocket: ws://localhost:${port}`);
        });
    }
    setupWebSocketHandlers() {
        this.wss.on('connection', (ws) => {
            const playerId = this.generateClientId();
            console.log(`🔌 Player connected: ${playerId}`);
            // プレイヤー接続を登録
            this.playerConnections.set(playerId, ws);
            ws.on('message', (data) => {
                this.handleMessage(ws, playerId, data);
            });
            ws.on('close', (code) => {
                console.log(`🔌 Player disconnected: ${playerId} (${code})`);
                // ルームからの退出とクリーンアップ
                this.roomManager.handlePlayerDisconnect(playerId);
                this.playerConnections.delete(playerId);
                this.broadcastRoomUpdate();
            });
            ws.on('error', (error) => {
                console.error(`❌ WebSocket error for ${playerId}:`, error);
            });
            // Send welcome message
            const welcomeMessage = {
                type: 'welcome',
                clientId: playerId,
                message: 'Connected to Poke Server'
            };
            this.sendMessage(ws, welcomeMessage);
        });
    }
    handleMessage(ws, playerId, data) {
        try {
            const message = JSON.parse(data.toString());
            console.log(`📨 Message from ${playerId}:`, message);
            switch (message.type) {
                case 'ping': {
                    const pongMessage = { type: 'pong', timestamp: Date.now() };
                    this.sendMessage(ws, pongMessage);
                    break;
                }
                case 'create_room':
                    this.handleCreateRoom(ws, playerId);
                    break;
                case 'get_rooms':
                    this.handleGetRooms(ws);
                    break;
                case 'join_room':
                    this.handleJoinRoom(ws, playerId, message.roomId);
                    break;
                case 'leave_room':
                    this.handleLeaveRoom(ws, playerId);
                    break;
                case 'start_game':
                    this.handleStartGame(ws, playerId);
                    break;
                default: {
                    const errorMessage = {
                        type: 'error',
                        message: `Unknown message type: ${message.type}`
                    };
                    this.sendMessage(ws, errorMessage);
                }
            }
        }
        catch (error) {
            console.error(`❌ Failed to parse message from ${playerId}:`, error);
            this.sendMessage(ws, {
                type: 'error',
                message: 'Invalid JSON format'
            });
        }
    }
    broadcast(message) {
        this.wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                this.sendMessage(client, message);
            }
        });
    }
    sendMessage(ws, message) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(message));
        }
    }
    generateClientId() {
        return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    getStats() {
        return {
            connectedClients: this.wss.clients.size,
            serverUptime: process.uptime()
        };
    }
    // ルーム作成ハンドラー
    handleCreateRoom(ws, playerId) {
        const room = this.roomManager.createRoom();
        // 作成者を自動的にルームに参加させる
        this.roomManager.joinRoom(playerId, room.id);
        const roomCreatedMessage = { type: 'room_created', roomId: room.id };
        this.sendMessage(ws, roomCreatedMessage);
        // 作成者にルーム参加成功通知も送信
        const roomJoinedMessage = { type: 'room_joined', roomId: room.id };
        this.sendMessage(ws, roomJoinedMessage);
        this.broadcastRoomUpdate();
    }
    // ルーム一覧取得ハンドラー
    handleGetRooms(ws) {
        const rooms = this.roomManager.getRoomList();
        const roomsUpdateMessage = { type: 'rooms_update', rooms };
        this.sendMessage(ws, roomsUpdateMessage);
    }
    // ルーム参加ハンドラー
    handleJoinRoom(ws, playerId, roomId) {
        const success = this.roomManager.joinRoom(playerId, roomId);
        if (success) {
            // 参加者に成功通知
            const roomJoinedMessage = { type: 'room_joined', roomId: roomId };
            this.sendMessage(ws, roomJoinedMessage);
            // ルーム内の他のプレイヤーに参加通知
            this.broadcastPlayerJoined(roomId, playerId);
            // 全プレイヤーにルーム一覧更新通知
            this.broadcastRoomUpdate();
        }
        else {
            const errorMessage = { type: 'error', message: 'Room not found' };
            this.sendMessage(ws, errorMessage);
        }
    }
    // ルーム退出ハンドラー
    handleLeaveRoom(ws, playerId) {
        const success = this.roomManager.leaveRoom(playerId);
        if (success) {
            this.broadcastRoomUpdate();
        }
    }
    // ルーム一覧更新をブロードキャスト
    broadcastRoomUpdate() {
        const rooms = this.roomManager.getRoomList();
        const roomsUpdateMessage = { type: 'rooms_update', rooms };
        this.broadcast(roomsUpdateMessage);
    }
    // ルーム内のプレイヤーにブロードキャスト
    broadcastToRoom(roomId, message, excludePlayerId) {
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
    broadcastPlayerJoined(roomId, joinedPlayerId) {
        const roomMembers = this.roomManager.getRoomMembers(roomId);
        const memberCount = roomMembers.length;
        roomMembers.forEach(memberId => {
            if (memberId !== joinedPlayerId) {
                const memberWs = this.playerConnections.get(memberId);
                if (memberWs) {
                    const playerJoinedMessage = {
                        type: 'player_joined',
                        myPlayerId: memberId,
                        joinedPlayerId: joinedPlayerId,
                        roomId: roomId,
                        memberCount: memberCount
                    };
                    this.sendMessage(memberWs, playerJoinedMessage);
                }
            }
        });
    }
    // ゲーム開始ハンドラー
    handleStartGame(ws, playerId) {
        const roomId = this.roomManager.getPlayerRoom(playerId);
        if (!roomId) {
            const errorMessage = { type: 'error', message: 'Not in a room' };
            this.sendMessage(ws, errorMessage);
            return;
        }
        // ゲーム開始処理
        const success = this.roomManager.startGame(roomId);
        if (!success) {
            const errorMessage = {
                type: 'error',
                message: 'Cannot start game. Need at least 2 players.'
            };
            this.sendMessage(ws, errorMessage);
            return;
        }
        // ゲーム状態を取得
        const gameState = this.roomManager.getGameState(roomId);
        if (!gameState) {
            const errorMessage = { type: 'error', message: 'Failed to initialize game state' };
            this.sendMessage(ws, errorMessage);
            return;
        }
        // ゲーム開始通知をルーム内全員に送信
        const playerIds = this.roomManager.getRoomMembers(roomId);
        const gameStartedMessage = {
            type: 'game_started',
            roomId: roomId,
            playerIds: playerIds,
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
exports.default = PokeServer;
//# sourceMappingURL=index.js.map