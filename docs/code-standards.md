# Code Standards - Pickleball Pairing Web

**Version:** 1.0
**Last Updated:** 2025-12-31
**Enforced By:** TypeScript, ESLint, Code Review

## Overview

This document defines coding standards, conventions, and best practices for the Pickleball Pairing Web project. All contributors must adhere to these standards.

**Key Principles:**
- Type safety first (strict TypeScript)
- Readability over cleverness
- Consistency across codebase
- Fail fast with clear errors
- DRY (Don't Repeat Yourself)
- SOLID principles where applicable

## File Organization

### Directory Structure

```
src/
├── components/          # React components only
│   ├── Component.tsx    # One component per file
│   ├── Component.css    # Component-specific styles (optional)
│   └── index.ts         # (future) Barrel exports
├── utils/              # Pure utility functions
│   ├── algorithmName.ts
│   ├── parserName.ts
│   └── integrationName.ts
├── types.ts            # All TypeScript type definitions
├── App.tsx             # Root component
├── main.tsx            # Entry point
└── index.css           # Global styles

public/
├── sample-vui-khoe.csv # Sample data
└── vite.svg            # Static assets

docs/
├── *.md                # Technical documentation

tests/                  # (future)
├── unit/
├── components/
└── integration/

.claude/
├── workflows/          # Claude Code workflows
└── skills/            # AI skills
```

### File Naming

**Components:**
- File: `PascalCase.tsx` (e.g., `TableManager.tsx`, `CSVImporter.tsx`)
- CSS: `kebab-case.css` or colocated (e.g., `table-manager.css`)
- Contains exactly ONE React component per file
- Export as default

**Utilities:**
- File: `camelCase.ts` (e.g., `pairingAlgorithm.ts`, `csvParser.ts`)
- Use descriptive names (verb + noun: parse, generate, create)
- Can export multiple functions
- No default exports

**Types:**
- File: `types.ts` (single source of truth)
- No logic, only type definitions
- Export all public types

**Tests:**
- Pattern: `*.test.ts` or `*.spec.ts`
- Same directory as source file
- Mirror directory structure

## TypeScript Standards

### Configuration

**File: `tsconfig.json`**
```json
{
  "strict": true,
  "noImplicitAny": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true,
  "noImplicitReturns": true,
  "noFallthroughCasesInSwitch": true
}
```

**Strict mode enforced.** All TypeScript errors must be resolved, no `@ts-ignore` without justification.

### Type Definitions

**DO:**
```typescript
// Use union types for restricted values
export type Group = 'A' | 'B' | 'C' | 'D';
export type PairingFormat = '3-group' | '4-group';

// Use interfaces for objects
export interface Member {
  id: string;
  name: string;
  group: Group;
  tableId: string;
}

// Use type for unions/generics
export type Result<T> = { success: true; data: T } | { success: false; error: string };

// Type function parameters and returns
function createPairs(members: Member[], format: PairingFormat): PairingResult {
  // ...
}
```

**DON'T:**
```typescript
// Avoid any
const obj: any = member; // WRONG

// Avoid implicit any
function createPairs(members, format) { // WRONG
  // ...
}

// Avoid overly generic naming
type Data = { /* ... */ }; // Too vague

// Avoid loose types
interface Member {
  [key: string]: any; // WRONG - defeats type safety
}
```

### Generics

**Use when appropriate:**
```typescript
// Generic utility function
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Generic type
interface Result<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### Type Narrowing

**Exhaustive checks required:**
```typescript
type Status = 'pending' | 'success' | 'error';

function handleStatus(status: Status) {
  switch (status) {
    case 'pending':
      return 'Loading...';
    case 'success':
      return 'Done!';
    case 'error':
      return 'Failed!';
    // TypeScript ensures all cases covered
  }
}

// For objects
if (member.group === 'A') {
  // TypeScript narrows type to members with group 'A'
}
```

## React Component Standards

### Component Structure

**Template:**
```typescript
import { useState } from 'react';
import type { Member, Table } from '../types';
import './table-manager.css'; // Optional: colocated styles

interface TableManagerProps {
  table: Table;
  onChange: (table: Table) => void;
}

export function TableManager({ table, onChange }: TableManagerProps) {
  // State declarations first
  const [members, setMembers] = useState<Member[]>(table.members);
  const [expanded, setExpanded] = useState(false);

  // Helper functions
  const handleAddMember = (name: string, group: Group) => {
    const newMember: Member = {
      id: `${Date.now()}`,
      name,
      group,
      tableId: table.id,
    };
    setMembers([...members, newMember]);
  };

  // Render
  return (
    <div className="table-manager">
      <header>
        <h2>{table.name}</h2>
      </header>
      {/* Content */}
    </div>
  );
}
```

**Key Points:**
1. Named exports (not default)
2. Props as typed interface
3. Destructure props
4. State declarations at top
5. Helper functions before return
6. Return single JSX element

### Props

**Guidelines:**
```typescript
// DO: Specific, typed props interface
interface ButtonProps {
  label: string;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

// DON'T: Accept any, loose props
function Button(props: any) { /* ... */ }

// DO: Use optional properties with defaults
function Card({ title, children, className = '' }: CardProps) {
  // ...
}

// DON'T: Prop drilling (pass through too many levels)
// Instead: Consider context or state restructuring
```

### Hooks

**Allowed Hooks:**
- `useState` - State management
- `useCallback` - Memoize callbacks (avoid recreating functions)
- `useMemo` - Memoize expensive computations
- `useEffect` - Side effects (minimize usage)
- `useRef` - DOM references (rare)

**Not Allowed (no external libraries):**
- `useContext` - Use local state management
- Custom hooks - Keep logic in utils

**Usage:**
```typescript
// useState: One line per state declaration
const [members, setMembers] = useState<Member[]>([]);
const [error, setError] = useState<string | null>(null);

// useCallback: For event handlers passed to children
const handleAddMember = useCallback((member: Member) => {
  setMembers([...members, member]);
}, [members]);

// useMemo: For expensive computations
const sortedMembers = useMemo(
  () => members.sort((a, b) => a.name.localeCompare(b.name)),
  [members]
);

// useEffect: Side effects only (minimize)
useEffect(() => {
  // Fetch or setup
  console.log('Component mounted');
  return () => {
    // Cleanup
  };
}, []); // Specify dependencies!
```

### Event Handlers

**Naming Convention:**
```typescript
// Pattern: handle + EventName + Element
const handleAddMember = () => { /* ... */ };
const handleDeleteMember = (id: string) => { /* ... */ };
const handleChangeGroup = (id: string, group: Group) => { /* ... */ };
const handleSubmitForm = (e: React.FormEvent) => { /* ... */ };
const handleClickButton = () => { /* ... */ };
```

**Type Handler Functions:**
```typescript
// Button click
onClick={(e: React.MouseEvent<HTMLButtonElement>) => { /* ... */ }}

// Form submission
onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  // ...
}}

