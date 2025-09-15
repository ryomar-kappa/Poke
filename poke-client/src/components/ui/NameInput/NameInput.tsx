import { useState, useEffect } from 'react';
import { usePlayerStore } from '../../../stores/playerStore';
import styles from './NameInput.module.css';

interface NameInputProps {
  onNameChange?: (name: string) => void;
  placeholder?: string;
  label?: string;
}

export default function NameInput({ 
  onNameChange, 
  placeholder = "名前を入力してください", 
  label = "名前" 
}: NameInputProps) {
  const { getPlayerName } = usePlayerStore();
  const [name, setName] = useState('');

  // playerStoreから初期値を取得
  useEffect(() => {
    const playerName = getPlayerName();
    if (playerName) {
      setName(playerName);
    }
  }, [getPlayerName]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    if (onNameChange) {
      onNameChange(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('入力された名前:', name);
  };

  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label htmlFor="name-input" className={styles.label}>
            {label}
          </label>
          <input
            id="name-input"
            type="text"
            value={name}
            onChange={handleInputChange}
            placeholder={placeholder}
            className={styles.input}
          />
        </div>
        <button type="submit" className={styles.submitButton}>
          送信
        </button>
      </form>
      {name && (
        <div className={styles.nameDisplay}>
          こんにちは、{name}さん！
        </div>
      )}
    </div>
  );
}