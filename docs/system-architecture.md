# System Architecture - Pickleball Pairing Web

**Version:** 1.0
**Last Updated:** 2025-12-31
**Status:** MVP (Core Features Implemented)

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    User Browser (Client-Side)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Presentation Layer (React Components)        │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  App.tsx (State: tables, activeTable)                    │  │
│  │  ├─ TableManager (State: members, bracket)              │  │
│  │  │  ├─ CSVImporter (Form Input)                         │  │
│  │  │  ├─ MemberList (Display + Edit)                      │  │
│  │  │  ├─ BracketView (Display)                            │  │
│  │  │  │  └─ PoolStageView (Render pools)                  │  │
│  │  │  └─ [Knockout rendering]                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│         ↓                                                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │          Business Logic Layer (Utilities)                 │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  ┌─────────────────┐  ┌──────────────────────────────┐  │  │
│  │  │ pairingAlgorithm│  │ bracketGenerator             │  │  │
│  │  │─────────────────│  │──────────────────────────────│  │  │
│  │  │ createPairs()   │  │ generatePoolStage()          │  │  │
│  │  │ shuffleArray()  │  │ generateRoundRobin()         │  │  │
│  │  │                 │  │ generateKnockoutRounds()     │  │  │
│  │  │                 │  │ calculateStandings()         │  │  │
│  │  └─────────────────┘  └──────────────────────────────┘  │  │
│  │                                                          │  │
│  │  ┌──────────────────┐  ┌────────────────────────────┐  │  │
│  │  │ csvParser        │  │ googleSheets               │  │  │
│  │  │──────────────────│  │────────────────────────────│  │  │
│  │  │ parseCSV()       │  │ fetchGoogleSheetData()     │  │  │
│  │  │ exportCSV()      │  │ extractSheetID()           │  │  │
│  │  │ detectHeader()   │  │ parseGoogleURL()           │  │  │
│  │  └──────────────────┘  └────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│         ↓                                                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │            Data Layer (In-Memory State)                  │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  React State (useState):                                 │  │
│  │  • tables: Table[]                                       │  │
│  │    ├─ members: Member[]                                  │  │
│  │    ├─ poolGroups: PoolGroup[]                            │  │
│  │    └─ knockoutRounds: KnockoutRound[]                    │  │
│  │  • activeTableIndex: number                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│         ↓                                                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Styling Layer (CSS)                          │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  • App.css (Global styles + layout)                      │  │
│  │  • index.css (Base styles)                               │  │
│  │  • Component-specific styles (optional)                  │  │
│  │  • Print media queries (@media print)                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
         ↓ (CORS-enabled external API requests)                   │
┌─────────────────────────────────────────────────────────────────┐
│                  External Services                              │
├─────────────────────────────────────────────────────────────────┤
│  ├─ Google Sheets API (via CORS proxy)                          │
│  │  └─ fetchGoogleSheetData() → CSV export                     │
│  └─ Browser APIs                                                │
│     ├─ Fetch API (Google Sheets integration)                   │
│     ├─ File API (CSV import)                                   │
│     └─ Print API (Browser print dialog)                        │
└─────────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

### Component Tree

```
<App>                                    [Root state: tables, activeTable]
  └─ <TableManager>                     [State: members, bracket, view]
      ├─ <CSVImporter>                 [Form: CSV upload, GSheets link]
      │  └─ <FileInput>
      │  └─ <TextInput>
      │  └─ <PreviewDisplay>
      │
      ├─ <MemberList>                  [Display: members, edit form]
      │  ├─ <MemberItem>               [Each member row]
      │  │  ├─ <GroupSelect>           [Dropdown: A,B,C,D]
      │  │  └─ <DeleteButton>
      │  └─ <AddMemberForm>
      │     ├─ <TextInput>
      │     ├─ <GroupSelect>
      │     └─ <SubmitButton>
      │
      ├─ <BracketView>                 [Bracket display container]
      │  ├─ <PoolStageView>            [Pool stage rendering]
      │  │  ├─ <PoolGroup>             [Each of 4 pools]
      │  │  │  ├─ <PoolTeam>           [Each team in pool]
      │  │  │  └─ <PoolMatches>        [Matches in pool]
      │  │  │     └─ <PoolMatch>       [Individual match]
      │  │  └─ <PoolStandings>         [Standings table]
      │  │
      │  └─ [KnockoutStages]           [Quarters, Semis, Finals]
      │     ├─ <KnockoutRound>         [Each round]
      │     │  └─ <KnockoutMatch>      [Match pairs]
      │     └─ <BracketVisual>         [Visual bracket diagram]
      │
      └─ <ControlPanel>                [Buttons: print, re-pair, back]
         ├─ <PrintButton>
         ├─ <RepairButton>
         └─ <EditButton>
```

