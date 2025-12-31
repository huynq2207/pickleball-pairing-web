# Hướng dẫn sử dụng Hệ thống Bốc cặp Pickleball

## Tổng quan

Hệ thống giúp bốc cặp tự động cho giải đấu Pickleball với format: **Vòng bảng + Knockout**

**Đặc điểm:**
- 2 bảng thi đấu: VUI KHOẺ và SỐNG KHOẺ
- Mỗi bảng có 3 nhóm: A, B, C
- Format trận: 2v2 (Cặp A-C đối đầu với cặp B-B)
- Mỗi người: 2-3 trận (công bằng)
- Thời gian: ~480 phút/bảng (8 giờ)

---

## Bước 1: Cài đặt & Chạy

```bash
# Cài đặt dependencies
npm install

# Chạy development server
npm run dev

# Mở trình duyệt tại: http://localhost:5173
```

---

## Bước 2: Nhập danh sách thành viên

### Cách 1: Import từ file CSV (Khuyến nghị)

1. **Tải file mẫu CSV**
   - Click button "📥 Tải file mẫu CSV"
   - File mẫu sẽ được tải xuống: `mau_danh_sach_thanh_vien.csv`

2. **Chỉnh sửa file CSV**
   - Mở file bằng Excel hoặc Google Sheets
   - Format: 2 cột `Tên,Nhóm`
   - **Có thể có hoặc không có dòng header** (hệ thống tự động detect)

   **Cách 1: Có header (Khuyến nghị)**
   ```csv
   Tên,Nhóm
   Nguyễn Văn A,A
   Trần Văn B,A
   Lê Văn C,B
   Phạm Văn D,B
   Hoàng Văn E,C
   Vũ Văn F,C
   ```

   **Cách 2: Không có header**
   ```csv
   Nguyễn Văn A,A
   Trần Văn B,A
   Lê Văn C,B
   Phạm Văn D,B
   Hoàng Văn E,C
   Vũ Văn F,C
   ```

   **Lưu ý:** Hệ thống tự động nhận diện và bỏ qua dòng header nếu có

3. **Upload file CSV**
   - Click "📂 Chọn file CSV"
   - Chọn file đã chỉnh sửa
   - Hệ thống sẽ hiển thị preview: "Tổng: X người (XA, XB, XC)"

### Cách 2: Import từ Google Sheets (Khuyến nghị - Dễ dàng nhất)

1. **Tạo Google Sheets**
   - Tạo file Google Sheets mới
   - Format: 2 cột `Tên,Nhóm`
   - **Có thể có hoặc không có dòng header** (hệ thống tự động detect)
   - Ví dụ (có header - khuyến nghị):

   | Tên              | Nhóm |
   |------------------|------|
   | Nguyễn Văn A     | A    |
   | Trần Văn B       | A    |
   | Lê Văn C         | B    |
   | Phạm Văn D       | B    |
   | Hoàng Văn E      | C    |
   | Vũ Văn F         | C    |

2. **Chia sẻ công khai**
   - Click nút "Share" (góc trên bên phải)
   - Chọn "Anyone with the link"
   - Quyền: "Viewer" (chỉ xem)
   - Click "Copy link"

3. **Import vào hệ thống**
   - Dán link vào ô "Dán link Google Sheets (public) tại đây..."
   - Click "📊 Import từ Google Sheets" hoặc nhấn Enter
   - Hệ thống sẽ tự động tải và import dữ liệu

**Ưu điểm:**
- ✅ Không cần tải file lên
- ✅ Có thể cập nhật trực tiếp trên Google Sheets
- ✅ Dễ chia sẻ và cộng tác
- ✅ Tự động đồng bộ dữ liệu mới nhất

**Lưu ý:**
- ⚠️ File phải được chia sẻ công khai (Anyone with the link)
- ⚠️ Link mẫu: `https://docs.google.com/spreadsheets/d/{ID}/edit?gid={GID}#gid={GID}`

### Cách 3: Thêm thủ công

1. Nhập tên thành viên vào ô "Nhập tên thành viên"
2. Chọn nhóm (A, B, hoặc C)
3. Click "Thêm"
4. Lặp lại cho tất cả thành viên

---

## Bước 3: Điều chỉnh nhóm (nếu cần)

Hệ thống sẽ cảnh báo nếu số lượng nhóm mất cân bằng:
- ⚠️ "Số người nhóm A (8) khác nhóm C (6)..."
- ⚠️ "Số người nhóm B (11) là số lẻ..."

**Để cân bằng:**
- Thêm/bớt thành viên
- Hoặc thay đổi nhóm bằng dropdown bên cạnh tên

**Quy tắc cân bằng:**
- Số người A = Số người C (để tạo cặp A-C)
- Số người B phải chẵn (để tạo cặp B-B)
- Số cặp A-C = Số cặp B-B (tối ưu nhất)

---

## Bước 4: Bốc cặp & Tạo lịch thi đấu

1. **Click button "🎲 Bốc cặp & Tạo lịch thi đấu"**

2. **Hệ thống sẽ:**
   - Shuffle ngẫu nhiên các thành viên
   - Tạo cặp A-C và B-B
   - Chia 4 bảng cho vòng bảng
   - Tạo lịch knockout (Tứ kết, Bán kết, Chung kết)
   - Tính toán thời gian cho từng trận

