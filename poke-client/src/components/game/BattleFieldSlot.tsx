import React, { useState } from 'react';
import type { Card } from '@poke/shared';
import { useWebSocketConnection } from '../../hooks/useWebSocketConnection';
import { useRoomStore } from '../../stores/roomStore';
import styles from './BattleFieldSlot.module.css';

interface BattleFieldSlotProps {
  battleFieldCard?: Card | null;
  type: 'player' | 'opponent';
}

const BattleFieldSlot: React.FC<BattleFieldSlotProps> = ({ 
  battleFieldCard, 
  type
}) => {
  const isPlayer = type === 'player';
  const [isDragOver, setIsDragOver] = useState(false);
  
  const { playCard } = useWebSocketConnection();
  const roomId = useRoomStore(state => state.currentRoom);
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (!isPlayer || !roomId) return;
    if (battleFieldCard) return; // 既にカードがある場合は配置不可
    
    const cardIndexStr = e.dataTransfer.getData('cardIndex');
    const cardIndex = parseInt(cardIndexStr, 10);
    
    if (isNaN(cardIndex)) return;
    
    playCard(roomId, cardIndex, 'battlefield', undefined);
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isPlayer && !battleFieldCard) {
      setIsDragOver(true);
    }
  };
  
  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  return (
    <div className={`${styles.battleFieldSlot} ${type === 'opponent' ? styles.opponent : styles.player}`}>
      <div className={styles.areaLabel}>バトル場</div>
      <div 
        className={`${styles.cardSlot} ${
          isDragOver && !battleFieldCard ? styles.dragOver : ''
        } ${
          battleFieldCard ? styles.occupied : styles.empty
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {battleFieldCard ? (
          <div className={styles.battleCard}>
            <img 
              src={battleFieldCard.imagePath} 
              alt={battleFieldCard.name}
              className={styles.cardImg}
            />
          </div>
        ) : (
          <div className={styles.emptySlot}>
            {isPlayer ? 'ポケモンカードをドロップ' : 'カードなし'}
          </div>
        )}
      </div>
    </div>
  );
};

export default BattleFieldSlot;