import { useState } from "react";
import NameInput from "./components/ui/NameInput/NameInput";
import { WebSocketProvider } from "./contexts/WebSocketProvider";
import { useWebSocketConnection } from "./hooks/useWebSocketConnection";
import ConnectionStatus from "./components/ui/ConnectionStatus/ConnectionStatus";
import RealTimeRoomList from "./components/room/RealTimeRoomList/RealTimeRoomList";
import WaitingRoom from "./components/room/WaitingRoom/WaitingRoom";
import GameScreen from "./components/game/GameScreen";
import { useRoomStore } from "./stores/roomStore";
import { usePlayerStore } from "./stores/playerStore";
import styles from "./App.module.css";

// メインアプリケーションコンポーネント
function AppContent() {
  const [userName, setUserName] = useState("");

  const {
    currentRoom,
    gameStarted,
    handleCreateRoom: storeHandleCreateRoom,
    handleLeaveGame: storeHandleLeaveGame,
  } = useRoomStore();

  const {
    currentPlayer,
    setPlayerName,
    getPlayerName,
    isPlayerNameSet,
  } = usePlayerStore();

  const { connectionState, connect, createRoom, playerId } =
    useWebSocketConnection();

  // 手動接続用の状態
  const [isStarted, setIsStarted] = useState(false);

  const handleStart = async () => {
    try {
      await connect();
      setIsStarted(true);
    } catch (error) {
      console.error("Connection failed:", error);
    }
  };

  const handleNameChange = (name: string) => {
    setUserName(name);
    setPlayerName(name, playerId || undefined);
    console.log("名前が変更されました:", name);
  };

  const handleCreateRoom = () => {
    const playerName = getPlayerName() || userName;
    console.log("ルーム作成開始:", playerName);
    storeHandleCreateRoom(() => createRoom(playerName));
  };

  const handleLeaveGame = () => {
    console.log("ゲーム終了:", currentRoom, userName);
    storeHandleLeaveGame();
  };

  // 接続前の初期画面
  if (!isStarted || connectionState === 'disconnected') {
    return (
      <div className={styles.app}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <h1 className={styles.title}>🎮 Pokeクライアント</h1>
          </div>
        </header>

        <main className={styles.main}>
          <div className={styles.startScreen}>
            <h2>ゲームを始めよう！</h2>
            <button 
              className={styles.startButton}
              onClick={handleStart}
              disabled={connectionState === 'connecting'}
            >
              {connectionState === 'connecting' ? '接続中...' : '始める'}
            </button>
            {connectionState === 'error' && (
              <p className={styles.error}>接続に失敗しました。もう一度お試しください。</p>
            )}
          </div>
        </main>
      </div>
    );
  }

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
              {playerId && (
                <p className={styles.playerId}>プレイヤーID: {playerId}</p>
              )}
            </div>
          </div>

          <div className={styles.connectionStatusHeader}>
            <ConnectionStatus showDetails={true} />
          </div>
        </header>

        <main className={styles.main}>
          <WaitingRoom userName={getPlayerName() || userName} />
        </main>
      </div>
    );
  }

  // メイン画面（接続後）
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div>
            <h1 className={styles.title}>🎮 Pokeクライアント</h1>
            {(getPlayerName() || userName) && (
              <p className={styles.greeting}>こんにちは、{getPlayerName() || userName}さん！</p>
            )}
            {playerId && (
              <p className={styles.playerId}>プレイヤーID: {playerId}</p>
            )}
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
              disabled={!userName.trim() || connectionState !== "connected"}
            >
              新しいルームを作成
            </button>
          </div>

          <div className={styles.roomListWrapper}>
            {connectionState === "connected" ? (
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

export default App;
