import { Tooltip, Typography } from 'antd';
import { ToolOutlined } from '@ant-design/icons';
import { FILL_LEVEL, fillLevelOf, slotTextOf, roomLabelOf } from '../utils/roomStatus';
import { formatCurrency } from '../../../utils/formatter';

const { Text } = Typography;

/** Một ô phòng trên sơ đồ tầng — bấm để mở chi tiết (SCR-23) */
export default function RoomTile({ room, selected, onSelect }) {
  const level = FILL_LEVEL[fillLevelOf(room)];
  const used = room.occupied / room.capacity;
  const broken = room.maintenanceBeds / room.capacity;
  const showMaintenance = room.maintenanceBeds > 0 && room.status === 'active';

  const open = () => onSelect(room.id);

  return (
    <Tooltip title={`${formatCurrency(room.pricePerMonth)}/người/tháng · Cọc ${formatCurrency(room.depositAmount)}`} mouseEnterDelay={0.4}>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        aria-label={`Phòng ${roomLabelOf(room)}, ${slotTextOf(room)}`}
        onClick={open}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
        style={{
          cursor: 'pointer',
          borderRadius: 10,
          padding: '12px 14px',
          background: level.bg,
          border: `${selected ? 2 : 1}px solid ${selected ? 'var(--brand)' : level.border}`,
          boxShadow: selected
            ? '0 0 0 3px rgba(18, 99, 214, 0.2), 0 2px 6px rgba(0,0,0,0.05)'
            : '0 1px 2px rgba(15, 23, 42, 0.04)',
          margin: selected ? 0 : 1,
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="room-tile-card"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 4 }}>
          <Text strong style={{ fontSize: 16, letterSpacing: '-0.01em', color: 'var(--text-primary)' }}>{roomLabelOf(room)}</Text>
          <Text type="secondary" style={{ fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap' }}>{room.capacity} chỗ</Text>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, gap: 4 }}>
          <Text ellipsis style={{ fontSize: 12, color: level.text, fontWeight: 600, minWidth: 0 }}>
            {showMaintenance ? (room.availableSlots > 0 ? `Còn ${room.availableSlots} chỗ` : 'Hết chỗ') : slotTextOf(room)}
          </Text>
          <Text strong style={{ fontSize: 12, whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{room.occupied}/{room.capacity}</Text>
        </div>
        {showMaintenance && (
          <Text style={{ display: 'block', fontSize: 11, color: level.text, marginTop: 2, whiteSpace: 'nowrap', fontWeight: 500 }}>
            <ToolOutlined style={{ marginRight: 4 }} />{room.maintenanceBeds} bảo trì
          </Text>
        )}

        <div style={{ display: 'flex', height: 5, borderRadius: 3, background: 'rgba(0,0,0,0.06)', overflow: 'hidden', marginTop: 10 }}>
          <div style={{ width: `${used * 100}%`, background: level === FILL_LEVEL.maintenance ? 'var(--brand)' : level.color, borderRadius: 3 }} />
          {broken > 0 && <div style={{ width: `${broken * 100}%`, background: '#EF4444', borderRadius: 3 }} />}
        </div>
      </div>
    </Tooltip>
  );
}
