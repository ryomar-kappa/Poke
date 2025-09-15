import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Player } from '../types/websocket';

// === Player Store State ===
interface PlayerState {
  // 現在のプレイヤー情報
  currentPlayer: Player | null;
  
  // プレイヤー設定状態
  isPlayerNameSet: boolean;
  
  // アクション
  setCurrentPlayer: (player: Player) => void;
  setPlayerName: (playerName: string, playerId?: string) => void;
  clearCurrentPlayer: () => void;
  updatePlayerId: (playerId: string) => void;
  
  // ゲッター
  getCurrentPlayer: () => Player | null;
  getPlayerName: () => string | null;
  getPlayerId: () => string | null;
}

// === Player Store Implementation ===
export const usePlayerStore = create<PlayerState>()(
  devtools(
    (set, get) => ({
      // === State ===
      currentPlayer: null,
      isPlayerNameSet: false,

      // === Actions ===
      setCurrentPlayer: (player: Player) => {
        set(
          {
            currentPlayer: player,
            isPlayerNameSet: true,
          },
          false,
          'setCurrentPlayer'
        );
      },

      setPlayerName: (playerName: string, playerId?: string) => {
        const currentPlayer = get().currentPlayer;
        const newPlayer: Player = {
          playerId: playerId || currentPlayer?.playerId || '',
          playerName,
        };

        set(
          {
            currentPlayer: newPlayer,
            isPlayerNameSet: true,
          },
          false,
          'setPlayerName'
        );
      },

      clearCurrentPlayer: () => {
        set(
          {
            currentPlayer: null,
            isPlayerNameSet: false,
          },
          false,
          'clearCurrentPlayer'
        );
      },

      updatePlayerId: (playerId: string) => {
        const currentPlayer = get().currentPlayer;
        if (currentPlayer) {
          set(
            {
              currentPlayer: {
                ...currentPlayer,
                playerId,
              },
            },
            false,
            'updatePlayerId'
          );
        }
      },

      // === Getters ===
      getCurrentPlayer: () => {
        return get().currentPlayer;
      },

      getPlayerName: () => {
        return get().currentPlayer?.playerName || null;
      },

      getPlayerId: () => {
        return get().currentPlayer?.playerId || null;
      },
    }),
    {
      name: 'player-store',
    }
  )
);

// === Selectors ===
export const selectCurrentPlayer = (state: PlayerState) => state.currentPlayer;
export const selectPlayerName = (state: PlayerState) => state.currentPlayer?.playerName || null;
export const selectPlayerId = (state: PlayerState) => state.currentPlayer?.playerId || null;
export const selectIsPlayerNameSet = (state: PlayerState) => state.isPlayerNameSet;