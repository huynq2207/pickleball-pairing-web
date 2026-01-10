import { useState, useRef, useEffect } from 'react';
import './chat.css';

// Fun emoji collection for pickleball chat
const EMOJI_LIST = [
  // Sports & Activities
  '🏓', '🎾', '🏸', '⚽', '🏆', '🥇', '🥈', '🥉', '🎯', '💪',
  // Celebrations
  '🎉', '🎊', '🔥', '⭐', '✨', '💥', '👏', '🙌', '👍', '👎',
  // Emotions
  '😀', '😂', '🤣', '😍', '🥰', '😎', '🤩', '😤', '😱', '🤔',
  '😅', '😢', '😭', '🥺', '😡', '🤯', '😴', '🤫', '🤭', '😈',
  // Gestures
  '✌️', '🤞', '🤟', '🤘', '👊', '✊', '🫡', '🙏', '💀', '❤️',
];

interface MessageInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [content, setContent] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const emojiRef = useRef<HTMLDivElement>(null);

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) {
        setShowEmoji(false);
      }
    };
    if (showEmoji) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEmoji]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (trimmed && trimmed.length <= 500) {
      onSend(trimmed);
      setContent('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const insertEmoji = (emoji: string) => {
    setContent(prev => prev + emoji);
  };

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
      <div className="input-wrapper" ref={emojiRef}>
        <button
          type="button"
          className="emoji-toggle"
          onClick={() => setShowEmoji(!showEmoji)}
          disabled={disabled}
          title="Chọn emoji"
        >
          😊
        </button>

        {showEmoji && (
          <div className="emoji-picker">
            {EMOJI_LIST.map((emoji, idx) => (
              <button
                key={idx}
                type="button"
                className="emoji-btn"
                onClick={() => insertEmoji(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <textarea
          className="message-input"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Nhập tin nhắn..."
          maxLength={500}
          rows={1}
          disabled={disabled}
        />
      </div>
      <button
        type="submit"
        className="send-button"
        disabled={disabled || !content.trim()}
      >
        Gửi
      </button>
    </form>
  );
}
