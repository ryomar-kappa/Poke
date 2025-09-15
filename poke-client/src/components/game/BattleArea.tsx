import React from 'react';
import styles from './BattleArea.module.css';

interface BattleAreaProps {
  type: 'player' | 'opponent';
}

const BattleArea: React.FC<BattleAreaProps> = ({ type }) => {
  const isOpponent = type === 'opponent';
  
  const battleFieldElement = (
    <div className={styles.battleField}>
      <div className={styles.areaLabel}>バトル場</div>
      <div className={styles.cardSlot}>
        {/* バトル中のポケモン */}
      </div>
    </div>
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