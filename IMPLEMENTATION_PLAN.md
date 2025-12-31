# Plan Triển Khai Hệ Thống Bốc Cặp Pickleball

## Tóm tắt yêu cầu đã xác nhận:
- 2 bảng: VUI KHOẺ và SỐNG KHOẺ (thi đấu riêng, không ghép chéo)
- Mỗi bảng có 3 nhóm: A, B, C (số lượng có thể điều chỉnh trên UI)
- Hình thức: 2v2 (A-C vs B-B)
- Mỗi người: 2-3 trận
- Mỗi bảng: 480 phút (24 trận × 20 phút/trận)
- Import/Export CSV (format: Tên, Nhóm)

---

## Kiến trúc tổng thể

### 1. Cấu trúc thư mục
```
src/
├── types.ts              # Định nghĩa types/interfaces
├── utils/
│   ├── csvParser.ts      # Xử lý import/export CSV
│   ├── pairingAlgorithm.ts  # Thuật toán bốc cặp
│   └── matchScheduler.ts    # Xếp lịch thi đấu
├── components/
│   ├── TableManager.tsx     # Quản lý 1 bảng (VUI KHOẺ/SỐNG KHOẺ)
│   ├── MemberList.tsx       # Hiển thị danh sách thành viên
│   ├── CSVImporter.tsx      # Import CSV + Download template
│   ├── PairingResult.tsx    # Hiển thị kết quả bốc cặp
│   └── MatchSchedule.tsx    # Lịch thi đấu
├── App.tsx               # Component chính
└── App.css               # Styles
```

---

## Chi tiết từng phần

### Phase 1: Data Types & Utilities

#### 1.1 Types (src/types.ts)
```typescript
- Group: 'A' | 'B' | 'C'
- Member: { id, name, group, tableId }
- Pair: { id, player1, player2, type: 'AC' | 'BB' }
- Match: { id, matchNumber, pairAC, pairBB, startTime, endTime }
- Table: { id, name, members, matches }
```

#### 1.2 CSV Parser (src/utils/csvParser.ts)
```typescript
- parseCSV(file): Member[]
  → Đọc file CSV, validate format, tạo Member objects

- generateSampleCSV(): string
  → Tạo nội dung CSV mẫu để download

- exportMatchesToCSV(matches): string
  → Export lịch đấu ra CSV
```

#### 1.3 Pairing Algorithm (src/utils/pairingAlgorithm.ts)
```typescript
- createPairs(members): { acPairs: Pair[], bbPairs: Pair[] }
  → Input: danh sách members
  → Output: các cặp AC và BB đã shuffle random
  → Logic:
    - Lọc A, B, C riêng
    - Shuffle random
    - Ghép: A[i] với C[i] → AC pairs
    - Ghép: B[i] với B[i+1] → BB pairs
```

#### 1.4 Match Scheduler (src/utils/matchScheduler.ts)
```typescript
- scheduleMatches(acPairs, bbPairs, config): Match[]
  → Input: AC pairs, BB pairs, config (thời gian, số trận/người)
  → Output: lịch thi đấu
  → Logic:
    - Track số trận mỗi người đã chơi
    - Lặp để tạo matches:
      • Chọn 1 AC pair (người chơi < max trận)
      • Chọn 1 BB pair (người chơi < max trận)
      • Tạo Match, cập nhật thời gian
    - Đảm bảo: min 2 trận/người, max 3 trận/người
    - Stop khi: hết thời gian hoặc không ghép được nữa
```

---

### Phase 2: Components

#### 2.1 CSVImporter Component
**Chức năng:**
- Button "Tải file mẫu" → download template.csv
- Input file upload → parse CSV → emit members
- Hiển thị preview sau khi import

**UI:**
```
┌─────────────────────────────────┐
│ Import danh sách thành viên      │
├─────────────────────────────────┤
│ [Tải file mẫu CSV]               │
│ [Chọn file CSV] (No file chosen)│
│                                  │
│ Preview: 10 người (3A, 4B, 3C)   │
└─────────────────────────────────┘
```