3. **Popup thông báo:**
   ```
   ✅ Đã tạo lịch thi đấu!

   Tổng số trận: 22
   Thời gian: 440 phút (7h 20m)
   Vòng bảng: 15 trận
   Vòng knockout: 7 trận
   ```

---

## Bước 5: Xem & In sơ đồ bracket

### Vòng bảng

Hiển thị 4 bảng nhỏ (A, B, C, D):
- Danh sách các đội trong mỗi bảng
- Số trận mỗi bảng phải đấu
- Đội AC được đánh dấu màu xanh lá
- Đội BB được đánh dấu màu vàng

### Vòng Knockout

Hiển thị bracket từ:
- **Tứ kết** (8 đội → 4 đội)
- **Bán kết** (4 đội → 2 đội)
- **Chung kết** (2 đội → 1 vô địch 🏆)

### In sơ đồ

1. Click button "🖨️ In sơ đồ"
2. Hộp thoại Print sẽ mở ra
3. Chọn máy in hoặc "Save as PDF"
4. Click "Print"

**Lưu ý:** CSS đã được tối ưu cho in ấn:
- Ẩn các button điều hướng
- Tự động ngắt trang giữa các phần
- Bỏ shadow và màu nền thừa

---

## Bước 6: Bốc lại (nếu cần)

Nếu không hài lòng với kết quả bốc cặp:

1. Click "🔄 Bốc lại"
2. Hệ thống sẽ shuffle và tạo lại toàn bộ bracket mới
3. Hoặc click "← Quay lại chỉnh sửa" để thay đổi danh sách

---

## Các tính năng bổ sung

### Chuyển đổi giữa 2 bảng

- Click tab "Bảng VUI KHOẺ" hoặc "Bảng SỐNG KHOẺ" ở đầu trang
- Mỗi bảng có danh sách thành viên riêng
- 2 bảng thi đấu độc lập, không ghép chéo

### Chỉnh sửa thành viên

- **Xóa:** Click button "Xóa" bên cạnh tên
- **Đổi nhóm:** Chọn nhóm mới từ dropdown
- **Thêm:** Dùng form "Nhập tên thành viên"

---

## Cấu trúc file

```
src/
├── types.ts                 # Định nghĩa types
├── utils/
│   ├── csvParser.ts         # Import/Export CSV
│   ├── pairingAlgorithm.ts  # Thuật toán ghép cặp
│   └── bracketGenerator.ts  # Tạo vòng bảng & knockout
├── components/
│   ├── CSVImporter.tsx      # Import CSV
│   ├── MemberList.tsx       # Quản lý danh sách
│   ├── TableManager.tsx     # Quản lý 1 bảng
│   └── BracketView.tsx      # Hiển thị bracket
├── App.tsx                  # Component chính
└── App.css                  # Styles
```

---

## Troubleshooting

### Lỗi: "Thiếu cột. Cần format: Tên,Nhóm"
- File CSV không đúng format
- Đảm bảo mỗi dòng có 2 cột, phân tách bởi dấu phẩy

### Lỗi: "Nhóm phải là A, B, hoặc C"
- Cột thứ 2 phải là A, B, hoặc C (không phân biệt hoa thường)
- Kiểm tra không có ký tự lạ
- **Đã fix:** Hệ thống tự động bỏ qua dòng header nếu có (Tên,Nhóm)

### Cảnh báo: "Số người mất cân bằng"
- Điều chỉnh số lượng theo gợi ý của hệ thống
- Hoặc click "Tiếp tục" nếu chấp nhận mất cân bằng

### Không có button "Bốc cặp"
- Phải có ít nhất 4 người (2A, 2B, 2C hoặc 4B)
- Kiểm tra đã nhập đủ thành viên chưa

### Lỗi Google Sheets: "Không thể truy cập Google Sheets"
**Nguyên nhân:** File chưa được chia sẻ công khai

**Giải pháp:**
1. Mở file Google Sheets
2. Click nút "Share" (góc trên bên phải)
3. Chọn "Anyone with the link"
4. Đảm bảo quyền là "Viewer" hoặc "Commenter"
5. Click "Copy link" và thử lại

### Lỗi: "URL Google Sheets không hợp lệ"
- Kiểm tra link có đúng format không
- Link phải chứa `/spreadsheets/d/`
- Ví dụ hợp lệ: `https://docs.google.com/spreadsheets/d/1dzWwVJu2XW3djGDb1O4ZeeA1skj3MBJLobDEk2fkT0g/edit?gid=586627924#gid=586627924`

### Lỗi: "Google Sheets trống hoặc không có dữ liệu"
- Kiểm tra sheet có dữ liệu không
- Đảm bảo đang ở đúng tab/sheet (kiểm tra `gid` trong URL)
- Dữ liệu phải bắt đầu từ dòng 1 (không có header nếu không muốn)

### Google Sheets import bị chậm
- Bình thường, chờ vài giây
- Kiểm tra kết nối internet
- Nếu quá lâu (>10s), thử refresh lại trang

---

## Build cho production

```bash
# Build
npm run build

# Preview build
npm run preview
```

File build sẽ ở thư mục `dist/`

---

## Liên hệ & Hỗ trợ

Nếu có vấn đề hoặc góp ý, vui lòng liên hệ người quản trị hệ thống.

**Chúc bạn tổ chức giải thành công! 🏓**