## Data Flow Architecture

### 1. Import Flow (CSV/Google Sheets)

```
User Action: Select CSV file or paste GSheets URL
    ↓
CSVImporter component triggers handler
    ↓
┌─────────────────────────────────────────┐
│ IF CSV File:                            │
│  FileInput.onChange → readAsText()      │
│  → csvParser.parseCSV(text)             │
│                                          │
│ IF Google Sheets URL:                   │
│  TextInput.onChange → validation        │
│  → googleSheets.fetchGoogleSheetData()  │
│  → CORS request to Google API           │
│  → JSON parse → CSV format              │
│  → csvParser.parseCSV(text)             │
└─────────────────────────────────────────┘
    ↓
Validation & Error Handling
    ├─ Check: 2 columns (Name, Group)
    ├─ Check: Group is A/B/C/D
    ├─ Auto-detect & skip header row
    └─ Handle parsing errors
    ↓
Member Array Created
    ├─ Generate unique IDs
    ├─ Assign tableId
    └─ Return Member[]
    ↓
MemberList.setMembers(array)
    ↓
UI Update: Show preview + group balance warnings
```

### 2. Pairing Generation Flow

```
User Action: Click "Bốc cặp & Tạo lịch thi đấu"
    ↓
TableManager.handleGenerateBracket()
    ├─ Validate members balance
    │  ├─ Check: A count = C count
    │  ├─ Check: B count is even
    │  └─ Show warnings if unbalanced
    ↓
pairingAlgorithm.createPairs(members, format)
    ├─ Group members by category (A, B, C, D)
    ├─ Shuffle each group (Fisher-Yates)
    ├─ Create AC pairs (min(A, C) pairs)
    ├─ Create BB pairs (floor(B / 2) pairs)
    ├─ Return PairingResult { acPairs, bbPairs, warnings }
    ↓
bracketGenerator.generatePoolStage(pairs, format)
    ├─ Combine pairs based on format
    ├─ Shuffle all pairs
    ├─ Divide into 4 pools evenly
    ├─ For each pool:
    │  ├─ generateRoundRobinMatches()
    │  │  ├─ Every team plays every team once
    │  │  ├─ Create Match objects
    │  │  └─ Calculate standings
    │  └─ createPoolGroup() with teams + matches
    ├─ Return PoolGroup[]
    ↓
bracketGenerator.generateKnockoutRounds(poolGroups)
    ├─ Extract top 2 finishers from each pool (8 teams)
    ├─ Create Quarter-Final bracket (8 → 4)
    ├─ Create Semi-Final bracket (4 → 2)
    ├─ Create Final bracket (2 → 1)
    ├─ Create KnockoutRound[] with matches
    ↓
setBracket({ poolGroups, knockoutRounds, timestamp })
    ↓
BracketView renders with pool stage + knockout
    ↓
Display summary popup:
    ├─ Total matches
    ├─ Total time
    ├─ Pool stage details
    └─ Knockout details
```

### 3. Display & Printing Flow

```
BracketView Component
    ├─ State: displayMode = 'pool' | 'knockout'
    ├─ State: selectedPoolIndex = 0-3
    │
    ├─ Pool Stage Display:
    │  ├─ PoolStageView renders all 4 pools
    │  ├─ Each pool shows:
    │  │  ├─ Pool name (Bảng A, B, C, D)
    │  │  ├─ Team list with pair type colors
    │  │  ├─ Round-robin matches
    │  │  └─ Standings table
    │  └─ Tabs to switch between pools
    │
    ├─ Knockout Display:
    │  ├─ Quarter-Finals bracket
    │  ├─ Semi-Finals bracket
    │  └─ Finals bracket
    │  └─ Visual bracket diagram (text-based)
    │
    └─ Print Action:
       ├─ CSS @media print hides navigation
       ├─ window.print() opens print dialog
       ├─ Page breaks optimize for 8.5x11
       └─ User selects printer or "Save as PDF"
```

