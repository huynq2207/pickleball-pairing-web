# Codebase Summary - Pickleball Pairing Web

**Last Updated:** 2025-12-31
**Total Files:** 38
**Total Lines:** ~5,000+ (excluding dist, node_modules)
**Primary Language:** TypeScript/React

## Directory Structure

```
pickleball-pairing-web/
├── src/
│   ├── components/          # React UI components
│   ├── utils/              # Business logic utilities
│   ├── types.ts            # TypeScript type definitions
│   ├── App.tsx             # Main app component
│   ├── main.tsx            # React entry point
│   ├── App.css             # Global styles
│   └── index.css           # Base styles
├── public/                 # Static assets
│   └── sample-vui-khoe.csv # Sample CSV for testing
├── .claude/                # Claude Code configurations
│   └── workflows/          # Development workflows
├── docs/                   # Documentation
├── package.json            # Dependencies
├── Dockerfile              # Container configuration
├── nginx.conf              # Nginx web server config
├── vite.config.ts          # Vite build configuration
├── tsconfig.json           # TypeScript config
├── eslint.config.js        # Linting rules
└── README.md               # Project overview
```

## Source Code Structure

### `/src/types.ts` - Type Definitions

Central type definitions for the entire application:

**Key Types:**
- `Group` - Union type: 'A' | 'B' | 'C' | 'D'
- `PairingFormat` - '3-group' | '4-group'
- `Member` - Player in tournament (id, name, group, tableId)
- `Pair` - Two players as a team (player1, player2, type: AC/BB/BD)
- `Match` - Game between two pairs (id, matchNumber, pairAC, pairBB, timing)
- `PoolGroup` - Round-robin pool (teams, matches, standings)
- `Standing` - Pool standings entry (team, played, won, lost, points, rank)
- `KnockoutRound` - Elimination round (roundName, matches)
- `Table` - Tournament table (id, name, members, poolGroups, knockoutRounds)
- `TournamentConfig` - Settings (matchDuration, totalTime, min/maxMatchesPerPerson)

**Design Notes:**
- Uses union types for type safety (Group, PairingFormat)
- Clear separation between data entities and gameplay concepts
- Supports both 3-group and 4-group formats through flexible pair types

### `/src/components/` - React Components

**Component Hierarchy:**
```
App.tsx (State: tables, activeTableIndex)
  └─ TableManager.tsx (State: bracket generated, current view)
      ├─ CSVImporter.tsx (Form: CSV file, Google Sheets URL)
      ├─ MemberList.tsx (Display: members, group balance warnings)
      └─ (Conditional rendering)
          ├─ BracketView.tsx (Display: pool stage + knockout)
          │   ├─ PoolStageView.tsx (Display: 4 pool groups)
          │   └─ Knockout rounds display
          └─ Edit form (when not generated)
```

**Component Responsibilities:**

1. **App.tsx** (~70 lines)
   - Manages 2 tournament tables (VUI KHOẺ, SỐNG KHOẺ)
   - Tab-based navigation between tables
   - Delegates to TableManager

2. **TableManager.tsx** (~200+ lines)
   - Main state container for single table
   - Manages bracket generation state
   - Orchestrates sub-components
   - Handles form submission for pairing

3. **CSVImporter.tsx** (~150+ lines)
   - CSV file upload and parsing
   - Google Sheets URL input
   - Data preview display
   - Validation and error messages

4. **MemberList.tsx** (~150+ lines)
   - Display members with group assignment
   - Add/remove member functionality
   - Group change dropdown
   - Group balance warnings (A=C, B even)
   - Member count display

5. **BracketView.tsx** (~200+ lines)
   - Main bracket display container
   - Pool stage rendering
   - Knockout bracket rendering
   - Print button handler
   - Navigation between stages

6. **PoolStageView.tsx** (~150+ lines)
   - Renders 4 pool groups (A, B, C, D)
   - Displays teams per pool
   - Shows standings if available
   - Color-coded pair types

### `/src/utils/` - Business Logic

**1. pairingAlgorithm.ts** (~250+ lines)

Core algorithm for creating pairs:

```typescript
export function createPairs(
  members: Member[],
  format: PairingFormat
): PairingResult
```

**Logic:**
- Groups members by category (A, B, C, D)
- 3-group format: Creates AC pairs and BB pairs
- 4-group format: Creates AC pairs and BD pairs
- Shuffles each group for randomness
- Validates group balance, returns warnings
- Min-max constraints to handle odd numbers

**Key Functions:**
- `shuffleArray<T>()` - Fisher-Yates shuffle
- `createPairs()` - Main pairing function
- Returns `PairingResult` with pairs and warnings

