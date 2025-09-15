import { useWebSocketConnection } from '../../../hooks/useWebSocketConnection';
import { useRoomStore } from '../../../stores/roomStore';
import { usePlayerStore } from '../../../stores/playerStore';
import styles from './RealTimeRoomList.module.css';


export default function RealTimeRoomList() {
  const { isConnected, joinRoom } = useWebSocketConnection();
  const { rooms } = useRoomStore();
  const { getPlayerName } = usePlayerStore();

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
      
      <div className={styles.roomListContainer}>
        {rooms.length === 0 ? (
          <div className={styles.emptyState}>
            <p>現在、利用可能なルームはありません</p>
            <p>新しいルームを作成してゲームを始めましょう！</p>
          </div>
        ) : (
          <div className={styles.roomGrid}>
            {rooms.map((room) => (
              <div key={room.id} className={styles.roomCard}>
                <div className={styles.roomInfo}>
                  <div className={styles.roomId}>ルーム: {room.id}</div>
                  <div className={styles.memberCount}>
                    参加者: {room.memberCount}人
                  </div>
                  {room.players && room.players.length > 0 && (
                    <div className={styles.playersList}>
                      <div className={styles.playersTitle}>プレイヤー:</div>
                      <ul className={styles.players}>
                        {room.players.map((player) => (
                          <li key={player.playerId} className={styles.player}>
                            {player.playerName}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <button 
                  className={styles.joinButton}
                  onClick={() => {
                    const currentPlayerName = getPlayerName();
                    const playerName = currentPlayerName || prompt('プレイヤー名を入力してください:');
                    if (playerName) {
                      joinRoom(room.id, playerName);
                    }
                  }}
                >
                  参加する
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}