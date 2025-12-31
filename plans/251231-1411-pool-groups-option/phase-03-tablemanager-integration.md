# Phase 3: TableManager Integration

## Context

- **Plan:** [plan.md](./plan.md)
- **Previous:** [Phase 2: UI Component](./phase-02-ui-component-creation.md)
- **Research:** [researcher-ui-patterns-report.md](./research/researcher-ui-patterns-report.md)

## Overview

Integrate `PoolCountSelector` into `TableManager.tsx`. Wire state management and pass pool count to bracket generator.

## Key Insights

- Place selector BEFORE format selector in UI flow
- Disable when bracket is generated
- Reset bracket when pool count changes
- Pass poolCount to `generatePoolStage()` call

## Requirements

1. Import PoolCountSelector and hook
2. Add poolCount state using hook
3. Position before format selector
4. Disable when `showBracket` is true
5. Reset bracket on change (like format change)
6. Pass to bracket generation call

## Architecture

```
TableManager.tsx
  State:
    - poolCount (from usePoolCountPreference hook)
    - showBracket
    - viewMode

  Render:
    <setup-phase>
      <PoolCountSelector />   <-- NEW (before format)
      <format-selector />
      <CSVImporter />
      <MemberList />
    </setup-phase>
```

## Related Files

| File | Purpose |
|------|---------|
| `src/components/TableManager.tsx` | Integration target |
| `src/components/PoolCountSelector.tsx` | Component to integrate |
| `src/hooks/usePoolCountPreference.ts` | State hook |
| `src/utils/bracketGenerator.ts` | Pass poolCount param |

---

## Implementation Steps

### Step 1: Add Imports

At top of `TableManager.tsx`:

```typescript
import { PoolCountSelector } from './PoolCountSelector';
import { usePoolCountPreference } from '../hooks/usePoolCountPreference';
import type { PoolCount } from '../types';
```

### Step 2: Add State Hook

Inside component, after existing useState calls:

```typescript
const [poolCount, setPoolCount] = usePoolCountPreference(table.id);
```

### Step 3: Add Pool Count Change Handler

Add handler function after `handleFormatChange`:

```typescript
const handlePoolCountChange = (newPoolCount: PoolCount) => {
  // Confirm if bracket exists
  if (showBracket) {
    const proceed = window.confirm('Doi so bang se reset bracket. Ban co muon tiep tuc khong?');
    if (!proceed) return;
  }

  setPoolCount(newPoolCount);

  // Reset bracket
  onChange({
    ...table,
    poolGroups: [],
    knockoutRounds: []
  });
  setShowBracket(false);
};
```

### Step 4: Add Component to JSX

In the `setup-phase` div, add BEFORE format-selector (around line 134):

```tsx
{!showBracket ? (
  <div className="setup-phase">
    <PoolCountSelector
      poolCount={poolCount}
      onChange={handlePoolCountChange}
      disabled={showBracket}
    />

    <div className="format-selector">
      {/* existing format code */}
    </div>

    {/* rest of components */}
  </div>
) : (
  // bracket phase
)}
```

### Step 5: Update generatePoolStage Call

In `handleGenerateBracket`, update the call (around line 91):

```typescript
// Generate pool stage - add poolCount parameter
const poolGroups = generatePoolStage(acPairs, bbPairs, bdPairs, table.pairingFormat, poolCount);
```

---

## Todo List

- [ ] Add imports for PoolCountSelector, hook, PoolCount type
- [ ] Add `usePoolCountPreference` hook call
- [ ] Add `handlePoolCountChange` handler
- [ ] Add `<PoolCountSelector />` before format selector
- [ ] Update `generatePoolStage()` call to pass `poolCount`
- [ ] Test UI renders correctly
- [ ] Test change resets bracket

---

## Success Criteria

- [ ] Pool count selector appears above format selector
- [ ] Selecting 3/4 updates state
- [ ] Changing pool count after bracket shows confirmation
- [ ] Confirming reset clears bracket, returns to setup
- [ ] Pool count persists on page reload
- [ ] No TypeScript errors
- [ ] No console errors

---

## Code Diff Preview

```diff
// TableManager.tsx

+ import { PoolCountSelector } from './PoolCountSelector';
+ import { usePoolCountPreference } from '../hooks/usePoolCountPreference';
+ import type { PoolCount } from '../types';

export function TableManager({ table, onChange }: TableManagerProps) {
  const [showBracket, setShowBracket] = useState(false);
  const [viewMode, setViewMode] = useState<'pool' | 'knockout'>('pool');
+ const [poolCount, setPoolCount] = usePoolCountPreference(table.id);

+ const handlePoolCountChange = (newPoolCount: PoolCount) => {
+   if (showBracket) {
+     const proceed = window.confirm('Doi so bang se reset bracket...');
+     if (!proceed) return;
+   }
+   setPoolCount(newPoolCount);
+   onChange({ ...table, poolGroups: [], knockoutRounds: [] });
+   setShowBracket(false);
+ };

  // In handleGenerateBracket:
- const poolGroups = generatePoolStage(acPairs, bbPairs, bdPairs, table.pairingFormat);
+ const poolGroups = generatePoolStage(acPairs, bbPairs, bdPairs, table.pairingFormat, poolCount);

  // In JSX:
  {!showBracket ? (
    <div className="setup-phase">
+     <PoolCountSelector
+       poolCount={poolCount}
+       onChange={handlePoolCountChange}
+       disabled={showBracket}
+     />

      <div className="format-selector">
```

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| State out of sync | Low | Medium | Use single source of truth (hook) |
| UI placement wrong | Low | Low | Visual verification |
| Bracket not reset | Medium | High | Test change flow |

---

## Security Considerations

- User confirmation prevents accidental data loss
- No new security surface introduced

---

## Next Steps

After completion, proceed to [Phase 4: Algorithm Enhancement](./phase-04-algorithm-enhancement.md)
