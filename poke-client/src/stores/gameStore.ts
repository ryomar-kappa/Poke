import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { GameState } from "../types/game";
import type { Card } from "@poke/shared";
import { GameStateUtils } from "../types/game";
import { usePlayerStore } from "./playerStore";
import { useRoomStore } from "./roomStore";

// 固定参照の空配列
const EMPTY_CARDS: readonly Card[] = Object.freeze([]);

// === Game Store State ===
interface GameStoreState {
  // ゲーム状態のみ
  currentGameState: GameState | null;

  // アクション
  setGameState: (gameState: GameState) => void;
  clearGameState: () => void;
}

// === Game Store Implementation ===
export const useGameStore = create<GameStoreState>()(
  devtools(
    (set) => ({
      // === State ===
      currentGameState: null,

      // === Actions ===
      setGameState: (gameState: GameState) => {
        set(
          {
            currentGameState: gameState,
          },
          false,
          "setGameState"
        );
      },

      clearGameState: () => {
        set(
          {
            currentGameState: null,
          },
          false,
          "clearGameState"
        );
      },
    }),
    {
      name: "game-store",
    }
  )
);

// === ゲーム状態セレクタ ===
export const selectCurrentGameState = (state: GameStoreState) => state.currentGameState;
export const selectIsGameActive = (state: GameStoreState) => state.currentGameState?.isGameActive ?? false;

// === プレイヤー情報取得 ===
const getMyPlayerId = () => usePlayerStore.getState().getPlayerId();
const getPlayer1Id = () => useRoomStore.getState().getCurrentRoomInfo()?.players[0]?.playerId ?? null;

// === プレイヤー状態セレクタ ===
export const selectMyHands = (state: GameStoreState) => {
  const gameState = state.currentGameState;
  const myPlayerId = getMyPlayerId();
  const player1Id = getPlayer1Id();
  
  if (!gameState || !myPlayerId || !player1Id) return EMPTY_CARDS;
  
  const playerState = GameStateUtils.getMyPlayerState(gameState, myPlayerId, player1Id);
  return playerState?.hands || EMPTY_CARDS;
};

export const selectOpponentHandCount = (state: GameStoreState) => {
  const gameState = state.currentGameState;
  const myPlayerId = getMyPlayerId();
  const player1Id = getPlayer1Id();
  
  if (!gameState || !myPlayerId || !player1Id) return 0;
  
  const playerState = GameStateUtils.getOpponentPlayerState(gameState, myPlayerId, player1Id);
  return playerState?.hands.length || 0;
};

export const selectIsMyTurn = (state: GameStoreState) => {
  const gameState = state.currentGameState;
  const myPlayerId = getMyPlayerId();
  
  if (!gameState || !myPlayerId) return false;
  return GameStateUtils.isMyTurn(gameState, myPlayerId);
};

export const selectAmIPlayer1 = () => {
  const myPlayerId = getMyPlayerId();
  const player1Id = getPlayer1Id();
  
  if (!myPlayerId || !player1Id) return false;
  return GameStateUtils.isPlayer1(myPlayerId, player1Id);
};

export const selectMyBattleFieldCard = (state: GameStoreState) => {
  const gameState = state.currentGameState;
  const myPlayerId = getMyPlayerId();
  const player1Id = getPlayer1Id();
  
  if (!gameState || !myPlayerId || !player1Id) return null;
  
  const playerState = GameStateUtils.getMyPlayerState(gameState, myPlayerId, player1Id);
  return playerState?.battleField || null;
};

export const selectOpponentBattleFieldCard = (state: GameStoreState) => {
  const gameState = state.currentGameState;
  const myPlayerId = getMyPlayerId();
  const player1Id = getPlayer1Id();
  
  if (!gameState || !myPlayerId || !player1Id) return null;
  
  const playerState = GameStateUtils.getOpponentPlayerState(gameState, myPlayerId, player1Id);
  return playerState?.battleField || null;
};
