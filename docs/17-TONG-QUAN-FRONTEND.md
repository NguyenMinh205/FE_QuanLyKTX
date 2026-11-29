# 17 – TỔNG QUAN FRONTEND & SỔ TAY BÁO CÁO ĐỒ ÁN (DMS-KTX)

**Dành cho:** Sinh viên báo cáo đồ án tốt nghiệp / đồ án môn học, thành viên nhóm không chuyên code, người phản biện — dùng để **nắm trọn vẹn toàn bộ nghiệp vụ, luồng hoạt động và trả lời tự tin trước Hội đồng chấm thi**.  
**Hệ thống:** Web Quản lý Ký túc xá Đại học Công nghiệp Hà Nội (HaUI - DMS) — Phiên bản v3.0.  
**Cập nhật:** 29/11/2026.

---

## 1. Giới thiệu dự án trong 60 giây (Bài nói mở đầu)

> *"Kính thưa Thầy/Cô trong Hội đồng,  
> Đề tài của chúng em là **Xây dựng Hệ thống Web Quản lý Ký túc xá Đại học Công nghiệp Hà Nội (HaUI - DMS)**.  
> Hệ thống được xây dựng bám sát quy chế vận hành thực tế của **Ký túc xá Cơ sở 1 (Cầu Diễn)** cho năm học **2026–2027**. Hệ thống gồm **21 màn hình chuyên biệt**, chia làm 3 phân vùng:  
> 1. **Khu vực công khai:** Cho phép tân sinh viên nộp đơn online, tự động xếp phòng theo loại phòng/nguyện vọng và tra cứu tiến độ duyệt.  
> 2. **Cổng dịch vụ sinh viên (Student Portal):** Giúp sinh viên tra cứu chỗ ở, bạn cùng phòng, thanh toán hóa đơn bằng mã chuẩn VietQR (tự động gạch nợ và cấp mã QR Check-in), báo hỏng cơ sở vật chất.  
> 3. **Khu quản trị (Admin Dashboard):** Dành cho Ban Quản lý KTX điều hành trực quan qua sơ đồ tầng (FloorMap), ghi chỉ số điện nước theo phòng, lập hóa đơn, thu tiền và xem báo cáo tài chính/tỷ lệ lấp đầy thời gian thực.  
> Frontend được phát triển bằng **React 19 + Ant Design 6 + Vite 8**, hỗ trợ đồng thời cả chế độ Mock Data độc lập và RESTful API kết nối cơ sở dữ liệu thật."*

---

## 2. Bối cảnh thực tế & Dữ liệu KTX HaUI (Cơ sở 1)

Hệ thống được thiết kế dựa trên số liệu và quy định thực tế công bố tại `ssc.haui.edu.vn`:

- **Địa điểm:** Ngõ 296 / Số 298 Đường Cầu Diễn, Phường Tây Tựu, Quận Bắc Từ Liêm, Hà Nội.
- **Quy mô nội trú CS1:** Gồm 2 tòa nhà chính: **Tòa A14** và **Tòa A15**, mỗi tòa 5 tầng, tổng cộng **40 phòng khép kín (>30m²)**.
- **Phân bổ hạng phòng:**
  - **40% Phòng Chất lượng cao (`high_quality`):** Trang bị điều hòa, bình nóng lạnh, quạt trần, giường gỗ, đệm, tủ cá nhân, Wifi.
  - **60% Phòng Tiêu chuẩn (`standard`):** Trang bị bình nóng lạnh, quạt trần, giường tầng, đệm, tủ cá nhân, Wifi.
- **Bảng giá niêm yết chính thức năm học 2026–2027:**
  - Hạng Chất lượng cao: Phòng 3 người = **930.000 đ/SV/tháng**; Phòng 4 người = **700.000 đ/SV/tháng**; Phòng 6 người = **470.000 đ/SV/tháng**.
  - Hạng Tiêu chuẩn: Phòng 4 người = **550.000 đ/SV/tháng**; Phòng 6 người = **380.000 đ/SV/tháng**; Phòng 2 người = **800.000 đ/SV/tháng**.
  - Tiền cọc tài sản: **500.000 đ/sinh viên** (nộp đầu kỳ, hoàn trả 100% khi thanh lý hợp đồng ra trường).