**Constraints Checked:**
- A count = C count (for AC pairs)
- B count must be even (for BB pairs)
- D count = B count (for 4-group BD pairs)

**2. bracketGenerator.ts** (~300+ lines)

Generates tournament structure:

```typescript
export function generatePoolStage(
  acPairs: Pair[],
  bbPairs: Pair[],
  bdPairs: Pair[],
  format: PairingFormat
): PoolGroup[]

export function generateKnockoutRounds(
  poolGroups: PoolGroup[]
): KnockoutRound[]
```

**Pool Stage Logic:**
- Combines AC/BB or AC/BD pairs based on format
- Shuffles all pairs
- Divides into 4 equal pools (A, B, C, D)
- Generates round-robin matches within each pool
- Every team plays every other team in pool once

**Knockout Logic:**
- Extracts top finishers from each pool
- Creates quarter-finals (8 teams → 4)
- Creates semi-finals (4 teams → 2)
- Creates finals (2 teams → 1 winner)

**Standing Calculation:**
- Win = 3 points, Loss = 0 points
- Ranks teams by points
- Tiebreaker: head-to-head, goal difference (future)

**3. csvParser.ts** (~200+ lines)

CSV input/output handling:

```typescript
export function parseCSV(csvText: string): Member[]
export function exportCSVFromBracket(bracket: BracketData): string
```

**Parsing Features:**
- Auto-detects header row (looks for "Tên,Nhóm" pattern)
- Handles both header and no-header formats
- Validates group values (A/B/C/D, case-insensitive)
- Generates unique IDs for members
- Returns descriptive error messages

**Export Features:**
- Exports bracket as CSV with match details
- Includes pair assignments and results
- UTF-8 encoding

**4. googleSheets.ts** (~150+ lines)

Google Sheets integration:

```typescript
export async function fetchGoogleSheetData(
  sheetUrl: string
): Promise<Member[]>
```

**Features:**
- Parses Google Sheets public URL
- Extracts spreadsheet ID and sheet GID
- Uses CORS proxy for cross-origin access
- Converts sheet rows to Member objects
- Error handling for private/deleted sheets
- Timeout handling for slow connections

**URL Format Supported:**
- `https://docs.google.com/spreadsheets/d/{ID}/edit?gid={GID}#gid={GID}`

## State Management

**Current Approach:** React local state (useState)

```typescript
// App.tsx
const [tables, setTables] = useState<Table[]>([...])
const [activeTableIndex, setActiveTableIndex] = useState(0)

// TableManager.tsx
const [members, setMembers] = useState<Member[]>([])
const [bracketGenerated, setBracketGenerated] = useState(false)
const [bracket, setBracket] = useState<BracketData | null>(null)
```

**State Flow:**
1. User imports CSV/Google Sheets → Members state updated
2. User clicks pairing → Algorithm generates pairs → Bracket state set
3. BracketView renders based on bracket state
4. Switch table → Different table data displayed

**No State Management Library:** Chosen for simplicity (no Redux/Zustand needed)

## Styling Architecture

**Approach:** CSS file with utility classes

**Key Classes:**
- `.app` - Main container
- `.app-header`, `.app-footer` - Layout
- `.table-tabs` - Tab navigation
- `.member-item`, `.member-list` - Member display
- `.pool-group`, `.pool-team` - Pool visualization
- `.bracket-match` - Match display
- `.pair-ac`, `.pair-bb` - Pair type coloring
- `.no-print` - Hide from print

**Print Optimization:**
- `@media print` - Hides nav buttons, adjusts spacing
- Page break rules for proper multi-page printing
- Removes shadows and unnecessary colors

**CSS Statistics:**
- ~600 lines of CSS
- Responsive breakpoints: 768px, 1024px
- Color scheme: Light background, blue/green accents
- Vietnamese labels throughout

## Data Flow Diagram

```
User Input
  ↓
┌─────────────────────────────────────┐
│ CSVImporter / MemberList            │
│ (File upload, Google Sheets, manual) │
└──────────────┬──────────────────────┘
               ↓
           csvParser / googleSheets
               ↓
          Members[] stored in state
               ↓
    ┌──────────────────────────┐
    │ User clicks "Bốc cặp"    │
    └──────────────┬───────────┘
                   ↓
      pairingAlgorithm.createPairs()
                   ↓
             Pairs[] created
                   ↓
      bracketGenerator.generatePoolStage()
           + generateKnockoutRounds()
                   ↓
          Bracket data structure
                   ↓
          BracketView displays
               ↓
         User prints or exports
```

## Key Algorithms

