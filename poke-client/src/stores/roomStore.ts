import { create } from 'zustand';
import type { Room } from '../types/websocket';

interface RoomState {
  currentRoom: string | null;
  roomLoading: boolean;
  gameStarted: boolean;
  rooms: Room[];
  
  // アクション
  setCurrentRoom: (room: string | null) => void;
  setRoomLoading: (loading: boolean) => void;
  setGameStarted: (started: boolean) => void;
  setRooms: (rooms: Room[]) => void;
  
  // 計算されたプロパティ
  getCurrentRoomInfo: () => Room | null;
  
  // ハンドラー（既存ロジックをそのまま移行）
  handleCreateRoom: (createRoomFn: () => void) => void;
  handleLeaveRoom: () => void;
  handleStartGame: (startGameFn: () => void) => void;
  handleLeaveGame: () => void;
  
  // WebSocketイベントハンドラー（WebSocketProviderから直接呼び出される）
  handleRoomCreated: (roomId: string) => void;
  handleRoomJoined: (roomId: string) => void;
}

export const useRoomStore = create<RoomState>((set, get) => ({
  // 初期状態
  currentRoom: null,
  roomLoading: false,
  gameStarted: false,
  rooms: [],
  
  // 基本セッター
  setCurrentRoom: (room) => set({ currentRoom: room }),
  setRoomLoading: (loading) => set({ roomLoading: loading }),
  setGameStarted: (started) => set({ gameStarted: started }),
  setRooms: (rooms: Room[]) => set({ rooms: rooms }),
  
  // 計算されたプロパティ
  getCurrentRoomInfo: () => {
    const state = get();
    if (!state.currentRoom) return null;
    return state.rooms.find(room => room.id === state.currentRoom) || null;
  },
  
  // ハンドラー（既存ロジックをそのまま移行）
  handleCreateRoom: (createRoomFn) => {
    set({ roomLoading: true, currentRoom: 'loading' });
    createRoomFn();
  },
  
  handleLeaveRoom: () => {
    set({ 
      currentRoom: null, 
      roomLoading: false, 
      gameStarted: false 
    });
  },
  
  handleStartGame: (startGameFn: () => void) => {
    // サーバーにゲーム開始を送信するが、gameStartedは変更しない
    startGameFn();
  },
  
  handleLeaveGame: () => {
    set({ gameStarted: false });
  },
  
  // WebSocketイベントハンドラー
  handleRoomCreated: (roomId: string) => {
    set({ 
      currentRoom: roomId, 
      roomLoading: false 
    });
  },
  
  handleRoomJoined: (roomId: string) => {
    set({ 
      currentRoom: roomId, 
      roomLoading: false 
    });
  },
}));