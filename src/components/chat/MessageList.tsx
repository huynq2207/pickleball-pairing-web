import { useEffect, useRef } from 'react';
import type { Message } from '../../types/chat';
import './chat.css';

interface MessageListProps {
  messages: Message[];
  currentNickname: string;
}

export function MessageList({ messages, currentNickname }: MessageListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (messages.length === 0) {
    return (
      <div className="message-list message-list-empty" ref={listRef}>
        <p>Chưa có tin nhắn. Hãy bắt đầu cuộc trò chuyện!</p>
      </div>
    );
  }

  return (
    <div className="message-list" ref={listRef}>
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`message-bubble ${msg.nickname === currentNickname ? 'own' : ''}`}
        >
          <span className="message-nickname">{msg.nickname}</span>
          <p className="message-content">{msg.content}</p>
          <span className="message-time">{formatTime(msg.created_at)}</span>
        </div>
      ))}
    </div>
  );
}