### Pairing Algorithm
- **Time Complexity:** O(n log n) due to shuffle
- **Space Complexity:** O(n) for pair storage
- **Fairness:** Best-effort (groups must be balanced)

### Pool Stage Generation
- **Algorithm:** Round-robin (all-play-all)
- **Matches per pool:** n*(n-1)/2 where n = teams per pool
- **Time Complexity:** O(p*n²) where p=4 pools, n=teams/pool

### Knockout Generation
- **Algorithm:** Single elimination
- **Structure:** 8→4→2→1 (3 rounds)
- **Fixed:** Always 8 teams (top 2 per pool)

## Testing Strategy

**Current Status:** No automated tests

**Recommended Testing:**
- Unit tests for algorithms (pairingAlgorithm, bracketGenerator)
- Component tests for forms (CSVImporter, MemberList)
- E2E tests for full workflow (import → pairing → display)
- CSV parsing edge cases (special characters, encoding)

## Build & Development

**Build Process:**
```bash
npm run build       # TypeScript compile + Vite build
npm run dev         # Vite dev server with HMR
npm run lint        # ESLint checks
npm run preview     # Preview production build
```

**Build Output:**
- TypeScript → JavaScript (ES2020)
- JSX → React functions
- CSS → Bundled stylesheet
- Assets → Optimized and hashed
- Final: `/dist/` directory (single HTML + CSS + JS)

**Vite Configuration:**
- React plugin for JSX support
- CSS handling with minification
- Asset optimization
- Source maps for debugging

## Dependencies

**Runtime Dependencies:**
- `react@19.2.0` - UI framework
- `react-dom@19.2.0` - DOM rendering

**Development Dependencies:**
- `vite@7.2.4` - Build tool
- `typescript@5.9.3` - Language
- `eslint@9.39.1` - Linting
- React & TypeScript type definitions
- ESLint plugins for React/TypeScript

**Total Dependencies:** 2 production, 8 development
**Bundle Size:** ~40KB (gzipped)

## Performance Characteristics

**Memory Usage:**
- Members list: ~1KB per member
- 100 members = ~100KB
- Pairs: ~2KB per pair
- 50 pairs = ~100KB
- Total state for large tournament: ~500KB

**Time Benchmarks (estimated):**
- Pairing generation (100 members): <100ms
- Pool stage generation (50 pairs): <50ms
- Knockout generation: <10ms
- CSV parsing: <50ms
- Google Sheets import: 2-5 seconds (network dependent)

## Browser Compatibility

**Supported Browsers:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Required Features:**
- ES2020 JavaScript
- CSS Grid/Flexbox
- Fetch API
- Modern DOM APIs

## Deployment Architecture

**Local Development:**
- Vite dev server on port 5173
- Hot module replacement (HMR)
- Fast refresh for React

**Production Deployment:**
- Docker multi-stage build
- Vite production build in Node image
- Built artifacts copied to Nginx
- Served on port 8080 (Cloud Run)
- Nginx handles SPA routing (index.html fallback)

**Deployment Command:**
See `/docs/deployment-guide.md` for full gcloud command and environment setup.

## Code Organization Principles

1. **Separation of Concerns:**
   - Types separate from implementation
   - Utils isolated from components
   - Business logic in utils, UI in components

2. **Type Safety:**
   - Strict TypeScript throughout
   - No `any` types
   - Exhaustive checks for union types

3. **Naming Conventions:**
   - Files: kebab-case (component-name.tsx)
   - Components: PascalCase (TableManager)
   - Functions: camelCase (createPairs)
   - Constants: UPPER_CASE (GROUP_OPTIONS)
   - Types: PascalCase (Member, Pair)

4. **Component Composition:**
   - Single responsibility principle
   - Prop-based communication
   - Callback functions for events
   - No deeply nested components

5. **Error Handling:**
   - Try-catch for async operations
   - User-friendly error messages
   - Validation before processing
   - Warning alerts for data issues

## Future Improvements

1. **Testing:** Add Jest + React Testing Library
2. **State Management:** Consider Zustand if complexity grows
3. **Performance:** Memoize expensive computations (useMemo)
4. **Accessibility:** WCAG 2.1 compliance
5. **Internationalization:** Support multiple languages
6. **Persistence:** Add localStorage/database
7. **Analytics:** Track tournament statistics
8. **Mobile:** Optimize for phone viewing/printing

## Documentation Files

- `README.md` - Quick start and overview
- `/HUONG_DAN_SU_DUNG.md` - Full user guide (Vietnamese)
- `/TOURNAMENT_BRACKET.md` - Bracket format specification
- `/IMPLEMENTATION_PLAN.md` - Development roadmap
- `/docs/` - Technical documentation suite
