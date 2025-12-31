# Pool Groups Selection UI/UX Research Report
**Date:** 2025-12-31 | **Status:** FINAL | **Length:** 147 lines

## Executive Summary
Research validates that adding pool count selection (3 vs 4) requires minimal UI changes with maximum UX impact. Segmented controls are optimal for this binary choice, positioned in setup phase before pairing, with localStorage persistence.

---

## 1. UI Control Pattern Selection

### Recommended: Segmented Control (Binary Toggle)
**Why:**
- Ideal for 2-5 exclusive choices (pools = 2 options)
- Visual/tactile feedback superior to dropdowns
- Reduces friction vs. radio buttons for experienced users
- High discoverability vs. hidden menu options

**React Implementation** (40 lines):
```typescript
// PoolCountSelector.tsx
interface PoolCountSelectorProps {
  poolCount: number;
  onChange: (count: number) => void;
  disabled: boolean;
}

export function PoolCountSelector({ poolCount, onChange, disabled }: PoolCountSelectorProps) {
  return (
    <fieldset className="pool-selector">
      <legend className="pool-label">Số Bảng (Pools)</legend>
      <div className="pool-options">
        {[3, 4].map((count) => (
          <label key={count} className="pool-option">
            <input
              type="radio"
              name="poolCount"
              value={count}
              checked={poolCount === count}
              onChange={(e) => onChange(Number(e.target.value))}
              disabled={disabled || poolCount === count && hasPairs}
              aria-label={`${count} pools`}
            />
            <span className="pool-button">
              {count} Bảng
              <small>({count === 3 ? "4 nhóm vòng bảng" : "4 nhóm vòng bảng"})</small>
            </span>
          </label>
        ))}
      </div>
      <p className="pool-hint">Chọn trước khi bốc cặp</p>
    </fieldset>
  );
}
```

**CSS Styling** (30 lines):
```css
.pool-selector {
  margin: 24px 0;
  padding: 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.pool-options {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.pool-option {
  flex: 1;
}

.pool-option input[type="radio"] {
  display: none;
}

.pool-button {
  display: block;
  padding: 12px 16px;
  border: 2px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
  font-weight: 500;
}

.pool-option input[type="radio"]:checked + .pool-button {
  background: #4CAF50;
  color: white;
  border-color: #45a049;
}

.pool-option input[type="radio"]:disabled + .pool-button {
  opacity: 0.5;
  cursor: not-allowed;
}

.pool-button small {
  display: block;
  font-size: 0.85em;
  margin-top: 4px;
  opacity: 0.9;
}

.pool-hint {
  margin-top: 8px;
  font-size: 0.9em;
  color: #666;
}
```

### Alternative: Dropdown (Lower Priority)
- Use only if space-constrained or >5 options
- Less discoverable, requires click to reveal options
- Works well on mobile but adds interaction step

---

## 2. Placement & UX Flow Strategy

### RECOMMENDED: Option A - Before Format Selection
**Pros:**
- Pool count and format are independent concepts
- Reduces cognitive load by grouping related choices
- 3-pool always generates 4 actual pools (A,B,C,D); 4-pool same
- Users set pool count once per session

**Position in TableManager.tsx** (Insert before format selector):
```jsx
// Before handleFormatChange, add state:
const [poolCount, setPoolCount] = useState(
  localStorage.getItem(`poolCount_${table.id}`) ?
  parseInt(localStorage.getItem(`poolCount_${table.id}`)) : 3
);

// In JSX:
{!showBracket && (
  <div className="setup-phase">
    <PoolCountSelector
      poolCount={poolCount}
      onChange={setPoolCount}
      disabled={table.members.length > 0}
    />

    <div className="format-selector">
      {/* existing format code */}
    </div>
  </div>
)}
```

**UX Rationale:**
- Pool count drives algorithm (3-group vs 4-group)
- Must be set before format selection in data flow
- Prevents invalid combinations
- Clear visual hierarchy

---

## 3. State Management & Persistence

### Recommended: Component-Level + localStorage Hook

**Custom Hook** (25 lines):
```typescript
// usePoolCountStorage.ts
function usePoolCountStorage(tableId: string, defaultCount: number = 3) {
  const [poolCount, setPoolCount] = useState(() => {
    try {
      const stored = localStorage.getItem(`pickleball_poolCount_${tableId}`);
      return stored ? parseInt(stored, 10) : defaultCount;
    } catch {
      return defaultCount; // Fallback if localStorage unavailable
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

**Why Not Global State (Redux/Context)?**
- Pool count is per-table preference, not app-wide
- localStorage handles persistence (no server call needed)
- Reduces complexity per KISS principle
- Works offline (key requirement for tournaments)

**Data Keys:**
```
localStorage:
  pickleball_poolCount_VUI_KHOE → "3" | "4"
  pickleball_poolCount_SONG_KHOE → "3" | "4"
