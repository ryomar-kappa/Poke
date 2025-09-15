// WebSocket イベント型定義（基本のみ）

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
  type: 'ping';
}

export interface CreateRoomMessage {
  type: 'create_room';
  playerName?: string;
}

export interface JoinRoomMessage {
  type: 'join_room';
  roomId: string;
  playerName?: string;
}

export type ClientMessage = PingMessage | CreateRoomMessage | JoinRoomMessage;

// === 受信イベント ===
export interface WelcomeMessage {
  type: 'welcome';
  clientId: string;
  message: string;
}

export interface PongMessage {
  type: 'pong';
  timestamp: number;
}

export interface RoomCreatedMessage {
  type: 'room_created';
  roomId: string;
}

export interface RoomJoinedMessage {
  type: 'room_joined';
  roomId: string;
  players: Player[]; // ルーム内の全プレイヤー
}

export interface RoomsUpdateMessage {
  type: 'rooms_update';
  rooms: Room[];
}

export interface GameStartedMessage {
  type: 'game_started';
  roomId: string;
  players: Array<{ id: string; name: string }>; // プレイヤー情報配列
  gameState: {
    isGameActive: boolean;
    currentTurnPlayerId: string;
    player1State: {
      hands: Array<{ name: string; imagePath: string }>;
      deck: Array<{ name: string; imagePath: string }>;
    };
    player2State: {
      hands: Array<{ name: string; imagePath: string }>;
      deck: Array<{ name: string; imagePath: string }>;
    };
  };
}

export interface ErrorMessage {
  type: 'error';
  message: string;
  code?: string;
  timestamp: number;
}

export type ServerMessage = 
  | WelcomeMessage
  | PongMessage
  | RoomCreatedMessage
  | RoomJoinedMessage
  | RoomsUpdateMessage
  | GameStartedMessage
  | ErrorMessage;

// === 状態管理型 ===
export interface WebSocketConnectionState {
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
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
  playerId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  hasError: boolean;
  connectionState: 'disconnected' | 'connecting' | 'connected' | 'error';
}