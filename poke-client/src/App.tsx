import { useState, useEffect } from 'react';
import NameInput from './components/ui/NameInput/NameInput';
import { WebSocketProvider } from './contexts/WebSocketProvider';
import { useWebSocketConnection } from './hooks/useWebSocketConnection';
import ConnectionStatus from './components/ui/ConnectionStatus/ConnectionStatus';
import RealTimeRoomList from './components/room/RealTimeRoomList/RealTimeRoomList';
import styles from './App.module.css';

// メインアプリケーションコンポーネント
function AppContent() {
  const [userName, setUserName] = useState('');
  const [showRooms, setShowRooms] = useState(false);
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


  const toggleRoomsView = () => {
    setShowRooms(!showRooms);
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
          </div>

          {showRooms && (
            <div className={styles.roomListWrapper}>
              {connectionState === 'connected' ? (
                <RealTimeRoomList />
              ) : (
                <div className={styles.websocketWarning}>
                  ⚠️ リアルタイム機能を使用するにはWebSocket接続が必要です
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
