import React from 'react';
import BattleField from './BattleField';
import HandArea from './HandArea';
import styles from './GameScreen.module.css';

interface GameScreenProps {
  playerName?: string;
  roomId?: string;
  playerId?: string | null;
  onLeaveGame?: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ playerName, roomId, playerId, onLeaveGame }) => {
  return (
    <div className={styles.gameScreen}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>ポケゲーム</h1>
          <div className={styles.playerInfo}>
            <span>プレイヤー: {playerName || 'ゲスト'}</span>
            <span>ルーム: {roomId || 'N/A'}</span>
            {playerId && <span className={styles.playerIdInfo}>ID: {playerId}</span>}
          </div>
        </div>
        {onLeaveGame && (
          <button className={styles.leaveButton} onClick={onLeaveGame}>
            ゲーム終了
          </button>
        )}
      </header>

      <main className={styles.gameArea}>
        <div className={styles.gameBoard}>
          {/* 相手陣 */}
          <BattleField type="opponent" />

          {/* ゲーム中央エリア */}
          <div className={styles.centerArea}>
            <div className={styles.gameInfo}>
              ターン情報・その他
            </div>
          </div>

          {/* 自陣 */}
          <BattleField type="player" playerName={playerName} />
        </div>

        <div className={styles.gameControls}>
          <button className={styles.actionButton}>
            アクション
          </button>
          <button className={styles.actionButton}>
            パス
          </button>
        </div>

        {/* 手札エリア */}
        <HandArea playerName={playerName} />
      </main>

      <footer className={styles.footer}>
        <div className={styles.gameStatus}>
          ゲーム状態: 待機中
        </div>
      </footer>
    </div>
  );
};

export default GameScreen;