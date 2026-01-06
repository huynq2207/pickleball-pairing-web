---
title: "Group Chat for Tournament Members"
description: "Simple nickname-only chat with Supabase real-time, mobile-friendly UI"
status: pending
priority: P2
effort: 4h
branch: main
tags: [chat, supabase, real-time, mobile]
created: 2026-01-06
---

# Group Chat Implementation Plan

## Overview

Add group chat for tournament members with:
- Nickname-only auth (localStorage)
- Supabase real-time subscriptions
- Mobile-friendly 3-component UI

## Architecture

```
src/
  components/
    chat/
      ChatContainer.tsx    # State + orchestration
      MessageList.tsx      # Scrollable message display
      MessageInput.tsx     # Input + send button
  types/
    chat.ts               # Message, ChatUser interfaces
  utils/
    supabase.ts           # Supabase client + helpers
  pages/
    ChatPage.tsx          # Route wrapper
```

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Storage | Supabase free tier | Real-time built-in, no backend needed |
| Transport | Real-time subscriptions | No polling complexity |
| Auth | Nickname + localStorage | Simple, no login required |
| Fallback | localStorage cache | Offline message viewing |

## Phases

| Phase | Description | Effort |
|-------|-------------|--------|
| [Phase 1](phase-01-setup-supabase.md) | Setup Supabase project + schema | 1h |
| [Phase 2](phase-02-chat-components.md) | Build UI components | 2h |
| [Phase 3](phase-03-integration.md) | Routing + localStorage + polish | 1h |

## Data Model

```typescript
interface Message {
  id: string;
  nickname: string;
  content: string;
  created_at: string;  // ISO timestamp
}
```

**Supabase Table:**
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname TEXT NOT NULL,
  content TEXT NOT NULL CHECK (char_length(content) <= 500),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Route

- `/chat` - Group chat page
- Nav link from TrackerPage header

## Success Criteria

- [ ] User enters nickname, saved to localStorage
- [ ] Messages persist across deploys (Supabase)
- [ ] Real-time updates (no page refresh needed)
- [ ] Mobile-friendly (thumb-reach input, readable bubbles)
- [ ] Rate limit: 1 msg/second client-side

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Supabase 7-day pause | Add heartbeat ping or document reactivation |
| Nickname conflicts | Show warning, suggest alternatives |
| 500MB storage limit | Purge messages >30 days old |
