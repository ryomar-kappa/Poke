import React from 'react';
import { useWebSocketConnection } from '../../../contexts/WebSocketContext';
import styles from './RealTimeRoomList.module.css';

interface RealTimeRoomListProps {
  onRoomSelect?: (room: any) => void;
  userName: string;
}

export default function RealTimeRoomList({ onRoomSelect, userName }: RealTimeRoomListProps) {
  const { isConnected } = useWebSocketConnection();

  if (!isConnected) {
    return (
      <div className={styles.realtimeRoomList}>
        <div className={styles.connectionWarning}>
          WebSocket接続が必要です
        </div>
      </div>
    );
  }

  return (
    <div className={styles.realtimeRoomList}>
      <div className={styles.header}>
        <h3 className={styles.title}>リアルタイムルーム一覧</h3>
        <div className={styles.status}>🔴 LIVE</div>
      </div>
      
      <div className={styles.placeholder}>
        <p>リアルタイム機能は今後実装予定です</p>
        <p>現在は基本的なWebSocket接続のみ対応</p>
      </div>
    </div>
  );
}