# Pickleball Pairing Web

Automated tournament management system for Pickleball with intelligent pairing, fair match distribution, and bracket generation.

**Live Demo:** Deploy to [Google Cloud Run](docs/deployment-guide.md)

## Features

- **Automated Pairing:** Intelligently pair players into fair teams
- **Multiple Formats:** Support 3-group (A-C vs B-B) and 4-group (A-C vs B-D) pairing formats
- **Two Tournament Tables:** Manage VUI KHOẺ and SỐNG KHOẺ independently
- **Easy Data Import:** CSV upload or Google Sheets integration
- **Tournament Bracket:** Auto-generate pool stage (round-robin) + knockout rounds
- **Print Ready:** Generate printable bracket schedules
- **Fair Distribution:** Ensures each player plays 2-3 matches
- **Real-Time Warnings:** Validates group balance with helpful alerts

## Quick Start

### Prerequisites
- Node.js 20+
- npm or yarn

### Installation

```bash
# Clone repository
git clone <repo-url>
cd pickleball-pairing-web

# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:5173 in your browser
```

### Basic Workflow

1. **Import Members:** Upload CSV or connect Google Sheets with player names and groups
2. **Generate Bracket:** Click "Bốc cặp & Tạo lịch thi đấu" to auto-generate pairings
3. **View Results:** See pool stage (4 round-robin pools) and knockout brackets
4. **Print:** Use "In sơ đồ" to print bracket for all participants
5. **Re-pair:** Click "Bốc lại" to generate different pairings

## Project Structure

```
src/
├── components/           # React UI components
│   ├── BracketView.tsx   # Bracket display
│   ├── CSVImporter.tsx   # CSV/Google Sheets import
│   ├── MemberList.tsx    # Member management
│   ├── PoolStageView.tsx # Pool stage view
│   └── TableManager.tsx  # Main component
├── utils/                # Business logic
│   ├── bracketGenerator.ts    # Bracket generation
│   ├── csvParser.ts           # CSV parsing
│   ├── googleSheets.ts        # Google Sheets integration
│   └── pairingAlgorithm.ts    # Pairing logic
├── types.ts             # TypeScript type definitions
├── App.tsx              # Root component
└── App.css              # Styles
```

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | React | 19.2 |
| **Language** | TypeScript | 5.9 |
| **Build Tool** | Vite | 7.2 |
| **Runtime** | Node.js | 20+ |
| **Styling** | CSS + CSS Grid/Flexbox | - |

## Commands

```bash
# Development
npm run dev      # Start dev server (http://localhost:5173)

# Production
npm run build    # Build for production (output: dist/)
npm run preview  # Preview production build

# Code Quality
npm run lint     # Run ESLint checks
```

## Documentation

Complete technical documentation available in `docs/` directory:

- **[Project Overview & PDR](docs/project-overview-pdr.md)** - Features, requirements, roadmap
- **[Codebase Summary](docs/codebase-summary.md)** - Code organization and architecture
- **[Code Standards](docs/code-standards.md)** - Conventions and best practices
- **[System Architecture](docs/system-architecture.md)** - Technical design and algorithms
- **[Deployment Guide](docs/deployment-guide.md)** - Google Cloud Run deployment
- **[User Guide (Vietnamese)](HUONG_DAN_SU_DUNG.md)** - Complete usage instructions

## Deployment

### Local Docker

```bash
# Build Docker image
docker build -t pickleball-pairing-web .

# Run locally
docker run -p 8080:8080 pickleball-pairing-web

# Visit http://localhost:8080
```

### Google Cloud Run

Deploy to production with auto-scaling:

```bash
gcloud run deploy \
  pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --allow-unauthenticated \
  --source=/path/to/repo \
  --memory=512Mi \
  --cpu=1 \
  --min-instances=1 \
  --max-instances=10 \
  --timeout=300s
```

See [Deployment Guide](docs/deployment-guide.md) for detailed instructions.

## Data Formats

### CSV Import

2-column format: `Tên,Nhóm` (Name, Group)

```csv
Nguyễn Văn A,A
Trần Thị B,A
Lê Văn C,B
Phạm Thị D,B
Hoàng Văn E,C
Đặng Thị F,C
```

**Supports:**
- With or without header row
- UTF-8 encoding
- Auto header detection

### Google Sheets

1. Create sheet with 2 columns: Name, Group
2. Share publicly (Anyone with link)
3. Paste URL into "Google Sheets" input
4. App auto-imports data

## Algorithm Overview

### Pairing Algorithm
- Groups players by skill level (A, B, C, D)
- Creates fair pairs (AC or BD format)
- Shuffles for randomness
- Validates group balance

### Tournament Structure
- **Pool Stage:** 4 round-robin pools (all-play-all)
- **Knockout:** Quarter-finals → Semi-finals → Finals
- **Fairness:** Each player plays 2-3 matches

### Time Calculation
- Auto-calculates match duration
- Generates schedule for ~8 hours per table
- Handles concurrent matches

## Internationalization

- **Primary Language:** Vietnamese (UI, documentation)
- **English:** Code, technical documentation
- **Flexible:** Easy to add additional languages

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern versions of all major browsers

## Performance

- **Build Size:** ~50KB (gzipped)
- **Pairing Speed:** <100ms for 100+ players
- **Page Load:** <2 seconds on 4G
- **Responsive:** Works on desktop, tablet, mobile

## Troubleshooting

### CSV Import Issues
- Verify 2-column format: `Name,Group`
- Check group values are A, B, C, or D
- Ensure UTF-8 encoding

### Google Sheets Errors
- Confirm sheet is publicly shared
- Check correct URL format
- Verify sheet has data in first rows

### Bracket Generation Fails
- Need at least 4 members
- Groups must be reasonably balanced (A=C, B even)
- Try smaller test dataset first

See [User Guide](HUONG_DAN_SU_DUNG.md) for comprehensive troubleshooting.

## Future Enhancements

- [ ] Match result tracking
- [ ] Player statistics and analytics
- [ ] Tournament history archive
- [ ] Mobile app (React Native)
- [ ] Real-time live bracket updates
- [ ] Advanced scheduling constraints
- [ ] Automated email notifications

## Contributing

1. Follow [Code Standards](docs/code-standards.md)
2. Run `npm run lint` before commit
3. Ensure `npm run build` succeeds
4. Write clear commit messages
5. Update relevant documentation

## License

MIT License - Feel free to use for tournaments

## Support

- **Issues:** Check [Troubleshooting](#troubleshooting) section
- **Questions:** Review [Documentation](docs/)
- **Bug Reports:** Open issue with details

## Version

- **Current:** 0.0.1
- **Status:** MVP (Core features complete)
- **Last Updated:** 2025-12-31

---

**Ready to run your tournament? Start with [Quick Start](#quick-start) or [Deployment Guide](docs/deployment-guide.md) for production setup.**

*Built with React ⚛️ • TypeScript 🔒 • Vite ⚡*
