import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { GameState, PlayerState, Card } from '../types/game';
import { GameStateUtils } from '../types/game';

// 固定参照の空配列
const EMPTY_CARDS: Card[] = Object.freeze([]);
const EMPTY_PLAYER_STATE: PlayerState = Object.freeze({
  hands: EMPTY_CARDS,
  deck: EMPTY_CARDS,
});

// === Game Store State ===
interface GameStoreState {
  // ゲーム状態
  currentGameState: GameState | null;
  currentRoomId: string | null;
  
  // プレイヤー情報
  myPlayerId: string | null;
  player1Id: string | null;
  player2Id: string | null;
  
  // ゲーム進行状態
  isGameActive: boolean;
  

  
  // アクション
  setGameState: (gameState: GameState) => void;
  setPlayerIds: (myPlayerId: string, player1Id: string, player2Id: string) => void;
  setCurrentRoomId: (roomId: string) => void;
  setGameAll: (gameState: GameState, roomId: string, myPlayerId: string, player1Id: string, player2Id: string) => void;
  clearGameState: () => void;
}

// === Game Store Implementation ===
export const useGameStore = create<GameStoreState>()(
  devtools(
    (set, get) => ({
      // === State ===
      currentGameState: null,
      currentRoomId: null,
      myPlayerId: null,
      player1Id: null,
      player2Id: null,
      isGameActive: false,
      


      // === Actions ===
      setGameState: (gameState: GameState) => {
        set(
          {
            currentGameState: gameState,
            isGameActive: gameState.isGameActive,
          },
          false,
          'setGameState'
        );
      },

      setPlayerIds: (myPlayerId: string, player1Id: string, player2Id: string) => {
        set(
          {
            myPlayerId,
            player1Id,
            player2Id,
          },
          false,
          'setPlayerIds'
        );
      },

      setCurrentRoomId: (roomId: string) => {
        set(
          {
            currentRoomId: roomId,
          },
          false,
          'setCurrentRoomId'
        );
      },

      setGameAll: (gameState: GameState, roomId: string, myPlayerId: string, player1Id: string, player2Id: string) => {
        set(
          {
            currentGameState: gameState,
            isGameActive: gameState.isGameActive,
            currentRoomId: roomId,
            myPlayerId,
            player1Id,
            player2Id,
          },
          false,
          'setGameAll'
        );
      },

      clearGameState: () => {
        set(
          {
            currentGameState: null,
            currentRoomId: null,
            myPlayerId: null,
            player1Id: null,
            player2Id: null,
            isGameActive: false,
          },
          false,
          'clearGameState'
        );
      },


    }),
    {
      name: 'game-store',
    }
  )
);

// === Selectors ===
export const selectCurrentGameState = (state: GameStoreState) => state.currentGameState;
export const selectIsGameActive = (state: GameStoreState) => state.isGameActive;

// 生データのみを返すセレクター - 参照の安定性を保つ
export const selectMyPlayerState = (state: GameStoreState) => {
  if (!state.currentGameState || !state.myPlayerId || !state.player1Id) {
    return EMPTY_PLAYER_STATE;
  }
  
  return GameStateUtils.getMyPlayerState(state.currentGameState, state.myPlayerId, state.player1Id) || EMPTY_PLAYER_STATE;
};

export const selectOpponentPlayerState = (state: GameStoreState) => {
  if (!state.currentGameState || !state.myPlayerId || !state.player1Id) {
    return EMPTY_PLAYER_STATE;
  }
  return GameStateUtils.getOpponentPlayerState(state.currentGameState, state.myPlayerId, state.player1Id) || EMPTY_PLAYER_STATE;
};

// 固定参照の空配列を使用
export const selectMyHands = (state: GameStoreState) => {
  const myPlayerState = selectMyPlayerState(state);
  return myPlayerState.hands || EMPTY_CARDS;
};

export const selectOpponentHandCount = (state: GameStoreState) => {
  const opponentPlayerState = selectOpponentPlayerState(state);
  return opponentPlayerState.hands.length;
};

export const selectIsMyTurn = (state: GameStoreState) => {
  if (!state.currentGameState || !state.myPlayerId) return false;
  return GameStateUtils.isMyTurn(state.currentGameState, state.myPlayerId);
};

export const selectAmIPlayer1 = (state: GameStoreState) => {
  if (!state.myPlayerId || !state.player1Id) return false;
  return GameStateUtils.isPlayer1(state.myPlayerId, state.player1Id);
};