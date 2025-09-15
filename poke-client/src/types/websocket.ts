// WebSocketメッセージの型定義

// 送信イベントの型
export interface OutgoingEvents {
  ping: void;
  create_room: {
    roomName: string;
    maxPlayers?: number;
  };
  join_room: {
    roomId: string;
  };
  leave_room: void;
  room_message: {
    message: string;
  };
  broadcast: {
    message: string;
  };
}

// 受信イベントの型
export interface IncomingEvents {
  welcome: {
    clientId: string;
    message: string;
  };
  pong: {
    timestamp: number;
  };
  room_created: {
    roomId: string;
    roomName: string;
    maxPlayers: number;
  };
  room_joined: {
    roomId: string;
    roomName: string;
    participants: string[];
  };
  room_left: {
    roomId: string;
  };
  room_broadcast: {
    roomId: string;
    senderId: string;
    message: string;
    timestamp: number;
  };
  user_joined_room: {
    roomId: string;
    userId: string;
    participants: string[];
  };
  user_left_room: {
    roomId: string;
    userId: string;
    participants: string[];
  };
  broadcast: {
    senderId: string;
    message: string;
    timestamp: number;
  };
  error: {
    code: string;
    message: string;
    timestamp: number;
  };
}

// WebSocketメッセージの基本構造
export interface WebSocketMessage<T = any> {
  type: keyof (OutgoingEvents & IncomingEvents);
  data?: T;
}

// 接続状態の型
export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error';

// WebSocketクライアント状態
export interface WebSocketState {
  connectionState: ConnectionState;
  clientId: string | null;
  currentRoom: {
    roomId: string;
    roomName: string;
    participants: string[];
  } | null;
  error: string | null;
  lastPing: number | null;
}

// エラーコード
export enum ErrorCode {
  INVALID_MESSAGE_TYPE = 'INVALID_MESSAGE_TYPE',
  INVALID_JSON = 'INVALID_JSON',
  NOT_IN_ROOM = 'NOT_IN_ROOM',
  ROOM_ID_TOO_LONG = 'ROOM_ID_TOO_LONG',
  ROOM_FULL = 'ROOM_FULL',
  ROOM_ALREADY_EXISTS = 'ROOM_ALREADY_EXISTS',
}

// イベントハンドラーの型
export type EventHandler<K extends keyof IncomingEvents> = (data: IncomingEvents[K]) => void;

export type EventHandlers = {
  [K in keyof IncomingEvents]?: EventHandler<K>;
};