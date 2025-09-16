import React from 'react';
import type { Card } from '../../types/game';
import styles from './BattleFieldSlot.module.css';

interface BattleFieldSlotProps {
  battleFieldCard?: Card | null;
  type: 'player' | 'opponent';
}

const BattleFieldSlot: React.FC<BattleFieldSlotProps> = ({ battleFieldCard, type }) => {
  return (
    <div className={`${styles.battleFieldSlot} ${type === 'opponent' ? styles.opponent : styles.player}`}>
      <div className={styles.areaLabel}>バトル場</div>
      <div className={styles.cardSlot}>
        {battleFieldCard ? (
          <div className={styles.battleCard}>
            <img 
              src={battleFieldCard.imagePath} 
              alt={battleFieldCard.name}
              className={styles.cardImg}
            />
          </div>
        ) : (
          <div className={styles.emptySlot}>カードなし</div>
        )}
      </div>
    </div>
  );
};

export default BattleFieldSlot;