# Bộ tài liệu dự án: HỆ THỐNG QUẢN LÝ KÝ TÚC XÁ ĐH CÔNG NGHIỆP HÀ NỘI (HaUI - DMS)

> **Stack:** React 19 + Vite 8 + Ant Design 6 · Node.js 22 + Express 5 · MongoDB + Mongoose 9
> **Kiến trúc:** Modular Monolith theo tính năng (**12 BE Modules · 12 Collections · 14 FE Feature Slices · 4 Vai trò RBAC**)
> **Repo:** `FE_QuanLyKTX` (React Frontend) · `BE_QLKTX` (Node.js/Express Backend)
> **Phiên bản hiện hành:** **v3.0** (Chuẩn nghiệp vụ KTX Cơ sở 1 Cầu Diễn 2026–2027)

---

## Nguồn chuẩn hiện hành là **v3.0 (HaUI CS1 · 2026–2027)**

Dự án đã chuẩn hóa toàn bộ cả `BE_QLKTX` và `FE_QuanLyKTX` (trên nhánh `develop`) sang **v3.0** bám sát vận hành thực tế của Trung tâm Ký túc xá HaUI — **Cơ sở 1 Cầu Diễn (`ssc.haui.edu.vn`)**:

- **Phạm vi Cơ sở 1 (`cs1`):** Ngõ 296 / Số 298 Đường Cầu Diễn, Phường Tây Tựu, TP. Hà Nội — **2 tòa `A14`, `A15` (40 phòng >30m² khép kín: 16 phòng Chất lượng cao + 24 phòng Tiêu chuẩn)**, áp dụng bảng giá chính thức 2026–2027, 2 kỳ hạn `6_months` / `12_months` và tiền cọc `500.000đ`.
- **4 vai trò RBAC tách bạch nhiệm vụ:** `admin` (quản trị tài khoản `/admin/users`, **Thu hồi phiên đăng nhập bắt buộc `tokenVersion`** và **Nhật ký kiểm toán hệ thống `/admin/audit-logs`**), `manager` (Trưởng ban KTX — mở đợt ĐK, tòa/phòng, phê duyệt chuyển phòng cùng hạng nguyên tử, độc quyền xem Báo cáo Doanh thu tách cọc), `staff` (vận hành hằng ngày), `student` (Cổng sinh viên).
- **Quản lý cấp Phòng & Giới tính phòng động:** Dùng `capacity` và khóa chỗ nguyên tử `occupiedCount < capacity`; phòng trống (`gender = null`) tự nhận giới tính SV đầu tiên và mở lại về Trống khi về `0` người; khóa sửa cấu hình/giá phòng khi đang có người ở.
- **Quy trình số hóa khép kín:** Trang chủ CS1 công khai → Đợt đăng ký & phân luồng tự động theo 4 chữ số đầu MSSV và Khoa → **Đăng ký & Xếp phòng tự động 100%** (tầng thấp lên cao, giữ chỗ `pending_payment` 7 ngày, cấp `TK = MK = MSSV`, phát hành **01 hóa đơn gộp `initial_payment`**) → Webhook VietQR tự động (+ Sandbox) kích hoạt `active` & cấp **QR Check-in** → Điện nước bảng lưới theo mốc Check-in → Phiếu yêu cầu SV (`repair`, chuyển phòng cùng hạng `transfer`, `checkout`) → Thanh lý sạch nợ 100% & Hoàn cọc có danh mục khấu trừ + In chứng từ A4.

---

## Bản đồ tài liệu

### Tầng chuẩn hiện hành (v3.0) ⭐ *đọc trước khi code*

| Tài liệu | Vai trò | Vị trí |
|---|---|---|
| [API.md](API.md) | Hợp đồng RESTful API đầy đủ (đồng bộ 100% `BE_QLKTX/docs/API.md`) | `FE_QuanLyKTX/docs/` |
| [17-TONG-QUAN-FRONTEND.md](17-TONG-QUAN-FRONTEND.md) | Kiến trúc, danh sách màn hình, tuyến đường & phân quyền Frontend v3.0 | `FE_QuanLyKTX/docs/` |
| [MO-TA-DE-TAI.md](MO-TA-DE-TAI.md) | Mô tả đề tài chuẩn v3.0 (CS1 A14–A15, 4 vai trò, 12 phân hệ, 12 collections) | `FE_QuanLyKTX/docs/` |
| `BE_QLKTX/docs/EDIT_DOCS_DAC_TA_YEU_CAU.md` | Đặc tả yêu cầu phần mềm (SRS v3.0) | Repo `BE_QLKTX` |
| `BE_QLKTX/docs/EDIT_DOCS_DATA_SCHEMA.md` | Thiết kế CSDL 12 Collections & ERD v3.0 | Repo `BE_QLKTX` |
| `BE_QLKTX/docs/PRD.md` & `ARCHITECTURE.md` | Phạm vi sản phẩm & Kiến trúc hệ thống v3.0 | Repo `BE_QLKTX` |

### Tài liệu lưu trữ lịch sử (v1 / v2 cũ — chỉ để đối chiếu)

- `15-CHECKLIST-NGHIEM-THU-FE.md`, `16-YEU-CAU-API-BACKEND.md`, `FE_V2_PLAN.md`: tài liệu giai đoạn v2.x trước đây.
- `01`–`14`, `PRD.md`, `ARCHITECTURE.md`, `DATA-SCHEMA.md`: tài liệu gốc giai đoạn v1. Không sử dụng để triển khai tính năng mới.
