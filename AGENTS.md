# Quy tắc Agent & Hướng dẫn Phát triển UI/UX — KTX HaUI (DMS-KTX)

Tài liệu này là quy chuẩn làm việc chính thức cho AI Agent khi thao tác trên dự án **FE_QuanLyKTX**. Mọi chỉ dẫn ở đây có giá trị ưu tiên cao nhất, định hình cách làm việc và phối hợp giữa hai bộ kỹ năng thiết kế: **UI UX Pro Max** và **Impeccable**.

---

## 1. Tổng quan dự án

- **Hệ thống:** Web Quản lý Ký túc xá Đại học Công nghiệp Hà Nội (DMS-KTX) — Bản v2 tinh gọn.
- **Công nghệ cốt lõi:** React 19 (SPA) + Vite 8 + Ant Design 6 (`antd`) + React Router DOM 7 + Axios + Recharts + Dayjs.
- **3 khu vực giao diện:**
  1. **Public (`/`, `/apply`, `/login`):** Trang nộp đơn phòng, tra cứu tiến độ, đăng nhập.
  2. **Student Portal (`/portal/*`):** Cổng tự phục vụ cho sinh viên (tra cứu hợp đồng, hóa đơn phòng/điện nước, quét VietQR thanh toán).
  3. **Admin Dashboard (`/admin/*`):** Khu quản trị dành cho cán bộ ký túc xá (duyệt đơn, xếp giường, chốt điện nước, thu tiền, xem KPI).
- **Chế độ dữ liệu:** Hỗ trợ song song Mock API (`src/mocks/` với 51 endpoints) và Backend REST API thật, chuyển đổi qua biến `VITE_USE_MOCK`.

---

## 2. Phân vai 2 Skill Thiết kế: UI UX Pro Max & Impeccable

