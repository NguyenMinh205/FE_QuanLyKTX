# MÔ TẢ ĐỀ TÀI (v3.0 — Chuẩn nghiệp vụ HaUI CS1 · 2026–2027)

**Tên đề tài:** Xây dựng hệ thống web quản lý ký túc xá Trường Đại học Công nghiệp Hà Nội *(HaUI Dormitory Management System — HaUI DMS)*
**Đơn vị áp dụng:** Trung tâm Hỗ trợ sinh viên / Trung tâm Ký túc xá Đại học Công nghiệp Hà Nội — **Cơ sở 1 Cầu Diễn** (`ssc.haui.edu.vn`)
**Phiên bản:** v3.0 (**KTX Cơ sở 1: Nhà A14 & A15 · 40 phòng · 4 Vai trò RBAC · 12 BE Modules · 12 Collections · 14 FE Feature Slices**)

---

## 1. Phạm vi Ký túc xá Cơ sở 1 (Địa giới hành chính 2026)

- **Địa chỉ:** Ngõ 296 / Số 298 Đường Cầu Diễn, Phường Tây Tựu, TP. Hà Nội (Văn phòng trực tại Tầng 1 nhà `A14`).
- **Quy mô:** **2 tòa nhà `A14`, `A15`**, tổng **40 phòng** (>30m² khép kín, 5 tầng × 4 phòng/tầng), gồm **16 phòng Chất lượng cao (40%)** và **24 phòng Tiêu chuẩn (60%)**.
- **Bảng giá chính thức năm học 2026–2027:**
  - Chất lượng cao (`high_quality`): 3 người `930.000 đ/tháng`, 4 người `700.000 đ/tháng`, 6 người `470.000 đ/tháng`.
  - Tiêu chuẩn (`standard`): 4 người `550.000 đ/tháng`, 6 người `380.000 đ/tháng`.
  - Tiền đặt cọc tài sản: `500.000 đ/hợp đồng`; 2 gói kỳ hạn `6_months` và `12_months`.
- **Quản lý cấp Phòng & Giới tính phòng động:** Theo dõi qua `capacity` và `occupiedCount` nguyên tử; phòng trống (`gender = null`) tự nhận giới tính của sinh viên đầu tiên và mở lại về Trống khi về `0` người.

---

## 2. Tác nhân & Phân quyền RBAC (4 Vai trò + Khách công khai)

| Tác nhân | Mã role | Trách nhiệm chính |
|---|---|---|
| **Quản trị Hệ thống** | `admin` | Quản trị tài khoản người dùng, phân quyền, khóa/mở tài khoản, cấp lại mật khẩu, **thu hồi phiên đăng nhập bắt buộc (`tokenVersion`)** và tra cứu **Nhật ký kiểm toán toàn hệ thống (`audit_logs`)** — tách biệt hoàn toàn khỏi vận hành KTX & doanh thu |
| **Trưởng ban QLKTX** | `manager` | Mở/đóng Đợt đăng ký, quản lý Tòa nhà `A14`/`A15` & Phòng (khóa sửa giá/hạng khi có người ở), phê duyệt **chuyển phòng cùng hạng nguyên tử**, **độc quyền xem Báo cáo Doanh thu thực thu (tách cọc)** và toàn bộ nghiệp vụ vận hành |
| **Cán bộ Quản sinh** | `staff` | Quản lý hồ sơ SV, kích hoạt/vô hiệu hóa & Import Excel, hủy giữ chỗ quá hạn, quét **QR Check-in**, chốt điện nước bảng lưới theo mốc Check-in, thu tiền mặt/VietQR, xử lý báo hỏng, thanh lý hợp đồng & hoàn cọc có khấu trừ, đăng bảng tin |
| **Sinh viên nội trú** | `student` | Xem phòng ở, in Hợp đồng A4 & mã **QR Check-in**, thanh toán VietQR tự động gạch nợ, gửi yêu cầu trực tuyến (Báo hỏng / Chuyển phòng cùng hạng / Trả phòng), nhận Chuông thông báo ưu tiên, gia hạn nội bộ |
| **Khách / Tân SV** | *(Guest)* | Xem Trang chủ KTX CS1 công khai (bảng giá 2026–2027, bảng tin, đợt mở), đăng ký tự động xếp phòng 100%, tra cứu và tự hủy giữ chỗ khi chưa nộp tiền |

