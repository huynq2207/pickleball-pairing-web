# Real-Time Chat Implementation Patterns - Research Report

**Date:** 2026-01-06 | **Context:** React 19 + TypeScript, Group Chat MVP

---

## 1. Real-Time Transport: WebSocket vs Polling

### Recommendation: **Polling for MVP → WebSocket for Scale**

#### Polling (Simple Approach)
- **When:** <50 concurrent users, tolerance for 5-10s message delay
- **Pros:** No backend complexity, REST-friendly, works with CDNs/proxies, no connection state
- **Cons:** Battery drain (mobile), server load at scale, message latency
- **Implementation:** `setInterval` fetch every 5-10s (throttled by `Date.now()`)

#### WebSocket (Production Ready)
- **When:** >50 users, need <2s latency, mobile-optimized
- **Pros:** Persistent connection, instant messaging, reduced bandwidth
- **Cons:** Needs reconnection logic, server limits, mobile network switching handling
- **Libraries:** ws, Socket.io (fallback to polling), or Server-Sent Events (one-way alternative)

**Trade-off:** Start with polling (24 lines of code), upgrade to WebSocket when metrics show need.

---

## 2. Minimal Chat UI Component Architecture

### Pattern: Composition Over Monoliths

```typescript
// Core components - Keep it simple (YAGNI principle)
<ChatContainer>
  <MessageList messages={msgs} />
  <MessageInput onSend={send} />
</ChatContainer>
```

#### Component Breakdown
| Component | Purpose | Complexity |
|-----------|---------|-----------|
| `MessageList` | Scroll container + map messages | Low |
| `MessageBubble` | Single message with nickname/time | Low |
| `MessageInput` | Text field + send button | Low |
| `ChatContainer` | State + orchestration | Medium |

#### Recommended Implementation
- Use **shadcn/ui** (if available in project) or vanilla Tailwind for styling
- Scroll-to-bottom on new messages (use `useEffect` + `scrollIntoView`)
- Mobile-friendly: Full-width input, 80vw max bubbles
- Auto-focus input after send (UX polish)

---

## 3. Message Format & Storage Structure

### Minimal Message Schema

```typescript
interface Message {
  id: string;           // UUID v4 or timestamp-based
  nickname: string;     // User identifier
  content: string;      // Plain text (sanitize in UI)
  timestamp: number;    // Unix milliseconds

  // Optional: Add only if needed
  // status?: 'sending' | 'sent' | 'failed'
}
```

### Storage Options (Client-Side)

| Option | Storage | Limit | Use Case |
|--------|---------|-------|----------|
| **Memory Array** | RAM | ~1000 msgs (depends on device) | MVP, 1-2 hour sessions |
| **IndexedDB** | Browser DB | 100MB+ | Offline support, persistence |
| **localStorage** | Browser storage | 5-10MB | Lightweight, simple |

**Recommendation:** Start with **Memory Array** (simple), add IndexedDB for production if offline needed.

### Server Storage
- Backend: Store messages in PostgreSQL/MongoDB with TTL (auto-cleanup after 7 days)
- Response format: `{ messages: Message[], cursor?: string }` (for pagination)
- No JSONB needed—simple document structure

---

## 4. Nickname Handling: Conflicts & Changes

### Strategy: Client-Side Validation + Server Enforcement

#### Conflict Detection
1. **On Join:** Check nickname against active users (from message history)
2. **Server-Side:** Enforce uniqueness (400 error if duplicate)
3. **User Feedback:** "Nickname taken. Try: `nickname_1`"
4. **Session Tie:** Use `sessionId` + nickname combo (allows same nickname in different rooms)

#### Implementation
```typescript
// Client validation (optimistic)
const isNicknameTaken = messages
  .map(m => m.nickname)
  .includes(enteredNickname);

if (isNicknameTaken) {
  setError("Nickname in use");
  // Suggest: nickname_1, nickname_2...
}
```

#### Nickname Changes
- **Simple approach:** No mid-session changes (set at entry, immutable)
- **Advanced:** Send message `{ type: 'nickname-change', oldNick, newNick }` (optional)
- **Cost/Benefit:** Skip for MVP (complicates state consistency)

