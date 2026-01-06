---
phase: 1
title: "Setup Supabase Project"
effort: 1h
status: pending
---

# Phase 1: Setup Supabase Project + Schema

## Objective

Configure Supabase project with messages table and real-time enabled.

## Tasks

### 1.1 Create Supabase Project (Manual)

1. Go to [supabase.com](https://supabase.com) > New Project
2. Name: `pickleball-chat`
3. Region: Southeast Asia (Singapore) - closest to VN
4. Save credentials:
   - Project URL: `https://xxx.supabase.co`
   - Anon Key: `eyJxxx...`

### 1.2 Create Messages Table

Run in SQL Editor:

```sql
-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname TEXT NOT NULL CHECK (char_length(nickname) >= 2 AND char_length(nickname) <= 20),
  content TEXT NOT NULL CHECK (char_length(content) >= 1 AND char_length(content) <= 500),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for ordering
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);

-- Enable Row Level Security
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Allow anonymous reads
CREATE POLICY "Anyone can read messages"
  ON messages FOR SELECT
  USING (true);

-- Allow anonymous inserts
CREATE POLICY "Anyone can insert messages"
  ON messages FOR INSERT
  WITH CHECK (true);

-- Enable real-time
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
```

### 1.3 Install Supabase Client

```bash
npm install @supabase/supabase-js
```

### 1.4 Create Supabase Client Utility

**File:** `src/utils/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseKey);
```

### 1.5 Add Environment Variables

**File:** `.env.local` (do not commit)

```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...
```

**File:** `.env.example` (commit as template)

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

### 1.6 Create Chat Types

**File:** `src/types/chat.ts`

```typescript
export interface Message {
  id: string;
  nickname: string;
  content: string;
  created_at: string;
}

export interface ChatUser {
  nickname: string;
  joinedAt: number;
}
```

## Verification

- [ ] Supabase project created
- [ ] Messages table with RLS policies
- [ ] Real-time enabled for messages
- [ ] Environment variables set
- [ ] `npm run dev` runs without errors

## Files Created/Modified

| File | Action |
|------|--------|
| `src/utils/supabase.ts` | Create |
| `src/types/chat.ts` | Create |
| `.env.local` | Create |
| `.env.example` | Create |
| `package.json` | Add @supabase/supabase-js |
