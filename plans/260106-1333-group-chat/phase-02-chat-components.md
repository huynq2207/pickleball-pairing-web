---
phase: 2
title: "Build Chat UI Components"
effort: 2h
status: pending
---

# Phase 2: Build Chat UI Components

## Objective

Create 3-component chat UI following existing project patterns.

## Architecture

```
ChatContainer (state + orchestration)
  ├── NicknameForm (if no nickname)
  ├── MessageList (messages display)
  └── MessageInput (send new message)
```

## Tasks

### 2.1 MessageList Component

**File:** `src/components/chat/MessageList.tsx`

```typescript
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
```

### 2.2 MessageInput Component

**File:** `src/components/chat/MessageInput.tsx`

```typescript
import { useState } from 'react';
import './chat.css';

interface MessageInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [content, setContent] = useState('');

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

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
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
```

### 2.3 NicknameForm Component

**File:** `src/components/chat/NicknameForm.tsx`

```typescript
import { useState } from 'react';
import './chat.css';

interface NicknameFormProps {
  onSubmit: (nickname: string) => void;
  existingNicknames: string[];
}

export function NicknameForm({ onSubmit, existingNicknames }: NicknameFormProps) {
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
    <div className="nickname-form-container">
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
```

### 2.4 ChatContainer Component

**File:** `src/components/chat/ChatContainer.tsx`

```typescript
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../utils/supabase';
import type { Message } from '../../types/chat';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { NicknameForm } from './NicknameForm';
import './chat.css';

const NICKNAME_KEY = 'chat_nickname';

export function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [nickname, setNickname] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastSendTime, setLastSendTime] = useState(0);

  // Load nickname from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(NICKNAME_KEY);
    if (saved) setNickname(saved);
  }, []);

  // Fetch initial messages
  useEffect(() => {
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(100);

      if (!error && data) {
        setMessages(data);
      }
      setLoading(false);
    };

    fetchMessages();
  }, []);

  // Subscribe to real-time updates
  useEffect(() => {
    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleSetNickname = (name: string) => {
    localStorage.setItem(NICKNAME_KEY, name);
    setNickname(name);
  };

  const handleSend = useCallback(async (content: string) => {
    if (!nickname) return;

    // Rate limit: 1 msg/second
    const now = Date.now();
    if (now - lastSendTime < 1000) return;
    setLastSendTime(now);

    await supabase.from('messages').insert({
      nickname,
      content
    });
  }, [nickname, lastSendTime]);

  // Extract unique nicknames from recent messages
  const existingNicknames = [...new Set(messages.map((m) => m.nickname))];

  if (!nickname) {
    return <NicknameForm onSubmit={handleSetNickname} existingNicknames={existingNicknames} />;
  }

  if (loading) {
    return <div className="chat-loading">Đang tải...</div>;
  }

  return (
    <div className="chat-container">
      <header className="chat-header">
        <h2>Chat Giải Đấu</h2>
        <span className="chat-user">👤 {nickname}</span>
      </header>
      <MessageList messages={messages} currentNickname={nickname} />
      <MessageInput onSend={handleSend} />
    </div>
  );
}
```

### 2.5 Chat Styles

**File:** `src/components/chat/chat.css`

```css
/* Chat Container */
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 600px;
  margin: 0 auto;
  background: #1a1a2e;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #16213e;
  border-bottom: 1px solid #0f3460;
}

.chat-header h2 {
  margin: 0;
  font-size: 1.1rem;
  color: #e94560;
}

.chat-user {
  font-size: 0.85rem;
  color: #a0a0a0;
}

/* Message List */
.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.message-bubble {
  max-width: 80%;
  padding: 8px 12px;
  border-radius: 12px;
  background: #16213e;
  align-self: flex-start;
}

.message-bubble.own {
  background: #0f3460;
  align-self: flex-end;
}

.message-nickname {
  display: block;
  font-size: 0.75rem;
  color: #e94560;
  margin-bottom: 2px;
}

.message-bubble.own .message-nickname {
  color: #4ecca3;
}

.message-content {
  margin: 0;
  font-size: 0.9rem;
  color: #eee;
  word-wrap: break-word;
}

.message-time {
  display: block;
  font-size: 0.65rem;
  color: #666;
  text-align: right;
  margin-top: 4px;
}

/* Message Input */
.message-input-form {
  display: flex;
  gap: 8px;
  padding: 12px;
  background: #16213e;
  border-top: 1px solid #0f3460;
}

.message-input {
  flex: 1;
  padding: 10px 14px;
  border: none;
  border-radius: 20px;
  background: #1a1a2e;
  color: #eee;
  font-size: 0.9rem;
  resize: none;
}

.message-input:focus {
  outline: 2px solid #e94560;
}

.send-button {
  padding: 10px 20px;
  border: none;
  border-radius: 20px;
  background: #e94560;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

.send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Nickname Form */
.nickname-form-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: #1a1a2e;
  padding: 20px;
}

.nickname-form-container h2 {
  color: #e94560;
  margin-bottom: 20px;
}

.nickname-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 300px;
}

.nickname-form input {
  padding: 12px 16px;
  border: 2px solid #0f3460;
  border-radius: 8px;
  background: #16213e;
  color: #eee;
  font-size: 1rem;
}

.nickname-form input:focus {
  outline: none;
  border-color: #e94560;
}

.nickname-form button {
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: #e94560;
  color: white;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.nickname-error {
  color: #ff6b6b;
  font-size: 0.85rem;
  text-align: center;
}

.chat-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  color: #a0a0a0;
  background: #1a1a2e;
}

/* Mobile optimizations */
@media (max-width: 480px) {
  .chat-container {
    max-width: 100%;
  }

  .message-bubble {
    max-width: 85%;
  }

  .message-input-form {
    padding: 8px;
  }
}
```

## Verification

- [ ] All 4 components render without errors
- [ ] Nickname saved to localStorage
- [ ] Messages display with proper styling
- [ ] Own messages aligned right with different color
- [ ] Auto-scroll works on new messages
- [ ] Mobile responsive (test at 375px width)

## Files Created

| File | Action |
|------|--------|
| `src/components/chat/ChatContainer.tsx` | Create |
| `src/components/chat/MessageList.tsx` | Create |
| `src/components/chat/MessageInput.tsx` | Create |
| `src/components/chat/NicknameForm.tsx` | Create |
| `src/components/chat/chat.css` | Create |
