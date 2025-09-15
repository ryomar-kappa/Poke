// WebSocket イベント型定義（基本のみ）

// === 送信イベント ===
export interface PingMessage {
  type: 'ping';
}

export type ClientMessage = PingMessage;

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

export interface ErrorMessage {
  type: 'error';
  message: string;
  code?: string;
  timestamp: number;
}

export type ServerMessage = 
  | WelcomeMessage
  | PongMessage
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
  error?: MessageHandler<ErrorMessage>;
}