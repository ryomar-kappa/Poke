import React from 'react';
import type { Card } from '../../types/game';
import styles from './HandArea.module.css';

interface HandAreaProps {
  hands?: readonly Card[];
  playerName?: string;
  onCardPlay?: (cardIndex: number) => void;
}

const HandArea: React.FC<HandAreaProps> = ({ hands = [], playerName, onCardPlay }) => {
  const handleCardClick = (cardIndex: number) => {
    if (onCardPlay) {
      onCardPlay(cardIndex);
    }
  };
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
              onClick={() => handleCardClick(index)}
            >
              <div className={styles.cardImage}>
                {card.imagePath ? (
                  <img 
                    src={card.imagePath} 
                    alt={card.name}
                    className={styles.cardImg}
                  />
                ) : (
                  <div className={styles.cardPlaceholder}>
                    No Image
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