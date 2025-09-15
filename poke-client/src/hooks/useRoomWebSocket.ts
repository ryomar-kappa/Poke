import { useEffect } from 'react';
import { useWebSocketConnection } from './useWebSocketConnection';
import { useRoomStore } from '../stores/roomStore';

/**
 * WebSocketのroom関連イベントとroomStoreを連携するカスタムフック
 * App.tsxからWebSocketコールバック処理を分離するために作成
 */
export function useRoomWebSocket() {
  const { setRoomCreatedCallback, setRoomJoinedCallback, rooms } = useWebSocketConnection();
  const { handleRoomCreated, handleRoomJoined, setRooms } = useRoomStore();

  // room_createdイベントのコールバック設定
  useEffect(() => {
    setRoomCreatedCallback((roomId: string) => {
      console.log('ルーム作成完了:', roomId);
      handleRoomCreated(roomId);
    });
  }, [setRoomCreatedCallback, handleRoomCreated]);

  // room_joinedイベントのコールバック設定
  useEffect(() => {
    setRoomJoinedCallback((roomId: string) => {
      console.log('ルーム参加完了:', roomId);
      handleRoomJoined(roomId);
    });
  }, [setRoomJoinedCallback, handleRoomJoined]);

  // rooms_updateイベント処理（WebSocketProviderから自動更新されるrooms配列を監視）
  useEffect(() => {
    setRooms(rooms);
  }, [rooms, setRooms]);
}