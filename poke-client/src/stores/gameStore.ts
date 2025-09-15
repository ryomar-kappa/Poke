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
  
  // キャッシュ（参照の安定性のため）
  _cache: {
    myHands: Card[] | null;
    opponentHandCount: number | null;
    myPlayerState: PlayerState | null;
    opponentPlayerState: PlayerState | null;
    lastGameStateRef: GameState | null;
  };
  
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
      
      // === Cache ===
      _cache: {
        myHands: null,
        opponentHandCount: null,
        myPlayerState: null,
        opponentPlayerState: null,
        lastGameStateRef: null,
      },

      // === Actions ===
      setGameState: (gameState: GameState) => {
        set(
          {
            currentGameState: gameState,
            isGameActive: gameState.isGameActive,
            // キャッシュを無効化
            _cache: {
              myHands: null,
              opponentHandCount: null,
              myPlayerState: null,
              opponentPlayerState: null,
              lastGameStateRef: null,
            }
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
        
        console.log('getMyPlayerState called:', {
          hasCurrentGameState: !!currentGameState,
          myPlayerId,
          player1Id,
          gameState: currentGameState
        });
        
        if (!currentGameState || !myPlayerId || !player1Id) {
          console.log('Missing required data for getMyPlayerState');
          return null;
        }
        
        const result = GameStateUtils.getMyPlayerState(currentGameState, myPlayerId, player1Id);
        console.log('GameStateUtils.getMyPlayerState result:', result);
        
        return result;
      },

      getOpponentPlayerState: () => {
        const { currentGameState, myPlayerId, player1Id } = get();
        if (!currentGameState || !myPlayerId || !player1Id) return null;
        
        return GameStateUtils.getOpponentPlayerState(currentGameState, myPlayerId, player1Id);
      },

      getMyHands: () => {
        const state = get();
        
        console.log('getMyHands called:', {
          currentGameState: state.currentGameState,
          myPlayerId: state.myPlayerId,
          player1Id: state.player1Id,
          cacheValid: state._cache.lastGameStateRef === state.currentGameState,
          cachedHands: state._cache.myHands
        });
        
        // キャッシュが有効かチェック
        if (state._cache.lastGameStateRef === state.currentGameState && 
            state._cache.myHands !== null) {
          console.log('Using cached hands:', state._cache.myHands);
          return state._cache.myHands;
        }
        
        // 再計算してキャッシュに保存
        const myState = state.getMyPlayerState();
        const hands = myState?.hands || [];
        
        console.log('Recalculated hands:', {
          myState,
          hands,
          handsLength: hands.length
        });
        
        set({
          _cache: {
            ...state._cache,
            myHands: hands,
            lastGameStateRef: state.currentGameState,
          }
        });
        
        return hands;
      },

      getOpponentHandCount: () => {
        const state = get();
        
        // キャッシュが有効かチェック
        if (state._cache.lastGameStateRef === state.currentGameState && 
            state._cache.opponentHandCount !== null) {
          return state._cache.opponentHandCount;
        }
        
        // 再計算してキャッシュに保存
        const opponentState = state.getOpponentPlayerState();
        const count = opponentState?.hands.length || 0;
        
        set({
          _cache: {
            ...state._cache,
            opponentHandCount: count,
            lastGameStateRef: state.currentGameState,
          }
        });
        
        return count;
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
export const selectOpponentHandCount = (state: GameStoreState) => state.getOpponentHandCount();
export const selectIsMyTurn = (state: GameStoreState) => state.isMyTurn();
export const selectAmIPlayer1 = (state: GameStoreState) => state.amIPlayer1();