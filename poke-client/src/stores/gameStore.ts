import { create } from 'zustand';

interface GameState {
  currentTurnPlayer: string | null;
  
  // アクション
  setCurrentTurnPlayer: (playerId: string | null) => void;
}

export const useGameStore = create<GameState>((set) => ({
  // 初期状態
  currentTurnPlayer: null,
  
  // セッター
  setCurrentTurnPlayer: (playerId) => set({ currentTurnPlayer: playerId }),
}));