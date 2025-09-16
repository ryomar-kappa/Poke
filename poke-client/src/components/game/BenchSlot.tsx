import React, { useState } from 'react';
import type { Card } from '@poke/shared';
import { useWebSocketConnection } from '../../hooks/useWebSocketConnection';
import { useRoomStore } from '../../stores/roomStore';
import styles from './BenchSlot.module.css';

interface BenchSlotProps {
  benchIndex: number;
  benchCard: Card | null;
  type: 'player' | 'opponent';
}

const BenchSlot: React.FC<BenchSlotProps> = ({ 
  benchIndex, 
  benchCard, 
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
    if (benchCard) return; // 既にカードがある場合は配置不可
    
    const cardIndexStr = e.dataTransfer.getData('cardIndex');
    const cardIndex = parseInt(cardIndexStr, 10);
    
    if (isNaN(cardIndex)) return;
    
    playCard(roomId, cardIndex, 'bench', benchIndex);
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isPlayer && !benchCard) {
      setIsDragOver(true);
    }
  };
  
  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  return (
    <div 
      className={`${styles.benchSlot} ${
        type === 'opponent' ? styles.opponent : styles.player
      } ${
        benchCard ? styles.occupied : styles.empty
      } ${
        isDragOver && !benchCard ? styles.dragOver : ''
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      {benchCard ? (
        <div className={styles.benchCard}>
          <img 
            src={benchCard.imagePath} 
            alt={benchCard.name}
            className={styles.cardImg}
          />
        </div>
      ) : (
        <div className={styles.emptySlot}>
          {isPlayer ? 'ドロップして配置' : `ベンチ ${benchIndex + 1}`}
        </div>
      )}
    </div>
  );
};

export default BenchSlot;