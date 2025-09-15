import { createContext } from 'react';
import type { WebSocketConnectionState } from '../types/websocket';

// === Context Type ===
export interface WebSocketContextValue {
  connection: WebSocketConnectionState;
  connect: () => Promise<void>;
  disconnect: () => void;
  ping: () => boolean;
  createRoom: () => void;
  joinRoom: (roomId: string) => void;
  playerId: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  hasError: boolean;
  connectionState: 'disconnected' | 'connecting' | 'connected' | 'error';
}

// === Context Creation ===
export const WebSocketContext = createContext<WebSocketContextValue | null>(null);

