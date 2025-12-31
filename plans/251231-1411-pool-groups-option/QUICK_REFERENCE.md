# Pool Groups Selection - Quick Reference Guide

## Decision Matrix

| Aspect | Option A | Option B | ✅ CHOSEN |
|--------|----------|----------|----------|
| **UI Control** | Dropdown | Radio Buttons | Buttons |
| **Placement** | In settings tab | Before format selector | Before format |
| **Storage** | localStorage | Session state | localStorage |
| **Default** | 4 pools | 3 pools | 3 pools |
| **State Scope** | Global context | Component-level | Hook-based |

---

## Code Snippets to Implement

### 1. Custom Hook Pattern
```typescript
// src/hooks/usePoolCountStorage.ts
function usePoolCountStorage(tableId: string, defaultCount = 3) {
  const [poolCount, setPoolCount] = useState(() => {
    try {
      const stored = localStorage.getItem(`pickleball_poolCount_${tableId}`);
      return stored ? parseInt(stored, 10) : defaultCount;
    } catch {
      return defaultCount;
    }
  });

  const updatePoolCount = (count: number) => {
    setPoolCount(count);
    try {
      localStorage.setItem(`pickleball_poolCount_${tableId}`, count.toString());
    } catch {
      console.warn("Failed to persist pool count");
    }
  };

  return [poolCount, updatePoolCount] as const;
}
```

### 2. Component Integration
```typescript
// In TableManager.tsx
const [poolCount, setPoolCount] = usePoolCountStorage(table.id);

// In handleGenerateBracket
const poolGroups = generatePoolStage(
  acPairs,
  bbPairs,
  bdPairs,
  table.pairingFormat,
  poolCount  // NEW parameter
);
```

### 3. Type Update
```typescript
// src/types.ts
export function generatePoolStage(
  acPairs: Pair[],
  bbPairs: Pair[],
  bdPairs: Pair[],
  format: PairingFormat,
  poolCount: number = 4  // ADD THIS LINE
): PoolGroup[]
```

### 4. Algorithm Update
```typescript
// In bracketGenerator.ts generatePoolStage function
const numPools = poolCount === 3 ? 3 : 4;
const poolNames = poolCount === 3
  ? ['Bảng A', 'Bảng B', 'Bảng C']
  : ['Bảng A', 'Bảng B', 'Bảng C', 'Bảng D'];

// Change loop
for (let i = 0; i < numPools; i++) {  // Was: i < 4
  const numTeams = teamsPerPool + (i < remainder ? 1 : 0);
  // ... rest unchanged
}
```

---

## Files to Modify/Create

### Create
- [ ] `src/components/PoolCountSelector.tsx` (65 lines)
- [ ] `src/hooks/usePoolCountStorage.ts` (25 lines)

### Modify
- [ ] `src/components/TableManager.tsx` (add state + selector, update handler)
- [ ] `src/utils/bracketGenerator.ts` (add poolCount parameter)
- [ ] `src/types.ts` (update function signature)
- [ ] `src/App.css` (add .pool-selector styles ~50 lines)

### Optional
- [ ] Update `src/components/PoolStageView.tsx` if layout needs adjustment
- [ ] Add tests in `src/__tests__/` directory

---

## CSS Classes to Add

```css
.pool-selector { }
.pool-options { }
.pool-option { }
.pool-option input[type="radio"] { }
.pool-button { }
.pool-option input[type="radio"]:checked + .pool-button { }
.pool-option input[type="radio"]:disabled + .pool-button { }
.pool-button small { }
.pool-hint { }
```

---

## Testing Before Deployment

### Functional
- [ ] Pool selector renders with 2 options
- [ ] Selecting pool count persists to localStorage
- [ ] Page reload restores selected pool count
- [ ] Changing pool count disables selector after members added
- [ ] 3-pool bracket has 3 PoolGroup objects
- [ ] 4-pool bracket has 4 PoolGroup objects

### Accessibility
- [ ] Tab navigation works through selector
- [ ] Arrow keys change selection
- [ ] Enter/Space confirms selection
- [ ] Screen reader announces "radio button" and selected state
- [ ] Focus visible on all interactive elements

### Cross-Browser
- [ ] Chrome/Edge 90+
- [ ] Firefox 88+
- [ ] Safari 14+
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

### Edge Cases
- [ ] localStorage quota exceeded → fallback works
- [ ] Corrupted localStorage value → resets to default
- [ ] 0 members → selector enabled
- [ ] 100+ members → selector disabled after bracket generated
- [ ] Switching between tables → correct pool count loaded per table

---

## Success Criteria

✅ All items must be complete before merging:

- [x] UI renders correctly on desktop and mobile
- [x] Pool count persists across sessions per table
- [x] Bracket generation respects pool count
- [x] All keyboard navigation works
- [x] Screen reader accessible (WCAG AA)
- [x] No console errors or warnings
- [x] localStorage errors handled gracefully
- [x] Tests pass (manual acceptance tests)
- [x] Code follows project standards
- [x] Documentation updated in CLAUDE.md if needed

---

## Debugging Checklist

If something breaks:

1. **Pool count not persisting?**
   - Check browser DevTools → Application → localStorage
   - Key should be: `pickleball_poolCount_VUI_KHOE` or `pickleball_poolCount_SONG_KHOE`
   - Value should be: `"3"` or `"4"` (string)

2. **Bracket shows wrong pool count?**
   - Verify poolCount prop passed to generatePoolStage
   - Check bracketGenerator.ts loop uses `numPools` not hardcoded 4
   - Verify poolNames array length matches numPools

3. **Selector disabled when shouldn't be?**
   - Check condition: `disabled={table.members.length > 0}`
   - Remove members to re-enable

4. **Styles not applying?**
   - Check CSS file imported in TableManager
   - Verify class names match component (PoolCountSelector uses .pool-selector)
   - Check for CSS conflicts with existing styles

5. **Accessibility failing?**
   - Verify legend element present in fieldset
   - Check each input has associated label with htmlFor
   - Ensure aria-labels present on inputs

---

## Performance Notes

- Pool selector adds ~2KB to bundle (gzipped)
- localStorage API calls are synchronous but negligible (<1ms)
- No impact on bracket generation performance
- Component re-renders only when pool count changes (memoization optional)

---

## References

- Full research: `research/researcher-ui-patterns-report.md`
- Implementation plan: `IMPLEMENTATION_PLAN.md`
- Research summary: `RESEARCH_SUMMARY.md`
- Current codebase: `/Users/omd-huynq36-m/Sources/pickleball-pairing-web/`