// Input change
onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  // ...
}}

// Select change
onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
  const group = e.target.value as Group;
  // ...
}}
```

### JSX Guidelines

**DO:**
```typescript
// Use semantic HTML
<button onClick={handleClick}>Add</button>
<form onSubmit={handleSubmit}>
<input type="text" />
</form>

// Meaningful classes for styling
<div className="member-list">
<div className="member-item">

// Conditional rendering
{members.length > 0 && <MemberList members={members} />}
{showError && <ErrorMessage error={error} />}

// Map with key
{members.map((member) => (
  <MemberItem key={member.id} member={member} />
))}

// Use fragments to avoid wrapper divs
<>
  <Header />
  <Content />
</>
```

**DON'T:**
```typescript
// Avoid non-semantic elements for layout
<div onClick={handleClick}>Add</div> // Use button

// Avoid generic classes
<div className="box">
<span className="text">

// Avoid inline conditional logic
{showError === true && loading === false && <Error />}

// Use stable keys, not array index
{members.map((member, index) => (
  <MemberItem key={index} /> // WRONG - use member.id
))}
```

## Naming Conventions

### Variables and Functions

```typescript
// camelCase for variables
const memberCount = members.length;
let isProcessing = false;

// camelCase for functions
function createPairs(members: Member[]): Pair[] { /* ... */ }

// UPPER_CASE for constants
const MAX_MEMBERS_PER_POOL = 8;
const DEFAULT_MATCH_DURATION = 20; // minutes

// Booleans: start with is/has/can
const isSorted = true;
const hasError = false;
const canSubmit = form.isValid && !isProcessing;

// Avoid single letters except loop indices
for (let i = 0; i < members.length; i++) { /* ... */ }
// OK
const m = members; // BAD - unclear

// Descriptive names
function generatePoolStage(...) { /* ... */ } // Good
function genPool(...) { /* ... */ } // Bad

