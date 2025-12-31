---
title: "Pool Groups Selection Option (3 or 4 pools)"
description: "Add user-selectable option to choose between 3 or 4 pool groups for tournament pool stage"
status: pending
priority: P2
effort: 4h
branch: main
tags: [feature, ui, algorithm, pool-stage]
created: 2025-12-31
---

# Pool Groups Selection Option

## Overview

Add segmented radio control allowing users to select 3 or 4 pools for vong bang (pool stage). Currently hardcoded to 4 pools in `bracketGenerator.ts:24`.

## Key Decisions

| Aspect | Decision |
|--------|----------|
| **Control** | Segmented radio buttons |
| **Placement** | Before format selector in setup phase |
| **Persistence** | localStorage per table |
| **Default** | 4 pools (maintains current behavior) ✓ VALIDATED |
| **Knockout** | 3 pools = 6 teams with byes, 4 pools = 8 teams ✓ VALIDATED |
| **Validation** | Warn if < 2 teams per pool ✓ VALIDATED |

## File Changes

| File | Change |
|------|--------|
| `src/types.ts` | Add `PoolCount` type |
| `src/hooks/usePoolCountPreference.ts` | NEW - custom hook |
| `src/components/PoolCountSelector.tsx` | NEW - UI component |
| `src/components/TableManager.tsx` | Integration |
| `src/utils/bracketGenerator.ts` | Add `poolCount` param |
| `src/App.css` | Add selector styles |

## Implementation Phases

| # | Phase | File | Est |
|---|-------|------|-----|
| 1 | Type System & State Hook | `phase-01-type-system-state-hook.md` | 30m |
| 2 | UI Component | `phase-02-ui-component-creation.md` | 45m |
| 3 | TableManager Integration | `phase-03-tablemanager-integration.md` | 30m |
| 4 | Algorithm Enhancement | `phase-04-algorithm-enhancement.md` | 45m |
| 5 | Styling & Polish | `phase-05-styling-polish.md` | 30m |
| 6 | Testing & Validation | `phase-06-testing-validation.md` | 30m |

## Progress Tracking

- [x] Phase 1: Type System & State Hook ✅ (2025-12-31) - Review: [code-reviewer-251231-1652-pool-groups-phase1.md](./reports/code-reviewer-251231-1652-pool-groups-phase1.md)
- [ ] Phase 2: UI Component Creation
- [ ] Phase 3: TableManager Integration
- [ ] Phase 4: Algorithm Enhancement
- [ ] Phase 5: Styling & Polish
- [ ] Phase 6: Testing & Validation

## Validation Results (2025-12-31)

**✓ All decisions validated with user:**

1. **Default value:** 4 pools (maintains current user expectations)
2. **Knockout logic (3 pools):** Top 2 per pool advance (6 teams) → Quarterfinals with byes for seeds 1-2
3. **Validation warnings:** Show warning if team count results in < 2 teams per pool

**No unresolved questions.** Plan is ready for implementation.
