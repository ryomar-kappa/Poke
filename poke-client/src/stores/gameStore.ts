import { create } from 'zustand';

interface Card {
  name: string;
  imagePath: string;
}

interface Player {
  id: string;
  hands: Card[];
}

interface GameState {
  currentTurnPlayer: string | null;
  player: Player | null;
  opponent: Player | null;
  
  // アクション
  setCurrentTurnPlayer: (playerId: string | null) => void;
  setPlayer: (player: Player | null) => void;
  setOpponent: (opponent: Player | null) => void;
  setPlayerHands: (hands: Card[]) => void;
  setOpponentHands: (hands: Card[]) => void;
}

export const useGameStore = create<GameState>((set) => ({
  // 初期状態
  currentTurnPlayer: null,
  player: null,
  opponent: null,
  
  // セッター
  setCurrentTurnPlayer: (playerId) => set({ currentTurnPlayer: playerId }),
  setPlayer: (player) => set({ player }),
  setOpponent: (opponent) => set({ opponent }),
  setPlayerHands: (hands) => set((state) => ({ 
    player: state.player ? { ...state.player, hands } : null 
  })),
  setOpponentHands: (hands) => set((state) => ({ 
    opponent: state.opponent ? { ...state.opponent, hands } : null 
  })),
}));