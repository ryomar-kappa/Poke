import { createContext } from 'react';
import type { WebSocketConnectionState, Room } from '../types/websocket';

// === Context Type ===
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

// === Context Creation ===
export const WebSocketContext = createContext<WebSocketContextValue | null>(null);

