# Pickleball Pairing Web - Project Overview & PDR

**Version:** 0.0.1
**Last Updated:** 2025-12-31
**Status:** Active Development

## Executive Summary

Pickleball Pairing Web is an automated tournament management system designed to simplify pairing and bracket generation for Pickleball tournaments. The application handles complex pairing logic, fairness requirements, and generates comprehensive tournament schedules with pool stage and knockout rounds.

## Problem Statement

Tournament organizers face significant challenges when managing large Pickleball events:
- Manual pairing is time-consuming and error-prone
- Ensuring fairness (each player plays 2-3 matches) requires complex planning
- Managing multiple tournament tables with different pairing formats
- Generating and printing bracket schedules is labor-intensive
- No easy way to import member lists or update data

## Solution Overview

A web-based application that:
- Automates pairing generation with configurable formats (3-group: A-C vs B-B, or 4-group: A-C vs B-D)
- Ensures fair match distribution across all participants
- Supports multiple tournament tables operating independently
- Provides CSV and Google Sheets import for quick data entry
- Generates printable bracket schedules
- Responsive design for desktop and mobile viewing

## Target Users & Use Cases

**Primary Users:**
- Pickleball tournament organizers
- Club managers running regular tournaments
- Event coordinators planning multi-table tournaments

**Use Cases:**
1. Create tournament bracket for VUI KHOẺ table (40-60 players)
2. Create tournament bracket for SỐNG KHOẺ table (40-60 players)
3. Import member lists from Google Sheets for easy updates
4. Generate printable schedules for all participants
5. Re-run pairing algorithm to find optimal bracket

## Key Features

### Core Features
1. **Multi-Table Management**
   - Support for 2 independent tournament tables: VUI KHOẺ and SỐNG KHOẺ
   - Each table has separate member list and bracket generation
   - Clean tab-based UI for switching between tables

2. **Pairing Formats**
   - **3-Group Format (A-C vs B-B):** Pairs Group A with Group C, pairs Group B with Group B
   - **4-Group Format (A-C vs B-D):** Pairs Group A with Group C, pairs Group B with Group D
   - Format selection per table

3. **Fair Match Distribution**
   - Each player plays 2-3 matches in pool stage
   - Automatic fairness validation with warnings
   - Alerts for unbalanced groups (A ≠ C or B not even)

4. **Data Import**
   - CSV import with auto-detection of headers
   - Google Sheets integration (public sharing required)
   - Manual member entry via UI
   - CSV export of generated brackets

5. **Tournament Structure**
   - **Pool Stage:** 4 round-robin pools (A, B, C, D) with all-play-all within pool
   - **Knockout Stage:** Quarter-finals, Semi-finals, Finals
   - Automatic match scheduling with time calculations
   - Winner tracking and bracket advancement

6. **UI/UX Features**
   - Responsive design for desktop and tablet
   - Print-optimized bracket views
   - Real-time member count and group balance feedback
   - Color-coded pair types (AC pairs in green, BB pairs in yellow)
   - Visual warnings for unbalanced configurations

### Data Integration
- **CSV:** Import/export in UTF-8 format with flexible header detection
- **Google Sheets:** Real-time import from public shared sheets
- **Local Storage:** (Future) Browser-based persistence

## Technology Stack

| Layer | Technology | Version | Rationale |
|-------|-----------|---------|-----------|
| **Frontend Framework** | React | 19.2 | Modern, component-based UI with excellent ecosystem |
| **Language** | TypeScript | 5.9 | Type safety, better IDE support, fewer runtime errors |
| **Build Tool** | Vite | 7.2 | Lightning-fast development & production builds |
| **Styling** | CSS + CSS Modules | - | Lightweight, no extra dependencies, print-friendly |
| **Runtime** | Node.js | 20+ | LTS version with excellent package ecosystem |
| **Deployment** | Docker + Cloud Run | - | Containerized, serverless, auto-scaling |

## Non-Functional Requirements

### Performance
- Page load: < 2 seconds
- Pairing generation: < 1 second for 100+ players
- Import operations: < 5 seconds
- Responsive UI: 60 FPS for interactions

### Scalability
- Support 50-150 players per table
- Handle multiple concurrent tournaments
- Cloud Run auto-scaling (min: 1, max: 10 instances)

### Reliability
- 99.9% uptime target
- Error handling with user-friendly messages
- Data validation at all input points
- Graceful degradation when external services (Google Sheets) fail

### Accessibility
- WCAG 2.1 Level AA compliance (future)
- Keyboard navigation support
- Print-friendly layouts with proper spacing
- Vietnamese language support throughout

