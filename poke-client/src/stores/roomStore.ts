import { create } from 'zustand';

interface RoomState {
  currentRoom: string | null;
  roomLoading: boolean;
  gameStarted: boolean;
  
  // アクション
  setCurrentRoom: (room: string | null) => void;
  setRoomLoading: (loading: boolean) => void;
  setGameStarted: (started: boolean) => void;
  
  // ハンドラー（既存ロジックをそのまま移行）
  handleCreateRoom: (createRoomFn: () => void) => void;
  handleLeaveRoom: () => void;
  handleStartGame: () => void;
  handleLeaveGame: () => void;
  
  // WebSocketイベントハンドラー
  handleRoomCreated: (roomId: string) => void;
  handleRoomJoined: (roomId: string) => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  // 初期状態
  currentRoom: null,
  roomLoading: false,
  gameStarted: false,
  
  // 基本セッター
  setCurrentRoom: (room) => set({ currentRoom: room }),
  setRoomLoading: (loading) => set({ roomLoading: loading }),
  setGameStarted: (started) => set({ gameStarted: started }),
  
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
  
  handleStartGame: () => {
    set({ gameStarted: true });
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