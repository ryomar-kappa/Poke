// WebSocket イベント型定義（基本のみ）

// === Room型定義 ===
export interface Room {
  id: string;
  memberCount: number;
}

// === 送信イベント ===
export interface PingMessage {
  type: 'ping';
}

export interface CreateRoomMessage {
  type: 'create_room';
}

export interface JoinRoomMessage {
  type: 'join_room';
  roomId: string;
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
}

export interface RoomsUpdateMessage {
  type: 'rooms_update';
  rooms: Room[];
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
  rooms: Room[];
}

// === イベントハンドラー型 ===
export type MessageHandler<T extends ServerMessage> = (message: T) => void;

export interface EventHandlers {
  welcome?: MessageHandler<WelcomeMessage>;
  pong?: MessageHandler<PongMessage>;
  room_created?: MessageHandler<RoomCreatedMessage>;
  room_joined?: MessageHandler<RoomJoinedMessage>;
  rooms_update?: MessageHandler<RoomsUpdateMessage>;
  error?: MessageHandler<ErrorMessage>;
}

// === WebSocketContextValue型 ===
export interface WebSocketContextValue {
  connection: WebSocketConnectionState;
  rooms: Room[];
  connect: () => Promise<void>;
  disconnect: () => void;
  ping: () => boolean;
  createRoom: () => void;
  joinRoom: (roomId: string) => void;
  setRoomCreatedCallback: (callback: (roomId: string) => void) => void;
  setRoomJoinedCallback: (callback: (roomId: string) => void) => void;
  playerId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  hasError: boolean;
  connectionState: 'disconnected' | 'connecting' | 'connected' | 'error';
}