---

## 3. 12 Phân hệ nghiệp vụ chính (Backend)

1. **Xác thực & Tài khoản (`auth`):** JWT 7 ngày gắn `tokenVersion` thu hồi phiên tức thì, cưỡng bức đổi mật khẩu lần đầu, 4 vai trò RBAC, thu hồi phiên bắt buộc.
2. **Nhật ký kiểm toán (`audit`):** Collection `audit_logs` append-only ghi vết thao tác bảo mật, tài khoản, phòng/đợt, hợp đồng, thu chi & chuyển phòng (chỉ `admin` đọc).
3. **Hồ sơ Sinh viên (`students`):** Trích `enrollmentYear` từ MSSV 10 số, Import Excel tối đa 1.000 dòng, vô hiệu hóa & kích hoạt lại đồng bộ với `User`.
4. **Cơ sở vật chất CS1 (`rooms`):** Tòa `A14`, `A15`; 40 phòng 2 hạng; giới tính phòng động; khóa chỗ nguyên tử & khóa chỉnh sửa cấu hình khi có người ở.
5. **Đợt đăng ký & Phân luồng MSSV (`periods`):** Phân loại Tân SV vs Năm 2+, lọc theo Khoa, chặn trùng khoa & chặn mở chồng lấn cùng nhóm đối tượng.
6. **Hợp đồng, Giữ chỗ & QR Check-in (`contracts`):** Đăng ký tự động xếp phòng 100%, `pending_payment` giữ chỗ 7 ngày, hủy quá hạn, quét QR Check-in, thanh lý sạch nợ 100% (tự đóng phiếu trả phòng) & hoàn cọc có khấu trừ.
7. **Điện nước & Hóa đơn (`fees`):** Bảng lưới điện nước nối tiếp chỉ số phát hành theo mốc Check-in; 01 hóa đơn đầu kỳ gộp `initial_payment` bóc tách tiền phòng & cọc.
8. **Thanh toán & Webhook VietQR (`payments`):** Tiền mặt, đối soát thủ công, Webhook VietQR idempotent + Sandbox, tự kích hoạt hợp đồng & cấp QR Check-in, phiếu chi hoàn cọc `REF-...`.
9. **Phiếu yêu cầu SV (`requests`):** Báo hỏng (`repair`), Chuyển phòng cùng hạng nguyên tử (`transfer` — chỉ `manager`), Trả phòng (`checkout` — liên kết Thanh lý).
10. **Thông báo & Bảng tin (`notifications`):** Bảng tin 3 mức ưu tiên (`urgent`, `important`, `normal`) và chuông thông báo cá nhân.
11. **Cổng dịch vụ Sinh viên (`portal`):** Tự phục vụ chống IDOR từ JWT.
12. **Dashboard & Báo cáo CS1 (`dashboard`):** KPI lấp đầy `A14`/`A15` và Doanh thu thực thu tách tiền cọc dành riêng cho `manager`.

---

## 4. Công nghệ & Kiến trúc

- **Frontend:** React 19, Vite 8, Ant Design 6, React Router 7, Axios, Day.js, Recharts, ExcelJS (14 Feature Slices).
- **Backend:** Node.js 22, Express 5, MongoDB + Mongoose 9 (Modular Monolith — 12 Modules, 12 Collections), JWT (`tokenVersion`) + Bcryptjs, Nodemailer, Webhook VietQR.
