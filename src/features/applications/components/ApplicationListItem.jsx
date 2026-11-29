import { Tag, Typography } from 'antd';
import { CONTRACT_TERM, GENDER } from '../../../constants/statuses';
import { formatDate, formatDateTime } from '../../../utils/formatter';
import { initialsOf, pad2, roomTextOf } from '../utils/applicationView';

const { Text } = Typography;

/** Một thẻ đơn trong danh sách bên trái của SCR-31. Đơn là hợp đồng `pending` hoặc `rejected` */
export default function ApplicationListItem({ app, selected, onSelect }) {
  const { student } = app;
  const open = () => onSelect(app.id);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`Đơn ${app.contractCode} của ${student.fullName}`}
      onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
      style={{
        cursor: 'pointer',
        background: selected ? 'var(--brand-soft)' : '#FFFFFF',
        borderRadius: 10,
        border: `1px solid ${selected ? '#BFDBFE' : 'var(--line)'}`,
        borderLeft: `4px solid ${selected ? 'var(--brand)' : 'transparent'}`,
        boxShadow: selected ? 'var(--shadow-sm)' : '0 1px 2px rgba(15, 23, 42, 0.03)',
        padding: '14px 16px',
        transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="application-list-item"
    >
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10, flexShrink: 0, display: 'grid', placeItems: 'center',
          background: selected ? '#FFFFFF' : 'var(--brand-soft)', color: 'var(--brand)', fontWeight: 700, fontSize: 14,
          border: selected ? '1px solid #BFDBFE' : 'none',
        }}>
          {initialsOf(student.fullName)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text strong ellipsis style={{ fontSize: 15, display: 'block', color: 'var(--text-primary)' }}>{student.fullName}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>{student.studentCode} · {GENDER[student.gender]?.label}</Text>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 12 }}>
        <Text style={{ fontSize: 13, color: 'var(--brand)', fontWeight: 600 }}>{roomTextOf(app.room)}{app.bedNumber ? ` · Giường ${pad2(app.bedNumber)}` : ''}</Text>
        <Tag style={{ margin: 0 }}>{CONTRACT_TERM[app.term]?.label}</Tag>
        <Text type="secondary" style={{ fontSize: 12, marginLeft: 'auto' }}>
          {app.status === 'pending' ? `Nộp ${formatDateTime(app.createdAt)}` : `Từ chối ${formatDate(app.reviewedAt)}`}
        </Text>
      </div>
    </div>
  );
}
