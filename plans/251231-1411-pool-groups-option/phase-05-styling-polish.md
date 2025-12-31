# Phase 5: Styling & Polish

## Context

- **Plan:** [plan.md](./plan.md)
- **Previous:** [Phase 4: Algorithm Enhancement](./phase-04-algorithm-enhancement.md)
- **Research:** [researcher-ui-patterns-report.md](./research/researcher-ui-patterns-report.md)

## Overview

Add CSS styles for `PoolCountSelector` component. Ensure responsive design, print-friendly output, and accessibility compliance.

## Key Insights

- Match existing `.format-selector` visual style
- Segmented buttons with active state highlighting
- Mobile: stack vertically on small screens
- Print: hide selector (no-print)
- Color scheme: green accent for active state

## Requirements

1. Segmented button group styling
2. Active state with green background
3. Disabled state with reduced opacity
4. Responsive: stack on mobile (<480px)
5. Print: hide with `@media print`
6. Focus state for keyboard navigation

## Related Files

| File | Purpose |
|------|---------|
| `src/App.css` | Add styles |

---

## Implementation Steps

### Step 1: Add Component Styles

Add to `src/App.css` after format-selector styles:

```css
/* Pool Count Selector */
.pool-count-selector {
  margin: 16px 0;
  padding: 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #fafafa;
}

.pool-count-label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.pool-count-options {
  display: flex;
  gap: 12px;
}

.pool-count-option {
  flex: 1;
  cursor: pointer;
}

.pool-count-option input[type="radio"] {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.pool-count-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 16px;
  border: 2px solid #ddd;
  border-radius: 6px;
  background: white;
  transition: all 0.2s ease;
  text-align: center;
}

.pool-count-button:hover {
  border-color: #4CAF50;
  background: #f5fff5;
}

.pool-count-option input[type="radio"]:checked + .pool-count-button {
  background: #4CAF50;
  color: white;
  border-color: #45a049;
}

.pool-count-option input[type="radio"]:focus + .pool-count-button {
  outline: 2px solid #4CAF50;
  outline-offset: 2px;
}

.pool-count-option input[type="radio"]:disabled + .pool-count-button {
  opacity: 0.5;
  cursor: not-allowed;
  background: #f5f5f5;
}

.pool-count-value {
  font-size: 16px;
  font-weight: 600;
}

.pool-count-desc {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 4px;
}

.pool-count-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
  text-align: center;
}

/* Disabled fieldset state */
.pool-count-selector[disabled] {
  opacity: 0.6;
}

.pool-count-selector[disabled] .pool-count-option {
  cursor: not-allowed;
}
```

### Step 2: Add Responsive Styles

```css
/* Responsive: Mobile */
@media (max-width: 480px) {
  .pool-count-options {
    flex-direction: column;
  }

  .pool-count-button {
    padding: 10px 12px;
  }
}
```

### Step 3: Add Print Styles

```css
/* Print: Hide selector */
@media print {
  .pool-count-selector {
    display: none;
  }
}
```

### Step 4: Verify Focus States

Ensure focus visible for keyboard users:

```css
/* High contrast focus for accessibility */
@media (prefers-reduced-motion: no-preference) {
  .pool-count-button {
    transition: all 0.2s ease;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pool-count-button {
    transition: none;
  }
}
```

---

## Complete CSS Block

```css
/* ==========================================
   Pool Count Selector
   ========================================== */
.pool-count-selector {
  margin: 16px 0;
  padding: 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #fafafa;
}

.pool-count-selector[disabled] {
  opacity: 0.6;
}

.pool-count-label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.pool-count-options {
  display: flex;
  gap: 12px;
}

.pool-count-option {
  flex: 1;
  cursor: pointer;
}

.pool-count-selector[disabled] .pool-count-option {
  cursor: not-allowed;
}

.pool-count-option input[type="radio"] {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.pool-count-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  min-height: 60px;
  border: 2px solid #ddd;
  border-radius: 6px;
  background: white;
  text-align: center;
}

@media (prefers-reduced-motion: no-preference) {
  .pool-count-button {
    transition: all 0.2s ease;
  }
}

.pool-count-button:hover {
  border-color: #4CAF50;
  background: #f5fff5;
}

.pool-count-option input[type="radio"]:checked + .pool-count-button {
  background: #4CAF50;
  color: white;
  border-color: #45a049;
}

.pool-count-option input[type="radio"]:focus + .pool-count-button {
  outline: 2px solid #4CAF50;
  outline-offset: 2px;
}

.pool-count-option input[type="radio"]:disabled + .pool-count-button {
  opacity: 0.5;
  cursor: not-allowed;
  background: #f5f5f5;
}

.pool-count-value {
  font-size: 16px;
  font-weight: 600;
}

.pool-count-desc {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 4px;
}

.pool-count-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
  text-align: center;
}

/* Responsive */
@media (max-width: 480px) {
  .pool-count-options {
    flex-direction: column;
  }

  .pool-count-button {
    padding: 10px 12px;
    min-height: 50px;
  }
}

/* Print */
@media print {
  .pool-count-selector {
    display: none;
  }
}
```

---

## Todo List

- [ ] Add `.pool-count-selector` base styles
- [ ] Add `.pool-count-button` interactive states
- [ ] Add checked state with green background
- [ ] Add focus state for accessibility
- [ ] Add disabled state styling
- [ ] Add responsive styles for mobile
- [ ] Add print media query to hide
- [ ] Add prefers-reduced-motion support
- [ ] Visual test on desktop (Chrome, Firefox, Safari)
- [ ] Visual test on mobile viewport
- [ ] Test print preview

---

## Success Criteria

- [ ] Selector visually matches format-selector style
- [ ] Active option has green background (#4CAF50)
- [ ] Hover state shows green border
- [ ] Focus ring visible on keyboard navigation
- [ ] Disabled state shows 50% opacity
- [ ] Mobile (<480px): options stack vertically
- [ ] Print: selector not visible
- [ ] Touch targets >= 44x44px
- [ ] Reduced motion respected

---

## Accessibility Checklist

- [ ] Color contrast ratio >= 4.5:1 (text on background)
- [ ] Focus visible on all interactive elements
- [ ] Touch target size >= 44x44px
- [ ] Color not sole indicator (border + background change)
- [ ] Works with prefers-reduced-motion

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| CSS class collision | Low | Low | Use specific prefix |
| Focus not visible | Low | Medium | Explicit outline styles |
| Mobile overflow | Low | Low | Test flex-direction change |

---

## Security Considerations

- CSS only, no security impact

---

## Next Steps

After completion, proceed to [Phase 6: Testing & Validation](./phase-06-testing-validation.md)
