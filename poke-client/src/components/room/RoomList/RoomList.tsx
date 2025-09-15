import { useState, useEffect } from 'react';
import styles from './RoomList.module.css';

interface Room {
  id: string;
  name: string;
  playerCount: number;
  maxPlayers: number;
  isActive: boolean;
  createdAt: Date;
}

interface RoomListProps {
  onRoomSelect?: (room: Room) => void;
  onCreateRoom?: () => void;
}

export default function RoomList({ onRoomSelect, onCreateRoom }: RoomListProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  // サンプルデータ（実際のAPIコールに置き換え）
  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      // サンプルルームデータ
      const sampleRooms: Room[] = [
        {
          id: '1',
          name: 'ポケモンバトル初心者部屋',
          playerCount: 3,
          maxPlayers: 4,
          isActive: true,
          createdAt: new Date('2024-01-15T10:30:00')
        },
        {
          id: '2',
          name: '上級者向け対戦',
          playerCount: 2,
          maxPlayers: 2,
          isActive: true,
          createdAt: new Date('2024-01-15T11:00:00')
        },
        {
          id: '3',
          name: 'まったり交流部屋',
          playerCount: 5,
          maxPlayers: 8,
          isActive: true,
          createdAt: new Date('2024-01-15T09:45:00')
        },
        {
          id: '4',
          name: 'トーナメント練習',
          playerCount: 1,
          maxPlayers: 4,
          isActive: false,
          createdAt: new Date('2024-01-15T08:20:00')
        }
      ];
      
      // API呼び出しのシミュレート
      setTimeout(() => {
        setRooms(sampleRooms);
        setLoading(false);
      }, 1000);
    };

    fetchRooms();
  }, []);

  const handleRoomClick = (room: Room) => {
    if (onRoomSelect) {
      onRoomSelect(room);
    }
  };

  const handleCreateRoom = () => {
    if (onCreateRoom) {
      onCreateRoom();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ja-JP', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          ルーム一覧を読み込み中...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>ルーム一覧</h2>
        <button 
          className={styles.createButton}
          onClick={handleCreateRoom}
        >
          新しいルームを作成
        </button>
      </div>
      
      <div className={styles.roomsGrid}>
        {rooms.length === 0 ? (
          <div className={styles.noRooms}>
            現在利用可能なルームがありません
          </div>
        ) : (
          rooms.map((room) => (
            <div
              key={room.id}
              className={`${styles.roomCard} ${room.isActive ? '' : styles.roomCardInactive}`}
              onClick={() => handleRoomClick(room)}
            >
              <div className={styles.roomHeader}>
                <h3 className={styles.roomName}>{room.name}</h3>
                <div className={`${styles.roomStatus} ${room.isActive ? styles.roomStatusActive : styles.roomStatusInactive}`}>
                  {room.isActive ? 'アクティブ' : '非アクティブ'}
                </div>
              </div>
              
              <div className={styles.roomInfo}>
                <div className={styles.playerCount}>
                  <span className={styles.roomInfoIcon}>👥</span>
                  {room.playerCount} / {room.maxPlayers} 人
                </div>
                <div>
                  <span className={styles.roomInfoIcon}>🕐</span>
                  {formatTime(room.createdAt)}
                </div>
              </div>
              
              <div className={styles.roomActions}>
                {room.playerCount < room.maxPlayers ? (
                  <button className={styles.joinButton}>
                    参加する
                  </button>
                ) : (
                  <button className={styles.fullButton} disabled>
                    満員
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className={styles.footer}>
        <p className={styles.roomCount}>
          {rooms.filter(room => room.isActive).length} 個のアクティブなルーム
        </p>
      </div>
    </div>
  );
}