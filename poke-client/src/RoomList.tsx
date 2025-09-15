import { useState, useEffect } from 'react';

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
      <div className="room-list-container">
        <div className="loading">
          ルーム一覧を読み込み中...
        </div>
      </div>
    );
  }

  return (
    <div className="room-list-container">
      <div className="room-list-header">
        <h2>ルーム一覧</h2>
        <button 
          className="create-room-button"
          onClick={handleCreateRoom}
        >
          新しいルームを作成
        </button>
      </div>
      
      <div className="rooms-grid">
        {rooms.length === 0 ? (
          <div className="no-rooms">
            現在利用可能なルームがありません
          </div>
        ) : (
          rooms.map((room) => (
            <div
              key={room.id}
              className={`room-card ${room.isActive ? 'active' : 'inactive'}`}
              onClick={() => handleRoomClick(room)}
            >
              <div className="room-header">
                <h3 className="room-name">{room.name}</h3>
                <div className={`room-status ${room.isActive ? 'active' : 'inactive'}`}>
                  {room.isActive ? 'アクティブ' : '非アクティブ'}
                </div>
              </div>
              
              <div className="room-info">
                <div className="player-count">
                  <span className="icon">👥</span>
                  {room.playerCount} / {room.maxPlayers} 人
                </div>
                <div className="created-time">
                  <span className="icon">🕐</span>
                  {formatTime(room.createdAt)}
                </div>
              </div>
              
              <div className="room-actions">
                {room.playerCount < room.maxPlayers ? (
                  <button className="join-button">
                    参加する
                  </button>
                ) : (
                  <button className="full-button" disabled>
                    満員
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="room-list-footer">
        <p className="room-count">
          {rooms.filter(room => room.isActive).length} 個のアクティブなルーム
        </p>
      </div>
    </div>
  );
}