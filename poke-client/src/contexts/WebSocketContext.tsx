import { createContext } from 'react';
import type { WebSocketContextValue } from '../types/websocket';

// === Context Creation ===
export const WebSocketContext = createContext<WebSocketContextValue | null>(null);

