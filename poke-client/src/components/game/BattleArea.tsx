import React from 'react';
import type { Card } from '@poke/shared';
import BattleFieldSlot from './BattleFieldSlot';
import BenchSlot from './BenchSlot';
import styles from './BattleArea.module.css';

interface BattleAreaProps {
  type: 'player' | 'opponent';
  battleFieldCard?: Card | null;
  benchCards?: (Card | null)[];
}

const BattleArea: React.FC<BattleAreaProps> = ({ 
  type, 
  battleFieldCard, 
  benchCards = Array(5).fill(null)
}) => {
  const isOpponent = type === 'opponent';
  
  
  const battleFieldElement = (
    <BattleFieldSlot 
      battleFieldCard={battleFieldCard} 
      type={type}
    />
  );

  const benchElement = (
    <div className={styles.bench}>
      <div className={styles.areaLabel}>
        ベンチ (最大5枚)
        {type === 'player' && (
          <span className={styles.actionHint}> - 空いているスロットにドロップ</span>
        )}
      </div>
      <div className={styles.benchSlots}>
        {benchCards.map((card, index) => (
          <BenchSlot 
            key={index}
            benchIndex={index}
            benchCard={card}
            type={type}
          />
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