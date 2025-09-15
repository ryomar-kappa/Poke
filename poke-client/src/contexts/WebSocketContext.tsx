import { createContext, useContext, useEffect, useReducer, ReactNode, useCallback } from 'react';
import { WebSocketClient } from '../services/WebSocketClient';
import type { WebSocketState, ConnectionState, IncomingEvents } from '../types/websocket';

// Context状態の型
interface WebSocketContextValue extends WebSocketState {
  client: WebSocketClient | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  sendMessage: WebSocketClient['send'];
  ping: () => void;
}

// Contextの初期値
const initialState: WebSocketState = {
  connectionState: 'disconnected',
  clientId: null,
  currentRoom: null,
  error: null,
  lastPing: null
};

// Action types
type WebSocketAction =
  | { type: 'SET_CONNECTION_STATE'; payload: ConnectionState }
  | { type: 'SET_CLIENT_ID'; payload: string }
  | { type: 'SET_CURRENT_ROOM'; payload: WebSocketState['currentRoom'] }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LAST_PING'; payload: number }
  | { type: 'RESET_STATE' };

// Reducer
function webSocketReducer(state: WebSocketState, action: WebSocketAction): WebSocketState {
  switch (action.type) {
    case 'SET_CONNECTION_STATE':
      return { ...state, connectionState: action.payload };
    case 'SET_CLIENT_ID':
      return { ...state, clientId: action.payload };
    case 'SET_CURRENT_ROOM':
      return { ...state, currentRoom: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_LAST_PING':
      return { ...state, lastPing: action.payload };
    case 'RESET_STATE':
      return initialState;
    default:
      return state;
  }
}

// Context作成
const WebSocketContext = createContext<WebSocketContextValue | null>(null);

// Provider Props
interface WebSocketProviderProps {
  children: ReactNode;
  url?: string;
}

// Provider Component
export function WebSocketProvider({ 
  children, 
  url = 'ws://localhost:8080' 
}: WebSocketProviderProps) {
  const [state, dispatch] = useReducer(webSocketReducer, initialState);
  
  // WebSocketクライアントのシングルトン管理
  const client = new WebSocketClient({ url });

  // 接続関数
  const connect = useCallback(async () => {
    try {
      await client.connect();
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Connection failed' });
    }
  }, [client]);

  // 切断関数
  const disconnect = useCallback(() => {
    client.disconnect();
    dispatch({ type: 'RESET_STATE' });
  }, [client]);

  // Ping関数
  const ping = useCallback(() => {
    client.ping();
  }, [client]);

  // WebSocketイベントハンドラーの設定
  useEffect(() => {
    const cleanup = client.onMultiple({
      welcome: (data) => {
        dispatch({ type: 'SET_CLIENT_ID', payload: data.clientId });
        dispatch({ type: 'SET_ERROR', payload: null });
        console.log('WebSocket connected:', data.message);
      },

      pong: (data) => {
        dispatch({ type: 'SET_LAST_PING', payload: data.timestamp });
      },

      room_created: (data) => {
        dispatch({ 
          type: 'SET_CURRENT_ROOM', 
          payload: {
            roomId: data.roomId,
            roomName: data.roomName,
            participants: []
          }
        });
        console.log('Room created:', data);
      },

      room_joined: (data) => {
        dispatch({ 
          type: 'SET_CURRENT_ROOM', 
          payload: {
            roomId: data.roomId,
            roomName: data.roomName,
            participants: data.participants
          }
        });
        console.log('Joined room:', data);
      },

      room_left: (data) => {
        dispatch({ type: 'SET_CURRENT_ROOM', payload: null });
        console.log('Left room:', data);
      },

      user_joined_room: (data) => {
        dispatch({ 
          type: 'SET_CURRENT_ROOM', 
          payload: state.currentRoom ? {
            ...state.currentRoom,
            participants: data.participants
          } : null
        });
        console.log('User joined room:', data);
      },

      user_left_room: (data) => {
        dispatch({ 
          type: 'SET_CURRENT_ROOM', 
          payload: state.currentRoom ? {
            ...state.currentRoom,
            participants: data.participants
          } : null
        });
        console.log('User left room:', data);
      },

      room_broadcast: (data) => {
        console.log('Room message:', data);
        // メッセージは上位コンポーネントで処理
      },

      broadcast: (data) => {
        console.log('Broadcast message:', data);
        // メッセージは上位コンポーネントで処理
      },

      error: (data) => {
        dispatch({ type: 'SET_ERROR', payload: data.message });
        console.error('WebSocket error:', data);
      }
    });

    return cleanup;
  }, [client, state.currentRoom]);

  // 接続状態の監視
  useEffect(() => {
    const checkConnectionState = () => {
      const currentState = client.getConnectionState();
      if (currentState !== state.connectionState) {
        dispatch({ type: 'SET_CONNECTION_STATE', payload: currentState });
      }
    };

    const interval = setInterval(checkConnectionState, 1000);
    return () => clearInterval(interval);
  }, [client, state.connectionState]);

  // プロバイダーの値
  const value: WebSocketContextValue = {
    ...state,
    client,
    connect,
    disconnect,
    sendMessage: client.send.bind(client),
    ping
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

// Custom Hook
export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
}

// 特定の機能に特化したhooks
export function useWebSocketConnection() {
  const { connectionState, connect, disconnect, error } = useWebSocket();
  return { connectionState, connect, disconnect, error };
}

export function useWebSocketRoom() {
  const { currentRoom, sendMessage } = useWebSocket();
  
  const createRoom = useCallback((roomName: string, maxPlayers?: number) => {
    return sendMessage('create_room', { roomName, maxPlayers });
  }, [sendMessage]);

  const joinRoom = useCallback((roomId: string) => {
    return sendMessage('join_room', { roomId });
  }, [sendMessage]);

  const leaveRoom = useCallback(() => {
    return sendMessage('leave_room');
  }, [sendMessage]);

  const sendRoomMessage = useCallback((message: string) => {
    return sendMessage('room_message', { message });
  }, [sendMessage]);

  return {
    currentRoom,
    createRoom,
    joinRoom,
    leaveRoom,
    sendRoomMessage
  };
}

export function useWebSocketMessages() {
  const { client } = useWebSocket();
  
  const sendBroadcast = useCallback((message: string) => {
    return client?.send('broadcast', { message }) ?? false;
  }, [client]);

  return { sendBroadcast };
}