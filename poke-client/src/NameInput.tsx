import { useState } from 'react';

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
  const [name, setName] = useState('');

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
    <div className="name-input-container">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name-input">{label}</label>
          <input
            id="name-input"
            type="text"
            value={name}
            onChange={handleInputChange}
            placeholder={placeholder}
            className="name-input"
          />
        </div>
        <button type="submit" className="submit-button">
          送信
        </button>
      </form>
      {name && (
        <div className="name-display">
          こんにちは、{name}さん！
        </div>
      )}
    </div>
  );
}