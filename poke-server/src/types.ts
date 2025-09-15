// 型定義（サーバー内完結）
import * as WebSocket from 'ws';

export type RoomId = string;
export type PlayerId = string;

// Card Entity
export interface Card {
  name: string; // カード名
  imagePath: string; // 画像パス
}

// Room Entity
export interface Room {
  id: RoomId; // 一意のルーム識別子
  players: Player[]; // 参加者のプレイヤー配列
}

// Game State
export interface GameState {
  isGameActive: boolean; // ゲームが開始されているかどうか
  currentTurnPlayerId: PlayerId; // 現在のターンのプレイヤーID
  playerOrder: PlayerId[]; // プレイヤーの順番
  hands: { [playerId: PlayerId]: Card[] }; // 各プレイヤーの手札
}

// Game Entity
export interface Game {
  id: string; // ゲームID
  roomId: RoomId; // 関連するルームID
  gameState: GameState; // ゲーム状態
}

// Player Entity
export class Player {
  id: PlayerId; // プレイヤー識別子
  name: string; // プレイヤー名
  ws: WebSocket; // WebSocket接続
  currentRoom?: RoomId; // 現在参加中のルームID（オプション）

  constructor(id: PlayerId, name: string, ws: WebSocket) {
    this.id = id;
    this.name = name;
    this.ws = ws;
  }
}

// =================================================================
// WebSocket通信メッセージ型定義
// =================================================================

// クライアント → サーバー メッセージ
export interface ClientToServerMessage {
  type: 'ping' | 'create_room' | 'get_rooms' | 'join_room' | 'leave_room' | 'start_game';
  roomId?: RoomId; // join_roomの場合のみ必要
  playerName?: string; // join_room, create_roomの場合に必要
}

// サーバー → クライアント メッセージ
export type ServerToClientMessage = 
  | WelcomeMessage
  | PongMessage
  | RoomCreatedMessage
  | RoomJoinedMessage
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
  players: Array<{ playerId: PlayerId; playerName: string }>; // ルーム内の全プレイヤー
}



export interface RoomsUpdateMessage {
  type: 'rooms_update';
  rooms: Array<{
    id: RoomId;
    memberCount: number;
    players: Array<{ id: PlayerId; name: string }>; // プレイヤー配列を追加
  }>;
}

export interface GameStartedMessage {
  type: 'game_started';
  roomId: RoomId;
  players: Array<{ id: PlayerId; name: string }>; // プレイヤー情報配列
  gameState: GameState;
}

export interface ErrorMessage {
  type: 'error';
  message: string;
}