## Type System Design

### Core Type Hierarchy

```
TypeScript Types (types.ts)
├─ Enumerations (Union types)
│  ├─ Group = 'A' | 'B' | 'C' | 'D'
│  ├─ PairingFormat = '3-group' | '4-group'
│  └─ PairType = 'AC' | 'BB' | 'BD'
│
├─ Entity Types (Interfaces)
│  ├─ Member
│  │  ├─ id: string
│  │  ├─ name: string
│  │  ├─ group: Group
│  │  └─ tableId: string
│  │
│  ├─ Pair
│  │  ├─ id: string
│  │  ├─ player1: Member
│  │  ├─ player2: Member
│  │  └─ type: PairType
│  │
│  ├─ Match
│  │  ├─ id: string
│  │  ├─ matchNumber: number
│  │  ├─ pairAC: Pair
│  │  ├─ pairBB: Pair (or BD)
│  │  ├─ startTime: number
│  │  ├─ endTime: number
│  │  └─ winner?: 'AC' | 'BB'
│  │
│  ├─ PoolGroup
│  │  ├─ id: string
│  │  ├─ name: string
│  │  ├─ teams: Pair[]
│  │  ├─ matches: Match[]
│  │  └─ standings?: Standing[]
│  │
│  ├─ Standing
│  │  ├─ team: Pair
│  │  ├─ played: number
│  │  ├─ won: number
│  │  ├─ lost: number
│  │  ├─ points: number
│  │  └─ rank: number
│  │
│  ├─ KnockoutRound
│  │  ├─ roundName: string
│  │  └─ matches: Match[]
│  │
│  ├─ Table
│  │  ├─ id: string
│  │  ├─ name: string
│  │  ├─ members: Member[]
│  │  ├─ poolGroups: PoolGroup[]
│  │  ├─ knockoutRounds: KnockoutRound[]
│  │  └─ pairingFormat: PairingFormat
│  │
│  └─ TournamentConfig
│     ├─ matchDuration: number
│     ├─ totalTime: number
│     ├─ minMatchesPerPerson: number
│     └─ maxMatchesPerPerson: number
│
└─ Result Types (Utilities)
   ├─ PairingResult
   │  ├─ acPairs: Pair[]
   │  ├─ bbPairs: Pair[]
   │  ├─ bdPairs: Pair[]
   │  └─ warnings: string[]
   │
   └─ ParseResult
      ├─ success: boolean
      ├─ data?: T
      └─ error?: string
```

### Type Relationships

```
Member
  ├─ used in: Pair.player1, Pair.player2
  ├─ grouped by: Group
  ├─ belongs to: Table
  └─ has: unique id per table

Pair
  ├─ consists of: 2 Members
  ├─ has type: PairType (AC, BB, BD)
  ├─ plays in: Match
  ├─ part of: PoolGroup.teams
  └─ has standing: Standing.team

Match
  ├─ between: pairAC vs pairBB
  ├─ part of: PoolGroup.matches or KnockoutRound.matches
  ├─ has result: winner ('AC' | 'BB')
  └─ scheduled: startTime, endTime

PoolGroup
  ├─ contains: Pair[] (teams)
  ├─ has: Match[] (all-play-all)
  ├─ produces: Standing[] (rankings)
  ├─ part of: Table.poolGroups
  └─ produces winners for: KnockoutRound

KnockoutRound
  ├─ contains: Match[] (elimination)
  ├─ has: roundName (Tứ kết, Bán kết, Chung kết)
  ├─ part of: Table.knockoutRounds
  └─ takes input: Top finishers from PoolGroups

Table
  ├─ contains: Member[] (all players)
  ├─ produces: PoolGroup[] (pool stage)
  ├─ produces: KnockoutRound[] (knockout stage)
  ├─ has: pairingFormat (3-group or 4-group)
  ├─ unique: id (VUI_KHOE or SONG_KHOE)
  └─ independent: No cross-table pairing
```

## Algorithm Details

### Pairing Algorithm (pairingAlgorithm.ts)

**Purpose:** Create fair pairs from members grouped by skill level