Dự án tích hợp bộ đôi công cụ thiết kế chuyên sâu. Hai skill có phân công nhiệm vụ rõ ràng và bổ trợ lẫn nhau:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   BỘ ĐÔI KỸ NĂNG THIẾT KẾ DỰ ÁN                        │
├───────────────────────────────────┬────────────────────────────────────┤
│         UI UX PRO MAX             │            IMPECCABLE              │
│     (Tri thức & Định hình)        │     (Chỉ đạo & Thẩm định)          │
├───────────────────────────────────┼────────────────────────────────────┤
│ • Quản lý phong cách (Style)      │ • Đánh giá UX (Critique & Score)   │
│ • Bảng màu & Brand Tokens         │ • Rà soát kỹ thuật (Audit A11y)    │
│ • Ghép cặp phông chữ (Typography) │ • Tinh chỉnh chi tiết (Polish)     │
│ • Quy chuẩn bố cục & Khoảng cách  │ • Tạo điểm nhấn thị giác (Bolder)  │
│ • 141 UX Guidelines (Do/Don't)    │ • Tiết chế chi tiết rối (Quieter)  │
│ • Responsive & Animation presets  │ • Quét anti-patterns (Detector)    │
└───────────────────────────────────┴────────────────────────────────────┘
```

### 2.1. UI UX Pro Max — Quản lý phong cách & Tri thức thiết kế
- **Nhiệm vụ:** Đóng vai trò là kiến trúc sư trưởng về phong cách thị giác, xác định quy chuẩn màu sắc, hệ thống phông chữ, mẫu layout, mẫu biểu đồ và các quy tắc UX theo ngành (giáo dục/quản lý sinh viên).
- **Tài nguyên sử dụng:**
  - Định hướng: Hiện đại, trẻ trung, tinh tế; bám sát bảng màu thương hiệu HaUI (`#1263D6`, `#0E4FB0`, `#EFF6FF`, `#10B981`) tại `src/theme/tokens.js`.
  - Tra cứu tri thức chuẩn: Chạy script tìm kiếm nội bộ:
    ```bash
    python .agent/skills/ui-ux-pro-max/scripts/search.py "<từ_khóa>" --domain <domain>
    # Các domain: ux, style, color, typography, chart, landing
    ```
  - Tra cứu mẫu hệ thống thiết kế:
    ```bash
    python .agent/skills/ui-ux-pro-max/scripts/search.py "<tên_màn_hình>" --design-system
    ```

### 2.2. Impeccable — Chỉ đạo mỹ thuật, chuốt chi tiết & Rà soát chất lượng
- **Nhiệm vụ:** Đóng vai trò là giám đốc nghệ thuật (Art Director) và kiểm định viên chất lượng UI/UX. Chuyên sâu về việc đánh giá màn hình hiện tại, chỉ ra điểm thô ráp, nâng cấp visual và quét lỗi thiết kế.
- **Tài nguyên & Lệnh sử dụng:**
  - Đánh giá hiện trạng màn hình: `/impeccable critique <tên_màn_hình>`
  - Kiểm tra khả năng tiếp cận & kỹ thuật: `/impeccable audit <tên_màn_hình>`
  - Chuốt độ hoàn thiện (spacing, alignment, border, shadow): `/impeccable polish <tên_màn_hình>`
  - Tạo điểm nhấn ấn tượng: `/impeccable bolder <mục>`
  - Tiết chế chi tiết chói mắt: `/impeccable quieter <mục>`
  - Quét lỗi Anti-pattern tự động trên các file đã sửa:
    ```bash
    .agent/skills/impeccable/scripts/impeccable.cmd detect --changed
    ```

---

## 3. Quy trình 4 bước chuẩn khi cải thiện UI/UX

Khi nhận yêu cầu cải thiện, làm đẹp hoặc dựng mới bất kỳ màn hình nào, Agent phải tuân thủ quy trình 4 bước:

```mermaid
flowchart LR
    A["1. Thẩm định (Impeccable)"] --> B["2. Định hình chuẩn (UI UX Pro Max)"]
    B --> C["3. Thực thi (Code & Antd)"]
    C --> D["4. Rà soát & Chuốt (Impeccable)"]
```

1. **Bước 1 — Thẩm định hiện trạng (Inspect & Critique):**
   - Đọc code màn hình hiện tại trong `src/features/`.
   - Dùng tư duy/lệnh `impeccable critique` hoặc `impeccable audit` để lập danh sách các điểm yếu: bố cục chật chội, thiếu phân cấp chính-phụ, màu sắc đơn điệu, hoặc thiếu trạng thái phản hồi.
2. **Bước 2 — Tra cứu chuẩn thiết kế (Consult UI UX Pro Max):**
   - Dùng script tìm kiếm của `ui-ux-pro-max` để lấy quy chuẩn UX chính xác (spacing, Do/Don't, xử lý form lỗi, mobile responsive, badge/tag).
   - Đảm bảo giải pháp đề xuất nhất quán với token hệ thống và phong cách đã chốt trong [PRODUCT.md](PRODUCT.md).
3. **Bước 3 — Thực thi tinh tế trên code (Implementation):**
   - Sửa code bám sát Ant Design 6 tokens và CSS biến đổi tinh tế.
   - Giữ nguyên toàn bộ logic kết nối API, state management và hợp đồng dữ liệu hiện có.
   - Thêm micro-interactions (hover, active, transition 150–250ms), hiệu ứng bóng đổ mềm (soft elevation).
4. **Bước 4 — Chuốt chi tiết & Quét lỗi (Polish & Detect):**
   - Dùng `impeccable polish` kiểm tra lần cuối các chi tiết pixel: padding, margin, font-weight, đường viền bo (`borderRadius: 10/14px`).
   - Chạy lệnh kiểm tra anti-pattern: `.agent/skills/impeccable/scripts/impeccable.cmd detect --changed`.

---

## 4. Nguyên tắc kỹ thuật Frontend bắt buộc

- **Nhất quán Design Tokens:**
  - Mọi màu sắc chính phải trỏ về `src/theme/tokens.js` hoặc biến CSS tương ứng (`var(--brand)`...). Không tự ý điền mã màu hex lạ rải rác trong file JSX.
  - Tôn trọng các mức độ bo góc chuẩn: `borderRadiusSM: 6px`, `borderRadius: 10px`, `borderRadiusLG: 14px`.
- **Độ tương phản & Khả năng tiếp cận (Accessibility):**
  - Mọi văn bản phải đạt tỷ lệ tương phản tối thiểu **4.5:1** (WCAG AA). Văn bản trạng thái phải dùng các hằng số màu an toàn đã đo đạc (`SUCCESS_TEXT`, `WARNING_TEXT`, `DANGER_TEXT`).
  - Mọi phần tử bấm được (nút, thẻ card có link, icon tương tác) bắt buộc phải có `cursor: pointer` và hiệu ứng hover/focus rõ ràng.
- **Biểu tượng (Icons):**
  - Tuyệt đối **không dùng emoji** làm biểu tượng giao diện. Dùng `@ant-design/icons` đồng bộ trong toàn dự án.
- **Ngôn ngữ:**
  - 100% tiếng Việt tự nhiên, chuẩn mực văn phong giáo dục và hành chính công nghệ số.
- **Hiệu ứng & Chuyển động:**
  - Hiệu ứng sáng đứng yên, không nhấp nháy/pulse (trừ cảnh báo nguy hiểm khẩn cấp). Chuyển động mượt mà, thời gian 150–250ms, tôn trọng `prefers-reduced-motion`.

---

## 5. Quy tắc giao tiếp & Làm việc của Agent

- Trả lời **tiếng Việt**. Tên code, file, component, thuật ngữ kỹ thuật giữ nguyên tiếng Anh.
- Nói **kết quả trước**, chi tiết sau. Ngắn gọn, súc tích.
- **Luôn nói rõ cái gì CHƯA kiểm** (ví dụ: "Đã build sạch không lỗi cú pháp nhưng chưa test trên giao diện responsive mobile").
- Khi cần quyết định: Đưa ra 2–4 lựa chọn và **khuyến nghị một lựa chọn** kèm lý do. Khi người dùng đã chốt thì làm ngay, không hỏi lại.
- **Tuyệt đối không tự ý commit hoặc push Git** trừ khi người dùng ra lệnh rõ ràng.
- Đọc code thật trước khi kết luận; tin vào cấu trúc mã nguồn thực tế hơn tài liệu cũ.

---

## 6. Bản đồ tra cứu nhanh Codebase

Khi cần can thiệp khu vực nào, mở trực tiếp thư mục tính năng tương ứng:

| Khu vực / Tính năng | Đường dẫn chính | Chú thích |
|---|---|---|
| **Theme & Tokens** | `src/theme/tokens.js`, `src/index.css` | Nguồn chân lý duy nhất về màu sắc, font, radius |
| **Cổng Sinh viên** | `src/features/portal/` | Trang chủ sinh viên, xem phòng, hóa đơn, thanh toán |
| **Nộp đơn công khai** | `src/features/apply/` | Form nộp đơn đăng ký phòng, tra cứu tiến độ duyệt |
| **Admin Dashboard** | `src/features/dashboard/` | KPI, biểu đồ tỷ lệ lấp đầy, công nợ |
| **Quản lý phòng ở** | `src/features/rooms/` | Sơ đồ tòa nhà, danh sách phòng, trạng thái giường |
| **Hóa đơn & Điện nước**| `src/features/fees/` | Ghi chỉ số điện nước theo phòng, lập hóa đơn |
| **Phiếu thu & Tiền phòng**| `src/features/payments/`, `contracts/` | Thu tiền mặt, xác nhận VietQR, thanh lý trả cọc |
| **Thành phần dùng chung**| `src/components/` | `PageHeader`, `DataTable`, `StatCard`, `StatusTag`, `BrandLogo` |
