import React from 'react';
import BattleArea from './BattleArea';
import styles from './BattleField.module.css';

interface BattleFieldProps {
  type: 'player' | 'opponent';
  playerName?: string;
}

const BattleField: React.FC<BattleFieldProps> = ({ type, playerName }) => {
  const isPlayer = type === 'player';
  
  return (
    <div className={`${styles.battleField} ${isPlayer ? styles.playerField : styles.opponentField}`}>
      <div className={styles.fieldHeader}>
        <h3 className={styles.fieldTitle}>
          {isPlayer ? `自陣 (${playerName || 'プレイヤー'})` : '相手陣'}
        </h3>
      </div>
      <div className={styles.fieldContent}>
        <BattleArea type={type} />
      </div>
    </div>
  );
};

export default BattleField;