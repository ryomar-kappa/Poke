import { useState, useEffect } from 'react';
import NameInput from './components/ui/NameInput/NameInput';
import RoomList from './components/room/RoomList/RoomList';
import { WebSocketProvider, useWebSocketConnection } from './contexts/WebSocketContext';
import ConnectionStatus from './components/ui/ConnectionStatus/ConnectionStatus';
import RealTimeRoomList from './components/room/RealTimeRoomList/RealTimeRoomList';
import styles from './App.module.css';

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
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>🎮 Pokeクライアント</h1>
          {userName && <p className={styles.greeting}>こんにちは、{userName}さん！</p>}
        </div>
        
        {/* WebSocket接続状態 */}
        <div className={styles.connectionStatusHeader}>
          <ConnectionStatus showDetails={true} />
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.nameSection}>
          <NameInput 
            placeholder="あなたの名前を入力してください"
            label="お名前"
            onNameChange={handleNameChange}
          />
        </div>

        <div className={styles.roomSection}>
          <div className={styles.roomControls}>
            <button 
              className={styles.toggleRoomsButton}
              onClick={toggleRoomsView}
            >
              {showRooms ? 'ルーム一覧を非表示' : 'ルーム一覧を表示'}
            </button>
            
            {showRooms && (
              <button 
                className={styles.roomTypeToggle}
                onClick={toggleRoomType}
                title={useRealTime ? 'サンプルデータに切替' : 'リアルタイムに切替'}
              >
                {useRealTime ? '🔴 リアルタイム' : '📋 サンプル'}
              </button>
            )}
          </div>

          {showRooms && (
            <div className={styles.roomListWrapper}>
              {useRealTime && connectionState === 'connected' ? (
                <RealTimeRoomList 
                  onRoomSelect={handleRoomSelect}
                  userName={userName}
                />
              ) : (
                <div>
                  {useRealTime && connectionState !== 'connected' && (
                    <div className={styles.websocketWarning}>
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
