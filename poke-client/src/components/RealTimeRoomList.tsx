import React from 'react';
import { useWebSocketConnection } from '../contexts/WebSocketContext';

interface RealTimeRoomListProps {
  onRoomSelect?: (room: any) => void;
  userName: string;
}

export default function RealTimeRoomList({ onRoomSelect, userName }: RealTimeRoomListProps) {
  const { isConnected } = useWebSocketConnection();

  if (!isConnected) {
    return (
      <div className="realtime-room-list">
        <div className="connection-warning">
          WebSocket接続が必要です
        </div>
      </div>
    );
  }

  return (
    <div className="realtime-room-list">
      <div className="room-list-header">
        <h3>リアルタイムルーム一覧</h3>
        <div className="status">🔴 LIVE</div>
      </div>
      
      <div className="placeholder">
        <p>リアルタイム機能は今後実装予定です</p>
        <p>現在は基本的なWebSocket接続のみ対応</p>
      </div>

      <style jsx>{`
        .realtime-room-list {
          padding: 20px;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          background: white;
        }

        .connection-warning {
          text-align: center;
          padding: 20px;
          color: #f44336;
          background-color: #ffeaa7;
          border-radius: 4px;
        }

        .room-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 1px solid #e0e0e0;
        }

        .room-list-header h3 {
          margin: 0;
          color: #333;
        }

        .status {
          font-size: 12px;
          font-weight: 600;
          color: #f44336;
        }

        .placeholder {
          text-align: center;
          padding: 40px 20px;
          color: #666;
        }

        .placeholder p {
          margin: 8px 0;
        }
      `}</style>
    </div>
  );
}