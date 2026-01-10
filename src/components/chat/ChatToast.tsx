import { useEffect, useState } from 'react';
import type { Message } from '../../types/chat';
import './chat-toast.css';

interface ChatToastProps {
  message: Message | null;
  onClose: () => void;
  onClick: () => void;
}

/**
 * Toast notification for new chat messages
 * Auto-dismisses after 4 seconds or on click
 */
export function ChatToast({ message, onClose, onClick }: ChatToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Wait for fade-out animation
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  if (!message) return null;

  const handleClick = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
      onClick();
    }, 150);
  };

  // Truncate long messages
  const truncatedContent = message.content.length > 50
    ? message.content.slice(0, 50) + '...'
    : message.content;

  return (
    <div
      className={`chat-toast ${isVisible ? 'visible' : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
    >
      <span className="chat-toast-icon">💬</span>
      <div className="chat-toast-content">
        <span className="chat-toast-nickname">{message.nickname}</span>
        <span className="chat-toast-message">{truncatedContent}</span>
      </div>
    </div>
  );
}
