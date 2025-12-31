# Phase 2: UI Component Creation

## Context

- **Plan:** [plan.md](./plan.md)
- **Previous:** [Phase 1: Type System](./phase-01-type-system-state-hook.md)
- **Research:** [researcher-ui-patterns-report.md](./research/researcher-ui-patterns-report.md)
- **Code Standards:** [code-standards.md](/docs/code-standards.md)

## Overview

Create `PoolCountSelector` component with segmented radio button UI. Follows existing codebase patterns for component structure.

## Key Insights

- Segmented radio buttons optimal for 2 binary choices
- Must be WCAG 2.1 AA accessible (keyboard, screen reader)
- Vietnamese labels: "3 Bang" / "4 Bang"
- Disable when bracket already generated

## Requirements

1. Segmented control with 3/4 options
2. Vietnamese labels
3. Keyboard navigation (Tab + Arrow keys)
4. ARIA labels for screen readers
5. Disabled state styling
6. Props: poolCount, onChange, disabled

## Architecture

```
PoolCountSelector.tsx
  Props:
    - poolCount: PoolCount
    - onChange: (count: PoolCount) => void
    - disabled?: boolean

  Structure:
    <fieldset>
      <legend>So Bang (Pools)</legend>
      <div role="radiogroup">
        <label><input type="radio" /> 3 Bang</label>
        <label><input type="radio" /> 4 Bang</label>
      </div>
    </fieldset>
```

## Related Files

| File | Purpose |
|------|---------|
| `src/components/PoolCountSelector.tsx` | NEW - selector component |
| `src/App.css` | Styles (Phase 5) |

---

## Implementation Steps

### Step 1: Create Component File

Create `src/components/PoolCountSelector.tsx`:

```typescript
import type { PoolCount } from '../types';

interface PoolCountSelectorProps {
  poolCount: PoolCount;
  onChange: (count: PoolCount) => void;
  disabled?: boolean;
}

export function PoolCountSelector({
  poolCount,
  onChange,
  disabled = false
}: PoolCountSelectorProps) {
  const options: { value: PoolCount; label: string; desc: string }[] = [
    { value: 3, label: '3 Bang', desc: '3 nhom vong bang' },
    { value: 4, label: '4 Bang', desc: '4 nhom vong bang' }
  ];

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value, 10) as PoolCount;
    onChange(value);
  };

  return (
    <fieldset className="pool-count-selector" disabled={disabled}>
      <legend className="pool-count-label">So Bang (Pools)</legend>
      <div className="pool-count-options" role="radiogroup" aria-label="Chon so bang">
        {options.map((option) => (
          <label
            key={option.value}
            className={`pool-count-option ${poolCount === option.value ? 'active' : ''}`}
          >
            <input
              type="radio"
              name="poolCount"
              value={option.value}
              checked={poolCount === option.value}
              onChange={handleChange}
              disabled={disabled}
              aria-label={`${option.value} pools`}
            />
            <span className="pool-count-button">
              <span className="pool-count-value">{option.label}</span>
              <small className="pool-count-desc">{option.desc}</small>
            </span>
          </label>
        ))}
      </div>
      <p className="pool-count-hint">Chon truoc khi boc cap</p>
    </fieldset>
  );
}
```

### Step 2: Export from Components

If using barrel export (future), add to `src/components/index.ts`:
```typescript
export { PoolCountSelector } from './PoolCountSelector';
```

---

## Todo List

- [ ] Create `src/components/PoolCountSelector.tsx`
- [ ] Implement radio group with 3/4 options
- [ ] Add Vietnamese labels
- [ ] Add ARIA attributes for accessibility
- [ ] Add disabled state handling
- [ ] Verify component renders (visual check)

---

## Success Criteria

- [ ] Component renders two radio options (3 Bang, 4 Bang)
- [ ] Clicking option calls `onChange` with correct value
- [ ] Active state visually distinguishes selected option
- [ ] Disabled prop prevents interaction
- [ ] Keyboard navigation works (Tab into, Arrow between)
- [ ] Screen reader announces "3 pools, radio button" pattern
- [ ] No TypeScript errors

---

## Accessibility Checklist

- [ ] `<fieldset>` groups controls
- [ ] `<legend>` provides label
- [ ] `role="radiogroup"` on container
- [ ] `aria-label` on each input
- [ ] Focus visible on keyboard navigation
- [ ] Touch target >= 44x44px (via padding)

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| CSS class conflicts | Low | Low | Use specific prefix `pool-count-` |
| Missing accessibility | Medium | Medium | Use checklist above |

---

## Security Considerations

- No user input processed (only predefined values 3/4)
- No XSS risk (React escapes content)

---

## Next Steps

After completion, proceed to [Phase 3: TableManager Integration](./phase-03-tablemanager-integration.md)