---

## 3. Ba phân vùng giao diện & Bốn vai trò người dùng (RBAC)

```
┌────────────────────────────────────────────────────────────────────────┐
│                   HỆ THỐNG GIAO DIỆN HaUI - DMS                        │
├────────────────────┬────────────────────┬──────────────────────────────┤
│ 1. PUBLIC ZONE     │ 2. STUDENT PORTAL  │ 3. ADMIN DASHBOARD           │
│ (Trang công khai)  │ (Cổng Sinh viên)   │ (Khu quản trị cán bộ)        │
├────────────────────┼────────────────────┼──────────────────────────────┤
│ • Trang chủ        │ • Trang chủ lưu trú│ • Dashboard KPI & Doanh thu  │
│ • Nộp đơn online   │ • Xem phòng & bạn  │ • Sơ đồ phòng & Quản lý tòa  │
│ • Tra cứu tiến độ  │ • Hóa đơn & VietQR │ • Duyệt đơn & Xếp chỗ        │
│ • Đăng nhập SSO    │ • Lịch sử nộp tiền │ • Hợp đồng, Thanh lý, Hoàn cọc│
│ • Bảng giá KTX     │ • Điện nước phòng  │ • Ghi điện nước & Lập hóa đơn│
│                    │ • Gửi yêu cầu/sửa  │ • Quản lý hồ sơ SV (Excel)   │
└────────────────────┴────────────────────┴──────────────────────────────┘
```

### Bốn vai trò (Roles) trong hệ thống:
1. **Sinh viên (`student`):** Chỉ đăng nhập vào Cổng sinh viên (`/portal/*`), chỉ xem thông tin của cá nhân và phòng mình đang ở. Tuyệt đối không vào được khu quản trị.
2. **Cán bộ tiếp nhận (`staff`):** Tác nghiệp hàng ngày: Xem danh sách phòng, xem hồ sơ SV, ghi chỉ số điện nước, thu tiền mặt, in biên lai thanh toán.
3. **Trưởng ban KTX (`manager`):** Quản lý toàn diện: Cấu hình đợt đăng ký, duyệt chuyển phòng, thanh lý hợp đồng, quyết toán hoàn cọc có khấu trừ hư hại, tạo phòng mới.
4. **Quản trị viên hệ thống (`admin`):** Toàn quyền: Xem báo cáo tài chính doanh thu độc quyền (loại trừ tiền cọc), quản lý tài khoản người dùng, khóa/mở tài khoản, đặt lại mật khẩu.

---

## 4. Năm quy trình nghiệp vụ cốt lõi (End-to-End Workflows)

### 4.1. Luồng 1 — Nộp đơn trực tuyến & Tự động xếp phòng 100%
- **Đối tượng:** Tân sinh viên khóa mới hoặc sinh viên ngoại trú muốn đăng ký KTX.
- **Đặc điểm:** Không cần tài khoản trước. Sinh viên truy cập `/apply`, nhập MSSV (10 số). Hệ thống tự phân luồng Tân SV vs Năm 2+ dựa trên 4 số đầu MSSV (`YYYY60xxxx`).
- **Chọn phòng & kỳ hạn:** Sinh viên chọn theo Hạng phòng + Sức chứa (hoặc chọn phòng cụ thể) và chọn gói 6 tháng (1 học kỳ) hoặc 12 tháng (cả năm học).
- **Cơ chế tự động:** Hệ thống tự động xếp chỗ từ tầng thấp lên tầng cao, cấp tài khoản cho sinh viên (`TK = MK = MSSV`), sinh ngay **01 Hóa đơn gộp đầu kỳ (`initial_payment`)** gồm Tiền phòng cả kỳ + Tiền cọc tài sản (hạn 7 ngày).