**Input:**
```typescript
members: Member[]     // All players for one table
format: PairingFormat // '3-group' or '4-group'
```

**Process:**
```
1. GROUP MEMBERS BY CATEGORY
   groupA = members where group = 'A'
   groupB = members where group = 'B'
   groupC = members where group = 'C'
   groupD = members where group = 'D'

   For 3-group format:
   - Use A, B, C only
   - D group ignored

   For 4-group format:
   - Use all A, B, C, D

2. VALIDATE BALANCE (return warnings if not)
   For 3-group:
   - WARNING if A.length ≠ C.length
   - WARNING if B.length is odd

   For 4-group:
   - WARNING if A.length ≠ C.length
   - WARNING if B.length ≠ D.length

3. SHUFFLE FOR RANDOMNESS
   - Apply Fisher-Yates shuffle to each group
   - Ensures pairs are random, not based on order
   - Preserves fairness across reruns

4. CREATE PAIRS
   For 3-group:
   - AC Pairs: min(A.length, C.length)
   - BB Pairs: floor(B.length / 2)

   For 4-group:
   - AC Pairs: min(A.length, C.length)
   - BD Pairs: min(B.length, D.length)

5. RETURN RESULT
   {
     acPairs: Pair[],
     bbPairs: Pair[],    // For 3-group, empty for 4-group
     bdPairs: Pair[],    // For 4-group, empty for 3-group
     warnings: string[]
   }

Complexity: O(n log n) due to shuffle
```

**Example Execution (3-group, 12 members):**
```
Input:
  A: [Alice, Andy, Amy] (3)
  B: [Bob, Beth, Brian, Bella] (4)
  C: [Carol, Chloe, Chris] (3)

Shuffle (each group):
  A: [Amy, Alice, Andy]
  B: [Bella, Bob, Brian, Beth]
  C: [Chris, Carol, Chloe]

Pair Creation:
  AC: 3 pairs
    [Amy + Chris]
    [Alice + Carol]
    [Andy + Chloe]

  BB: 2 pairs (floor(4/2))
    [Bella + Bob]
    [Brian + Beth]

Output:
  acPairs: 3 pairs
  bbPairs: 2 pairs
  bdPairs: []
  warnings: []
```

### Pool Stage Generation (bracketGenerator.ts)

**Purpose:** Create round-robin pools with fair match distribution

**Input:**
```typescript
acPairs: Pair[]
bbPairs: Pair[]    // or bdPairs for 4-group
format: PairingFormat
```

**Process:**
```
1. COMBINE PAIRS
   allPairs = [...acPairs, ...bbPairs]  // 3-group
   allPairs = [...acPairs, ...bdPairs]  // 4-group
   // Now have balanced pairs (e.g., 5 AC + 2 BB = 7 teams)

2. SHUFFLE PAIRS
   - Fisher-Yates shuffle all pairs
   - Ensures pools are random, not grouped by type

3. DIVIDE INTO 4 POOLS
   teamsPerPool = floor(allPairs.length / 4)
   remainder = allPairs.length % 4

   Pool A: teamsPerPool + (remainder > 0 ? 1 : 0)
   Pool B: teamsPerPool + (remainder > 1 ? 1 : 0)
   Pool C: teamsPerPool + (remainder > 2 ? 1 : 0)
   Pool D: teamsPerPool

   Example: 14 teams
   - 14 / 4 = 3 teams base
   - 14 % 4 = 2 remainder
   - Pool A: 4 teams
   - Pool B: 4 teams
   - Pool C: 3 teams
   - Pool D: 3 teams

4. GENERATE ROUND-ROBIN MATCHES
   For each pool with N teams:
   - Every team plays every other team once
   - Matches = N * (N-1) / 2

   Example: 4 teams in pool
   - Match count: 4 * 3 / 2 = 6
   - Team1 vs Team2
   - Team1 vs Team3
   - Team1 vs Team4
   - Team2 vs Team3
   - Team2 vs Team4
   - Team3 vs Team4

5. CALCULATE STANDINGS
   For each match result:
   - Winner: +3 points
   - Loser: +0 points

   Standings sorted by:
   - Points (descending)
   - Rank assigned 1, 2, 3, ...

6. RETURN POOL GROUPS
   [
     { id: 'pool_0', name: 'Bảng A', teams, matches, standings },
     { id: 'pool_1', name: 'Bảng B', teams, matches, standings },
     { id: 'pool_2', name: 'Bảng C', teams, matches, standings },
     { id: 'pool_3', name: 'Bảng D', teams, matches, standings }
   ]

Complexity: O(p * n²) where p = 4 pools, n = avg teams/pool
```

