import { bedStateOf } from '../utils/bedState';

const pad2 = (n) => String(n).padStart(2, '0');

const LOOK = {
  selectable:  { bg: 'var(--success-bg)', border: 'var(--success-border)', color: 'var(--success-text)', text: 'Trống' },
  selected:    { bg: 'var(--brand)', border: 'var(--brand)', color: '#ffffff', text: 'Đang chọn' },
  occupied:    { bg: '#F8FAFC', border: 'var(--line)', color: 'var(--text-tertiary)', text: 'Đã có người' },
  requested:   { bg: 'var(--warning-bg)', border: 'var(--warning-border)', color: 'var(--warning-text)', text: 'Đang xét duyệt' },
  maintenance: { bg: 'var(--danger-bg)', border: 'var(--danger-border)', color: 'var(--danger-text)', text: 'Bảo trì' },
};

/**
 * Lưới giường để chọn (FR-30, FR-32) phong cách Modern SaaS. Chỉ giường nhận đơn mới bấm được.
 * @param markedBed giường sinh viên đã chọn trong đơn — gắn nhãn để cán bộ đối chiếu
 */
export default function BedPicker({ beds = [], selected, onSelect, ownBed = null, markedBed = null, label }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10 }}>
      {beds.map((bed) => {
        const state = bedStateOf(bed, ownBed);
        const enabled = state === 'selectable';
        const isSelected = enabled && bed.bedNumber === selected;
        const look = LOOK[isSelected ? 'selected' : state];
        return (
          <button
            key={bed.bedNumber}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`Giường ${pad2(bed.bedNumber)}: ${look.text}`}
            disabled={!enabled}
            onClick={() => onSelect(bed.bedNumber)}
            style={{
              cursor: enabled ? 'pointer' : 'not-allowed',
              textAlign: 'left',
              padding: '10px 12px',
              borderRadius: 10,
              background: look.bg,
              border: `1px solid ${look.border}`,
              boxShadow: isSelected
                ? '0 4px 10px rgba(18, 99, 214, 0.25)'
                : '0 1px 2px rgba(15, 23, 42, 0.03)',
              transform: isSelected ? 'translateY(-1px)' : 'none',
              transition: 'all 0.15s ease',
              font: 'inherit',
              minWidth: 0,
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 14, color: isSelected ? '#fff' : 'var(--text-primary)' }}>
              Giường {pad2(bed.bedNumber)}
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, color: look.color, marginTop: 2 }}>
              {look.text}
            </div>
            {markedBed === bed.bedNumber && (
              <div style={{ fontSize: 11, fontWeight: 600, color: isSelected ? '#fff' : 'var(--brand)', marginTop: 4 }}>
                Sinh viên chọn
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