### 4.2. Luồng 2 — Thanh toán VietQR & Cấp mã QR Check-in
- **Giải quyết vấn đề:** Loại bỏ tình trạng sinh viên phải ra ngân hàng nộp giấy nộp tiền hoặc xếp hàng đông đúc tại văn phòng KTX.
- **Thực hiện:** Sinh viên mở hóa đơn trên Portal, thấy mã QR động chuẩn VietQR Napas (đúng số tiền và nội dung chuyển khoản).
- **Gạch nợ tự động:** Hệ thống hỗ trợ Webhook nhận báo Có của ngân hàng (kèm Sandbox Simulator 1 chạm để demo). Sau khi thanh toán, hợp đồng chuyển sang `active` và tự động sinh **Mã QR Check-in nhận phòng** (`QRC-HD-...`).
- **Bàn giao phòng:** Sinh viên đến văn phòng tầng 1 nhà A14 xuất trình mã QR Check-in để cán bộ quét mã, bàn giao chìa khóa và tài sản phòng.

### 4.3. Luồng 3 — Quản lý phòng ở & Giới tính phòng động (Dynamic Room Gender)
- **Cơ chế cấp phòng:** Quản lý sức chứa cấp phòng thông qua 2 biến số `capacity` và `occupiedCount` nguyên tử (chống xếp quá tải tuyệt đối bằng atomic update).
- **Giới tính linh hoạt:** Phòng khi đang trống hoàn toàn (`occupiedCount = 0`) sẽ có `gender = null`. Khi sinh viên đầu tiên (Nam hoặc Nữ) được xếp vào, phòng sẽ tự động gắn giới tính theo sinh viên đó. Khi toàn bộ sinh viên trong phòng trả phòng ra trường, phòng tự động hoàn nguyên về phòng Trống để sẵn sàng đón sinh viên khóa mới mà không cần can thiệp thủ công.

### 4.4. Luồng 4 — Quản lý điện nước theo phòng & Hóa đơn đại diện (BR-03)
- **Quy tắc:** Mỗi phòng có một công tơ điện và đồng hồ nước riêng. Cán bộ nhập chỉ số điện nước theo chu kỳ tháng (hỗ trợ nhập tay hoặc nhập hàng loạt từ file Excel).
- **Phát hành hóa đơn:** Hệ thống tự động tính sản lượng tiêu thụ theo bậc thang giá điện nước của TP. Hà Nội và sinh **01 hóa đơn điện nước dùng chung cho cả phòng** (`scope = room`).
- **Thanh toán đại diện:** Bất kỳ bạn sinh viên nào trong phòng đều thấy hóa đơn này trên Portal và có thể quét VietQR thanh toán thay cho cả phòng.

### 4.5. Luồng 5 — Trả phòng, Thanh lý & Quyết toán hoàn cọc
- **Điều kiện thanh lý:** Sinh viên nộp đơn trả phòng (`checkout`). Hệ thống kiểm tra điều kiện tiên quyết: Sinh viên phải sạch nợ cá nhân và sạch nợ hóa đơn điện nước phòng (tính từ tháng bắt đầu Check-in).
- **Quyết toán hoàn cọc:** Khi cán bộ nghiệm thu cơ sở vật chất phòng, nếu có tài sản hư hại (ví dụ: vỡ kính bàn, hỏng rèm), cán bộ nhập danh mục khấu trừ. Hệ thống tự động lấy Tiền cọc gốc (500.000đ) trừ đi chi phí đền bù, ra số tiền thực hoàn trả cho sinh viên và tự lập phiếu chi hoàn cọc (`REF-...`).

---

## 5. Danh mục 21 màn hình chức năng chi tiết

