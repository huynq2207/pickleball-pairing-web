# Phase 6: Testing & Validation

## Context

- **Plan:** [plan.md](./plan.md)
- **Previous:** [Phase 5: Styling & Polish](./phase-05-styling-polish.md)

## Overview

Comprehensive testing and validation for pool count selection feature. Manual testing, edge cases, accessibility audit, and cross-browser verification.

## Key Insights

- No automated test framework currently (manual testing required)
- Critical: verify 3-pool and 4-pool generate correct brackets
- localStorage persistence across sessions
- Knockout stage structure varies by pool count

## Requirements

1. Functional testing (3-pool, 4-pool scenarios)
2. Edge case testing
3. localStorage persistence verification
4. Accessibility testing
5. Cross-browser testing
6. Print functionality verification

---

## Test Scenarios

### Scenario 1: 3-Pool Selection (Happy Path)

**Steps:**
1. Load app fresh (clear localStorage)
2. Select "3 Bang" option
3. Import 12 members via CSV
4. Click "Boc cap"

**Expected:**
- 3 pool groups displayed (Bang A, B, C)
- Teams distributed: ~4 per pool
- Knockout shows 6-team bracket structure

### Scenario 2: 4-Pool Selection (Existing Behavior)

**Steps:**
1. Select "4 Bang" option
2. Import 12 members via CSV
3. Click "Boc cap"

**Expected:**
- 4 pool groups displayed (Bang A, B, C, D)
- Teams distributed: 3 per pool
- Knockout shows 8-team bracket (quarters, semis, final)

### Scenario 3: Pool Count Change After Bracket

**Steps:**
1. Select "4 Bang", import members, generate bracket
2. Click back to setup
3. Change to "3 Bang"

**Expected:**
- Confirmation dialog appears
- On confirm: bracket resets, setup view shown
- On cancel: no change

### Scenario 4: localStorage Persistence

**Steps:**
1. Select "3 Bang" for VUI KHOE table
2. Select "4 Bang" for SONG KHOE table
3. Reload page

**Expected:**
- VUI KHOE shows "3 Bang" selected
- SONG KHOE shows "4 Bang" selected
- localStorage keys: `pickleball_poolCount_VUI_KHOE`, `pickleball_poolCount_SONG_KHOE`

---

## Edge Cases

### Edge Case 1: Minimum Teams (3 pools)

**Input:** 6 teams, 3 pools
**Expected:** 2 teams per pool (valid)
**Matches:** 1 match per pool (2 choose 2)

### Edge Case 2: Minimum Teams (3 pools) - Warning

**Input:** 3 teams, 3 pools
**Expected:** 1 team per pool
**Behavior:** Works but 0 matches per pool (edge case, user responsibility)

### Edge Case 3: Uneven Distribution (3 pools)

**Input:** 14 teams, 3 pools
**Expected:** [5, 5, 4] distribution
**Verify:** First 2 pools get extra team

### Edge Case 4: Uneven Distribution (4 pools)

**Input:** 14 teams, 4 pools
**Expected:** [4, 4, 3, 3] distribution

### Edge Case 5: localStorage Unavailable

**Simulation:** Block localStorage in browser
**Expected:** Default to 3 pools, no crash, console warning

### Edge Case 6: Invalid Stored Value

**Simulation:** Set `localStorage.setItem('pickleball_poolCount_VUI_KHOE', '5')`
**Expected:** Reset to default (3), no crash

---

## Testing Checklist

### Functional Tests

- [ ] 3-pool generates exactly 3 pool groups
- [ ] 4-pool generates exactly 4 pool groups
- [ ] Pool names correct: "Bang A", "Bang B", etc.
- [ ] Team distribution even with remainder handling
- [ ] Knockout structure matches pool count (6 vs 8 teams)
- [ ] Changing pool count resets bracket
- [ ] Confirmation dialog on change after bracket exists

### UI Tests

- [ ] Selector renders two options (3 Bang, 4 Bang)
- [ ] Active option highlighted (green background)
- [ ] Disabled state when bracket shown
- [ ] Hint text visible ("Chon truoc khi boc cap")
- [ ] Position: above format selector

### Persistence Tests

- [ ] localStorage key created on selection
- [ ] Value persists after page reload
- [ ] Per-table isolation (VUI_KHOE vs SONG_KHOE)
- [ ] Graceful fallback if localStorage blocked

### Accessibility Tests

