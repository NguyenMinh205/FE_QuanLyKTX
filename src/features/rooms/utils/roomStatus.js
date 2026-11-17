/**
 * Mức lấp đầy của một phòng trên sơ đồ tầng — docs/08 mục 6.3.
 * Chỗ trống luôn là số giường `available` (BR-05), không phải capacity − số người ở.
 * Thứ tự ưu tiên: phòng đang bảo trì > có giường bảo trì > đã đầy > còn 1 chỗ > còn chỗ.
 *
 * ⚠️ Màu sắc chuẩn Modern SaaS pastel dịu mắt, độ tương phản WCAG AA:
 *   Available #166534 trên #F0FDF4 (6.8:1) · Almost #92400E trên #FFFBEB (5.8:1) · Danger #991B1B trên #FEF2F2 (6.9:1)
 */
export const FILL_LEVEL = {
  available:   { label: 'Còn chỗ',           hint: 'còn từ 2 chỗ',  color: '#10B981', text: 'var(--success-text)', bg: '#F0FDF4', border: '#BBF7D0' },
  almost:      { label: 'Sắp đầy',           hint: 'còn 1 chỗ',     color: '#F59E0B', text: 'var(--warning-text)', bg: '#FFFBEB', border: '#FDE68A' },
  full:        { label: 'Đã đầy',            hint: 'hết chỗ',       color: '#94A3B8', text: 'var(--text-tertiary)', bg: '#F8FAFC', border: 'var(--line)' },
  maintenance: { label: 'Có giường bảo trì', hint: 'cần xử lý',     color: '#EF4444', text: 'var(--danger-text)', bg: '#FEF2F2', border: '#FECACA' },
  closed:      { label: 'Đang bảo trì',      hint: '',              color: '#94A3B8', text: 'var(--text-tertiary)', bg: '#F1F5F9', border: 'var(--line)' },
};

export const LEGEND_LEVELS = ['available', 'almost', 'full', 'maintenance'];

export const fillLevelOf = (room) => {
  if (room.status === 'maintenance') return 'closed';
  if (room.maintenanceBeds > 0) return 'maintenance';
  if (room.availableSlots === 0) return 'full';
  if (room.availableSlots === 1) return 'almost';
  return 'available';
};

/** Dòng trạng thái ngắn trên ô phòng */
export const slotTextOf = (room) => {
  const level = fillLevelOf(room);
  if (level === 'closed') return 'Đang bảo trì';
  if (level === 'full') return 'Đã đầy';
  const slots = room.availableSlots > 0 ? `Còn ${room.availableSlots} chỗ` : 'Hết chỗ';
  return level === 'maintenance' ? `${slots} · ${room.maintenanceBeds} bảo trì` : slots;
};

/**
 * VD "K1-302" — mã tòa + số phòng khi có, không thì chỉ số phòng.
 */
export const roomLabelOf = (room) => {
  const number = String(room.roomNumber ?? '');
  const building = String(room.buildingCode ?? '');
  return building && !number.toUpperCase().startsWith(building.toUpperCase()) ? `${building}-${number}` : number;
};

/** VD "G05" */
export const bedLabelOf = (bed) => `G${String(bed.bedNumber).padStart(2, '0')}`;

/** Tỷ lệ lấp đầy = đang ở / (tổng giường − bảo trì), đúng công thức dashboard (03 mục 5.1) */
export const occupancyRate = (occupied, total, maintenance) => {
  const usable = total - maintenance;
  return usable > 0 ? occupied / usable : 0;
};
