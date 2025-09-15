import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { GameState, PlayerState, Card } from '../types/game';
import { GameStateUtils } from '../types/game';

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
  clearGameState: () => void;
  
  // ゲッター
  getMyPlayerState: () => PlayerState | null;
  getOpponentPlayerState: () => PlayerState | null;
  getMyHands: () => Card[];
  getOpponentHandCount: () => number;
  isMyTurn: () => boolean;
  amIPlayer1: () => boolean;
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

      // === Getters ===
      getMyPlayerState: () => {
        const { currentGameState, myPlayerId, player1Id } = get();
        if (!currentGameState || !myPlayerId || !player1Id) return null;
        
        return GameStateUtils.getMyPlayerState(currentGameState, myPlayerId, player1Id);
      },

      getOpponentPlayerState: () => {
        const { currentGameState, myPlayerId, player1Id } = get();
        if (!currentGameState || !myPlayerId || !player1Id) return null;
        
        return GameStateUtils.getOpponentPlayerState(currentGameState, myPlayerId, player1Id);
      },

      getMyHands: () => {
        const myState = get().getMyPlayerState();
        return myState?.hands || [];
      },

      getOpponentHandCount: () => {
        const opponentState = get().getOpponentPlayerState();
        return opponentState?.hands.length || 0;
      },

      isMyTurn: () => {
        const { currentGameState, myPlayerId } = get();
        if (!currentGameState || !myPlayerId) return false;
        
        return GameStateUtils.isMyTurn(currentGameState, myPlayerId);
      },

      amIPlayer1: () => {
        const { myPlayerId, player1Id } = get();
        if (!myPlayerId || !player1Id) return false;
        
        return GameStateUtils.isPlayer1(myPlayerId, player1Id);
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
export const selectMyPlayerState = (state: GameStoreState) => state.getMyPlayerState();
export const selectOpponentPlayerState = (state: GameStoreState) => state.getOpponentPlayerState();
export const selectMyHands = (state: GameStoreState) => state.getMyHands();
export const selectIsMyTurn = (state: GameStoreState) => state.isMyTurn();
export const selectAmIPlayer1 = (state: GameStoreState) => state.amIPlayer1();