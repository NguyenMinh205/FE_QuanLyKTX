# 17 – TỔNG QUAN FRONTEND (v3.0 — Chuẩn HaUI CS1 · 2026–2027)

**Hệ thống:** Hệ thống Quản lý Ký túc xá Đại học Công nghiệp Hà Nội (`HaUI - DMS v3.0`)
**Hợp đồng API:** [`docs/API.md`](API.md) (đồng bộ 100% với `BE_QLKTX/docs/API.md`)

---

## 1. Tổng quan nhanh

1. **Ba khu vực giao diện & Tách 2 cổng đăng nhập:**
   - **Cổng công khai (`/`):** Trang thông tin KTX Cơ sở 1 Cầu Diễn (`A14`, `A15` — bảng giá 2026–2027, bảng tin ưu tiên, các đợt đang mở), Đăng ký trực tuyến & Tự động xếp phòng (`/apply`), Tra cứu & tự hủy giữ chỗ (`/apply/status`), Đăng nhập SV (`/login`) và Đăng nhập Cán bộ/Quản trị (`/admin/login`).
   - **Khu quản trị (`/admin/*`):** Sidebar hỗ trợ thu gọn chỉ hiện icon (`68px`), phân nhánh rõ theo 3 vai trò `admin`, `manager`, `staff`.
   - **Cổng sinh viên (`/portal/*`):** Giao diện tự phục vụ có Chuông thông báo ưu tiên, tự mở khóa tab dịch vụ tức thì (`portal:residence-changed`), in Hợp đồng A4, QR Check-in và VietQR Sandbox.
2. **Phân quyền 4 vai trò RBAC & Kiểm tra hạn JWT client:**
   - `admin`: Quản trị tài khoản (`/admin/users`, kèm **Thu hồi phiên đăng nhập bắt buộc**) và tra cứu **Nhật ký kiểm toán hệ thống (`/admin/audit-logs`)**. Tách biệt hoàn toàn khỏi nghiệp vụ KTX & Dashboard.
   - `manager`: Quản lý Đợt đăng ký (`/admin/periods`), Tòa nhà & Phòng CS1 (`/admin/buildings`, `/admin/rooms` — khóa sửa giá/hạng khi phòng có người ở), phê duyệt chuyển phòng cùng hạng nguyên tử (`/admin/requests`), **độc quyền xem biểu đồ Doanh thu thực thu tách tiền cọc** trên `/admin/dashboard`, cùng toàn bộ nghiệp vụ vận hành.
   - `staff`: Vận hành hằng ngày (Sinh viên, Hợp đồng & QR Check-in, Hủy quá hạn, Điện nước theo mốc Check-in, Hóa đơn & Thu tiền, Sổ thu chi & Hoàn cọc khấu trừ, Báo hỏng & Trả phòng, Bảng tin, Dashboard KPI & Lấp đầy).
   - `student`: Chỉ truy cập dữ liệu của chính mình qua `/api/portal/*` (chống IDOR từ JWT).
   - Client kiểm tra `isJwtExpired` trong `authStorage.js` và tự xử lý phản hồi `401 TOKEN_REVOKED` từ server khi phiên bị thu hồi.
3. **Quản lý gọn đến cấp Phòng & 01 Hóa đơn đầu kỳ gộp:**
   - Hiển thị theo **Phòng** (`occupied / capacity`, `availableSlots`), 2 hạng (`high_quality`, `standard`), 2 kỳ hạn (`6_months`, `12_months`) và giới tính phòng động (`null` = Trống).
   - Hóa đơn đầu kỳ gộp (`initial_payment`) hiển thị rõ bóc tách tiền phòng + cọc 500.000đ trên cả Admin lẫn Portal SV.

---

## 2. Danh sách màn hình & Tuyến đường (`src/routes/AppRoutes.jsx`)

*Vai trò: **G** = Công khai · **A** = `admin` · **M** = `manager` · **S** = `staff` · **SV** = `student`.*

### 2.1. Công khai & Chung