| STT | Tên màn hình | Đường dẫn | Phân vùng | Đối tượng | Chức năng chính |
|---|---|---|---|---|---|
| 1 | **Đăng nhập** | `/login` | Public | Mọi người | Hỗ trợ đăng nhập linh hoạt bằng Email hoặc MSSV; phân luồng tự động vào Portal hoặc Admin |
| 2 | **Nộp đơn KTX** | `/apply` | Public | Sinh viên | Quy trình nộp đơn 3 bước (Khai hồ sơ -> Chọn phòng/giường -> Chọn kỳ hạn & xem dự toán phí) |
| 3 | **Tra cứu tiến độ đơn** | `/apply/status` | Public | Sinh viên | Nhập MSSV + Email để tra cứu tiến độ duyệt, số phòng xếp, hạn nộp tiền thời gian thực |
| 4 | **Trang chủ lưu trú** | `/portal` | Portal | Sinh viên | Hiển thị thẻ lưu trú (Tòa, Tầng, Phòng, Giường), thông báo việc cần làm, cảnh báo hạn nộp |
| 5 | **Chi tiết phòng ở** | `/portal/residence` | Portal | Sinh viên | Xem thông tin bạn cùng phòng (họ tên, MSSV), trang thiết bị phòng, lịch sử điện nước các tháng |
| 6 | **Hóa đơn của tôi** | `/portal/invoices` | Portal | Sinh viên | Quản lý hóa đơn cá nhân (tiền phòng/cọc) & hóa đơn điện nước cả phòng; tích hợp VietQR |
| 7 | **Hồ sơ cá nhân** | `/portal/profile` | Portal | Sinh viên | Xem thông tin lý lịch sinh viên, diện chính sách ưu tiên, số điện thoại khẩn cấp gia đình |
| 8 | **Dashboard quản trị** | `/admin/dashboard` | Admin | Staff, Manager, Admin | Xem KPI tổng quan, tỷ lệ lấp đầy trực quan theo tòa, biểu đồ doanh thu phân tách theo tháng |
| 9 | **Sơ đồ phòng (FloorMap)** | `/admin/rooms` | Admin | Staff, Manager | Xem sơ đồ tầng màu sắc trực quan (đầy/trống/bảo trì), panel trượt xem danh sách sinh viên trong phòng |
| 10 | **Quản lý tòa nhà** | `/admin/buildings` | Admin | Manager, Admin | Danh sách tòa nhà A14, A15; thêm mới tòa; ngừng hoạt động/kích hoạt lại tòa KTX |
| 11 | **Duyệt đơn đăng ký** | `/admin/applications` | Admin | Staff, Manager | Danh sách đơn online chờ duyệt; xem thông tin hồ sơ; chọn lại phòng; duyệt/từ chối đơn |
| 12 | **Quản lý hợp đồng** | `/admin/contracts` | Admin | Staff, Manager | Danh sách hợp đồng theo tab (Hiệu lực, Hết hạn, Chờ hoàn cọc, Đã chấm dứt); thanh lý; hoàn cọc |
| 13 | **Ghi chỉ số điện nước**| `/admin/utility-readings`| Admin | Staff, Manager | Nhập chỉ số cũ/mới; tính sản lượng; chốt sổ phát hành hóa đơn phòng; xuất/nhập Excel |
| 14 | **Quản lý hóa đơn** | `/admin/invoices` | Admin | Staff, Manager | Danh sách hóa đơn KTX; lọc theo trạng thái (Đã nộp/Chưa nộp); xem chi tiết; in hóa đơn |
| 15 | **Chi tiết hóa đơn** | `/admin/invoices/:id` | Admin | Staff, Manager | Chi tiết bóc tách tiền phòng & cọc, chi tiết chỉ số điện/nước; nút thu tiền mặt tại chỗ |
| 16 | **Lịch sử thanh toán**| `/admin/payments` | Admin | Staff, Manager | Danh sách phiếu thu tiền mặt và chuyển khoản VietQR; in biên lai thu tiền chuẩn mẫu |
| 17 | **Hồ sơ sinh viên** | `/admin/students` | Admin | Staff, Manager | Danh sách sinh viên; lọc theo giới tính/khoa/diện ưu tiên; xem hợp đồng & công nợ; nhập Excel |
| 18 | **Quản lý tài khoản**| `/admin/users` | Admin | Admin | Tạo/sửa tài khoản cán bộ; khóa/mở khóa tài khoản; đặt lại mật khẩu tạm thời cho SV và cán bộ |
| 19 | **Đổi mật khẩu** | `/admin/change-password` | Chung | Mọi tài khoản | Đổi mật khẩu cá nhân; bắt buộc đổi với tài khoản sinh viên mới cấp lần đầu |
| 20 | **Trang 403 (Cấm quyền)**| `/403` | Chung | Mọi tài khoản | Màn hình thông báo khi tài khoản truy cập đường dẫn vượt quá quyền hạn của mình |
| 21 | **Trang 404 (Không thấy)**| `*` | Chung | Mọi tài khoản | Màn hình điều hướng khi người dùng gõ sai đường link URL |

