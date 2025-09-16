import React from 'react';
import type { Card } from '../../types/game';
import styles from './HandArea.module.css';

interface HandAreaProps {
  hands?: readonly Card[];
  playerName?: string;
}

const HandArea: React.FC<HandAreaProps> = ({ hands = [], playerName }) => {
  const handleDragStart = (e: React.DragEvent, cardIndex: number) => {
    const card = hands[cardIndex];
    if (!card || card.cardType !== 'pokemon') {
      e.preventDefault();
      return;
    }
    
    e.dataTransfer.setData('cardIndex', cardIndex.toString());
    e.dataTransfer.setData('cardName', card.name);
    e.dataTransfer.effectAllowed = 'move';
  };
  return (
    <div className={styles.handArea}>
      <div className={styles.handHeader}>
        <h3 className={styles.handTitle}>
          {playerName || 'プレイヤー'}の手札 ({hands.length}枚)
        </h3>
        <div className={styles.dragInstruction}>
          ポケモンカードをバトル場またはベンチにドラッグ&ドロップ
        </div>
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
              className={`${styles.card} ${
                card.cardType === 'pokemon' ? styles.draggable : styles.notDraggable
              }`}
              draggable={card.cardType === 'pokemon'}
              onDragStart={(e) => handleDragStart(e, index)}
              title={card.cardType === 'pokemon' ? `${card.name} - ドラッグで配置可能` : `${card.name} - 配置不可`}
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