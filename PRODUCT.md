# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Sinh viên nội trú & thí sinh nộp đơn (Primary Consumer):** Sinh viên Đại học Công nghiệp Hà Nội (HaUI). Sử dụng thiết bị di động hoặc máy tính cá nhân để nộp đơn đăng ký phòng trực tuyến, tra cứu tiến độ duyệt, xem hợp đồng, theo dõi các khoản phí (tiền phòng, tiền điện nước) và quét mã VietQR thanh toán.
- **Cán bộ quản lý KTX & Kế toán (Primary Operator):** Nhân viên Ban quản lý KTX HaUI. Thao tác trên máy tính để bàn/laptop tại văn phòng: duyệt đơn nộp, xếp phòng/giường, ghi nhận chỉ số điện nước hàng tháng, lập hóa đơn, đối soát phiếu thu tiền mặt/VietQR, thanh lý hợp đồng và theo dõi dashboard tỷ lệ lấp đầy.
- **Lãnh đạo / Quản trị viên hệ thống (Admin):** Giám sát toàn bộ KPI vận hành, quản lý tài khoản cán bộ và cấu hình danh mục tòa nhà, phòng, đơn giá.

## Product Purpose

Số hóa và tự động hóa toàn bộ vòng đời lưu trú tại Ký túc xá HaUI: từ nộp đơn trực tuyến, xếp phòng không trùng lặp, quản lý hợp đồng trọn gói (6 hoặc 12 tháng), chốt số điện nước đại diện phòng, đến thanh toán VietQR và thanh lý trả cọc. Loại bỏ triệt để việc ghi chép sổ sách giấy và file Excel rời rạc, mang lại trải nghiệm tiện lợi, hiện đại và minh bạch cho sinh viên.

## Positioning

Hệ thống quản lý KTX tinh gọn, thực dụng, được may đo riêng cho mô hình trường đại học tại Việt Nam: kết hợp giữa quy trình hành chính chuẩn mực (xác nhận thu tiền, quản lý hợp đồng nghiêm ngặt) với trải nghiệm tự phục vụ số hóa cao dành cho sinh viên (tự chọn phòng/giường thực tế, thanh toán VietQR tức thì).

## Operating Context

- **Cổng sinh viên (`/portal`) & Trang nộp đơn (`/apply`):** Môi trường đa thiết bị (ưu tiên responsive mobile & laptop cá nhân). Yêu cầu giao diện thân thiện, trẻ trung, hướng dẫn rõ ràng từng bước, hiển thị trực quan thông tin phòng ở, trạng thái hợp đồng và hóa đơn cần đóng.
- **Khu vực quản trị (`/admin`):** Môi trường máy tính văn phòng màn hình lớn. Yêu cầu mật độ thông tin cao, thao tác bàn phím nhanh, bảng dữ liệu phân trang, lọc nhiều tiêu chí, modal tác vụ dứt khoát.

## Capabilities and Constraints

- **Công nghệ Frontend:** React 19, Vite 8, Ant Design 6, React Router DOM 7, Axios, Dayjs, Recharts, ExcelJS.
- **Kiến trúc phân quyền (RBAC):** 3 vai trò rõ rệt: `admin`, `staff`, `student`. Chặn tuyến bằng `RoleRoute` và kiểm soát nút bấm bằng `can(user, action)`.
- **Luồng dữ liệu:** Hỗ trợ 2 chế độ: mock data (`src/mocks/` với 51 endpoints) và backend REST API thật thông qua biến môi trường `VITE_USE_MOCK`.
- **Ràng buộc thanh toán & nghiệp vụ:**
  - Tiền phòng thu trọn gói theo kỳ (6 hoặc 12 tháng).
  - Hóa đơn điện nước chốt theo phòng mỗi tháng, 1 sinh viên nộp đại diện.
  - Hình thức thanh toán: Tiền mặt hoặc Chuyển khoản VietQR (cán bộ xác nhận thủ công, không dùng cổng sandbox online).
  - Không cho phép sinh viên tự đăng ký tài khoản tự do; tài khoản được cấp tự động theo MSSV sau khi đơn nộp được duyệt.

## Brand Commitments

- **Thương hiệu:** Ký túc xá Trường Đại học Công nghiệp Hà Nội (HaUI).
- **Định hướng thẩm mỹ:** Hiện đại, trẻ trung, tinh tế; sử dụng bảng màu thương hiệu HaUI (tông màu xanh chủ đạo kết hợp điểm nhấn ấm áp), bo góc mềm mại, độ phân cấp thị giác rõ ràng, micro-interactions mượt mà trên nền Ant Design 6 tokens.
- **Ngôn ngữ:** 100% tiếng Việt tự nhiên, chuẩn mực văn phong giáo dục và hành chính công nghệ số.

## Evidence on Hand

- Toàn bộ 21 màn hình tính năng v2 đã được dựng hoàn chỉnh trong `src/features/` và khai báo tại `src/routes/AppRoutes.jsx`.
- Bộ tài liệu đặc tả nghiệp vụ, API contract và kiến trúc đầy đủ tại `docs/` (`17-TONG-QUAN-FRONTEND.md`, `API.md`, `15-CHECKLIST-NGHIEM-THU-FE.md`).
- Hệ thống Mock API đầy đủ chạy trơn tru cho toàn bộ kịch bản nghiệp vụ.

## Product Principles

1. **Minh bạch & Dễ hiểu:** Mọi thông tin về chi phí, hạn nộp, trạng thái phòng và hợp đồng phải được hiển thị rõ ràng, không gây nhầm lẫn cho sinh viên.
2. **Thao tác tối giản, hạn chế sai sót:** Giảm số bước nộp đơn và tra cứu; xác thực dữ liệu chặt chẽ ở form để ngăn chặn nhập sai thông tin cá nhân hay số tiền.
3. **Thẩm mỹ gắn liền với công năng:** Làm đẹp giao diện bằng cách cải thiện phân tầng thị giác (hierarchy), khoảng cách (spacing) và trạng thái tương tác; không thêm thắt các hiệu ứng rườm rà làm chậm tốc độ thao tác của người dùng.
4. **Nhất quán theo Design System:** Mọi tùy biến thị giác đều bám sát hệ thống tokens tập trung (`theme/tokens.js` và biến CSS) để đảm bảo độ đồng bộ xuyên suốt 21 màn hình.

## Accessibility & Inclusion

- Đảm bảo độ tương phản màu sắc đạt chuẩn WCAG AA cho mọi văn bản và nhãn trạng thái (`StatusTag`).
- Hỗ trợ tốt hiển thị trên màn hình điện thoại (mobile viewport) cho khu vực Portal sinh viên và biểu mẫu nộp đơn công khai.
