import { useState } from 'react';
import './chat.css';

interface NicknameFormProps {
  onSubmit: (nickname: string) => void;
  existingNicknames: string[];
  embedded?: boolean;
}

export function NicknameForm({ onSubmit, existingNicknames, embedded = false }: NicknameFormProps) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();

    if (trimmed.length < 2) {
      setError('Tên phải có ít nhất 2 ký tự');
      return;
    }
    if (trimmed.length > 20) {
      setError('Tên không quá 20 ký tự');
      return;
    }
    if (existingNicknames.includes(trimmed)) {
      setError(`"${trimmed}" đã được dùng. Thử: ${trimmed}_1`);
      return;
    }

    onSubmit(trimmed);
  };

  return (
    <div className={`nickname-form-container ${embedded ? 'embedded' : ''}`}>
      <h2>Tham gia Chat</h2>
      <form className="nickname-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={nickname}
          onChange={(e) => {
            setNickname(e.target.value);
            setError('');
          }}
          placeholder="Nhập tên hiển thị..."
          maxLength={20}
          autoFocus
        />
        {error && <span className="nickname-error">{error}</span>}
        <button type="submit">Vào Chat</button>
      </form>
    </div>
  );
}
