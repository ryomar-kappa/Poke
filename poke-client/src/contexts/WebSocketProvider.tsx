import React, { useReducer, useEffect, useCallback, useRef } from "react";
import { WebSocketClient } from "../services/WebSocketClient";
import { WebSocketContext } from "./WebSocketContext";
import type {
  WebSocketState,
  WebSocketConnectionState,
  EventHandlers,
  WebSocketContextValue,
} from "../types/websocket";
import { useRoomStore } from "../stores/roomStore";
import { usePlayerStore } from "../stores/playerStore";
import { useGameStore } from "../stores/gameStore";

// === Action Types ===
type WebSocketAction =
  | { type: "UPDATE_CONNECTION"; payload: Partial<WebSocketConnectionState> }
  | { type: "RESET_STATE" };

// === Initial State ===
const initialState: WebSocketState = {
  connection: {
    status: "disconnected",
    clientId: null,
    error: null,
    lastPing: null,
    latency: null,
  },
};

// === Reducer ===
function webSocketReducer(
  state: WebSocketState,
  action: WebSocketAction
): WebSocketState {
  switch (action.type) {
    case "UPDATE_CONNECTION":
      return {
        ...state,
        connection: { ...state.connection, ...action.payload },
      };

    case "RESET_STATE":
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
    if (
      state.connection.status === "connected" ||
      state.connection.status === "connecting"
    ) {
      return;
    }

    dispatch({
      type: "UPDATE_CONNECTION",
      payload: {
        status: "connecting",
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
            type: "UPDATE_CONNECTION",
            payload: {
              status: "connected",
              clientId: message.clientId,
              error: null,
            },
          });
          
          // プレイヤーIDを更新
          usePlayerStore.getState().updatePlayerId(message.clientId);
        },

        pong: (message) => {
          if (!mountedRef.current) return;
          const latency = Date.now() - message.timestamp;
          dispatch({
            type: "UPDATE_CONNECTION",
            payload: {
              lastPing: message.timestamp,
              latency,
            },
          });
        },

        room_created: (message) => {
          if (!mountedRef.current) return;
          console.log("Room created:", message.roomId);
          
          // roomStoreを直接更新
          useRoomStore.getState().handleRoomCreated(message.roomId);
        },

        room_joined: (message) => {
          if (!mountedRef.current) return;
          console.log("Room joined:", message.roomId, "with players:", message.players);
          
          // roomStoreを直接更新（プレイヤー情報も更新）
          useRoomStore.getState().handleRoomJoined(message.roomId);
          
          // ルーム一覧のプレイヤー情報も更新
          const currentRooms = useRoomStore.getState().rooms;
          const updatedRooms = currentRooms.map(room => {
            if (room.id === message.roomId) {
              return {
                ...room,
                players: message.players.map(p => ({ playerId: p.playerId, playerName: p.playerName })),
                memberCount: message.players.length
              };
            }
            return room;
          });
          
          useRoomStore.getState().setRooms(updatedRooms);
        },

        rooms_update: (message) => {
          if (!mountedRef.current) return;
          console.log("Rooms updated:", message.rooms);
          console.log("Before update - current rooms:", useRoomStore.getState().rooms);
          
          // サーバーデータをクライアント形式に変換
          const convertedRooms = message.rooms.map(room => ({
            ...room,
            players: room.players.map((player: { id?: string; playerId?: string; name?: string; playerName?: string }) => ({
              playerId: player.id || player.playerId,
              playerName: player.name || player.playerName
            }))
          }));
          
          console.log("Converted rooms:", convertedRooms);
          
          // roomStoreを直接更新
          useRoomStore.getState().setRooms(convertedRooms);
          
          console.log("After update - current rooms:", useRoomStore.getState().rooms);
        },

        game_started: (message) => {
          if (!mountedRef.current) return;
          console.log("Game started:", message);
          
          // ゲーム状態をgameStoreに保存
          const gameState = {
            isGameActive: message.gameState.isGameActive,
            currentTurnPlayerId: message.gameState.currentTurnPlayerId,
            player1State: {
              hands: message.gameState.player1State.hands.map(card => ({
                name: card.name,
                imagePath: card.imagePath
              })),
              deck: message.gameState.player1State.deck.map(card => ({
                name: card.name,
                imagePath: card.imagePath
              }))
            },
            player2State: {
              hands: message.gameState.player2State.hands.map(card => ({
                name: card.name,
                imagePath: card.imagePath
              })),
              deck: message.gameState.player2State.deck.map(card => ({
                name: card.name,
                imagePath: card.imagePath
              }))
            }
          };
          
          // プレイヤー情報を設定
          const myPlayerId = usePlayerStore.getState().getPlayerId();
          if (myPlayerId && message.players.length >= 2) {
            const player1 = message.players[0];
            const player2 = message.players[1];
            
            useGameStore.getState().setPlayerIds(myPlayerId, player1.id, player2.id);
          }
          
          // ゲーム状態を設定
          useGameStore.getState().setGameState(gameState);
          useGameStore.getState().setCurrentRoomId(message.roomId);
          
          // roomStoreのゲーム開始状態も更新
          useRoomStore.getState().setGameStarted(true);
        },

        error: (message) => {
          if (!mountedRef.current) return;
          dispatch({
            type: "UPDATE_CONNECTION",
            payload: {
              status: "error",
              error: message.message,
            },
          });
        },
      };

      // Connect
      await clientRef.current.connect(handlers);

      // Connection opened successfully
      // Wait for welcome message to update status to "connected"
    } catch (error) {
      if (!mountedRef.current) return;

      const errorMessage =
        error instanceof Error ? error.message : "Unknown connection error";

      dispatch({
        type: "UPDATE_CONNECTION",
        payload: {
          status: "error",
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
      type: "UPDATE_CONNECTION",
      payload: {
        status: "disconnected",
        clientId: null,
        error: null,
      },
    });
  }, []);

  const ping = useCallback((): boolean => {
    if (!clientRef.current || state.connection.status !== "connected") {
      return false;
    }

    try {
      clientRef.current.ping();
      return true;
    } catch (error) {
      console.error("Ping failed:", error);
      return false;
    }
  }, [state.connection.status]);

  const createRoom = useCallback((playerName?: string): void => {
    if (!clientRef.current || state.connection.status !== "connected") {
      console.warn("Cannot create room: WebSocket not connected");
      return;
    }

    try {
      // プレイヤー名が提供された場合はストアに保存
      if (playerName) {
        usePlayerStore.getState().setPlayerName(playerName, state.connection.clientId || undefined);
      }
      
      clientRef.current.createRoom(playerName);
    } catch (error) {
      console.error("Create room failed:", error);
    }
  }, [state.connection.status, state.connection.clientId]);

  const joinRoom = useCallback((roomId: string, playerName?: string): void => {
    if (!clientRef.current || state.connection.status !== "connected") {
      console.warn("Cannot join room: WebSocket not connected");
      return;
    }

    try {
      // プレイヤー名が提供された場合はストアに保存
      if (playerName) {
        usePlayerStore.getState().setPlayerName(playerName, state.connection.clientId || undefined);
      }
      
      clientRef.current.joinRoom(roomId, playerName);
    } catch (error) {
      console.error("Join room failed:", error);
    }
  }, [state.connection.status, state.connection.clientId]);



  // === Derived State ===
  const isConnected = state.connection.status === "connected";
  const isConnecting = state.connection.status === "connecting";
  const hasError = state.connection.status === "error";
  const connectionState = state.connection.status;
  const playerId = state.connection.clientId;

  // === Cleanup Effect ===
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      if (clientRef.current) {
        clientRef.current.close();
        clientRef.current = null;
      }
      
      // プレイヤー情報をクリア
      usePlayerStore.getState().clearCurrentPlayer();
      
      // ゲーム状態をクリア
      useGameStore.getState().clearGameState();
    };
  }, []);

  // === Context Value ===
  const contextValue: WebSocketContextValue = {
    connection: state.connection,
    connect,
    disconnect,
    ping,
    createRoom,
    joinRoom,
    playerId,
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