---

## 6. Kiến trúc kỹ thuật & Các quyết định thiết kế cốt lõi

### 6.1. Stack công nghệ
- **React 19 (SPA):** Phiên bản React mới nhất, tối ưu hiệu năng render và quản lý state.
- **Ant Design 6 (`antd`):** Hệ thống component chuẩn doanh nghiệp (bảng phân trang, lọc dữ liệu, form kiểm tra dữ liệu, modal).
- **Vite 8:** Bộ công cụ build frontend siêu tốc, khởi động dev server trong chưa đầy 1 giây, biên dịch bundle tối ưu.
- **Recharts:** Vẽ biểu đồ SVG trực quan, hỗ trợ responsive và tooltip chi tiết.
- **Dayjs:** Xử lý ngày tháng định dạng Việt Nam (`DD/MM/YYYY`), siêu nhẹ so với Moment.js.
- **ExcelJS (Dynamic chunk):** Xử lý nhập/xuất file `.xlsx` trực tiếp trên trình duyệt, chỉ tải khi người dùng bấm nút nên không làm chậm lần mở trang đầu tiên.

### 6.2. Các câu hỏi về kiến trúc (Giải thích lý do)
1. **"Tại sao dự án không sử dụng Redux hoặc Zustand?"**  
   *Trả lời:* Redux sinh ra để giải quyết bài toán chia sẻ dữ liệu phức tạp giữa nhiều màn hình ngang hàng. Trong ứng dụng quản lý KTX, mỗi màn hình đều gọi API độc lập và hiển thị dữ liệu thời gian thực. Dữ liệu dùng chung duy nhất là thông tin tài khoản đang đăng nhập (`user`), do đó sử dụng **React Context API (`AuthContext`)** kết hợp với custom hook tự viết `useApi` là giải pháp tinh gọn, tiết kiệm bộ nhớ và dễ bảo trì nhất, tránh overengineering.

2. **"Hệ thống phân quyền (RBAC) được bảo vệ như thế nào?"**  
   *Trả lời:* Phân quyền ở Frontend được bảo vệ qua **2 tầng chặt chẽ**:
   - *Tầng 1 (Đường dẫn):* Sử dụng `RoleRoute` bọc ngoài các tuyến đường. Nếu sinh viên cố tình gõ link `/admin/dashboard` trên thanh địa chỉ, hệ thống lập tức đá sang trang `/403` hoặc `/login`.
   - *Tầng 2 (Thành phần giao diện):* Dùng hàm phân quyền `can(user, 'action')` để ẩn hoàn toàn các nút thao tác (ví dụ: nhân viên Staff sẽ không thấy nút Sửa tòa nhà hay nút Xem doanh thu của Admin).  
   *(Đồng thời Backend kiểm tra lại JWT Token ở mọi API request).*

3. **"Dự án hỗ trợ Mock Data và Real Backend như thế nào?"**  
   *Trả lời:* Hệ thống xây dựng lớp trừu tượng `src/features/*/api/*.api.js`. Khi biến `VITE_USE_MOCK=true`, hệ thống gọi các handler trong `src/mocks/mockApi.js` (mô phỏng 51 API endpoints với đầy đủ các luật kiểm tra hợp lệ). Khi chuyển `VITE_USE_MOCK=false`, hệ thống tự động chuyển sang gọi Axios tới Server Node.js thật qua cổng 5000 mà không cần sửa bất kỳ dòng code giao diện nào.

---

## 7. Bộ câu hỏi & Trả lời phản biện xuất sắc khi bảo vệ đồ án (FAQ)

> 💡 **Mẹo:** Đây là các câu hỏi Giảng viên rất thích hỏi để kiểm tra xem sinh viên có thực sự làm và hiểu sâu hệ thống hay không:

