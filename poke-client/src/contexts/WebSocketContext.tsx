import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { WebSocketClient } from '../services/WebSocketClient';
import type {
  WebSocketState,
  WebSocketConnectionState,
  RoomInfo,
  RoomBroadcastMessage,
  BroadcastReceiveMessage,
  ServerMessage,
  EventHandlers,
} from '../types/websocket';

// === Action Types ===
type WebSocketAction =
  | { type: 'UPDATE_CONNECTION'; payload: Partial<WebSocketConnectionState> }
  | { type: 'SET_CURRENT_ROOM'; payload: RoomInfo | null }
  | { type: 'UPDATE_ROOM_INFO'; payload: Partial<RoomInfo> }
  | { type: 'ADD_ROOM_MESSAGE'; payload: RoomBroadcastMessage }
  | { type: 'ADD_BROADCAST_MESSAGE'; payload: BroadcastReceiveMessage }
  | { type: 'CLEAR_MESSAGES' }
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
  currentRoom: null,
  messages: [],
  broadcastMessages: [],
};

// === Reducer ===
function webSocketReducer(state: WebSocketState, action: WebSocketAction): WebSocketState {
  switch (action.type) {
    case 'UPDATE_CONNECTION':
      return {
        ...state,
        connection: { ...state.connection, ...action.payload },
      };

    case 'SET_CURRENT_ROOM':
      return {
        ...state,
        currentRoom: action.payload,
        messages: action.payload ? state.messages : [], // ルーム退室時はメッセージをクリア
      };

    case 'UPDATE_ROOM_INFO':
      return {
        ...state,
        currentRoom: state.currentRoom 
          ? { ...state.currentRoom, ...action.payload }
          : null,
      };

    case 'ADD_ROOM_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload].slice(-100), // 最新100件を保持
      };

    case 'ADD_BROADCAST_MESSAGE':
      return {
        ...state,
        broadcastMessages: [...state.broadcastMessages, action.payload].slice(-50), // 最新50件を保持
      };

    case 'CLEAR_MESSAGES':
      return {
        ...state,
        messages: [],
        broadcastMessages: [],
      };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
}

// === Context ===
interface WebSocketContextValue {
  // State
  state: WebSocketState;
  client: WebSocketClient | null;
  
  // Connection methods
  connect: () => Promise<void>;
  disconnect: () => void;
  
  // Room methods
  createRoom: (roomId: string, roomName?: string, maxMembers?: number) => boolean;
  joinRoom: (roomId: string) => boolean;
  leaveRoom: () => boolean;
  sendRoomMessage: (message: string) => boolean;
  
  // Other methods
  broadcast: (message: string, data?: any) => boolean;
  ping: () => boolean;
  
