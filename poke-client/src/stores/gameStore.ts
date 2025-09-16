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

// === ベンチ関連セレクタ ===
export const selectMyBenchCards = (state: GameStoreState) => {
  const gameState = state.currentGameState;
  const myPlayerId = getMyPlayerId();
  const player1Id = getPlayer1Id();
  
  if (!gameState || !myPlayerId || !player1Id) {
    return Array(5).fill(null);  // 5要素のnull配列
  }
  
  const playerState = GameStateUtils.getMyPlayerState(gameState, myPlayerId, player1Id);
  return playerState?.bench || Array(5).fill(null);
};

export const selectOpponentBenchCards = (state: GameStoreState) => {
  const gameState = state.currentGameState;
  const myPlayerId = getMyPlayerId();
  const player1Id = getPlayer1Id();
  
  if (!gameState || !myPlayerId || !player1Id) {
    return Array(5).fill(null);
  }
  
  const playerState = GameStateUtils.getOpponentPlayerState(gameState, myPlayerId, player1Id);
  return playerState?.bench || Array(5).fill(null);
};

export const selectAvailableBenchSlots = (state: GameStoreState) => {
  const benchCards = selectMyBenchCards(state);
  const availableSlots: number[] = [];
  
  benchCards.forEach((card, index) => {
    if (!card) {
      availableSlots.push(index);
    }
  });
  
  return availableSlots;
};

export const selectHasBenchSpace = (state: GameStoreState) => {
  const benchCards = selectMyBenchCards(state);
  return benchCards.some(slot => slot === null || slot === undefined);
};
