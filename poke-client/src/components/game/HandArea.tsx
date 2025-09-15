import React from 'react';
import type { Card } from '../../types/game';
import styles from './HandArea.module.css';

interface HandAreaProps {
  hands?: Card[];
  playerName?: string;
}

const HandArea: React.FC<HandAreaProps> = ({ hands = [], playerName }) => {
  return (
    <div className={styles.handArea}>
      <div className={styles.handHeader}>
        <h3 className={styles.handTitle}>
          {playerName || 'プレイヤー'}の手札 ({hands.length}枚)
        </h3>
      </div>
      
      <div className={styles.handCards}>
        {hands.length === 0 ? (
          <div className={styles.emptyHand}>
            手札がありません
          </div>
        ) : (
          hands.map((card, index) => (
            <div 
              key={`${card.name}-${index}`}
              className={styles.card}
              onClick={() => console.log('Card clicked:', card.name)}
            >
              <div className={styles.cardHeader}>
                <span className={styles.cardName}>{card.name}</span>
              </div>
              <div className={styles.cardImage}>
                {card.imagePath ? (
                  <img 
                    src={card.imagePath} 
                    alt={card.name}
                    className={styles.cardImg}
                  />
                ) : (
                  <div className={styles.placeholderImage}>
                    {card.name}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HandArea;