import {
  Card, Button, Tag, Typography, Divider, Skeleton, Alert, Space,
} from 'antd';
import { CloseOutlined, EditOutlined, ToolOutlined } from '@ant-design/icons';
import { useApi } from '../../../hooks/useApi';
import { roomApi } from '../api/room.api';
import { formatCurrency } from '../../../utils/formatter';
import { GENDER } from '../../../constants/statuses';
import StatusTag from '../../../components/StatusTag';
import { bedLabelOf, roomLabelOf } from '../utils/roomStatus';

const { Text } = Typography;

const BED_STYLE = {
  occupied:    { bg: '#F8FAFC', border: 'var(--line)', badgeBg: '#E2E8F0', badgeColor: '#475569' },
  available:   { bg: 'var(--success-bg)', border: 'var(--success-border)', badgeBg: 'var(--success)', badgeColor: '#ffffff' },
  maintenance: { bg: 'var(--danger-bg)', border: 'var(--danger-border)', badgeBg: 'var(--danger)', badgeColor: '#ffffff' },
};

/** Một hàng giường, chỉ để xem: sinh viên chọn giường khi nộp đơn, cán bộ xác nhận lúc duyệt (FR-30, FR-32) */
function BedRow({ bed }) {
  const s = BED_STYLE[bed.status] || BED_STYLE.occupied;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
      background: s.bg, border: `1px solid ${s.border}`, borderRadius: 10,
      transition: 'all 0.15s ease',
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 8, display: 'grid', placeItems: 'center', flexShrink: 0,
        background: s.badgeBg, color: s.badgeColor, fontWeight: 700, fontSize: 13,
      }}>
        {bedLabelOf(bed)}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {bed.status === 'occupied' && (
          <>
            <Text strong ellipsis style={{ display: 'block', fontSize: 14, color: 'var(--text-primary)' }}>{bed.occupant?.fullName}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {bed.occupant?.studentCode}{bed.occupant?.className ? ` · ${bed.occupant.className}` : ''}
            </Text>
          </>
        )}
        {bed.status === 'available' && <Text strong style={{ color: 'var(--success-text)', fontSize: 14 }}>Giường trống</Text>}
        {bed.status === 'maintenance' && <Text strong style={{ color: 'var(--danger-text)', fontSize: 14 }}><ToolOutlined /> Đang bảo trì</Text>}
      </div>
    </div>
  );
}

function PriceRow({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '6px 0' }}>
      <Text type="secondary" style={{ fontSize: 13 }}>{label}</Text>
      <Text strong style={{ color: 'var(--brand)', fontSize: 16 }}>{children}</Text>
    </div>
  );
}

/**
 * Khung chi tiết phòng bên phải sơ đồ — SCR-23 phong cách Modern SaaS.
 * @param version tăng lên để buộc tải lại (VD sau khi sửa phòng ở modal)
 */
export default function RoomDetailPanel({ roomId, version, canEditRoom, onClose, onEdit, bordered = true }) {
  const { data: room, loading, error } = useApi(() => roomApi.getRoomById(roomId), [roomId, version]);
  const counts = room?.beds?.reduce((acc, b) => ({ ...acc, [b.status]: (acc[b.status] || 0) + 1 }), {}) || {};

  return (
    <Card
      variant={bordered ? 'outlined' : 'borderless'}
      style={{ position: 'sticky', top: 96, borderRadius: 12, boxShadow: 'var(--shadow-card)' }}
      styles={{ body: { padding: 0 } }}
    >
      <div style={{ padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <Text strong style={{ fontSize: 17, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            {room ? `Phòng ${roomLabelOf(room)} · Tầng ${room.floor} · ${room.buildingName}` : 'Chi tiết phòng'}
          </Text>
          {room && (
            <Space size={6} wrap style={{ marginTop: 8, display: 'flex' }}>
              <Tag style={{ margin: 0 }}>{room.capacity} chỗ</Tag>
              <Tag color={room.gender === 'female' ? 'magenta' : 'blue'} style={{ margin: 0 }}>{GENDER[room.gender]?.label}</Tag>
              {room.status === 'maintenance' && <StatusTag type="roomStatus" value="maintenance" />}
            </Space>
          )}
        </div>
        <Button type="text" icon={<CloseOutlined />} onClick={onClose} aria-label="Đóng chi tiết phòng" />
      </div>

      <Divider style={{ margin: 0 }} />

      <div style={{ padding: 20 }}>
        {error && <Alert type="error" showIcon title={error} />}
        {!error && (loading || !room) && <Skeleton active paragraph={{ rows: 8 }} />}

        {!error && !loading && room && (
          <>
            <PriceRow label="Đơn giá thuê">{formatCurrency(room.pricePerMonth)}/người/tháng</PriceRow>
            <PriceRow label="Tiền cọc">{formatCurrency(room.depositAmount)}</PriceRow>

            <Divider style={{ margin: '16px 0' }} />

            <div style={{ marginBottom: 12 }}>
              <Text strong style={{ fontSize: 14 }}>Giường</Text>{' '}
              <Text type="secondary" style={{ fontSize: 13 }}>
                ({counts.occupied || 0}/{room.capacity} đang ở · {counts.available || 0} trống · {counts.maintenance || 0} bảo trì)
              </Text>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {room.beds.map((bed) => <BedRow key={bed.bedNumber} bed={bed} />)}
            </div>
          </>
        )}
      </div>

      {canEditRoom && room && (
        <>
          <Divider style={{ margin: 0 }} />
          <div style={{ padding: '12px 20px' }}>
            <Button type="link" icon={<EditOutlined />} style={{ paddingInline: 0, fontWeight: 500 }} onClick={() => onEdit(room)}>
              Sửa phòng
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