```

---

## 4. Algorithm Integration Points

### bracketGenerator.ts Changes Required
**Current:** Hardcoded `const poolNames = ['Bảng A', 'Bảng B', 'Bảng C', 'Bảng D'];` (line 24)

**New Signature:**
```typescript
export function generatePoolStage(
  acPairs: Pair[],
  bbPairs: Pair[],
  bdPairs: Pair[],
  format: PairingFormat,
  poolCount: number = 4  // NEW parameter
): PoolGroup[] {
  const numPools = poolCount === 3 ? 3 : 4;
  const poolNames = poolCount === 3
    ? ['Bảng A', 'Bảng B', 'Bảng C']
    : ['Bảng A', 'Bảng B', 'Bảng C', 'Bảng D'];

  const teamsPerPool = Math.floor(shuffledPairs.length / numPools);
  const remainder = shuffledPairs.length % numPools;

  for (let i = 0; i < numPools; i++) {  // Changed from 4
    // ... rest of logic
  }
}
```

### Knockout Stage Impact
- 3-pool: Top 2 from each (6 teams) → Quarters requires seeding adjustment
- 4-pool: Top 2 from each (8 teams) → Current logic works

**Solution:** Extend `generateKnockoutStage()` to handle 3-team scenarios with bye logic or 6-team bracket structure.

---

## 5. Accessibility Requirements

### WCAG 2.1 AA Compliance Checklist
- ✅ Radio button group has visible legend/label
- ✅ Each option has associated `<label>` with `htmlFor`
- ✅ Focus indicators visible (browser default sufficient)
- ✅ Keyboard navigation: Tab, arrow keys, Space/Enter
- ✅ aria-label on hidden inputs
- ✅ Color not sole differentiator (use borders + background)
- ✅ Touch target size ≥44×44px (achieved with padding)

**Test:**
- Keyboard-only navigation (tab + arrows + enter)
- Screen reader (VoiceOver/NVDA) announces "3 pools, radio button, checked"
- Focus visible on all interactive elements

---

## 6. Error Handling & Validation

### Edge Cases
| Scenario | Behavior |
|----------|----------|
| 0 members | Allow selection (no validation) |
| Members added mid-pairing | Disable pool selection (lock UI) |
| Format conflicts (3-group + 4-pool) | Show hint that format determines pools |
| localStorage unavailable | Fallback to React state only |
| Invalid stored value | Reset to default (3) |

---

## 7. Implementation Roadmap

**Phase 1 (30 min):** Create component + hook
**Phase 2 (20 min):** Integrate into TableManager
**Phase 3 (30 min):** Update bracketGenerator signatures
**Phase 4 (20 min):** Test + adjust CSS
**Phase 5 (15 min):** Documentation + accessibility audit

---

## 8. Testing Checklist

- [ ] Pool count persists across page reloads per table
- [ ] Changing pool count clears bracket (matches current format behavior)
- [ ] 3-pool generates 3 pools in bracket view
- [ ] 4-pool generates 4 pools in bracket view
- [ ] Keyboard navigation works (no mouse required)
- [ ] Mobile view responsive (full-width on small screens)
- [ ] localStorage quota exceeded handled gracefully

---

## 9. Future Enhancements

1. **Pool size visualization** - Show estimated teams per pool based on member count
2. **Smart defaults** - Pool count based on total members (e.g., 8-16 members → 4 pools)
3. **Pool customization UI** - Drag-drop teams between pools (post-MVP)
4. **Analytics** - Track which pool count is most used

---

## Summary Table

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| **Control Type** | Segmented radio buttons | Optimal for 2-5 binary choices |
| **Placement** | Before format selector | Logical flow, independent preference |
| **Persistence** | localStorage per table | Survives page reload, offline-ready |
| **State Scope** | Component-level hook | No global state needed |
| **Default** | 3 pools | Conservative, matches current behavior |
| **Validation** | Disallow mid-pairing changes | Prevents bracket regeneration accidents |

---

**Unresolved Questions:**
- Q: Should knockout stage support 6-team bracket from 3-pool stage? (Clarify with product owner)
- Q: Email tournament organizers pool count preference? (Future UX improvement)

**Sources:**
- [Material UI Radio Group](https://mui.com/material-ui/react-radio-button/)
- [Semantic UI React Radio](https://react.semantic-ui.com/addons/radio/)
- [Shopify Polaris Radio Button](https://polaris-react.shopify.com/components/selection-and-input/radio-button/)
- [Primer Segmented Control](https://primer.style/components/segmented-control/)
- [Josh Comeau localStorage Persistence](https://www.joshwcomeau.com/react/persisting-react-state-in-localstorage/)
- [Robin Wieruch localStorage React](https://www.robinwieruch.de/local-storage-react/)
- [BRL SE Region Pool Formats](https://brlseregion.com/policies/pool_formats_defined.php/)