| Màn hình | Đường dẫn | Quyền | API chính |
|---|---|---|---|
| Trang chủ KTX CS1 công khai | `/` | G | `GET /public/campuses`, `/public/announcements`, `/public/periods/open` |
| Đăng nhập Sinh viên | `/login` | G | `POST /auth/login` (`portal: 'student'`) |
| Đăng nhập Cán bộ / Quản trị | `/admin/login` | G | `POST /auth/login` (`portal: 'admin'`) |
| Đăng ký & Tự động xếp phòng | `/apply` | G | `GET /public/periods/open`, `/public/rooms/available`, `POST /contracts/register-online` |
| Tra cứu & Tự hủy giữ chỗ | `/apply/status` | G | `GET /public/applications/status`, `POST /public/applications/cancel` |
| Đổi mật khẩu | `/admin/change-password`, `/portal/change-password` | A M S SV | `PATCH /auth/change-password` |
| 403 / 404 | `/403`, `*` | — | — |

### 2.2. Khu quản trị (`/admin/*`)

| Màn hình | Đường dẫn | Quyền | API chính |
|---|---|---|---|
| Dashboard CS1 (`A14`, `A15`) | `/admin/dashboard` | M S *(Doanh thu: chỉ M)* | `GET /dashboard/summary`, `/occupancy`, `/revenue` |
| Quản lý Đợt đăng ký | `/admin/periods` | M (CRUD) · S (xem) | `GET/POST/PUT /periods`, `PATCH /periods/:id/status` |
| Quản lý Sinh viên | `/admin/students` | M S | `GET/PUT /students`, `/import`, `/deactivate`, `/activate`, `/users/:id/reset-password` |
| Tòa nhà CS1 (`A14`, `A15`) | `/admin/buildings` | M (CRUD) · S (xem) | `GET/POST/PUT /buildings` |
| Phòng — Sơ đồ tầng | `/admin/rooms` | M (CRUD) · S (xem) | `GET/POST/PUT /rooms`, `GET /rooms/:id` |
| Hợp đồng, QR Check-in & Hoàn cọc | `/admin/contracts` *(và `/admin/applications` chuyển hướng sang tab `pending_payment`)* | M S | `GET /contracts`, `POST /contracts/checkin-qr`, `/cancel-overdue`, `PATCH /:id/cancel`, `/terminate`, `/deposit-refund` |
| Phiếu yêu cầu SV | `/admin/requests` | M S *(Chuyển phòng: chỉ M)* | `GET /requests`, `PATCH /requests/:id/status` |
| Bảng tin KTX ưu tiên | `/admin/notifications` | M S *(Xóa: chỉ M)* | `GET/POST/DELETE /notifications/announcements` |
| Chỉ số điện nước (3A + Excel) | `/admin/utility-readings` | M S | `GET /utility-readings/sheet`, `POST /bulk`, `/publish`, `GET /history` |
| Hóa đơn & Chi tiết (+ Excel) | `/admin/invoices`, `/admin/invoices/:id` | M S | `GET /invoices`, `GET /invoices/:id`, `POST /payments/cash`, `/vietqr/confirm`, `/webhook/simulate` |
| Sổ Phiếu thu & Hoàn cọc (+ In A4 / Excel) | `/admin/payments` | M S | `GET /payments` |
| Tài khoản & Thu hồi phiên | `/admin/users` | **Chỉ A** | `GET/POST/PUT /users`, `PATCH /:id/status`, `POST /:id/revoke-sessions`, `POST /:id/reset-password` |
| Nhật ký kiểm toán hệ thống | `/admin/audit-logs` | **Chỉ A** | `GET /audit-logs` |

### 2.3. Cổng sinh viên (`/portal/*`, chỉ `student`)

| Màn hình | Đường dẫn | API chính |
|---|---|---|
| Trang chủ SV & Gia hạn nội bộ | `/portal/home` | `GET /portal/profile`, `/my-residence`, `/my-invoices`, `POST /portal/applications` |
| Chỗ ở, In HĐ A4 & QR Check-in | `/portal/my-residence` | `GET /portal/my-residence`, `/my-contracts`, `/my-contracts/:id/checkin-qr`, `/my-room/utility-history` |
| Hóa đơn, VietQR & Sandbox | `/portal/my-invoices` | `GET /portal/my-invoices`, `/my-invoices/:id`, `/vietqr`, `POST /simulate-vietqr`, `/my-payments` |
| Phiếu yêu cầu trực tuyến | `/portal/requests` | `GET/POST /portal/requests`, `PATCH /portal/requests/:id/cancel` |
| Hồ sơ cá nhân | `/portal/profile` | `GET /portal/profile`, `/my-residence` |
| Chuông Thông báo (Header) | *(Mọi trang Portal)* | `GET /portal/notifications`, `PATCH /portal/notifications/:id/read`, `/read-all` |
