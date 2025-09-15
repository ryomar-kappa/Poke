import React from 'react';
import styles from './HandArea.module.css';

interface Card {
  id: number;
  name: string;
  cost: number;
  type: 'pokemon' | 'trainer' | 'energy';
  image?: string;
}

interface HandAreaProps {
  cards?: Card[];
  playerName?: string;
}

// 固定値のサンプルカード
const sampleCards: Card[] = [
  { id: 1, name: 'ピカチュウ', cost: 2, type: 'pokemon' },
  { id: 2, name: 'でんきエネルギー', cost: 0, type: 'energy' },
  { id: 3, name: 'ポケボール', cost: 1, type: 'trainer' },
  { id: 4, name: 'フシギダネ', cost: 1, type: 'pokemon' },
  { id: 5, name: 'くさエネルギー', cost: 0, type: 'energy' },
];

const HandArea: React.FC<HandAreaProps> = ({ cards = sampleCards, playerName }) => {
  return (
    <div className={styles.handArea}>
      <div className={styles.handHeader}>
        <h3 className={styles.handTitle}>
          {playerName || 'プレイヤー'}の手札 ({cards.length}枚)
        </h3>
      </div>
      
      <div className={styles.handCards}>
        {cards.map((card) => (
          <div 
            key={card.id} 
            className={`${styles.card} ${styles[card.type]}`}
            onClick={() => console.log('Card clicked:', card.name)}
          >
            <div className={styles.cardHeader}>
              <span className={styles.cardName}>{card.name}</span>
              <span className={styles.cardCost}>{card.cost}</span>
            </div>
            <div className={styles.cardType}>
              {card.type === 'pokemon' ? 'ポケモン' : 
               card.type === 'trainer' ? 'トレーナー' : 
               'エネルギー'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HandArea;