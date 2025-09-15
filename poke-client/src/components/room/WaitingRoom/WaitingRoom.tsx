import styles from './WaitingRoom.module.css';

interface WaitingRoomProps {
  roomId: string;
  userName: string;
  onLeaveRoom: () => void;
  onStartGame?: () => void;
  isLoading?: boolean;
}

export default function WaitingRoom({ roomId, userName, onLeaveRoom, onStartGame, isLoading }: WaitingRoomProps) {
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
            {isLoading ? (
              <span className={styles.loading}>作成中...</span>
            ) : (
              roomId
            )}
          </span>
        </div>
        <div className={styles.userName}>
          <span className={styles.label}>あなたの名前:</span>
          <span className={styles.value}>{userName}</span>
        </div>
      </div>
      
      <div className={styles.status}>
        <p>
          {isLoading ? 'ルームを作成しています...' : '他のプレイヤーの参加を待っています...'}
        </p>
      </div>
      
      <div className={styles.gameControls}>
        <button 
          className={styles.startGameButton}
          onClick={onStartGame}
          disabled={isLoading}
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