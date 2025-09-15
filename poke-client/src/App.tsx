import { useState } from 'react';
import NameInput from './NameInput';
import RoomList from './RoomList';
import './App.css';
import './RoomList.css';

function App() {
  const [userName, setUserName] = useState('');
  const [showRooms, setShowRooms] = useState(false);

  const handleNameChange = (name: string) => {
    setUserName(name);
    console.log('名前が変更されました:', name);
  };

  const handleCreateRoom = () => {
    if (!userName.trim()) {
      alert('まず名前を入力してください');
      return;
    }
    console.log('新しいルームを作成:', userName);
    // ここでルーム作成のロジックを実装
  };

  const handleRoomSelect = (room: any) => {
    if (!userName.trim()) {
      alert('まず名前を入力してください');
      return;
    }
    console.log('ルームを選択:', room, 'ユーザー:', userName);
    // ここでルーム参加のロジックを実装
  };

  const toggleRoomsView = () => {
    setShowRooms(!showRooms);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Pokeクライアント</h1>
        {userName && <p>こんにちは、{userName}さん！</p>}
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
              className="create-room-main-button"
              onClick={handleCreateRoom}
              disabled={!userName.trim()}
            >
              新しいルームを作成
            </button>
            
            <button 
              className="toggle-rooms-button"
              onClick={toggleRoomsView}
            >
              {showRooms ? 'ルーム一覧を非表示' : 'ルーム一覧を表示'}
            </button>
          </div>

          {showRooms && (
            <RoomList 
              onRoomSelect={handleRoomSelect}
              onCreateRoom={handleCreateRoom}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App