// Abbreviations: Avoid unless standard
const csvParser = parseCSV; // Better than csvParse
```

### Class/Interface Names (Types)

```typescript
// PascalCase for all types
type Group = 'A' | 'B' | 'C' | 'D'; // Enum-like type
interface Member { /* ... */ }
interface TableManagerProps { /* ... */ }

// Suffixes for clarity
// Props: [ComponentName]Props
interface CSVImporterProps { /* ... */ }

// Results: [Action]Result
interface PairingResult { /* ... */ }

// Events: [Noun] event handlers
interface OnMemberAddEvent { /* ... */ }

// Avoid: M prefix, redundant names
interface IMember { } // Outdated pattern
interface MemberMember { } // Redundant
```

### Constants

```typescript
// Configuration constants
const POOL_COUNT = 4;
const BRACKET_ROUNDS = 3; // Quarter, Semi, Final
const TABLE_NAMES = ['VUI_KHOE', 'SONG_KHOE'] as const;

// Error messages
const ERROR_MESSAGES = {
  INVALID_GROUP: 'Group must be A, B, C, or D',
  MISSING_MEMBERS: 'At least 4 members required',
  UNBALANCED_GROUPS: 'Groups A and C must have equal members',
};

// UI strings
const LABELS = {
  ADD_MEMBER: 'Add Member',
  IMPORT_CSV: 'Import CSV',
  GENERATE_BRACKET: 'Generate Bracket',
};
```

## Algorithm & Utility Standards

### Pure Functions

**Required:** All utilities in `/utils` must be pure functions.

```typescript
// GOOD: Pure function - no side effects, deterministic
export function createPairs(
  members: Member[],
  format: PairingFormat
): PairingResult {
  const groupA = members.filter(m => m.group === 'A');
  const groupB = members.filter(m => m.group === 'B');
  // ... calculation ...
  return { acPairs, bbPairs, warnings };
}

// BAD: Side effects, impure
let globalMembers: Member[] = [];
export function createPairs(members: Member[]) {
  globalMembers = members; // Side effect
  // ...
}
```

**Benefits:**
- Testable without mocks
- Reusable in different contexts
- Easy to reason about

### Error Handling

**Strategy: Return Results, Don't Throw**

```typescript
// GOOD: Return error in result
export function parseCSV(csvText: string): Result<Member[]> {
  try {
    const lines = csvText.split('\n');
    // ... validation ...
    if (invalid) {
      return { success: false, error: 'Invalid format' };
    }
    return { success: true, data: members };
  } catch (err) {
    return { success: false, error: 'Parse failed' };
  }
}

// In component
const result = parseCSV(csvText);
if (!result.success) {
  setError(result.error);
  return;
}
const members = result.data;

