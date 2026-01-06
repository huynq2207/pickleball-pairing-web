import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../../utils/supabase';
import type { Message } from '../../types/chat';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { NicknameForm } from './NicknameForm';
import './chat.css';

const NICKNAME_KEY = 'chat_nickname';
const MESSAGES_CACHE_KEY = 'chat_messages_cache';

interface ChatContainerProps {
  embedded?: boolean;
}

export function ChatContainer({ embedded = false }: ChatContainerProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [nickname, setNickname] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSendTime, setLastSendTime] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load nickname from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(NICKNAME_KEY);
    if (saved) setNickname(saved);
  }, []);

  // Load cached messages on mount
  useEffect(() => {
    const cached = localStorage.getItem(MESSAGES_CACHE_KEY);
    if (cached) {
      try {
        setMessages(JSON.parse(cached));
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  // Fetch initial messages
  useEffect(() => {
    const client = supabase;
    if (!isSupabaseConfigured || !client) {
      setLoading(false);
      setError('Chat chưa được cấu hình. Vui lòng liên hệ quản trị viên.');
      return;
    }

    const fetchMessages = async () => {
      const { data, error: fetchError } = await client
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(100);

      if (fetchError) {
        setError('Không thể tải tin nhắn. Đang hiển thị bản cached.');
      } else if (data) {
        setMessages(data);
        localStorage.setItem(MESSAGES_CACHE_KEY, JSON.stringify(data));
        setError(null);
      }
      setLoading(false);
    };

    fetchMessages();
  }, []);

  // Subscribe to real-time updates
  useEffect(() => {
    const client = supabase;
    if (!isSupabaseConfigured || !client) return;

    const channel = client
      .channel('messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          setMessages((prev) => {
            const updated = [...prev, payload.new as Message];
            localStorage.setItem(MESSAGES_CACHE_KEY, JSON.stringify(updated));
            return updated;
          });
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, []);

  const handleSetNickname = (name: string) => {
    localStorage.setItem(NICKNAME_KEY, name);
    setNickname(name);
  };

  const handleSend = useCallback(async (content: string) => {
    if (!nickname || !supabase) return;

    // Rate limit: 1 msg/second
    const now = Date.now();
    if (now - lastSendTime < 1000) return;
    setLastSendTime(now);

    const { error: sendError } = await supabase.from('messages').insert({
      nickname,
      content
    });

    if (sendError) {
      setError('Gửi tin nhắn thất bại. Thử lại.');
    }
  }, [nickname, lastSendTime]);

  // Extract unique nicknames from recent messages
  const existingNicknames = [...new Set(messages.map((m) => m.nickname))];

  if (!nickname) {
    return <NicknameForm onSubmit={handleSetNickname} existingNicknames={existingNicknames} embedded={embedded} />;
  }

  if (loading) {
    return <div className={`chat-loading ${embedded ? 'embedded' : ''}`}>Đang tải...</div>;
  }

  return (
    <div className={`chat-container ${embedded ? 'embedded' : ''}`}>
      <header className="chat-header">
        <h2>Chat Giải Đấu</h2>
        <div className="chat-header-right">
          {!isOnline && <span className="offline-badge">Offline</span>}
          <span className="chat-user">{nickname}</span>
        </div>
      </header>
      {error && <div className="chat-error">{error}</div>}
      <MessageList messages={messages} currentNickname={nickname} />
      <MessageInput onSend={handleSend} disabled={!isOnline || !isSupabaseConfigured} />
    </div>
  );
}
