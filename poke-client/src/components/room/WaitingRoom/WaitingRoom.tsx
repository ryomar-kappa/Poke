import styles from './WaitingRoom.module.css';
import { useRoomStore } from '../../../stores/roomStore';
import { useWebSocketConnection } from '../../../hooks/useWebSocketConnection';

interface WaitingRoomProps {
  userName: string;
}

export default function WaitingRoom({ userName }: WaitingRoomProps) {
  const { 
    currentRoom, 
    roomLoading, 
    handleStartGame, 
    handleLeaveRoom,
    getCurrentRoomInfo
  } = useRoomStore();
  
  const { startGame } = useWebSocketConnection();

  const currentRoomInfo = getCurrentRoomInfo();
  


  const onStartGame = () => {
    if (currentRoom) {
      handleStartGame(() => {
        startGame(currentRoom);
      });
    }
  };

  const onLeaveRoom = () => {
    handleLeaveRoom();
  };

  return (
    <div className={styles.waitingRoom}>
      <div className={styles.header}>
        <h2 className={styles.title}>ルーム待機中</h2>
        <button 
          className={styles.leaveButton}
          onClick={onLeaveRoom}
        >
          ルームを退出
        </button>
      </div>
      
      <div className={styles.roomInfo}>
        <div className={styles.roomId}>
          <span className={styles.label}>ルームID:</span>
          <span className={styles.value}>
            {roomLoading ? (
              <span className={styles.loading}>作成中...</span>
            ) : (
              currentRoom
            )}
          </span>
        </div>
        <div className={styles.userName}>
          <span className={styles.label}>あなたの名前:</span>
          <span className={styles.value}>{userName}</span>
        </div>
        {currentRoomInfo && (
          <div className={styles.memberCount}>
            <span className={styles.label}>参加者数:</span>
            <span className={styles.value}>{currentRoomInfo.memberCount}人</span>
          </div>
        )}
      </div>

      {/* プレイヤーリストセクション */}
      {currentRoomInfo && currentRoomInfo.players && currentRoomInfo.players.length > 0 && (
        <div className={styles.playersSection}>
          <h3 className={styles.playersTitle}>参加プレイヤー</h3>
          <div className={styles.playersList}>
            {currentRoomInfo.players
              .filter(player => player && player.playerId && player.playerName)
              .map((player, index) => (
              <div key={player.playerId} className={styles.playerCard}>
                <div className={styles.playerAvatar}>
                  {index + 1}
                </div>
                <div className={styles.playerInfo}>
                  <div className={styles.playerName}>{player.playerName}</div>
                  <div className={styles.playerId}>ID: {player.playerId}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className={styles.status}>
        <p>
          {roomLoading ? 'ルームを作成しています...' : '他のプレイヤーの参加を待っています...'}
        </p>
      </div>
      
      <div className={styles.gameControls}>
        <button 
          className={styles.startGameButton}
          onClick={onStartGame}
          disabled={roomLoading}
        >
          🎮 ゲーム開始
        </button>
      </div>
      
      <div className={styles.placeholder}>
        <p>ゲーム機能は今後実装予定です</p>
      </div>
    </div>
  );
}