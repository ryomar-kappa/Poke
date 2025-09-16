import React from 'react';
import type { Card } from '@poke/shared';
import BattleArea from './BattleArea';
import styles from './BattleField.module.css';

interface BattleFieldProps {
  type: 'player' | 'opponent';
  playerName?: string;
  handCount?: number;
  battleFieldCard?: Card | null;
  benchCards?: (Card | null)[];
}

const BattleField: React.FC<BattleFieldProps> = ({ 
  type, 
  playerName, 
  handCount, 
  battleFieldCard, 
  benchCards
}) => {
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
        <BattleArea 
          type={type} 
          battleFieldCard={battleFieldCard}
          benchCards={benchCards}
        />
      </div>
    </div>
  );
};

export default BattleField;