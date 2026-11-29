/**
 * Nguồn duy nhất định nghĩa nhãn tiếng Việt + màu cho mọi trạng thái.
 * Giá trị enum viết CHỮ THƯỜNG, khớp 100% với Backend enums (DATA-SCHEMA.md & API.md).
 * KHÔNG viết chuỗi trạng thái trực tiếp ở bất kỳ đâu khác.
 */

/** Đơn đăng ký và hợp đồng (API.md §6): pending, pending_payment, active, expired, terminated, rejected, cancelled */
export const CONTRACT_STATUS = {
  pending:         { label: 'Chờ duyệt',        color: 'warning' },
  pending_payment: { label: 'Chờ thanh toán',   color: 'processing' },
  active:          { label: 'Đang hiệu lực',    color: 'success' },
  expired:         { label: 'Hết hạn',          color: 'default' },
  terminated:      { label: 'Đã chấm dứt',      color: 'default' },
  rejected:        { label: 'Bị từ chối',       color: 'error' },
  cancelled:       { label: 'Đã hủy giữ chỗ',   color: 'default' },
};

/** Gói thuê trọn gói (BR-02) */
export const CONTRACT_TERM = {
  '6_months':  { label: '6 tháng',  hint: '1 học kỳ',   months: 6 },
  '12_months': { label: '12 tháng', hint: 'cả năm học', months: 12 },
};

/** Hóa đơn (API.md §8) */
export const INVOICE_STATUS = {
  unpaid:    { label: 'Chưa thanh toán', color: 'warning' },
  paid:      { label: 'Đã thanh toán',   color: 'success' },
  cancelled: { label: 'Đã hủy',          color: 'default' },
};

export const INVOICE_TYPE = {
  initial_payment: { label: 'Phí đầu kỳ (Phòng + Cọc)', color: 'purple' },
  room_semester:   { label: 'Tiền phòng cả kỳ',         color: 'geekblue' },
  deposit:         { label: 'Tiền cọc',                 color: 'blue' },
  utility:         { label: 'Điện nước',                color: 'cyan' },
};

/** Hóa đơn cá nhân (cọc, tiền phòng, đầu kỳ) hay của cả phòng (điện nước) */
export const INVOICE_SCOPE = {
  personal: { label: 'Cá nhân' },
  room:     { label: 'Cả phòng' },
};

export const BED_STATUS = {
  available:   { label: 'Trống',      color: 'success' },
  occupied:    { label: 'Đã sử dụng', color: 'processing' },
  maintenance: { label: 'Bảo trì',    color: 'default' },
};

export const ROOM_STATUS = {
  active:      { label: 'Đang hoạt động', color: 'success' },
  maintenance: { label: 'Đang bảo trì',   color: 'warning' },
};

/** Hạng phòng HaUI 2026-2027 */
export const ROOM_TIER = {
  high_quality: { label: 'Chất lượng cao', color: 'gold' },
  standard:     { label: 'Tiêu chuẩn',     color: 'blue' },
};

/** Sức chứa chuẩn hóa KTX HaUI (2, 3, 4, 6 chỗ) */
export const ROOM_CAPACITY_OPTIONS = [2, 3, 4, 6].map((n) => ({ value: n, label: `${n} chỗ` }));

export const PAYMENT_METHOD = {
  cash:   { label: 'Tiền mặt' },
  vietqr: { label: 'Chuyển khoản VietQR' },
};

export const PAYMENT_TYPE = {
  payment: { label: 'Thu tiền', color: 'success' },
  refund:  { label: 'Hoàn cọc / Chi trả', color: 'orange' },
};

export const REQUEST_TYPE = {
  repair:   { label: 'Báo hỏng sửa chữa' },
  transfer: { label: 'Chuyển phòng' },
  checkout: { label: 'Trả phòng' },
};

export const REQUEST_STATUS = {
  pending:     { label: 'Chờ tiếp nhận', color: 'warning' },
  in_progress: { label: 'Đang xử lý',    color: 'processing' },
  approved:    { label: 'Đã duyệt',      color: 'blue' },
  completed:   { label: 'Đã hoàn thành', color: 'success' },
  rejected:    { label: 'Từ chối',       color: 'error' },
  cancelled:   { label: 'Đã hủy',        color: 'default' },
};

export const GENDER = {
  male:   { label: 'Nam' },
  female: { label: 'Nữ' },
};

export const GENDER_OPTIONS = [
  { value: 'male',   label: 'Nam' },
  { value: 'female', label: 'Nữ' },
];