#### 2.2 MemberList Component
**Chức năng:**
- Hiển thị danh sách members theo nhóm A, B, C
- Cho phép thêm/xóa/sửa thành viên thủ công
- Hiển thị số lượng từng nhóm và cảnh báo nếu mất cân bằng

**UI:**
```
┌─────────────────────────────────┐
│ Nhóm A (8 người)        [+Thêm]  │
│ 1. Nguyễn Văn A         [Xóa]   │
│ 2. Trần Văn B           [Xóa]   │
│ ...                              │
├─────────────────────────────────┤
│ Nhóm B (12 người)       [+Thêm]  │
│ ...                              │
├─────────────────────────────────┤
│ Nhóm C (8 người)        [+Thêm]  │
│ ...                              │
├─────────────────────────────────┤
│ ⚠️ Cảnh báo: Cần thêm 2 người B  │
│    để cân bằng với A-C           │
└─────────────────────────────────┘
```

#### 2.3 TableManager Component
**Chức năng:**
- Quản lý 1 bảng đấu (VUI KHOẺ hoặc SỐNG KHOẺ)
- Chứa: CSVImporter + MemberList
- Button "Bốc cặp" → gọi algorithm → hiển thị kết quả

**UI:**
```
┌─────────────────────────────────┐
│ 🏓 BẢNG VUI KHOẺ                │
├─────────────────────────────────┤
│ [CSVImporter component]          │
│ [MemberList component]           │
│                                  │
│ [🎲 Bốc cặp ngẫu nhiên]         │
└─────────────────────────────────┘
```

#### 2.4 MatchSchedule Component
**Chức năng:**
- Hiển thị lịch thi đấu theo timeline
- Mỗi trận: số thứ tự, thời gian, 4 người chơi

**UI:**
```
┌──────────────────────────────────────┐
│ Lịch thi đấu - Bảng VUI KHOẺ         │
├──────────────────────────────────────┤
│ Trận 1 (0:00 - 0:20)                 │
│ Đội 1: Nguyễn Văn A (A) & Lê C (C)   │
│    vs                                 │
│ Đội 2: Trần B (B) & Phạm D (B)       │
├──────────────────────────────────────┤
│ Trận 2 (0:20 - 0:40)                 │
│ ...                                  │
├──────────────────────────────────────┤
│ Tổng: 24 trận - 480 phút             │
│ [📥 Xuất lịch thi đấu CSV]           │
└──────────────────────────────────────┘
```

---

### Phase 3: Main App Layout

#### 3.1 App.tsx Structure
```typescript
function App() {
  const [tables, setTables] = useState<Table[]>([
    { id: 'VUI_KHOE', name: 'VUI KHOẺ', members: [], matches: [] },
    { id: 'SONG_KHOE', name: 'SỐNG KHOẺ', members: [], matches: [] }
  ]);

  return (
    <div className="app">
      <header>
        <h1>🏓 Hệ thống bốc cặp Pickleball</h1>
      </header>

      <div className="tables-container">
        <TableManager table={tables[0]} onChange={...} />
        <TableManager table={tables[1]} onChange={...} />
      </div>
    </div>
  );
}
```

#### 3.2 Layout
```
┌─────────────────────────────────────────────┐
│ 🏓 Hệ thống bốc cặp Pickleball              │
└─────────────────────────────────────────────┘
┌──────────────────┬──────────────────────────┐
│ BẢNG VUI KHOẺ    │ BẢNG SỐNG KHOẺ           │
│                  │                          │
│ [CSVImporter]    │ [CSVImporter]            │
│ [MemberList]     │ [MemberList]             │
│ [Bốc cặp]        │ [Bốc cặp]                │
│                  │                          │
│ [MatchSchedule]  │ [MatchSchedule]          │
└──────────────────┴──────────────────────────┘
```

