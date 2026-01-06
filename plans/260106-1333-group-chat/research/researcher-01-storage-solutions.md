# Research: Cost-Effective Storage Solutions for Group Chat

**Date:** 2026-01-06 | **Context:** React/TS SPA, no backend server, free tier only, nickname-auth

---

## Executive Summary

For persistent group chat with zero deployment costs: **Cloudflare Workers KV + GitHub Gist hybrid** is optimal. Alternative: **Supabase free tier** if you want managed infrastructure. Avoid Firebase for chat—aggressive down-traffic billing; avoid Google Sheets—too slow/rate-limited.

---

## Solution Comparison

### 1. **Firebase Realtime Database (❌ Not Recommended)**

**Free Tier (Spark Plan):**
- Storage: 1 GB
- Download bandwidth: 10 GB/month
- No simultaneous connection limits

**Pros:**
- Real-time sync out-of-box
- Simple client SDK

**Cons:**
- Download traffic charges ($1/GB after 10GB)—chat generates constant reads
- 1GB storage ceiling (modest)
- Requires credit card for Blaze plan
- Pay-as-you-go escalates quickly with active users

**Cost Reality:** With 5+ concurrent users chatting daily = probable overages (~$5-20/month).

---

### 2. **Supabase PostgreSQL (✅ Strong Alternative)**

**Free Tier:**
- Database: 500 MB
- API requests: Unlimited
- Real-time subscriptions: Included
- Egress: 250 GB/month
- Inactivity pause: 7 days (no activity = pause)

**Pros:**
- Real-time database subscriptions (perfect for chat)
- Generous egress for chat volume
- PostgreSQL reliability
- Easy REST/GraphQL API
- Auth built-in

**Cons:**
- 500MB storage (tight for long-running chat with 100+ messages/day)
- 7-day inactivity auto-pause (need weekly pings)
- Requires authentication setup
- Database pause can break active chats

**Cost Reality:** FREE indefinitely if <500MB and under 50k MAU. Ideal for MVP/small groups.

**Verdict:** Best if you need managed DB with real-time. Acceptable free tier.

---

### 3. **Cloudflare Workers KV (✅ Recommended)**

**Free Tier:**
- Storage: 1 GB total
- Reads: 100,000/day
- Writes: 1,000/day
- Lists: 1,000/day
- Deletes: 1,000/day
- Value size: 25 MB max

**Pros:**
- Globally distributed (low latency)
- No egress charges
- Simple KV API (perfect for chat key-value structure)
- 1GB storage reasonable for chat history
- Edge-native (fast from anywhere)

**Cons:**
- Write quota tight for real-time chat (1,000/day ≈ 1 write per 86 seconds)
- Not a database (no querying/sorting)
- Requires Cloudflare account + Workers setup
- Need custom polling or WebSockets for real-time

**Math:** 1000 writes/day = ~41 messages/day max (sustained). Works for **low-volume chats (5-10 people, <50 messages/day)**.

**Cost Reality:** FREE forever for hobbyist chats. Upgrade to paid ($5/month) for 10M reads/month + unlimited writes.

**Verdict:** Cheapest persistent option. Ideal for lightweight group chat.

---

### 4. **LocalStorage + GitHub Gist Backup (⚠️ Partial Solution)**

**Implementation:**
- Store chat locally in browser (localStorage max 5-10MB)
- Backup to GitHub Gist API (unauthenticated: 60req/hr, authenticated: 5000req/hr)
- Manual sync on page load/close

**Pros:**
- Instant (localStorage speed)
- Offline-first capable
- GitHub API free tier available
- No infrastructure cost

**Cons:**
- NOT persistent across deploys (localStorage cleared on new build)
- GitHub Gist for sync is hacky (rate-limited, not designed for DB)
- No real-time sync between users
- Data siloed per browser
- GitHub API rate limits bite quickly

**Cost Reality:** FREE but unreliable for multi-user chat. Only works for local draft storage.

**Verdict:** Use as **secondary backup only**. Cannot be primary chat storage.

---

### 5. **Google Sheets API (❌ Not Recommended)**

**Free Tier:**
- API calls: ~100/min (quota soft limit)
- Storage: Unlimited (Google Drive quota)
- No egress charges

**Pros:**
- Free API unlimited calls
- Familiar UI for non-technical users
- Built-in history/versioning

**Cons:**
- API latency: 500-2000ms per request (slow for chat UX)
- Rate-limited quickly under load
- Requires OAuth setup (complex auth flow)
- No real-time subscriptions (polling only)
- Google Sheets not designed for frequent updates
- Cell write quota limits (thousands of rows = quota issues)

**Cost Reality:** FREE but terrible UX for active chat. 2-second latency per message is unacceptable.

**Verdict:** Viable only for **historical log export**, not live chat.

---

## Recommendation Matrix

| Solution | Storage | Real-Time | Cost | Best For |
|----------|---------|-----------|------|----------|
| **Cloudflare KV** | 1 GB | Polling | FREE | Low-volume chat, hobby groups |
| **Supabase** | 500 MB | WebSub | FREE | MVP/managed, inactivity OK |
| **Firebase** | 1 GB | Real-time | $$ | NOT RECOMMENDED for chat |
| **LocalStorage+Gist** | ~8 MB | No | FREE | Backup/draft only |
| **Google Sheets** | ∞ | No | FREE | NOT RECOMMENDED (slow) |

---

## Final Recommendation

### **For This Project:**

Use **Cloudflare Workers KV** with **optional Supabase fallback**:

1. **Primary:** Workers KV (edge-deployed, persistent, zero-cost scaling)
2. **Real-Time:** Implement simple polling (5-10s intervals) or lightweight WebSocket over Workers
3. **Fallback:** Supabase PostgreSQL if chat grows beyond 1GB or needs managed auth

**Implementation Path:**
- Store chat messages as: `chat:groupId:timestamp → messageJSON`
- Fetch via Workers KV range queries
- Frontend polls every 5-10s (cost-effective)
- GitHub Gist as optional backup for archival

**Monthly Cost:** $0 (unless chat exceeds 100K daily messages—then upgrade Workers $5/month)

---

## Unresolved Questions

1. What's max concurrent users target? (affects write quota sizing)
2. Need message search/filtering? (KV can't query easily)
3. How long retain chat history? (impacts storage sizing)
4. Real-time strictly required? (polling acceptable?)

---

## Sources

- [Firebase Pricing](https://firebase.google.com/pricing)
- [Firebase Realtime Database Limits](https://firebase.google.com/docs/database/usage/limits)
- [Supabase Pricing & Docs](https://supabase.com/pricing)
- [Cloudflare Workers KV Pricing](https://developers.cloudflare.com/kv/platform/pricing/)
- [Cloudflare Workers KV Limits](https://developers.cloudflare.com/kv/platform/limits/)
- [Google Sheets API Usage Limits](https://developers.google.com/workspace/sheets/api/limits)
