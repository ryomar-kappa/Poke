import React from 'react';
import styles from './GameScreen.module.css';

interface GameScreenProps {
  playerName?: string;
  roomId?: string;
  onLeaveGame?: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ playerName, roomId, onLeaveGame }) => {
  return (
    <div className={styles.gameScreen}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>ポケゲーム</h1>
          <div className={styles.playerInfo}>
            <span>プレイヤー: {playerName || 'ゲスト'}</span>
            <span>ルーム: {roomId || 'N/A'}</span>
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
          <div className={styles.placeholder}>
            ゲーム画面
            <br />
            準備中...
          </div>
        </div>

        <div className={styles.gameControls}>
          <button className={styles.actionButton}>
            アクション
          </button>
          <button className={styles.actionButton}>
            パス
          </button>
        </div>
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