### Câu 1: Làm thế nào để hệ thống ngăn chặn tình trạng 2 sinh viên cùng lúc bấm chọn giường/phòng cuối cùng dẫn đến vượt quá sức chứa?
- **Trả lời:** Hệ thống áp dụng cơ chế **Atomic Update** ở tầng cơ sở dữ liệu. Khi có yêu cầu giữ chỗ, hệ thống thực hiện câu lệnh cập nhật có điều kiện kiểm tra số chỗ đã ở phải nhỏ hơn sức chứa: `{ status: 'active', $expr: { $lt: ['$occupiedCount', '$capacity'] } }` và tăng nguyên tử `$inc: { occupiedCount: 1 }`. Nếu hai sinh viên bấm cùng 1 phần nghìn giây, chỉ có 1 request thực hiện thành công, request còn lại bị cơ sở dữ liệu chặn và hệ thống trả về lỗi mã `ROOM_FULL` ngay lập tức để yêu cầu sinh viên chọn phòng khác.

### Câu 2: Tại sao hệ thống không cho sinh viên tự đăng ký tài khoản mà phải qua bước nộp đơn trực tuyến?
- **Trả lời:** Đây là đặc thù nghiệp vụ hành chính của trường đại học. Ký túc xá chỉ tiếp nhận sinh viên chính quy của trường. Nếu cho phép tự đăng ký tài khoản tự do, hệ thống sẽ tràn ngập tài khoản rác và spam. Bằng cách nộp đơn trực tuyến bằng MSSV 10 số, hệ thống sẽ đối soát hồ sơ, xếp phòng hợp lệ rồi mới tự động sinh tài khoản với thông tin định danh chính xác, giúp đảm bảo an toàn thông tin và tính toàn vẹn dữ liệu.

### Câu 3: Cách tính tiền điện nước có công bằng không nếu sinh viên vào ở giữa tháng hoặc chuyển phòng?
- **Trả lời:** Hệ thống áp dụng cơ chế **Scoping theo tháng Check-in thực tế**. Sinh viên chỉ bị tính chia tiền điện nước phòng từ tháng đã được quét mã QR Check-in bàn giao phòng trở đi. Đối với sinh viên chuyển phòng, hệ thống đặt điều kiện tiên quyết: Sinh viên phải hoàn tất thanh toán sạch nợ cá nhân và hóa đơn điện nước của phòng cũ trước khi Trưởng ban KTX phê duyệt lệnh chuyển phòng.

### Câu 4: Vì sao hóa đơn đầu kỳ lại gộp cả tiền phòng và tiền cọc (`initial_payment`) thay vì tách làm 2 hóa đơn riêng?
- **Trả lời:** Ở các phiên bản cũ, khi tách rời thành 2 hóa đơn (1 hóa đơn cọc, 1 hóa đơn tiền phòng), xảy ra tình trạng "deadlock" nghiệp vụ: sinh viên chỉ đóng tiền cọc mà không đóng tiền phòng (hoặc ngược lại), khiến KTX không thể kích hoạt hợp đồng nhưng cũng không thể hủy phòng để nhả chỗ cho người khác. Hóa đơn gộp `initial_payment` giải quyết triệt để vấn đề này: sinh viên đóng đúng 1 lần duy nhất trong thời hạn 7 ngày. Đồng thời, cấu trúc dữ liệu của hóa đơn vẫn bóc tách riêng 2 trường `roomFeeAmount` và `depositAmount` để phục vụ công tác hạch toán doanh thu của kế toán.

### Câu 5: Hệ thống có khả năng mở rộng khi trường xây thêm tòa nhà mới hoặc mở rộng sang Cơ sở 2, Cơ sở 3 không?
- **Trả lời:** Hệ thống được thiết kế hoàn toàn động (Dynamic Data-driven Architecture). Danh sách tòa nhà, số tầng, số phòng, sức chứa, hạng phòng đều được tải động từ API thông qua bảng `Building` và `Room`, không hề hardcode tên tòa A14 hay A15 trong mã nguồn giao diện. Khi mở rộng sang Cơ sở 2 hoặc xây thêm tòa mới, cán bộ chỉ cần vào giao diện Quản lý tòa nhà và Thêm phòng mới, hệ thống sẽ tự động cập nhật sơ đồ tầng và sơ đồ phòng ngay lập tức.
