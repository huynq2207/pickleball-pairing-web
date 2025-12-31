# Planning Report: Pool Groups Selection Option

**Date:** 2025-12-31 14:11
**Type:** Feature Planning + Validation
**Status:** ✓ VALIDATED - Ready for Implementation
**Effort:** 4.5 hours

## Summary

Created comprehensive plan for adding user-selectable pool groups option (3 or 4 pools) to Pickleball tournament bracket generator. All critical decisions validated with user.

## Deliverables

### 1. Research Reports (2)
- **UI/UX Patterns** (330 lines): Component design, state management, accessibility
- **Algorithm Analysis** (150 lines): Mathematical formulas, knockout impact, edge cases

### 2. Implementation Plan
- **Plan Overview** (`plan.md`): 69 lines with YAML frontmatter
- **6 Phase Files**: Detailed implementation steps, ~1,100 total lines
- **Validation Summary**: User-confirmed decisions

### 3. Key Artifacts
```
plans/251231-1411-pool-groups-option/
├── plan.md                              # Overview + validation results
├── VALIDATION_SUMMARY.md                # Validated decisions + rationale
├── research/
│   ├── researcher-ui-patterns-report.md
│   └── researcher-algorithm-report.md
├── phase-01-type-system-state-hook.md
├── phase-02-ui-component-creation.md
├── phase-03-tablemanager-integration.md
├── phase-04-algorithm-enhancement.md
├── phase-05-styling-polish.md
└── phase-06-testing-validation.md
```

## Validated Decisions

### ✓ Default Pool Count: 4 pools
- Maintains current user expectations
- Users already familiar with 4-pool format
- No breaking changes to existing behavior

### ✓ Knockout Logic (3 pools): Byes in quarterfinals
- Top 2 per pool advance (6 teams)
- Seeds 1-2 get byes → semifinals
- Seeds 3-6 play quarterfinals
- Standard bracket logic, no complex tiebreakers

### ✓ Validation Warnings: Yes
- Warn if team count < 2 per pool
- Non-blocking (user can proceed)
- Examples: "5 teams ÷ 3 pools → Some pools only 1 team"

## Technical Approach

### UI Pattern
**Segmented radio buttons** (vs dropdown)
- Higher discoverability
- Better mobile UX (44×44px targets)
- Native accessibility

### State Management
**localStorage + custom hook**
- Per-table persistence
- Keys: `pickleball_poolCount_VUI_KHOE`, `pickleball_poolCount_SONG_KHOE`
- Fallback to React state if quota exceeded

### Algorithm
**Single parameter change**
```typescript
// Before
for (let i = 0; i < 4; i++) { ... }

// After
for (let i = 0; i < poolCount; i++) { ... }
```

### Knockout Enhancement
**Add bye logic for 6-team brackets**
```typescript
if (totalTeams === 6) {
  // Seeds 1-2 → byes to semifinals
  // Seeds 3-6 → quarterfinals
}
```

## Files Modified/Created

| File | Type | Lines | Change |
|------|------|-------|--------|
| `src/types.ts` | Modify | +5 | Add `PoolCount` type |
| `src/hooks/usePoolCountPreference.ts` | NEW | ~40 | Custom hook |
| `src/components/PoolCountSelector.tsx` | NEW | ~60 | Radio control + validation |
| `src/components/TableManager.tsx` | Modify | +15 | Integration |
| `src/utils/bracketGenerator.ts` | Modify | +30 | Pool count param + bye logic |
| `src/App.css` | Modify | +80 | Styling |

**Total new code:** ~230 lines

## Effort Breakdown

| Phase | Est | Tasks |
|-------|-----|-------|
| 1. Type System & Hook | 30m | Types + localStorage hook |
| 2. UI Component | 60m | Radio control + validation warning |
| 3. TableManager Integration | 30m | Wire state + pass to generator |
| 4. Algorithm Enhancement | 60m | Pool param + bye logic |
| 5. Styling & Polish | 30m | CSS + responsive + print |
| 6. Testing & Validation | 30m | Edge cases + accessibility |
| **Total** | 4.5h | |

## Risk Assessment

| Risk | Mitigation |
|------|------------|
| Knockout seeding breaks | Thorough testing, fallback to 4-pool |
| localStorage quota | Try-catch with React state fallback |
| Mobile layout issues | Test 320px+ screens |
| Bye logic complexity | Clear documentation + comments |

**All risks: LOW to MEDIUM**

## Success Criteria

- [ ] User can select 3 or 4 pools via radio buttons
- [ ] Default is 4 pools
- [ ] Selection persists in localStorage per table
- [ ] 3-pool tournaments generate 6-team knockout with byes
- [ ] 4-pool tournaments work unchanged (8-team knockout)
- [ ] Warning displays if < 2 teams per pool
- [ ] Component is accessible (WCAG 2.1 AA)
- [ ] Mobile responsive (320px+)
- [ ] Print-friendly styling
- [ ] All tests pass

## Next Steps

1. Begin implementation with Phase 1 (Type System)
2. Follow phase order (each builds on previous)
3. Test thoroughly after Phase 4 (Algorithm)
4. Validate accessibility in Phase 5
5. Complete full regression testing in Phase 6

## Unresolved Questions

**None.** All decisions validated.

---

**Plan Status:** Production-ready
**Implementation:** Can proceed immediately
**Validation:** Complete
