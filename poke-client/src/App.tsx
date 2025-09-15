import { useState, useEffect } from 'react';
import NameInput from './components/ui/NameInput/NameInput';
import { WebSocketProvider } from './contexts/WebSocketProvider';
import { useWebSocketConnection } from './hooks/useWebSocketConnection';
import ConnectionStatus from './components/ui/ConnectionStatus/ConnectionStatus';
import RealTimeRoomList from './components/room/RealTimeRoomList/RealTimeRoomList';
import WaitingRoom from './components/room/WaitingRoom/WaitingRoom';
import GameScreen from './components/game/GameScreen';
import { useRoomStore } from './stores/roomStore';
import { useRoomWebSocket } from './hooks/useRoomWebSocket';
import styles from './App.module.css';

// メインアプリケーションコンポーネント
function AppContent() {
  const [userName, setUserName] = useState('');
  
  // roomStore使用（既存stateを削除）
  const {
    currentRoom,
    gameStarted,
    handleCreateRoom: storeHandleCreateRoom,
    handleLeaveGame: storeHandleLeaveGame
  } = useRoomStore();
  
  // WebSocketコールバック処理を専用フックに移行
  useRoomWebSocket();
  
  const { connectionState, connect, createRoom, playerId } = useWebSocketConnection();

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

  const handleCreateRoom = () => {
    console.log('ルーム作成開始:', userName);
    storeHandleCreateRoom(createRoom);
  };



  const handleLeaveGame = () => {
    console.log('ゲーム終了:', currentRoom, userName);
    storeHandleLeaveGame();
  };


  // ゲーム開始後はゲーム画面を表示
  if (gameStarted && currentRoom) {
    return (
      <GameScreen 
        playerName={userName}
        roomId={currentRoom}
        playerId={playerId}
        onLeaveGame={handleLeaveGame}
      />
    );
  }

  // ルーム内にいる場合は待機画面を表示
  if (currentRoom) {
    return (
      <div className={styles.app}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <div>
              <h1 className={styles.title}>🎮 Pokeクライアント</h1>
              {playerId && <p className={styles.playerId}>プレイヤーID: {playerId}</p>}
            </div>
          </div>
          
          <div className={styles.connectionStatusHeader}>
            <ConnectionStatus showDetails={true} />
          </div>
        </header>

        <main className={styles.main}>
          <WaitingRoom userName={userName} />
        </main>
      </div>
    );
  }

  // メイン画面
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div>
            <h1 className={styles.title}>🎮 Pokeクライアント</h1>
            {userName && <p className={styles.greeting}>こんにちは、{userName}さん！</p>}
            {playerId && <p className={styles.playerId}>プレイヤーID: {playerId}</p>}
          </div>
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
              className={styles.createRoomButton}
              onClick={handleCreateRoom}
              disabled={!userName.trim() || connectionState !== 'connected'}
            >
              新しいルームを作成
            </button>
          </div>
          
          <div className={styles.roomListWrapper}>
            {connectionState === 'connected' ? (
              <RealTimeRoomList />
            ) : (
              <div className={styles.websocketWarning}>
                ⚠️ リアルタイム機能を使用するにはWebSocket接続が必要です
              </div>
            )}
          </div>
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