  // Event handlers
  onMessage: (handlers: Partial<EventHandlers>) => () => void;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

// === Provider ===
interface WebSocketProviderProps {
  children: React.ReactNode;
  url?: string;
  autoConnect?: boolean;
}

export function WebSocketProvider({ 
  children, 
  url = 'ws://localhost:8080', 
  autoConnect = true 
}: WebSocketProviderProps) {
  const [state, dispatch] = useReducer(webSocketReducer, initialState);
  const clientRef = useRef<WebSocketClient | null>(null);

  // WebSocketクライアントの初期化
  useEffect(() => {
    const client = new WebSocketClient({ url });
    clientRef.current = client;

    // 接続状態の監視
    const unsubscribeConnection = client.onConnectionStateChange((connectionState) => {
      dispatch({ type: 'UPDATE_CONNECTION', payload: connectionState });
    });

    // イベントハンドラーの設定
    const unsubscribeEvents = client.onMultiple({
      welcome: (message) => {
        console.log('Connected to server:', message.message);
      },

      room_created: (message) => {
        dispatch({
          type: 'SET_CURRENT_ROOM',
          payload: {
            roomId: message.roomId,
            roomName: message.roomName,
            memberCount: message.currentMembers,
            maxMembers: message.maxMembers,
            isJoined: true,
          },
        });
      },

      room_joined: (message) => {
        dispatch({
          type: 'UPDATE_ROOM_INFO',
          payload: { memberCount: message.memberCount, isJoined: true },
        });
      },

      room_left: (message) => {
        dispatch({ type: 'SET_CURRENT_ROOM', payload: null });
      },

      room_broadcast: (message) => {
        dispatch({ type: 'ADD_ROOM_MESSAGE', payload: message });
      },

      user_joined_room: (message) => {
        if (state.currentRoom?.roomId === message.roomId) {
          dispatch({
            type: 'UPDATE_ROOM_INFO',
            payload: { memberCount: message.memberCount },
          });
        }
      },

      user_left_room: (message) => {
        if (state.currentRoom?.roomId === message.roomId) {
          dispatch({
            type: 'UPDATE_ROOM_INFO',
            payload: { memberCount: message.memberCount },
          });
        }
      },

      broadcast: (message) => {
        dispatch({ type: 'ADD_BROADCAST_MESSAGE', payload: message });
      },

      error: (message) => {
        console.error('WebSocket error:', message.message);
        dispatch({
          type: 'UPDATE_CONNECTION',
          payload: { error: message.message },
        });
      },
    });

    // 自動接続
    if (autoConnect) {
      client.connect().catch((error) => {
        console.error('Auto-connect failed:', error);
      });
    }

    return () => {
      unsubscribeConnection();
      unsubscribeEvents();
      client.disconnect();
    };
  }, [url, autoConnect]);

  // Connection methods
  const connect = useCallback(async () => {
    if (!clientRef.current) return;
    await clientRef.current.connect();
  }, []);

  const disconnect = useCallback(() => {
    if (!clientRef.current) return;
    clientRef.current.disconnect();
    dispatch({ type: 'RESET_STATE' });
  }, []);

  // Room methods
  const createRoom = useCallback((roomId: string, roomName?: string, maxMembers?: number) => {
    if (!clientRef.current) return false;
    return clientRef.current.createRoom(roomId, roomName, maxMembers);
  }, []);

  const joinRoom = useCallback((roomId: string) => {
    if (!clientRef.current) return false;
    return clientRef.current.joinRoom(roomId);
  }, []);

  const leaveRoom = useCallback(() => {
    if (!clientRef.current) return false;
    return clientRef.current.leaveRoom();
  }, []);

  const sendRoomMessage = useCallback((message: string) => {
    if (!clientRef.current) return false;
    return clientRef.current.sendRoomMessage(message);
  }, []);

  // Other methods
  const broadcast = useCallback((message: string, data?: any) => {
    if (!clientRef.current) return false;
    return clientRef.current.broadcast(message, data);
  }, []);

  const ping = useCallback(() => {
    if (!clientRef.current) return false;
    return clientRef.current.ping();
  }, []);

  const onMessage = useCallback((handlers: Partial<EventHandlers>) => {
    if (!clientRef.current) return () => {};
    return clientRef.current.onMultiple(handlers);
  }, []);

  const value: WebSocketContextValue = {
    state,
    client: clientRef.current,
    connect,
    disconnect,
    createRoom,
    joinRoom,
    leaveRoom,
    sendRoomMessage,
    broadcast,
    ping,
    onMessage,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

// === Custom Hooks ===

export function useWebSocket(): WebSocketContextValue {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
}

export function useWebSocketConnection() {
  const { state, connect, disconnect, ping } = useWebSocket();
  return {
    connection: state.connection,
    connect,
    disconnect,
    ping,
    isConnected: state.connection.status === 'connected',
    isConnecting: state.connection.status === 'connecting',
    hasError: state.connection.status === 'error',
  };
}

export function useWebSocketRoom() {
  const { state, createRoom, joinRoom, leaveRoom, sendRoomMessage } = useWebSocket();
  return {
    currentRoom: state.currentRoom,
    messages: state.messages,
    createRoom,
    joinRoom,
    leaveRoom,
    sendRoomMessage,
    isInRoom: !!state.currentRoom?.isJoined,
  };
}

export function useWebSocketBroadcast() {
  const { state, broadcast } = useWebSocket();
  return {
    broadcastMessages: state.broadcastMessages,
    broadcast,
  };
}

export function useWebSocketMessages() {
  const { onMessage } = useWebSocket();
  
  return useCallback((handlers: Partial<EventHandlers>) => {
    return onMessage(handlers);
  }, [onMessage]);
}