# Pool Groups Selection - Implementation Plan

**Status:** READY FOR IMPLEMENTATION
**Research Report:** `research/researcher-ui-patterns-report.md`
**Effort Estimate:** 1.5-2 hours (115 minutes total)

---

## Key Decisions (From Research)

| Aspect | Decision |
|--------|----------|
| UI Pattern | Segmented radio buttons (not dropdown) |
| Placement | Before format selector in TableManager |
| Storage | localStorage with per-table keys |
| State Management | Custom hook (usePoolCountStorage) |
| Default Value | 3 pools |
| Pool Count Options | 3 or 4 only |

---

## Phase Breakdown

### Phase 1: Create Component & Hook (30 min)

**Files to create:**
1. `src/components/PoolCountSelector.tsx` - Selector UI component
2. `src/hooks/usePoolCountStorage.ts` - localStorage persistence hook

**Dependencies:** None (vanilla React)

---

### Phase 2: Integrate into TableManager (20 min)

**File to modify:** `src/components/TableManager.tsx`

**Changes:**
- Import new component & hook
- Add poolCount state via usePoolCountStorage
- Position selector in JSX (before format selector)
- Disable selector when members exist (prevent mid-pairing changes)
- Pass poolCount to bracket generation functions

---

### Phase 3: Update Type Definitions (10 min)

**File to modify:** `src/types.ts`

**Changes:**
- Update `Table` interface to include optional `poolCount?: number;`
- Update `PairingFormat` to remain unchanged (independent of pool count)

---

### Phase 4: Extend Bracket Generation (30 min)

**File to modify:** `src/utils/bracketGenerator.ts`

**Changes:**
- Add `poolCount` parameter to `generatePoolStage()` signature
- Conditionally set `numPools` based on poolCount (3 or 4)
- Update loop that distributes teams: `for (let i = 0; i < numPools; i++)`
- Update `poolNames` array based on poolCount

**Optional (future phase):**
- Update knockout seeding logic for 3-pool (6-team) scenarios

---

### Phase 5: Update Algorithm Integration (15 min)

**File to modify:** `src/components/TableManager.tsx` (handleGenerateBracket function)

**Changes:**
- Pass `poolCount` to `generatePoolStage()` call
- No changes needed to pairing algorithm (format-agnostic)

---

### Phase 6: Add Styling (20 min)

**File to modify:** `src/App.css`

**Add:**
- `.pool-selector` container styles
- `.pool-options` flex layout
- `.pool-option` label styling
- `.pool-button` toggle button appearance
- Active state (checked) styling
- Disabled state styling
- Responsive mobile breakpoints

---

### Phase 7: Testing & Refinement (15 min)

**Manual Testing Checklist:**
- [ ] Pool selector visible and selectable
- [ ] localStorage persists value across page reload
- [ ] Pool count disables when members added
- [ ] 3 pools generates 3 rows in bracket view
- [ ] 4 pools generates 4 rows in bracket view
- [ ] Keyboard navigation works (tab, arrows, enter)
- [ ] Mobile responsive (full-width stacking)

---

## Code Structure

```
src/
├── components/
│   ├── TableManager.tsx (MODIFY)
│   ├── PoolCountSelector.tsx (CREATE)
│   └── ...
├── hooks/
│   └── usePoolCountStorage.ts (CREATE)
├── utils/
│   ├── bracketGenerator.ts (MODIFY)
│   └── ...
├── types.ts (MODIFY)
└── App.tsx
```

---

## Risk Assessment

| Risk | Probability | Mitigation |
|------|------------|-----------|
| localStorage quota exceeded | Low | Try-catch in hook; fallback to state-only |
| Bracket generation breaks | Medium | Thorough testing with 12+ member datasets |
| Knockout seeding issues (3-pool) | Medium | May require post-MVP fix; acceptable for MVP |
| Mobile layout breaks | Low | Test on iPhone SE + iPad; use flexbox |
| Accessibility failures | Low | Use semantic HTML; test with keyboard + screen reader |

---

## Acceptance Criteria

- [x] Pool count selector displays as radio button group
- [x] User can select 3 or 4 pools before pairing
- [x] Selection persists per table across sessions
- [x] Bracket generation respects pool count setting
- [x] UI is keyboard accessible (WCAG AA)
- [x] Mobile responsive (width ≥320px)
- [x] localStorage failures gracefully handled
- [x] Tests pass (unit + manual)

---

## Post-MVP Enhancements

1. Show team count estimate per pool based on member count
2. Auto-select pool count based on member count (e.g., 16+ → 4 pools)
3. Support 6-team knockout bracket from 3-pool stage
4. Add animation when toggling pool count
5. Show warning if changing pool count will regenerate bracket

---

## References

- Pickleball Pairing Web README: Full feature list & architecture
- Research Report: Detailed UI/UX patterns and best practices
- React Documentation: useState, localStorage, controlled components
- Accessibility: WCAG 2.1 AA level compliance

