# Changelog - Hệ thống Bốc cặp Pickleball

## [v1.3.0] - 2025-12-31

### ✨ Tính năng mới

#### 1. Pool Stage View - Giao diện nhập kết quả vòng bảng
- ✅ Tách view riêng cho vòng bảng và knockout
- ✅ Tab navigation giữa 2 chế độ xem
- ✅ Nhập kết quả trận đấu trực tiếp (AC thắng / BB thắng)
- ✅ Hiển thị winner cho từng trận
- ✅ Collapsible match details cho từng bảng
- ✅ Print button riêng cho vòng bảng

**File thêm mới:**
- `src/components/PoolStageView.tsx` - Component hiển thị và nhập kết quả vòng bảng

**Cải tiến UI:**
- 📋 Tab "Vòng Bảng" - Xem và nhập kết quả pool stage
- 🏆 Tab "Vòng Knockout" - Xem bracket knockout
- 🖨️ Print-friendly table với ô trống để ghi kết quả thủ công
- ✅ Real-time result tracking

---

#### 2. Knockout Stage - Nhập tên đội và kết quả
- ✅ Hiển thị seeding theo format "Nhất Bảng A", "Nhì Bảng D"
- ✅ Input field cho tên đội ở mỗi trận knockout
- ✅ Input field cho kết quả trận đấu
- ✅ Input field cho tên đội vô địch
- ✅ Print mode với dòng kẻ thay vì input box

**File cập nhật:**
- `src/components/BracketView.tsx` - Thêm input fields và seeding labels
- `src/components/TableManager.tsx` - Tích hợp view modes và state management

**Seeding logic:**
- Tứ kết 1: Nhất Bảng A vs Nhì Bảng D
- Tứ kết 2: Nhất Bảng B vs Nhì Bảng C
- Tứ kết 3: Nhất Bảng C vs Nhì Bảng B
- Tứ kết 4: Nhất Bảng D vs Nhì Bảng A

---

### 🎨 Print Functionality

#### Print CSS - Professional Layout
- ✅ Comprehensive `@media print` rules
- ✅ Hide interactive elements (`.no-print`, `.print-hidden`)
- ✅ Show print-only elements (tables, lines, standings)
- ✅ A4 page setup with proper margins
- ✅ Page break control để tránh cắt nửa bảng
- ✅ Black & white optimized

**Print Features:**
- 🖨️ Pool stage: Match sheet table với ô kết quả trống
- 🖨️ Pool stage: Standings summary (Top 2 mỗi bảng)
- 🖨️ Knockout: Team name lines thay vì input boxes
- 🖨️ Knockout: Result entry lines
- 🖨️ Champion name entry area

**File cập nhật:**
- `src/App.css` - Thêm 200+ dòng print CSS rules

---

### 🔧 Technical Improvements

#### State Management
- ✅ Pool match results tracked in Table state
- ✅ `handleUpdatePoolMatch` handler cho real-time updates
- ✅ View mode state (`pool` | `knockout`)

#### Code Quality
- ✅ Removed unused functions và imports
- ✅ TypeScript strict mode compliance
- ✅ Build passed without errors

---

## [v1.2.0] - 2025-12-31

### ✨ Tính năng mới

#### 1. Import từ Google Sheets
- ✅ Hỗ trợ import trực tiếp từ Google Sheets public link
- ✅ Tự động parse và validate dữ liệu
- ✅ Error handling chi tiết với hướng dẫn fix
- ✅ Loading state khi đang fetch dữ liệu
- ✅ Hỗ trợ Enter để import nhanh

**File thêm mới:**
- `src/utils/googleSheets.ts` - Utility functions cho Google Sheets

**Cách sử dụng:**
1. Chia sẻ Google Sheets với "Anyone with the link"
2. Copy link
3. Paste vào input và click "Import từ Google Sheets"

---

### 🔧 Cải tiến

#### 1. CSV Parser - Auto-detect Header
- ✅ Tự động nhận diện và skip dòng header
- ✅ Support nhiều format header: "Tên,Nhóm", "Name,Group", "tên,nhóm"
- ✅ Skip dòng trống tự động
- ✅ Skip dòng có tên rỗng

**File cập nhật:**
- `src/utils/csvParser.ts` - Thêm logic detect header