---

## Thuật toán bốc cặp chi tiết

### Input:
- Danh sách members (đã phân nhóm A, B, C)
- Config: minMatches=2, maxMatches=3, matchDuration=20, totalTime=480

### Steps:

**Step 1: Tạo pool các cặp**
```typescript
// Shuffle ngẫu nhiên
shuffleArray(groupA);
shuffleArray(groupB);
shuffleArray(groupC);

// Tạo AC pairs
const acPairs = groupA.map((a, i) => ({ player1: a, player2: groupC[i] }));

// Tạo BB pairs
const bbPairs = [];
for (let i = 0; i < groupB.length; i += 2) {
  bbPairs.push({ player1: groupB[i], player2: groupB[i+1] });
}
```

**Step 2: Tạo matches**
```typescript
const matches = [];
const playCount = {}; // track số trận mỗi người

while (matches.length < maxMatches && timeRemaining > 0) {
  // Tìm AC pair có tất cả người chơi < maxMatches
  const acPair = findAvailablePair(acPairs, playCount, maxMatches);

  // Tìm BB pair có tất cả người chơi < maxMatches
  const bbPair = findAvailablePair(bbPairs, playCount, maxMatches);

  if (!acPair || !bbPair) break;

  // Tạo match
  matches.push({
    matchNumber: matches.length + 1,
    pairAC: acPair,
    pairBB: bbPair,
    startTime: matches.length * 20,
    endTime: (matches.length + 1) * 20
  });

  // Update play count
  updatePlayCount(playCount, [acPair.player1, acPair.player2,
                               bbPair.player1, bbPair.player2]);
}
```

**Step 3: Kiểm tra min matches**
```typescript
// Nếu có người < minMatches, thêm matches cho họ
const underplayed = findUnderplayedMembers(playCount, minMatches);
// ... logic điều chỉnh
```

---

## Styling Plan

### Theme/Colors:
- Primary: #2563eb (blue) - cho buttons, headers
- Success: #16a34a (green) - cho nhóm A
- Warning: #eab308 (yellow) - cho nhóm B
- Info: #06b6d4 (cyan) - cho nhóm C
- Background: #f8fafc (light gray)
- Card: white với shadow

### Typography:
- Font: system-ui, -apple-system, sans-serif
- Headers: font-weight 600-700
- Body: font-weight 400

### Layout:
- Responsive: 2 columns trên desktop, 1 column trên mobile
- Card-based design với border-radius và shadow
- Spacing: 16px/24px grid

---

## Validation & Error Handling

1. **CSV Import:**
   - Kiểm tra format (phải có 2 cột)
   - Kiểm tra nhóm (phải là A, B, hoặc C)
   - Thông báo lỗi rõ ràng nếu sai format

2. **Pairing:**
   - Cảnh báo nếu số A ≠ số C
   - Cảnh báo nếu số B lẻ
   - Gợi ý điều chỉnh để cân bằng

3. **Match Scheduling:**
   - Đảm bảo min 2 trận/người
   - Hiển thị thống kê: số trận/người

---

## Testing Strategy

1. **Test cases:**
   - Import CSV đúng format
   - Import CSV sai format
   - Bốc cặp với số lượng cân bằng
   - Bốc cặp với số lượng mất cân bằng
   - Kiểm tra min/max matches

2. **Manual testing:**
   - Test responsive trên mobile
   - Test UX flow hoàn chỉnh

---

## Timeline ước tính các bước:

1. ✅ Setup types & utilities (csvParser, algorithm)
2. ✅ Build CSVImporter component
3. ✅ Build MemberList component
4. ✅ Build TableManager component
5. ✅ Build MatchSchedule component
6. ✅ Integrate vào App.tsx
7. ✅ Styling & responsive
8. ✅ Testing & bug fixes

---

Bạn có góp ý gì về plan này không? Hoặc cần điều chỉnh phần nào?