### Knockout Round Generation

**Purpose:** Create single-elimination bracket from pool finishers

**Input:**
```typescript
poolGroups: PoolGroup[]  // 4 pools with standings
```

**Process:**
```
1. EXTRACT TOP FINISHERS
   - Top 2 from each pool = 8 teams total
   - These are seeded for knockout

2. CREATE QUARTER-FINALS (8 → 4)
   Bracket seeding:
   Pool A 1st vs Pool B 2nd
   Pool B 1st vs Pool A 2nd
   Pool C 1st vs Pool D 2nd
   Pool D 1st vs Pool C 2nd

   Winners advance to semis

3. CREATE SEMI-FINALS (4 → 2)
   QF1 winner vs QF2 winner (bracket position 1 vs 2)
   QF3 winner vs QF4 winner (bracket position 3 vs 4)

   Winners advance to finals

4. CREATE FINALS (2 → 1)
   SF1 winner vs SF2 winner

   Winner is tournament champion

5. RETURN KNOCKOUT ROUNDS
   [
     { roundName: 'Tứ kết', matches: [...] },
     { roundName: 'Bán kết', matches: [...] },
     { roundName: 'Chung kết', matches: [...] }
   ]

Complexity: O(n) where n = 8 teams (fixed)
```

## State Management Strategy

**Current:** React local state with useState

**Structure:**
```typescript
// App.tsx
tables: Table[]                    // 2 tables
activeTableIndex: number           // 0 or 1

// TableManager.tsx
members: Member[]                  // Imported from CSV
bracketGenerated: boolean          // Generated or not
bracket: BracketData | null        // Pool + knockout structure
displayMode: 'members' | 'bracket' // Which view to show
```

**State Transitions:**

```
Initial State:
  members = []
  bracketGenerated = false
  bracket = null
  displayMode = 'members'

User imports CSV:
  members = [...parsed from CSV...]
  bracketGenerated = false
  bracket = null
  displayMode = 'members' (updated to show list)

User clicks "Bốc cặp":
  members = [unchanged]
  bracketGenerated = true
  bracket = { poolGroups, knockoutRounds }
  displayMode = 'bracket'

User clicks "Bốc lại":
  members = [unchanged]
  bracketGenerated = false
  bracket = null
  displayMode = 'members'
  (Then user clicks "Bốc cặp" again to re-generate)

User edits members:
  members = [updated]
  bracketGenerated = false
  bracket = null
  displayMode = 'members'
```

## External Integrations

### Google Sheets Integration

**Endpoint:** Google Sheets public share URL
**Method:** CORS-enabled Fetch with CORS proxy
**Format:** CSV export from sheet

**Flow:**
```
User Input: https://docs.google.com/spreadsheets/d/{ID}/edit?gid={GID}
    ↓
googleSheets.parseGoogleURL()
    ├─ Extract spreadsheet ID
    ├─ Extract sheet GID
    └─ Build export URL: /spreadsheets/d/{ID}/export?format=csv&gid={GID}
    ↓
Fetch via CORS Proxy
    ├─ URL: https://cors.example.com/proxy?url=...
    ├─ Request headers: Accept: text/csv
    └─ Timeout: 10 seconds
    ↓
Response: CSV text
    ↓
csvParser.parseCSV(csvText)
    ├─ Parse rows
    ├─ Auto-detect header
    ├─ Validate groups
    └─ Return Member[]
    ↓
Error Handling:
    ├─ Private sheet: 403 Forbidden
    ├─ Not found: 404
    ├─ Network: Timeout error
    └─ Invalid format: Parse error
```

**Example URL Format:**
```
Input:
https://docs.google.com/spreadsheets/d/1dzWwVJu2XW3djGDb1O4ZeeA1skj3MBJLobDEk2fkT0g/edit?gid=586627924#gid=586627924

Extracted:
ID: 1dzWwVJu2XW3djGDb1O4ZeeA1skj3MBJLobDEk2fkT0g
GID: 586627924

Export URL:
https://docs.google.com/spreadsheets/d/1dzWwVJu2XW3djGDb1O4ZeeA1skj3MBJLobDEk2fkT0g/export?format=csv&gid=586627924
```

