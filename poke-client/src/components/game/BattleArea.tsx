import React from 'react';
import type { Card } from '../../types/game';
import BattleFieldSlot from './BattleFieldSlot';
import styles from './BattleArea.module.css';

interface BattleAreaProps {
  type: 'player' | 'opponent';
  battleFieldCard?: Card | null;
}

const BattleArea: React.FC<BattleAreaProps> = ({ type, battleFieldCard }) => {
  const isOpponent = type === 'opponent';
  
  const battleFieldElement = (
    <BattleFieldSlot battleFieldCard={battleFieldCard} type={type} />
  );

  const benchElement = (
    <div className={styles.bench}>
      <div className={styles.areaLabel}>ベンチ</div>
      <div className={styles.benchSlots}>
        {[...Array(5)].map((_, index) => (
          <div key={index} className={styles.cardSlot}>
            {/* ベンチのポケモン */}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`${styles.battleArea} ${isOpponent ? styles.opponentLayout : styles.playerLayout}`}>
      {isOpponent ? (
        <>
          {benchElement}
          {battleFieldElement}
        </>
      ) : (
        <>
          {battleFieldElement}
          {benchElement}
        </>
      )}
    </div>
  );
};

export default BattleArea;