**Giải quyết vấn đề:**
- ❌ Trước: Lỗi "Dòng 1: Nhóm phải là A, B, hoặc C. Nhận được: Nhóm"
- ✅ Sau: Tự động skip header, không còn lỗi

---

#### 2. Logic chia bảng - Cân bằng AC
- ✅ Mỗi bảng vòng bảng đều có **2 đội AC**
- ✅ Đội BB được chia đều vào 4 bảng
- ✅ Đảm bảo công bằng và cân bằng giữa các bảng

**File cập nhật:**
- `src/utils/bracketGenerator.ts` - Hàm `generatePoolStage()`

**Ví dụ với 8 AC + 5 BB:**
| Bảng | Cấu trúc | Số trận |
|------|----------|---------|
| A | 2 AC + 1 BB (3 đội) | 3 trận |
| B | 2 AC + 1 BB (3 đội) | 3 trận |
| C | 2 AC + 2 BB (4 đội) | 6 trận |
| D | 2 AC + 1 BB (3 đội) | 3 trận |

**Lợi ích:**
- ✅ Mọi bảng đều có đủ cả đội AC và BB
- ✅ Không có bảng nào chỉ toàn AC hoặc toàn BB
- ✅ Cân bằng trình độ giữa các bảng

---

#### 3. Responsive Design Improvements
- ✅ Thêm breakpoint 1024px cho tablet
- ✅ Cải thiện mobile (768px, 480px)
- ✅ Button và form full-width trên mobile
- ✅ Pool cards và bracket responsive
- ✅ Typography scaling theo màn hình

**File cập nhật:**
- `src/App.css` - Thêm nhiều media queries

**Cải thiện:**
- 📱 Desktop (>1024px): 4 cột pools, bracket ngang
- 📱 Tablet (768-1024px): 2 cột pools
- 📱 Mobile (<768px): 1 cột, stack vertical
- 📱 Small mobile (<480px): Typography nhỏ hơn, compact layout

---

### 📚 Documentation

#### Cập nhật hướng dẫn
- ✅ Thêm section import Google Sheets
- ✅ Hướng dẫn share Google Sheets public
- ✅ Troubleshooting cho Google Sheets errors
- ✅ Giải thích về auto-detect header

**File cập nhật:**
- `HUONG_DAN_SU_DUNG.md`
- `TOURNAMENT_BRACKET.md`

---

## [v1.1.0] - 2025-12-31 (Initial Version)

### ✨ Tính năng ban đầu

#### Core Features
- ✅ 2 bảng thi đấu: VUI KHOẺ và SỐNG KHOẺ
- ✅ 3 nhóm: A, B, C
- ✅ Format: 2v2 (A-C vs B-B)
- ✅ Vòng bảng + Knockout
- ✅ Mỗi người: 2-3 trận

#### Import/Export
- ✅ Import CSV từ file
- ✅ Download template CSV
- ✅ Export lịch thi đấu CSV

#### UI/UX
- ✅ Quản lý thành viên (thêm/xóa/sửa)
- ✅ Cảnh báo mất cân bằng
- ✅ Hiển thị bracket đẹp
- ✅ Print-friendly layout
- ✅ Responsive basic

#### Algorithms
- ✅ Random shuffle pairing
- ✅ Round-robin trong vòng bảng
- ✅ Knockout bracket generation
- ✅ Match time calculation

---

## Roadmap (Tính năng tương lai)

### Đang xem xét
- [ ] Lưu state vào localStorage
- [ ] Export bracket sang PDF
- [ ] Live scoring/results tracking
- [ ] Nhiều hơn 2 bảng
- [ ] Custom số vòng knockout
- [ ] Undo/Redo cho bốc cặp
- [ ] Dark mode

### Đề xuất từ community
- Hãy tạo issue trên GitHub nếu có ý tưởng!

---

## Migration Guide

### Từ v1.1.0 lên v1.2.0

**Breaking Changes:** Không có

**New Features:**
1. Google Sheets import - Không cần thay đổi code hiện có
2. Header detection - Tự động, không ảnh hưởng file CSV cũ
3. Balanced pool allocation - Tự động áp dụng, kết quả bốc cặp khác trước

**Khuyến nghị:**
- Thử lại bốc cặp để thấy kết quả cân bằng hơn
- Sử dụng Google Sheets cho tiện lợi hơn

---

## Contributors
- Claude Sonnet 4.5
- User feedback & requirements
