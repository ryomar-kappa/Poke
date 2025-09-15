// 型定義（サーバー内完結）
import * as WebSocket from 'ws';

export type RoomId = string;
export type PlayerId = string;

// Room Entity
export interface Room {
  id: RoomId; // 一意のルーム識別子
  members: Set<PlayerId>; // 参加者のプレイヤーIDセット
}

// Game State
export interface GameState {
  isGameActive: boolean; // ゲームが開始されているかどうか
  currentTurnPlayerId: PlayerId; // 現在のターンのプレイヤーID
  playerOrder: PlayerId[]; // プレイヤーの順番
}

// Game Entity
export interface Game {
  id: string; // ゲームID
  roomId: RoomId; // 関連するルームID
  gameState: GameState; // ゲーム状態
}

// Player拡張
export interface Player {
  id: PlayerId; // プレイヤー識別子
  ws: WebSocket; // WebSocket接続
  currentRoom?: RoomId; // 現在参加中のルームID（オプション）
}

// =================================================================
// WebSocket通信メッセージ型定義
// =================================================================

// クライアント → サーバー メッセージ
export interface ClientToServerMessage {
  type: 'ping' | 'create_room' | 'get_rooms' | 'join_room' | 'leave_room' | 'start_game';
  roomId?: RoomId; // join_roomの場合のみ必要
}

// サーバー → クライアント メッセージ
export type ServerToClientMessage = 
  | WelcomeMessage
  | PongMessage
  | RoomCreatedMessage
  | RoomJoinedMessage
  | PlayerJoinedMessage
  | RoomsUpdateMessage
  | GameStartedMessage
  | ErrorMessage;

// 個別メッセージ型定義
export interface WelcomeMessage {
  type: 'welcome';
  clientId: PlayerId;
  message: string;
}

export interface PongMessage {
  type: 'pong';
  timestamp: number;
}

export interface RoomCreatedMessage {
  type: 'room_created';
  roomId: RoomId;
}

export interface RoomJoinedMessage {
  type: 'room_joined';
  roomId: RoomId;
}

export interface PlayerJoinedMessage {
  type: 'player_joined';
  myPlayerId: PlayerId;
  joinedPlayerId: PlayerId;
  roomId: RoomId;
  memberCount: number;
}

export interface RoomsUpdateMessage {
  type: 'rooms_update';
  rooms: Array<{
    id: RoomId;
    memberCount: number;
  }>;
}

export interface GameStartedMessage {
  type: 'game_started';
  roomId: RoomId;
  playerIds: PlayerId[];
  gameState: GameState;
}

export interface ErrorMessage {
  type: 'error';
  message: string;
}