---

## 5. Client-Side Rate Limiting

### Pattern: Token Bucket Lite

#### Goals
- Max 1 message per 1s (spam prevention)
- Visual feedback: Disable button during cooldown
- No server calls wasted

#### Implementation (15 lines)
```typescript
const [lastSendTime, setLastSendTime] = useState(0);

const canSend = Date.now() - lastSendTime > 1000; // 1s cooldown

const handleSend = (text: string) => {
  if (!canSend) return; // Block in UI layer

  setLastSendTime(Date.now());
  // Send message...
};
```

#### Enhanced: Token Bucket (if needed)
```typescript
// Max 5 messages per 10 seconds
const [tokens, setTokens] = useState(5);

useEffect(() => {
  const interval = setInterval(
    () => setTokens(t => Math.min(t + 1, 5)), // Refill 1 token/2s
    2000
  );
  return () => clearInterval(interval);
}, []);

const canSend = tokens > 0;
```

**Server-side:** Always enforce with per-IP/per-session rate limit (express-rate-limit or middleware)

---

## 6. Architecture Summary: Minimal, Testable, Scalable

### MVP Stack (Week 1-2)
```
Frontend: React 19 + Tailwind CSS
State: useState + useReducer
API: fetch() with polling every 5s
Storage: Memory array + localStorage backup
Rate Limit: Simple timestamp check
UI: 3 components (Container, List, Input)
```

### Phase 2 (Production)
```
+ WebSocket connection + reconnection logic
+ IndexedDB for offline sync
+ Server-side rate limiting + IP blocking
+ Moderation/flood detection
+ Message search (client-side for MVP, server-side later)
```

### Key Design Principles
- **YAGNI:** No moderation, no typing indicators, no reactions (yet)
- **KISS:** Plain text messages, no markdown/media (MVP)
- **DRY:** Single Message interface, reusable components

---

## Unresolved Questions

1. **Message persistence requirement?** (In-memory only, or persistent storage?)
2. **Max room size expected?** (Affects WebSocket upgrade decision)
3. **Mobile offline support needed?** (Determines IndexedDB priority)
4. **Backend technology stack?** (Affects WebSocket library choice: Socket.io vs ws)
5. **Moderation needs?** (Blocks/mutes or open room?)

---

## Sources

- [WebSocket vs Polling: Real-Time Web Communication Guide 2025](https://www.mergesociety.com/code-report/websocket-polling)
- [React WebSocket tutorial: Real-time messaging with WebSockets and Socket.IO - LogRocket Blog](https://blog.logrocket.com/websocket-tutorial-socket-io/)
- [WebSockets vs Server-Sent Events vs Polling: A Full Stack Developer's Guide to Real-Time Communication - DEV Community](https://dev.to/crit3cal/websockets-vs-server-sent-events-vs-polling-a-full-stack-developers-guide-to-real-time-3312)
- [Chatscope Chat UI Kit](https://github.com/chatscope/chat-ui-kit-react)
- [React chat tutorial: How to build a chat app UI | Chat UI in 3 easy steps | Sendbird](https://sendbird.com/developer/tutorials/react-chat-tutorial-how-to-build-a-chat-app-ui)
- [Guidance on persisting messages · vercel/ai · Discussion #4845](https://github.com/vercel/ai/discussions/4845)
- [Message Format - React Chat - GetStream.io](https://getstream.io/chat/docs/react/message_format/)
- [Mastering API Rate Limiting — Vanilla Javascript v/s Express JS | by Amit Kumar | Medium](https://medium.com/@amitk161/mastering-api-rate-limiting-vanilla-javascript-v-s-express-js-f81a05aec1ce)
- [Understanding and implementing rate limiting in Node.js - LogRocket Blog](https://blog.logrocket.com/rate-limiting-node-js/)
- [XEP-0172: User Nickname](https://xmpp.org/extensions/xep-0172.html)
- [RFC 8266 - Preparation, Enforcement, and Comparison of Internationalized Strings Representing Nicknames](https://datatracker.ietf.org/doc/html/rfc8266)
