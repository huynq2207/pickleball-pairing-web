---
phase: 3
title: "Integration & Polish"
effort: 1h
status: pending
---

# Phase 3: Integration & Polish

## Objective

Add routing, navigation, localStorage fallback, and final polish.

## Tasks

### 3.1 Create ChatPage

**File:** `src/pages/ChatPage.tsx`

```typescript
import { ChatContainer } from '../components/chat/ChatContainer';

export function ChatPage() {
  return <ChatContainer />;
}
```

### 3.2 Add Route to App.tsx

**Modify:** `src/App.tsx`

```typescript
import { ChatPage } from './pages/ChatPage';

// Add to Routes:
<Route path="/chat" element={<ChatPage />} />
```

### 3.3 Add Navigation Link

**Modify:** `src/pages/TrackerPage.tsx` (or header component)

Add chat link in header:

```typescript
<Link to="/chat" className="chat-link">💬 Chat</Link>
```

**CSS addition:**
```css
.chat-link {
  padding: 8px 16px;
  background: #e94560;
  color: white;
  border-radius: 20px;
  text-decoration: none;
  font-size: 0.85rem;
}
```

### 3.4 Add Back Navigation to Chat

**Modify:** `src/components/chat/ChatContainer.tsx`

Add back link in header:

```typescript
import { Link } from 'react-router-dom';

// In chat-header:
<Link to="/" className="chat-back">← Về trang chính</Link>
```

### 3.5 Add localStorage Cache (Offline Support)

**Modify:** `src/components/chat/ChatContainer.tsx`

Add message caching:

```typescript
const MESSAGES_CACHE_KEY = 'chat_messages_cache';

// In fetchMessages, after setting messages:
localStorage.setItem(MESSAGES_CACHE_KEY, JSON.stringify(data));

// Load cached messages if fetch fails:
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
```

### 3.6 Add Error Handling

**Modify:** `src/components/chat/ChatContainer.tsx`

```typescript
const [error, setError] = useState<string | null>(null);

// In fetchMessages:
if (error) {
  setError('Không thể tải tin nhắn. Đang hiển thị bản cached.');
}

// In handleSend:
const { error: sendError } = await supabase.from('messages').insert({...});
if (sendError) {
  setError('Gửi tin nhắn thất bại. Thử lại.');
}
```

### 3.7 Add Connection Status Indicator

**Add to ChatContainer:**

```typescript
const [isOnline, setIsOnline] = useState(navigator.onLine);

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
```

**Display in header:**
```typescript
{!isOnline && <span className="offline-badge">Offline</span>}
```

### 3.8 Update .gitignore

Ensure env files not committed:

```
# Environment
.env.local
.env.*.local
```

### 3.9 Add Deployment Notes

**Update:** `docs/deployment-guide.md` (append section)

```markdown
## Environment Variables for Chat

Set these in Cloud Run:

```bash
gcloud run services update pickleball-pairing-web \
  --set-env-vars="VITE_SUPABASE_URL=https://xxx.supabase.co,VITE_SUPABASE_ANON_KEY=eyJxxx"
```
```

## Verification Checklist

- [ ] `/chat` route accessible
- [ ] Navigation link visible on tracker page
- [ ] Back link from chat works
- [ ] Messages persist after page refresh
- [ ] Cached messages show when offline
- [ ] Error messages display appropriately
- [ ] Online/offline indicator works
- [ ] `npm run build` succeeds
- [ ] `npm run lint` passes

## Files Modified

| File | Action |
|------|--------|
| `src/App.tsx` | Add chat route |
| `src/pages/ChatPage.tsx` | Create |
| `src/pages/TrackerPage.tsx` | Add chat link |
| `src/components/chat/ChatContainer.tsx` | Add caching, error handling |
| `src/components/chat/chat.css` | Add offline badge styles |
| `.gitignore` | Verify env exclusion |
| `docs/deployment-guide.md` | Add env vars section |

## Post-Implementation

1. **Test on mobile device** - Verify touch interactions
2. **Test real-time** - Open 2 browser tabs, send messages
3. **Test offline** - Disable network, verify cached messages show
4. **Monitor Supabase** - Check free tier usage in dashboard
