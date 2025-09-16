// 型定義（サーバー内完結）
import * as WebSocket from 'ws';

export type RoomId = string;
export type PlayerId = string;

// Card Entity
export interface Card {
  name: string; // カード名
  imagePath: string; // 画像パス
}

// Deck Entity
export class Deck {
  constructor(public cards: Card[]) {}

  draw(count: number): Card[] {
    const drawnCards: Card[] = [];
    const drawCount = Math.min(count, this.cards.length);
    
    for (let i = 0; i < drawCount; i++) {
      const card = this.cards.shift();
      if (card) {
        drawnCards.push(card);
      }
    }
    
    return drawnCards;
  }

  shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  static createSampleDeck(): Deck {
    // CardFactoryは外部で呼び出される際に設定される
    return new Deck([]);
  }
}

// Room Entity
export interface Room {
  id: RoomId; // 一意のルーム識別子
  players: Player[]; // 参加者のプレイヤー配列
}

// Player State
export interface PlayerState {
  hands: Card[]; // プレイヤーの手札
  deck: Card[]; // プレイヤーのデッキ
}

// Game State
export interface GameState {
  isGameActive: boolean; // ゲームが開始されているかどうか
  currentTurnPlayerId: PlayerId; // 現在のターンのプレイヤーID
  player1State: PlayerState; // プレイヤー1の状態
  player2State: PlayerState; // プレイヤー2の状態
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

// WebSocket通信用のPlayer型定義（Player Entityとは別）
export interface WebSocketPlayer {
  playerId: PlayerId;
  playerName: string;
}

// WebSocket通信用のRoom型定義（Room Entityとは別）
export interface WebSocketRoom {
  id: RoomId;
  memberCount: number;
  players: WebSocketPlayer[];
}

// クライアント → サーバー メッセージ
export interface ClientToServerMessage {
  type: 'ping' | 'create_room' | 'get_rooms' | 'join_room' | 'leave_room' | 'start_game' | 'turn_end';
  roomId?: RoomId; // join_room, turn_endの場合のみ必要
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
  | GameEndedMessage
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
  players: WebSocketPlayer[]; // ルーム内の全プレイヤー
}

export interface RoomsUpdateMessage {
  type: 'rooms_update';
  rooms: WebSocketRoom[];
}

export interface GameStartedMessage {
  type: 'game_started';
  roomId: RoomId;
  players: WebSocketPlayer[]; // プレイヤー情報配列
  gameState: GameState;
}

export interface ErrorMessage {
  type: 'error';
  message: string;
}

export interface GameEndedMessage {
  type: 'game_ended';
  roomId: RoomId;
  gameState: GameState;
}
