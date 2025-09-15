import { useContext } from 'react';
import { WebSocketContext } from '../contexts/WebSocketContext';
import type { WebSocketContextValue } from '../contexts/WebSocketContext';

export function useWebSocketConnection(): WebSocketContextValue {
  const context = useContext(WebSocketContext);
  
  if (!context) {
    throw new Error('useWebSocketConnection must be used within a WebSocketProvider');
  }

  return context;
}