## Performance Considerations

### Time Complexity

| Operation | Complexity | Typical Time |
|-----------|-----------|--------------|
| Parse CSV (100 rows) | O(n) | <50ms |
| Shuffle members | O(n log n) | <100ms |
| Create pairs | O(n) | <50ms |
| Generate pool stage | O(p*n²) | <100ms |
| Generate knockout | O(1) | <10ms |
| Google Sheets fetch | I/O bound | 2-5 seconds |
| **Total pairing generation** | O(n log n) | <300ms |

### Space Complexity

| Data Structure | Size per Item | Typical Size (100 members) |
|---|---|---|
| Member | ~200 bytes | ~20KB |
| Pair | ~400 bytes | ~20KB |
| Match | ~300 bytes | ~30KB |
| PoolGroup | ~5KB | ~20KB |
| KnockoutRound | ~2KB | ~6KB |
| **Total state** | - | ~100KB |

### Bundle Size

| Package | Size |
|---------|------|
| React + DOM | ~35KB (gzipped) |
| App code | ~5KB (gzipped) |
| Styles | ~10KB (gzipped) |
| **Total** | ~50KB (gzipped) |

## Scalability

**Current Limits:**
- Members per table: 50-150 (tested)
- Pools: Fixed 4
- Knockout teams: Fixed 8
- Concurrent users: Depends on deployment (Cloud Run auto-scales)

**Bottlenecks:**
1. Large CSV files (>10MB) - Browser memory
2. Many Google Sheets API calls - Rate limited
3. UI rendering for large brackets - DOM complexity
4. Print rendering - Browser memory

**Scaling Strategies:**
- Pagination for very large member lists
- Batch processing for large uploads
- Local storage for caching
- Service worker for offline support
- Canvas-based bracket rendering (future)

## Security Model

**Data Security:**
- No sensitive data stored (tournament data is ephemeral)
- No server-side database (all client-side)
- HTTPS required for Google Sheets API
- User responsible for sheet sharing settings

**Input Validation:**
- CSV: Maximum 10,000 lines, UTF-8 encoding
- Google Sheets: URL validation, timeout
- Names: 200 character limit, no scripts
- Groups: Enum-based (A/B/C/D only)

**XSS Protection:**
- React automatically escapes JSX content
- No dangerouslySetInnerHTML usage
- Input sanitization in CSV parser

## Deployment Model

**Target:** Google Cloud Run (serverless)

**Architecture:**
```
┌──────────────────────────────────────┐
│  User Browser                        │
└───────────────┬──────────────────────┘
                │ HTTPS
                ↓
┌──────────────────────────────────────┐
│  Cloud Run Service                   │
│  ├─ Nginx Web Server                 │
│  │  ├─ Serves static HTML            │
│  │  ├─ Serves CSS/JS bundles         │
│  │  └─ Handles SPA routing           │
│  └─ Port: 8080                       │
│     Resources: 512MB RAM, 1 CPU       │
│     Instances: 1-10 (auto-scaling)    │
│     Timeout: 300 seconds              │
└──────────────────────────────────────┘
                │ HTTP
                ↓
        Google Sheets API
        (via CORS proxy)
```

See `/docs/deployment-guide.md` for detailed deployment instructions.

## Future Enhancements

1. **State Management:**
   - Add Zustand if state complexity grows
   - Implement localStorage for persistence
   - Add undo/redo functionality

2. **Advanced Algorithms:**
   - Strength of schedule calculation
   - Head-to-head tiebreakers
   - Constraint-based pairing optimization
   - Player rating system

3. **UI/UX:**
   - Dark mode support
   - Mobile app (React Native)
   - Real-time live bracket updates
   - Match result tracking and scoring

4. **Performance:**
   - Virtualization for large lists
   - Service worker for offline
   - Canvas-based bracket rendering
   - Web worker for algorithms

5. **Features:**
   - Multi-tournament history
   - Player statistics and analytics
   - Automated email notifications
   - Integration with tournament management systems
