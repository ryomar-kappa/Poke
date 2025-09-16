import React from "react";
import BattleField from "./BattleField";
import HandArea from "./HandArea";
import {
  useGameStore,
  selectIsMyTurn,
  selectAmIPlayer1,
  selectMyHands,
  selectOpponentHandCount,
  selectCurrentGameState,
  selectMyBattleFieldCard,
  selectOpponentBattleFieldCard,
  selectMyBenchCards,
  selectOpponentBenchCards,
} from "../../stores/gameStore";
import { useWebSocketConnection } from "../../hooks/useWebSocketConnection";
import styles from "./GameScreen.module.css";

interface GameScreenProps {
  playerName?: string;
  roomId?: string;
  playerId?: string | null;
  onLeaveGame?: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({
  playerName,
  roomId,
  playerId,
  onLeaveGame,
}) => {
  // gameStoreから必要な値を取得
  const isMyTurn = useGameStore(selectIsMyTurn);
  const amIPlayer1 = selectAmIPlayer1();
  const myHands = useGameStore(selectMyHands);
  const opponentHandCount = useGameStore(selectOpponentHandCount);
  const gameState = useGameStore(selectCurrentGameState);
  const myBattleFieldCard = useGameStore(selectMyBattleFieldCard);
  const opponentBattleFieldCard = useGameStore(selectOpponentBattleFieldCard);
  const myBenchCards = useGameStore(selectMyBenchCards);
  const opponentBenchCards = useGameStore(selectOpponentBenchCards);

  // WebSocket接続を取得
  const { turnEnd } = useWebSocketConnection();


  // ターン終了ハンドラ
  const handleTurnEnd = () => {
    turnEnd(roomId!);
  };



  return (
    <div className={styles.gameScreen}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>ポケゲーム</h1>
          <div className={styles.playerInfo}>
            <span>プレイヤー: {playerName || "ゲスト"}</span>
            <span>ルーム: {roomId || "N/A"}</span>
            {playerId && (
              <span className={styles.playerIdInfo}>ID: {playerId}</span>
            )}
            <span className={styles.positionInfo}>
              {amIPlayer1 ? "プレイヤー1" : "プレイヤー2"}
            </span>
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
          <BattleField 
            type="opponent" 
            handCount={opponentHandCount}
            battleFieldCard={opponentBattleFieldCard}
            benchCards={opponentBenchCards}
          />

          {/* ゲーム中央エリア */}
          <div className={styles.centerArea}>
            <div className={styles.gameInfo}>
              <div className={styles.turnInfo}>
                {isMyTurn ? "あなたのターン" : "相手のターン"}
              </div>
              {gameState && (
                <div className={styles.gameStateInfo}>
                  現在のプレイヤー: {gameState.currentTurnPlayerId}
                </div>
              )}
              {isMyTurn && (
                <div className={styles.playHint}>
                  💡 手札からポケモンカードをバトル場またはベンチにドラッグ&ドロップ
                </div>
              )}
            </div>
          </div>

          {/* 自陣 */}
          <BattleField
            type="player"
            playerName={playerName}
            handCount={myHands.length}
            battleFieldCard={myBattleFieldCard}
            benchCards={myBenchCards}
          />
        </div>

        <div className={styles.gameControls}>
          <button
            className={`${styles.actionButton} ${
              !isMyTurn ? styles.disabled : ""
            }`}
            disabled={!isMyTurn}
          >
            アクション
          </button>
          <button
            className={`${styles.actionButton} ${
              !isMyTurn ? styles.disabled : ""
            }`}
            disabled={!isMyTurn}
          >
            パス
          </button>
          <button
            className={`${styles.turnEndButton} ${
              !isMyTurn ? styles.disabled : ""
            }`}
            disabled={!isMyTurn}
            onClick={handleTurnEnd}
          >
            ターン終了
          </button>
        </div>

        {/* 手札エリア */}
        <HandArea 
          playerName={playerName} 
          hands={myHands}
        />
      </main>

      <footer className={styles.footer}>
        <div className={styles.gameStatus}>
          ゲーム状態: {gameState?.isGameActive ? "ゲーム中" : "待機中"}
          {gameState && (
            <>
              <span className={styles.separator}>|</span>
              <span>自分の手札: {myHands.length}枚</span>
              <span className={styles.separator}>|</span>
              <span>相手の手札: {opponentHandCount}枚</span>
            </>
          )}
        </div>
      </footer>
    </div>
  );
};

export default GameScreen;