- [ ] Keyboard: Tab navigates to control
- [ ] Keyboard: Arrow keys switch options
- [ ] Screen reader: Announces "3 pools, radio button"
- [ ] Focus visible on keyboard navigation
- [ ] Touch targets >= 44x44px

### Cross-Browser Tests

| Browser | Version | Test |
|---------|---------|------|
| Chrome | Latest | [ ] Pass |
| Firefox | Latest | [ ] Pass |
| Safari | Latest | [ ] Pass |
| Edge | Latest | [ ] Pass |
| Mobile Safari | iOS 16+ | [ ] Pass |
| Chrome Android | Latest | [ ] Pass |

### Print Tests

- [ ] Pool selector hidden in print preview
- [ ] Pool groups print correctly (3 or 4)
- [ ] Knockout bracket prints correctly

---

## Manual Test Procedure

### Test 1: Full 3-Pool Flow

```
1. Open app in Chrome
2. DevTools > Application > Clear localStorage
3. Refresh page
4. VUI KHOE table selected
5. Click "3 Bang" option
6. Verify: "3 Bang" has green background
7. Import sample CSV (12 members)
8. Click "Boc cap"
9. Verify: 3 pool groups created
10. Verify: Knockout shows 6-team structure
11. Screenshot: pool stage view
12. Screenshot: knockout view
```

### Test 2: Persistence Verification

```
1. Select "4 Bang" on SONG KHOE
2. Switch to VUI KHOE, select "3 Bang"
3. Refresh page (F5)
4. Verify: VUI KHOE shows "3 Bang" selected
5. Switch to SONG KHOE
6. Verify: SONG KHOE shows "4 Bang" selected
7. DevTools > Application > localStorage
8. Verify: pickleball_poolCount_VUI_KHOE = "3"
9. Verify: pickleball_poolCount_SONG_KHOE = "4"
```

### Test 3: Accessibility Audit

```
1. Tab to pool selector from previous element
2. Verify: Focus ring visible on first option
3. Press Arrow Right
4. Verify: Focus moves to second option
5. Press Space or Enter
6. Verify: Option selected
7. Enable VoiceOver (Mac) or NVDA (Windows)
8. Navigate to selector
9. Verify: Announces "So Bang (Pools), radio group"
10. Verify: Announces "3 Bang, radio button, 1 of 2"
```

---

## Known Issues / Limitations

1. No automated test suite (manual only)
2. 6-team knockout bracket is simplified (byes not fully implemented)
3. Very small tournaments (<6 teams) may have empty pools

---

## Todo List

- [ ] Test Scenario 1: 3-pool happy path
- [ ] Test Scenario 2: 4-pool existing behavior
- [ ] Test Scenario 3: Pool count change after bracket
- [ ] Test Scenario 4: localStorage persistence
- [ ] Test all edge cases
- [ ] Complete functional test checklist
- [ ] Complete UI test checklist
- [ ] Complete persistence test checklist
- [ ] Complete accessibility test checklist
- [ ] Test Chrome, Firefox, Safari, Edge
- [ ] Test mobile Safari and Chrome Android
- [ ] Test print preview
- [ ] Document any bugs found
- [ ] Fix critical bugs before merge

---

## Success Criteria

- [ ] All functional tests pass
- [ ] All UI tests pass
- [ ] Persistence works across reloads
- [ ] Accessibility audit passes (WCAG 2.1 AA)
- [ ] Works on Chrome, Firefox, Safari, Edge
- [ ] Works on mobile browsers
- [ ] Print output correct
- [ ] No console errors
- [ ] TypeScript compiles (`npm run build`)
- [ ] ESLint passes (`npm run lint`)

---

## Bug Report Template

```
### Bug Title
[Brief description]

### Steps to Reproduce
1. ...
2. ...
3. ...

### Expected Behavior
[What should happen]

### Actual Behavior
[What actually happens]

### Environment
- Browser: Chrome 120
- OS: macOS 14.2
- Screen: Desktop / Mobile

### Screenshots
[If applicable]
```

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Missed edge case | Medium | Medium | Comprehensive checklist |
| Cross-browser issue | Low | Medium | Test major browsers |
| Accessibility failure | Medium | High | Use accessibility tools |

---

## Post-Implementation

After all tests pass:

1. Update `CHANGELOG.md` with feature description
2. Update `README.md` if user-facing change
3. Mark phases complete in `plan.md`
4. Create PR for review

---

## Completion Checklist

- [ ] All phases implemented
- [ ] All tests pass
- [ ] Code compiles without errors
- [ ] Lint passes
- [ ] Documentation updated
- [ ] PR created