### Security
- No sensitive data storage (tournament data is ephemeral)
- Google Sheets requires public sharing (user responsibility)
- Input validation for all CSV/form data
- XSS protection through React's built-in escaping

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Pairing Fairness** | 95%+ players play 2-3 matches | Validation in bracket view |
| **User Time Savings** | 80% reduction vs. manual | Time tracking survey |
| **Data Import Success** | 99% without errors | CSV/Google Sheets import tests |
| **Print Quality** | 100% usable on 8.5x11 paper | Print tests |
| **Browser Coverage** | Chrome, Firefox, Safari (latest 2 versions) | Cross-browser testing |
| **Mobile Support** | Responsive on tablets (iPad, Android) | Responsive design tests |

## Functional Requirements

### FR1: Member Management
- Accept member lists via CSV, Google Sheets, or manual entry
- Store members with: ID, Name, Group (A/B/C/D), Table
- Support member deletion and group reassignment
- Display member count per group with balance warnings

### FR2: Pairing Generation
- Generate pairs based on format (3-group or 4-group)
- Apply fairness constraints (each player plays 2-3 matches)
- Randomize pair creation for variety
- Provide re-pairing capability without losing members

### FR3: Tournament Bracket
- Generate 4 pool groups with round-robin matches
- Generate knockout rounds (quarters, semis, finals)
- Auto-calculate match timing
- Display winner progression through knockout bracket

### FR4: Data Import/Export
- CSV format: Tên (Name), Nhóm (Group)
- Support headers and no-headers CSV files
- Parse Google Sheets public URLs
- Export bracket as CSV

### FR5: Printing & Display
- Print-friendly bracket layout
- Hide interactive buttons in print mode
- Proper page breaks for multi-page printing
- Display both pool stage and knockout stages

### FR6: Multi-Table Support
- Manage 2 independent tables (VUI KHOẺ, SỐNG KHOẺ)
- Tab-based UI for table switching
- Each table has independent configuration
- Display active table indicator

## Architecture Overview

```
Presentation Layer
├─ App.tsx (Main component, table management)
├─ TableManager.tsx (Single table UI)
├─ MemberList.tsx (Member list view)
├─ CSVImporter.tsx (Import component)
├─ BracketView.tsx (Bracket display)
└─ PoolStageView.tsx (Pool stage display)
         ↓
Business Logic Layer
├─ pairingAlgorithm.ts (Pair generation, validation)
├─ bracketGenerator.ts (Pool & knockout generation)
├─ csvParser.ts (CSV parsing/export)
└─ googleSheets.ts (Google Sheets integration)
         ↓
Data Layer
├─ types.ts (TypeScript types)
└─ In-memory state (React state)
```

## Project Roadmap

### Phase 1: MVP (Current)
- Basic pairing for 3-group format
- CSV import/export
- Pool stage and knockout bracket generation
- Print support
- 2-table management

### Phase 2: Enhancements
- Google Sheets real-time integration
- 4-group format support
- Match result tracking and bracket updates
- Player statistics and win tracking
- Saved tournament templates

### Phase 3: Advanced
- Local storage persistence
- Tournament history and archives
- Advanced analytics and reporting
- Custom pairing rules
- Mobile app (React Native)

## Deployment Information

**Production Environment:**
- Platform: Google Cloud Run
- Region: us-central1
- Container: Docker (multi-stage build)
- Memory: 512MB
- CPU: 1
- Instances: Auto-scaling (1-10)
- Timeout: 300 seconds

See `./docs/deployment-guide.md` for detailed deployment instructions.

## Team & Ownership

- **Product Owner:** Tournament Organizers
- **Development:** Full-stack React/TypeScript
- **Maintenance:** Cloud Run operations

## Glossary

| Term | Definition |
|------|-----------|
| **Pool Stage** | Round-robin tournament where all teams in a pool play each other |
| **Knockout** | Single-elimination tournament stage (quarters, semis, finals) |
| **Pair/Team** | Two players competing together (AC pair or BB pair) |
| **AC Pair** | Pair consisting of one Group A and one Group C player |
| **BB Pair** | Pair consisting of two Group B players (3-group format) |
| **BD Pair** | Pair consisting of one Group B and one Group D player (4-group format) |
| **Match** | Single game between two pairs (4 players total) |
| **Group** | Classification of players (A, B, C, or D) used for pairing strategy |

## References & Links

- **User Guide:** `/HUONG_DAN_SU_DUNG.md` (Vietnamese)
- **Tournament Bracket Spec:** `/TOURNAMENT_BRACKET.md`
- **Implementation Plan:** `/IMPLEMENTATION_PLAN.md`
- **Code Standards:** `/docs/code-standards.md`
- **System Architecture:** `/docs/system-architecture.md`
- **Deployment Guide:** `/docs/deployment-guide.md`