// OKAY for async: throw for unexpected errors
export async function fetchGoogleSheetData(url: string): Promise<Member[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch: ${response.statusText}`);
  }
  return parseResponse(await response.json());
}
```

### Comments & Documentation

**Rule: Code should be self-documenting. Comments explain WHY, not WHAT.**

```typescript
// GOOD: Comment explains reasoning
// Using Fisher-Yates shuffle for uniform randomization
// (native sort() has bias with small arrays)
function shuffleArray<T>(array: T[]): T[] {
  // ...
}

// GOOD: Complex algorithm gets explanation
// Pool stage uses round-robin format where each team
// plays every other team once. This ensures balanced
// match distribution and fairer standings.
function generateRoundRobinMatches(teams: Pair[]): Match[] {
  // ...
}

// BAD: Obvious from code
// Create a new array
const newArray = [...array];

// BAD: Outdated comment
// TODO: Fix this bug (when? by whom?)
// Better: TODO(username): Fix pairing logic by 2025-01-15
```

## Testing Standards (Future)

### Unit Tests

**File Naming:** `functionName.test.ts`

```typescript
import { createPairs } from '../utils/pairingAlgorithm';
import type { Member } from '../types';

describe('createPairs', () => {
  it('should create AC and BB pairs for 3-group format', () => {
    const members: Member[] = [
      { id: '1', name: 'Alice', group: 'A', tableId: 'test' },
      { id: '2', name: 'Bob', group: 'B', tableId: 'test' },
      { id: '3', name: 'Charlie', group: 'C', tableId: 'test' },
      { id: '4', name: 'David', group: 'B', tableId: 'test' },
    ];

    const result = createPairs(members, '3-group');

    expect(result.success).toBe(true);
    expect(result.acPairs).toHaveLength(1);
    expect(result.bbPairs).toHaveLength(1);
  });

  it('should warn when A and C counts differ', () => {
    // ...
    expect(result.warnings).toContain('A ≠ C');
  });
});
```

## Code Review Checklist

Before submitting PR, verify:

- [ ] TypeScript compiles without errors (`npm run build`)
- [ ] No ESLint violations (`npm run lint`)
- [ ] File names follow conventions (kebab-case files, PascalCase components)
- [ ] Types are explicit (no implicit `any`)
- [ ] Props interfaces defined for all components
- [ ] No console.log, debugger statements (except for legitimate logging)
- [ ] Error messages are user-friendly
- [ ] Complex logic has comments explaining WHY
- [ ] Functions have clear input/output types
- [ ] Tests pass for modified utilities
- [ ] No hardcoded values (use constants)
- [ ] Imports are organized (React first, types, utils, components, styles)

## Formatting & Linting

**ESLint Configuration:** See `eslint.config.js`

**Enforced Rules:**
- No unused variables
- No unused imports
- No implicit returns
- React best practices (hooks rules, keys in lists)
- TypeScript strict checks

**Format Before Commit:**
```bash
npm run lint   # Check for issues
npm run build  # Compile TypeScript
```

## Imports Organization

**Order:**
1. React imports
2. Type imports
3. Internal types
4. Internal utilities
5. Internal components
6. Styles

**Example:**
```typescript
import { useState, useCallback } from 'react';
import type { Member, Table } from '../types';
import { createPairs } from '../utils/pairingAlgorithm';
import { MemberList } from './MemberList';
import './table-manager.css';
```

## Documentation Standards

### TypeScript Types

```typescript
/**
 * Represents a pairing result with success status.
 * @param acPairs - Pairs of Group A with Group C
 * @param bbPairs - Pairs of Group B with Group B
 * @param warnings - Validation warnings about balance
 */
export interface PairingResult {
  acPairs: Pair[];
  bbPairs: Pair[];
  warnings: string[];
}
```

### Functions

```typescript
/**
 * Generates fair pairing for tournament participants.
 *
 * @param members - List of players to pair
 * @param format - Pairing format: 3-group (A-C vs B-B) or 4-group (A-C vs B-D)
 * @returns Pairing result with pairs and validation warnings
 * @throws Never - Returns error in result object instead
 *
 * @example
 * const result = createPairs(members, '3-group');
 * if (result.success) {
 *   console.log(result.acPairs, result.bbPairs);
 * }
 */
export function createPairs(
  members: Member[],
  format: PairingFormat
): PairingResult {
  // ...
}
```

## Git Commit Standards

**Message Format:**
```
<type>: <subject> (max 50 chars)

<body - detailed explanation, max 72 chars per line>

Fixes #<issue-number>
```

**Types:**
- `feat:` - New feature
- `fix:` - Bug fix
- `refactor:` - Code improvement
- `docs:` - Documentation
- `test:` - Tests
- `ci:` - CI/CD configuration
- `build:` - Build process

**Example:**
```
feat: add Google Sheets import functionality

Implements support for importing member lists directly from
Google Sheets public links. Includes validation, error handling,
and timeout management for network requests.

Fixes #15
```

## Performance Guidelines

### Memoization

Use `useMemo` and `useCallback` judiciously:

```typescript
// GOOD: Expensive computation
const sortedMembers = useMemo(
  () => [...members].sort((a, b) => a.name.localeCompare(b.name)),
  [members]
);

// GOOD: Callback passed to child
const handleAdd = useCallback((member: Member) => {
  setMembers([...members, member]);
}, [members]);

// BAD: Premature optimization (memoization cost > benefit)
const memberCount = useMemo(() => members.length, [members]);
```

### Bundle Size

- Keep components small and focused
- Lazy load if bundle exceeds 100KB
- Avoid unused dependencies
- Regular audits: `npm audit`

## Accessibility Basics

- Use semantic HTML (button, form, input, not divs)
- Meaningful alt text for images
- ARIA labels for complex controls
- Keyboard navigation support
- Sufficient color contrast (future requirement)

## Summary

Adhere to these standards for code quality, maintainability, and team collaboration. Questions? Consult the lead developer or check existing code patterns.

**Key Takeaways:**
- Strict TypeScript, zero `any`
- Self-documenting code with WHY comments
- Pure functions in utils
- Proper component structure
- Consistent naming (camelCase, PascalCase, UPPER_CASE)
- Type-safe React components
- No external state management (yet)
