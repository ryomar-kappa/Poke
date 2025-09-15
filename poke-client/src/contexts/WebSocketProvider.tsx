import React, { useReducer, useEffect, useCallback, useRef } from 'react';
import { WebSocketClient } from '../services/WebSocketClient';
import { WebSocketContext } from './WebSocketContext';
import type {
  WebSocketState,
  WebSocketConnectionState,
  EventHandlers,
  WebSocketContextValue,
} from '../types/websocket';

// === Action Types ===
type WebSocketAction =
  | { type: 'UPDATE_CONNECTION'; payload: Partial<WebSocketConnectionState> }
  | { type: 'RESET_STATE' };

// === Initial State ===
const initialState: WebSocketState = {
  connection: {
    status: 'disconnected',
    clientId: null,
    error: null,
    lastPing: null,
    latency: null,
  },
};

// === Reducer ===
function webSocketReducer(state: WebSocketState, action: WebSocketAction): WebSocketState {
  switch (action.type) {
    case 'UPDATE_CONNECTION':
      return {
        ...state,
        connection: { ...state.connection, ...action.payload },
      };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
}

// === Provider Props ===
interface WebSocketProviderProps {
  children: React.ReactNode;
  url: string;
}

// === Provider Component ===
export function WebSocketProvider({ children, url }: WebSocketProviderProps) {
  const [state, dispatch] = useReducer(webSocketReducer, initialState);
  const clientRef = useRef<WebSocketClient | null>(null);
  const mountedRef = useRef(true);

  // === Connection Actions ===
  const connect = useCallback(async (): Promise<void> => {
    if (state.connection.status === 'connected' || state.connection.status === 'connecting') {
      return;
    }

    dispatch({
      type: 'UPDATE_CONNECTION',
      payload: {
        status: 'connecting',
        error: null,
      },
    });

    try {
      if (clientRef.current) {
        clientRef.current.close();
      }

      clientRef.current = new WebSocketClient(url);

      // Event handlers
      const handlers: EventHandlers = {
        welcome: (message) => {
          if (!mountedRef.current) return;
          dispatch({
            type: 'UPDATE_CONNECTION',
            payload: {
              status: 'connected',
              clientId: message.clientId,
              error: null,
            },
          });
        },

        pong: (message) => {
          if (!mountedRef.current) return;
          const latency = Date.now() - message.timestamp;
          dispatch({
            type: 'UPDATE_CONNECTION',
            payload: {
              lastPing: message.timestamp,
              latency,
            },
          });
        },

        room_created: (message) => {
          if (!mountedRef.current) return;
          console.log('Room created:', message.roomId);
          // ここで必要に応じて状態更新やコールバック実行
        },

        error: (message) => {
          if (!mountedRef.current) return;
          dispatch({
            type: 'UPDATE_CONNECTION',
            payload: {
              status: 'error',
              error: message.message,
            },
          });
        },
      };

      // Connect
      await clientRef.current.connect(handlers);

      // Connection opened successfully
      if (mountedRef.current && state.connection.status !== 'connected') {
        // Wait for welcome message, don't change state here
      }

    } catch (error) {
      if (!mountedRef.current) return;
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown connection error';
      
      dispatch({
        type: 'UPDATE_CONNECTION',
        payload: {
          status: 'error',
          error: errorMessage,
        },
      });

      throw error;
    }
  }, [state.connection.status, url]);

  const disconnect = useCallback((): void => {
    if (clientRef.current) {
      clientRef.current.close();
      clientRef.current = null;
    }

    dispatch({
      type: 'UPDATE_CONNECTION',
      payload: {
        status: 'disconnected',
        clientId: null,
        error: null,
      },
    });
  }, []);

  const ping = useCallback((): boolean => {
    if (!clientRef.current || state.connection.status !== 'connected') {
      return false;
    }

    try {
      clientRef.current.ping();
      return true;
    } catch (error) {
      console.error('Ping failed:', error);
      return false;
    }
  }, [state.connection.status]);

  const createRoom = useCallback((): void => {
    if (!clientRef.current || state.connection.status !== 'connected') {
      console.warn('Cannot create room: WebSocket not connected');
      return;
    }

    try {
      clientRef.current.createRoom();
    } catch (error) {
      console.error('Create room failed:', error);
    }
  }, [state.connection.status]);

  // === Derived State ===
  const isConnected = state.connection.status === 'connected';
  const isConnecting = state.connection.status === 'connecting';
  const hasError = state.connection.status === 'error';
  const connectionState = state.connection.status;

  // === Cleanup Effect ===
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      if (clientRef.current) {
        clientRef.current.close();
        clientRef.current = null;
      }
    };
  }, []);

  // === Context Value ===
  const contextValue: WebSocketContextValue = {
    connection: state.connection,
    connect,
    disconnect,
    ping,
    createRoom,
    isConnected,
    isConnecting,
    hasError,
    connectionState,
  };

  return (
    <WebSocketContext.Provider value={contextValue}>
      {children}
    </WebSocketContext.Provider>
  );
}