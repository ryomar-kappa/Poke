import React from 'react';
import BattleArea from './BattleArea';
import styles from './BattleField.module.css';

interface BattleFieldProps {
  type: 'player' | 'opponent';
  playerName?: string;
  handCount?: number;
}

const BattleField: React.FC<BattleFieldProps> = ({ type, playerName, handCount }) => {
  const isPlayer = type === 'player';
  
  return (
    <div className={`${styles.battleField} ${isPlayer ? styles.playerField : styles.opponentField}`}>
      <div className={styles.fieldHeader}>
        <h3 className={styles.fieldTitle}>
          {isPlayer ? `自陣 (${playerName || 'プレイヤー'})` : '相手陣'}
        </h3>
        {handCount !== undefined && (
          <div className={styles.handCountInfo}>
            手札: {handCount}枚
          </div>
        )}
      </div>
      <div className={styles.fieldContent}>
        <BattleArea type={type} />
      </div>
    </div>
  );
};

export default BattleField;