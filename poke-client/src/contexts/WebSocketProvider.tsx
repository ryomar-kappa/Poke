import React, { useReducer, useEffect, useCallback, useRef } from "react";
import { WebSocketClient } from "../services/WebSocketClient";
import { WebSocketContext } from "./WebSocketContext";
import type {
  WebSocketState,
  WebSocketConnectionState,
  EventHandlers,
  WebSocketContextValue,
  PlayZone,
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

          // roomStoreを直接更新
          useRoomStore.getState().handleRoomCreated(message.roomId);
        },

        room_joined: (message) => {
          if (!mountedRef.current) return;

          // roomStoreを直接更新（プレイヤー情報も更新）
          useRoomStore.getState().handleRoomJoined(message.roomId);

          // ルーム一覧のプレイヤー情報も更新
          const currentRooms = useRoomStore.getState().rooms;
          const updatedRooms = currentRooms.map((room) => {
            if (room.id === message.roomId) {
              return {
                ...room,
                players: message.players.map((p) => ({
                  playerId: p.playerId,
                  playerName: p.playerName,
                })),
                memberCount: message.players.length,
              };
            }
            return room;
          });

          useRoomStore.getState().setRooms(updatedRooms);
        },

        rooms_update: (message) => {
          if (!mountedRef.current) return;

          // サーバーデータをクライアント形式に変換
          const convertedRooms = message.rooms.map((room) => ({
            ...room,
            players: room.players
              .map(
                (player: {
                  id?: string;
                  playerId?: string;
                  name?: string;
                  playerName?: string;
                }) => ({
                  playerId: player.id || player.playerId || "",
                  playerName: player.name || player.playerName || "",
                })
              )
              .filter((player) => player.playerId && player.playerName), // 有効なプレイヤーのみ
          }));

          // roomStoreを直接更新
          useRoomStore.getState().setRooms(convertedRooms);
        },

        game_started: (message) => {
          if (!mountedRef.current) {
            return;
          }

          // ゲーム状態を設定
          useGameStore.getState().setGameState(message.gameState);
          useRoomStore.getState().setGameStarted(true);
        },

        game_ended: (message) => {
          if (!mountedRef.current) {
            return;
          }

          // ゲーム状態を更新
          useGameStore.getState().setGameState(message.gameState);
        },

        game_state_updated: (message) => {
          if (!mountedRef.current) {
            return;
          }

          // ゲーム状態を更新
          useGameStore.getState().setGameState(message.gameState);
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
    } catch {
      return false;
    }
  }, [state.connection.status]);

  const createRoom = useCallback(
    (playerName?: string): void => {
      if (!clientRef.current || state.connection.status !== "connected") {
        return;
      }

      try {
        // プレイヤー名が提供された場合はストアに保存
        if (playerName) {
          usePlayerStore
            .getState()
            .setPlayerName(playerName, state.connection.clientId || undefined);
        }

        clientRef.current.createRoom(playerName);
      } catch {
        // Create room failed
      }
    },
    [state.connection.status, state.connection.clientId]
  );

  const joinRoom = useCallback(
    (roomId: string, playerName?: string): void => {
      if (!clientRef.current || state.connection.status !== "connected") {
        return;
      }

      try {
        // プレイヤー名が提供された場合はストアに保存
        if (playerName) {
          usePlayerStore
            .getState()
            .setPlayerName(playerName, state.connection.clientId || undefined);
        }

        clientRef.current.joinRoom(roomId, playerName);
      } catch {
        // Join room failed
      }
    },
    [state.connection.status, state.connection.clientId]
  );

  const startGame = useCallback(
    (roomId: string): void => {
      if (!clientRef.current || state.connection.status !== "connected") {
        return;
      }

      try {
        clientRef.current.startGame(roomId);
      } catch {
        // Start game failed
      }
    },
    [state.connection.status]
  );

  const turnEnd = useCallback(
    (roomId: string): void => {
      if (!clientRef.current || state.connection.status !== "connected") {
        return;
      }

      try {
        clientRef.current.turnEnd(roomId);
      } catch {
        // Turn end failed
      }
    },
    [state.connection.status]
  );

  const playCard = useCallback(
    (roomId: string, cardIndex: number, targetZone?: PlayZone, benchIndex?: number): void => {
      if (!clientRef.current || state.connection.status !== "connected") {
        return;
      }

      try {
        clientRef.current.playCard(roomId, cardIndex, targetZone, benchIndex);
      } catch {
        // Play card failed
      }
    },
    [state.connection.status]
  );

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
    startGame,
    turnEnd,
    playCard,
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
