import { useState, useEffect } from 'react';
import NameInput from './NameInput';
import RoomList from './RoomList';
import { WebSocketProvider, useWebSocketConnection } from './contexts/WebSocketContext';
import ConnectionStatus from './components/ConnectionStatus';
import RealTimeRoomList from './components/RealTimeRoomList';
import './App.css';
import './RoomList.css';

// メインアプリケーションコンポーネント
function AppContent() {
  const [userName, setUserName] = useState('');
  const [showRooms, setShowRooms] = useState(false);
  const [useRealTime, setUseRealTime] = useState(true);
  const { connectionState, connect } = useWebSocketConnection();

  // アプリ起動時に自動接続
  useEffect(() => {
    const autoConnect = async () => {
      try {
        await connect();
      } catch (error) {
        console.error('Auto-connection failed:', error);
      }
    };

    autoConnect();
  }, [connect]);

  const handleNameChange = (name: string) => {
    setUserName(name);
    console.log('名前が変更されました:', name);
  };

  const handleRoomSelect = (room: any) => {
    if (!userName.trim()) {
      alert('まず名前を入力してください');
      return;
    }
    console.log('ルームを選択:', room, 'ユーザー:', userName);
  };

  const toggleRoomsView = () => {
    setShowRooms(!showRooms);
  };

  const toggleRoomType = () => {
    setUseRealTime(!useRealTime);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🎮 Pokeクライアント</h1>
          {userName && <p>こんにちは、{userName}さん！</p>}
        </div>
        
        {/* WebSocket接続状態 */}
        <div className="connection-status-header">
          <ConnectionStatus showDetails={true} />
        </div>
      </header>

      <main className="app-main">
        <div className="name-section">
          <NameInput 
            placeholder="あなたの名前を入力してください"
            label="お名前"
            onNameChange={handleNameChange}
          />
        </div>

        <div className="room-section">
          <div className="room-controls">
            <button 
              className="toggle-rooms-button"
              onClick={toggleRoomsView}
            >
              {showRooms ? 'ルーム一覧を非表示' : 'ルーム一覧を表示'}
            </button>
            
            {showRooms && (
              <button 
                className="room-type-toggle"
                onClick={toggleRoomType}
                title={useRealTime ? 'サンプルデータに切替' : 'リアルタイムに切替'}
              >
                {useRealTime ? '🔴 リアルタイム' : '📋 サンプル'}
              </button>
            )}
          </div>

          {showRooms && (
            <div className="room-list-wrapper">
              {useRealTime && connectionState === 'connected' ? (
                <RealTimeRoomList 
                  onRoomSelect={handleRoomSelect}
                  userName={userName}
                />
              ) : (
                <div>
                  {useRealTime && connectionState !== 'connected' && (
                    <div className="websocket-warning">
                      ⚠️ リアルタイム機能を使用するにはWebSocket接続が必要です
                    </div>
                  )}
                  <RoomList 
                    onRoomSelect={handleRoomSelect}
                    onCreateRoom={() => console.log('Create room:', userName)}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <style jsx>{`
        .app {
          min-height: 100vh;
          background-color: #f8fafc;
        }

        .app-header {
          background-color: white;
          border-bottom: 1px solid #e2e8f0;
          padding: 16px 24px;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1200px;
          margin: 0 auto;
        }

        .header-content h1 {
          margin: 0;
          color: #1e293b;
          font-size: 24px;
          font-weight: 700;
        }

        .header-content p {
          margin: 0;
          color: #64748b;
          font-size: 16px;
        }

        .connection-status-header {
          max-width: 1200px;
          margin: 16px auto 0;
        }

        .app-main {
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px;
        }

        .name-section {
          background-color: white;
          border-radius: 8px;
          padding: 24px;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
          margin-bottom: 24px;
        }

        .room-section {
          background-color: white;
          border-radius: 8px;
          padding: 24px;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }

        .room-controls {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .toggle-rooms-button,
        .room-type-toggle {
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .toggle-rooms-button {
          background-color: #3b82f6;
          color: white;
        }

        .toggle-rooms-button:hover {
          background-color: #2563eb;
        }

        .room-type-toggle {
          background-color: #f1f5f9;
          color: #475569;
          border: 1px solid #cbd5e1;
        }

        .room-type-toggle:hover {
          background-color: #e2e8f0;
        }

        .room-list-wrapper {
          margin-top: 20px;
        }

        .websocket-warning {
          background-color: #fef3c7;
          border: 1px solid #f59e0b;
          border-radius: 6px;
          padding: 12px;
          margin-bottom: 16px;
          color: #92400e;
          text-align: center;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}

// WebSocketプロバイダーでラップしたメインアプリ
function App() {
  return (
    <WebSocketProvider url="ws://localhost:8080">
      <AppContent />
    </WebSocketProvider>
  );
}

export default App
