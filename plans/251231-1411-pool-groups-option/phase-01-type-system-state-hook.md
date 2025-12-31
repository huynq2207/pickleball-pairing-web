# Phase 1: Type System & State Hook

## Context

- **Plan:** [plan.md](./plan.md)
- **Research:** [researcher-ui-patterns-report.md](./research/researcher-ui-patterns-report.md)
- **Code Standards:** [code-standards.md](/docs/code-standards.md)

## Overview

Define TypeScript types for pool count and create reusable custom hook for localStorage persistence. Foundation for UI and algorithm phases.

## Key Insights

- Pool count is per-table preference (not global)
- localStorage handles persistence without server
- Default: 4 pools (maintains current behavior, validated with user)
- Hook pattern matches existing codebase conventions

## Requirements

1. Add `PoolCount` type to `types.ts`
2. Create `usePoolCountPreference` hook
3. Handle localStorage errors gracefully
4. Support default value fallback

## Architecture

```
types.ts
  └── PoolCount = 3 | 4

hooks/
  └── usePoolCountPreference.ts
        └── [poolCount, setPoolCount] = usePoolCountPreference(tableId)
```

## Related Files

| File | Purpose |
|------|---------|
| `src/types.ts` | Add PoolCount type |
| `src/hooks/usePoolCountPreference.ts` | NEW - persistence hook |

---

## Implementation Steps

### Step 1: Update types.ts

Add type after `PairingFormat`:

```typescript
export type PoolCount = 3 | 4;
```

Update `Table` interface:

```typescript
export interface Table {
  id: string;
  name: string;
  members: Member[];
  poolGroups: PoolGroup[];
  knockoutRounds: KnockoutRound[];
  pairingFormat: PairingFormat;
  poolCount: PoolCount;  // NEW
}
```

### Step 2: Create hooks directory

```bash
mkdir -p src/hooks
```

### Step 3: Create usePoolCountPreference.ts

```typescript
// src/hooks/usePoolCountPreference.ts
import { useState, useCallback } from 'react';
import type { PoolCount } from '../types';

const STORAGE_KEY_PREFIX = 'pickleball_poolCount_';
const DEFAULT_POOL_COUNT: PoolCount = 4; // Validated: default 4 maintains current behavior

export function usePoolCountPreference(tableId: string): [PoolCount, (count: PoolCount) => void] {
  const [poolCount, setPoolCountState] = useState<PoolCount>(() => {
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${tableId}`);
      if (stored === '3' || stored === '4') {
        return parseInt(stored, 10) as PoolCount;
      }
      return DEFAULT_POOL_COUNT;
    } catch {
      return DEFAULT_POOL_COUNT;
    }
  });

  const setPoolCount = useCallback((count: PoolCount) => {
    setPoolCountState(count);
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${tableId}`, count.toString());
    } catch (error) {
      console.warn('Failed to persist pool count:', error);
    }
  }, [tableId]);

  return [poolCount, setPoolCount];
}
```

---

## Todo List

- [x] Add `PoolCount` type to `src/types.ts`
- [x] Add `poolCount` field to `Table` interface
- [x] Create `src/hooks/` directory
- [x] Create `usePoolCountPreference.ts` hook
- [x] Verify TypeScript compilation (`npm run build`)

---

## Success Criteria

- [x] `PoolCount` type exported from `types.ts`
- [x] `Table` interface includes `poolCount: PoolCount`
- [x] Hook persists to `pickleball_poolCount_{tableId}` key
- [x] Hook returns tuple `[PoolCount, setter]`
- [x] Handles localStorage errors without crash
- [x] Default to 4 when no stored value (validated with user)
- [x] TypeScript compiles without errors

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| localStorage unavailable | Low | Low | Fallback to React state |
| Invalid stored value | Low | Low | Parse and validate, default to 3 |

---

## Security Considerations

- No sensitive data stored (pool count is 3 or 4)
- localStorage is per-origin, no cross-site access

---

## Next Steps

After completion, proceed to [Phase 2: UI Component Creation](./phase-02-ui-component-creation.md)
