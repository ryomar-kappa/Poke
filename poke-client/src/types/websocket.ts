// WebSocket イベント型定義（基本のみ）

import type { GameState } from "./game";
import type { PlayZone, GameStateUpdateReason } from "@poke/shared";

// Re-export PlayZone for use in other modules
export type { PlayZone } from "@poke/shared";

// === Player型定義 ===
export interface Player {
  playerId: string;
  playerName: string;
}

// === Room型定義 ===
export interface Room {
  id: string;
  memberCount: number;
  players: Player[];
}

// === 送信イベント ===
export interface PingMessage {
  type: "ping";
}

export interface CreateRoomMessage {
  type: "create_room";
  playerName?: string;
}

export interface JoinRoomMessage {
  type: "join_room";
  roomId: string;
  playerName?: string;
}

export interface StartGameMessage {
  type: "start_game";
  roomId: string;
}

export interface TurnEndMessage {
  type: "turn_end";
  roomId: string;
}

export interface PlayCardMessage {
  type: "play_card";
  roomId: string;
  cardIndex: number;
  targetZone: PlayZone;
  benchIndex?: number;  // ベンチの場合のインデックス（0-4）
}

export type ClientMessage =
  | PingMessage
  | CreateRoomMessage
  | JoinRoomMessage
  | StartGameMessage
  | TurnEndMessage
  | PlayCardMessage;

// === 受信イベント ===
export interface WelcomeMessage {
  type: "welcome";
  clientId: string;
  message: string;
}

export interface PongMessage {
  type: "pong";
  timestamp: number;
}

export interface RoomCreatedMessage {
  type: "room_created";
  roomId: string;
}

export interface RoomJoinedMessage {
  type: "room_joined";
  roomId: string;
  players: Player[]; // ルーム内の全プレイヤー
}

export interface RoomsUpdateMessage {
  type: "rooms_update";
  rooms: Room[];
}

export interface GameStartedMessage {
  type: "game_started";
  roomId: string;
  players: Player[];
  gameState: GameState;
}

export interface GameStateUpdatedMessage {
  type: "game_state_updated";
  roomId: string;
  gameState: GameState;
  reason: GameStateUpdateReason;
}

export interface ErrorMessage {
  type: "error";
  message: string;
  code?: string;
  timestamp: number;
}

export interface GameEndedMessage {
  type: "game_ended";
  roomId: string;
  gameState: GameState;
}

export type ServerMessage =
  | WelcomeMessage
  | PongMessage
  | RoomCreatedMessage
  | RoomJoinedMessage
  | RoomsUpdateMessage
  | GameStartedMessage
  | GameStateUpdatedMessage
  | GameEndedMessage
  | ErrorMessage;

// === 状態管理型 ===
export interface WebSocketConnectionState {
  status: "disconnected" | "connecting" | "connected" | "error";
  clientId: string | null;
  error: string | null;
  lastPing: number | null;
  latency: number | null;
}

export interface WebSocketState {
  connection: WebSocketConnectionState;
}

// === イベントハンドラー型 ===
export type MessageHandler<T extends ServerMessage> = (message: T) => void;

export interface EventHandlers {
  welcome?: MessageHandler<WelcomeMessage>;
  pong?: MessageHandler<PongMessage>;
  room_created?: MessageHandler<RoomCreatedMessage>;
  room_joined?: MessageHandler<RoomJoinedMessage>;
  rooms_update?: MessageHandler<RoomsUpdateMessage>;
  game_started?: MessageHandler<GameStartedMessage>;
  game_state_updated?: MessageHandler<GameStateUpdatedMessage>;
  game_ended?: MessageHandler<GameEndedMessage>;
  error?: MessageHandler<ErrorMessage>;
}

// === WebSocketContextValue型 ===
export interface WebSocketContextValue {
  connection: WebSocketConnectionState;
  connect: () => Promise<void>;
  disconnect: () => void;
  ping: () => boolean;
  createRoom: (playerName?: string) => void;
  joinRoom: (roomId: string, playerName?: string) => void;
  startGame: (roomId: string) => void;
  turnEnd: (roomId: string) => void;
  playCard: (roomId: string, cardIndex: number, targetZone?: PlayZone, benchIndex?: number) => void;
  playerId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  hasError: boolean;
  connectionState: "disconnected" | "connecting" | "connected" | "error";
}