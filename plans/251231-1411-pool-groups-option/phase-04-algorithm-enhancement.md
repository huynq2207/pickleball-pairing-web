# Phase 4: Algorithm Enhancement

## Context

- **Plan:** [plan.md](./plan.md)
- **Previous:** [Phase 3: TableManager Integration](./phase-03-tablemanager-integration.md)
- **Research:** [researcher-algorithm-report.md](./research/researcher-algorithm-report.md)

## Overview

Modify `bracketGenerator.ts` to accept dynamic pool count. Update pool name generation and distribution logic. Handle knockout stage implications.

## Key Insights

- Current: hardcoded `const poolNames = ['Bang A', 'Bang B', 'Bang C', 'Bang D']` (line 24)
- Current: `for (let i = 0; i < 4; i++)` loop (line 32)
- Distribution math remains same: `floor(teams/poolCount)` + remainder handling
- Knockout: 3 pools = 6 teams (top 2 each), needs adjusted seeding

## Requirements

1. Add `poolCount` parameter to `generatePoolStage()`
2. Dynamic pool name generation
3. Dynamic distribution loop
4. Update `generateKnockoutStage()` for 6-team scenario
5. Maintain backward compatibility (default = 4)

## Architecture

```
bracketGenerator.ts

generatePoolStage(acPairs, bbPairs, bdPairs, format, poolCount = 4)
  - Dynamic poolNames: ['Bang A', 'Bang B', ...] based on count
  - Dynamic loop: for (let i = 0; i < poolCount; i++)
  - Same distribution: floor + remainder

generateKnockoutStage(poolGroups)
  - Detect pool count from poolGroups.length
  - 3 pools: 6 teams -> adjusted bracket
  - 4 pools: 8 teams -> current logic
```

## Related Files

| File | Purpose |
|------|---------|
| `src/utils/bracketGenerator.ts` | Algorithm modifications |
| `src/types.ts` | Import PoolCount type |

---

## Implementation Steps

### Step 1: Update generatePoolStage Signature

```typescript
import type { Pair, Match, PoolGroup, KnockoutRound, Standing, PairingFormat, PoolCount } from '../types';

// Generate pool stage (vong bang)
export function generatePoolStage(
  acPairs: Pair[],
  bbPairs: Pair[],
  bdPairs: Pair[],
  format: PairingFormat,
  poolCount: PoolCount = 4  // NEW parameter with default
): PoolGroup[] {
```

### Step 2: Update Pool Name Generation

Replace hardcoded array (line 24):

```typescript
// OLD
const poolNames = ['Bang A', 'Bang B', 'Bang C', 'Bang D'];

// NEW - dynamic generation
const poolNames = Array.from(
  { length: poolCount },
  (_, i) => `Bang ${String.fromCharCode(65 + i)}` // A, B, C, D...
);
```

### Step 3: Update Distribution Loop

Replace hardcoded `4` (lines 27-28, 32):

```typescript
// Calculate teams per pool - use poolCount instead of 4
const teamsPerPool = Math.floor(shuffledPairs.length / poolCount);
const remainder = shuffledPairs.length % poolCount;

// Distribution loop - use poolCount instead of 4
for (let i = 0; i < poolCount; i++) {
  // ... existing logic unchanged
}
```

### Step 4: Update generateKnockoutStage

Handle variable pool counts:

```typescript
export function generateKnockoutStage(poolGroups: PoolGroup[]): KnockoutRound[] {
  const poolCount = poolGroups.length;

  // Get top 2 from each pool
  const qualifiedTeams: Pair[] = [];
  poolGroups.forEach(pool => {
    const standings = calculateStandings(pool);
    if (standings.length >= 2) {
      qualifiedTeams.push(standings[0].team);
      qualifiedTeams.push(standings[1].team);
    } else if (standings.length === 1) {
      qualifiedTeams.push(standings[0].team);
    }
  });

  const knockoutRounds: KnockoutRound[] = [];

  if (poolCount === 3) {
    // 6 teams: Semi-finals (top 2 get bye) + Finals
    return generate6TeamKnockout(qualifiedTeams);
  } else {
    // 8 teams: Quarter-finals + Semi-finals + Finals (existing logic)
    return generate8TeamKnockout(qualifiedTeams);
  }
}

// Helper for 6-team bracket (3 pools)
function generate6TeamKnockout(teams: Pair[]): KnockoutRound[] {
  // Seeding: 1st from each pool (3 teams) + 3 runners-up = 6 teams
  // Format: Top 2 teams get BYE to semi-finals
  // Quarter-finals: 4 teams play -> 2 winners
  // Semi-finals: 2 BYE teams + 2 QF winners -> 2 winners
  // Finals: 2 teams

  const knockoutRounds: KnockoutRound[] = [];

  // Sort by pool ranking (seed 1-6)
  // teams[0,2,4] = 1st place, teams[1,3,5] = 2nd place

  // Quarter-finals: Seeds 3,4,5,6 play
  const quarterMatches: Match[] = [
    createTBDMatch('quarter_0', 1, teams[2], teams[5]), // 1st Pool B vs 2nd Pool C
    createTBDMatch('quarter_1', 2, teams[4], teams[3]), // 1st Pool C vs 2nd Pool B
  ];

  knockoutRounds.push({
    roundName: 'Tu ket',
    matches: quarterMatches
  });

  // Semi-finals: Seeds 1,2 (BYE) vs QF winners
  const semiMatches: Match[] = [
    createTBDMatch('semi_0', 1,
      teams[0], // 1st Pool A (BYE)
      { id: 'TBD_qf1', player1: { id: 'tbd', name: 'Thang Tu ket 1', group: 'A', tableId: '' }, player2: { id: 'tbd', name: '', group: 'C', tableId: '' }, type: 'AC' }
    ),
    createTBDMatch('semi_1', 2,
      teams[1], // 2nd Pool A (or best 2nd - BYE)
      { id: 'TBD_qf2', player1: { id: 'tbd', name: 'Thang Tu ket 2', group: 'A', tableId: '' }, player2: { id: 'tbd', name: '', group: 'C', tableId: '' }, type: 'AC' }
    ),
  ];

  knockoutRounds.push({
    roundName: 'Ban ket',
    matches: semiMatches
  });

  // Final
  knockoutRounds.push({
    roundName: 'Chung ket',
    matches: [createFinalMatch()]
  });

  return knockoutRounds;
}

function generate8TeamKnockout(qualifiedTeams: Pair[]): KnockoutRound[] {
  // Existing 8-team logic from current implementation
  // ... (move existing code here)
}

function createTBDMatch(id: string, matchNumber: number, team1: Pair, team2: Pair): Match {
  return {
    id,
    matchNumber,
    pairAC: team1.type === 'AC' ? team1 : team2,
    pairBB: team1.type === 'BB' || team1.type === 'BD' ? team1 : team2,
    startTime: 0,
    endTime: 0
  };
}

function createFinalMatch(): Match {
  return {
    id: 'final',
    matchNumber: 1,
    pairAC: { id: 'TBD_final_ac', player1: { id: 'tbd', name: 'Thang Ban ket 1', group: 'A', tableId: '' }, player2: { id: 'tbd', name: '', group: 'C', tableId: '' }, type: 'AC' },
    pairBB: { id: 'TBD_final_bb', player1: { id: 'tbd', name: 'Thang Ban ket 2', group: 'B', tableId: '' }, player2: { id: 'tbd', name: '', group: 'B', tableId: '' }, type: 'BB' },
    startTime: 0,
    endTime: 0
  };
}
```

---

## Todo List

- [ ] Add `poolCount` param to `generatePoolStage()` with default = 4
- [ ] Replace hardcoded `poolNames` array with dynamic generation
- [ ] Replace hardcoded `4` in distribution calculation
- [ ] Replace hardcoded `4` in for loop
- [ ] Update `generateKnockoutStage()` to detect pool count
- [ ] Implement `generate6TeamKnockout()` helper
- [ ] Extract `generate8TeamKnockout()` from existing code
- [ ] Add helper functions for match creation
- [ ] Verify TypeScript compilation
- [ ] Test with 3 pools manually

---

## Success Criteria

- [ ] `generatePoolStage(pairs, format, 3)` creates 3 pools
- [ ] `generatePoolStage(pairs, format, 4)` creates 4 pools (existing behavior)
- [ ] Pool names: "Bang A", "Bang B", "Bang C" for 3 pools
- [ ] Distribution: 14 teams / 3 pools = [5, 5, 4]
- [ ] Knockout: 3 pools generates 6-team bracket structure
- [ ] Knockout: 4 pools generates 8-team bracket (unchanged)
- [ ] No TypeScript errors
- [ ] Existing tests pass (if any)

---

## Distribution Examples

**14 Teams, 3 Pools:**
- Base: 14 / 3 = 4
- Remainder: 14 % 3 = 2
- Result: [5, 5, 4] (first 2 pools get +1)

**14 Teams, 4 Pools:**
- Base: 14 / 4 = 3
- Remainder: 14 % 4 = 2
- Result: [4, 4, 3, 3]

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Knockout logic error | Medium | High | Thorough manual testing |
| Pool distribution off-by-one | Low | Medium | Unit test distribution |
| Breaking existing 4-pool flow | Low | High | Default param = 4 |

---

## Security Considerations

- No new security surface (pure algorithm functions)
- Input validated by type system (PoolCount = 3 | 4)

---

## Next Steps

After completion, proceed to [Phase 5: Styling & Polish](./phase-05-styling-polish.md)
