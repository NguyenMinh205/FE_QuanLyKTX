import { useNavigate } from 'react-router-dom';
import { Card, Button, Typography, Grid } from 'antd';
import { ExclamationCircleFilled, CheckCircleFilled } from '@ant-design/icons';

const { Text } = Typography;
const { useBreakpoint } = Grid;

const TONE = {
  danger: {
    color: 'var(--danger-text)',
    bg: '#FEF2F2',
    border: '#FECACA',
    label: 'Cần làm ngay',
  },
  warning: {
    color: 'var(--warning-text)',
    bg: '#FFFBEB',
    border: '#FDE68A',
    label: 'Sắp tới hạn',
  },
};

/**
 * "Việc cần làm" ở trang chủ sinh viên: gộp công nợ và hạn hợp đồng thành một danh sách xếp theo mức độ.
 * Phong cách Modern SaaS: rõ ràng, icon squircle phân cấp độ khẩn cấp.
 * @param items [{ key, tone: 'danger'|'warning', title, detail, action: { label, to } }] — đã xếp, nguy cấp trước
 */
export default function TodoCard({ items }) {
  const navigate = useNavigate();
  const screens = useBreakpoint();

  if (!items.length) {
    return (
      <Card
        className="surface-card"
        style={{ background: 'var(--success-bg)', borderColor: 'var(--success-border)', borderRadius: 14 }}
        styles={{ body: { padding: '16px 20px' } }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <CheckCircleFilled style={{ color: 'var(--success)', fontSize: 20 }} />
          <Text style={{ color: 'var(--success-text)', fontWeight: 500, fontSize: 14 }}>
            Tuyệt vời! Bạn không có khoản công nợ nào cần nộp và hợp đồng vẫn còn thời hạn dài.
          </Text>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="surface-card"
      style={{ borderRadius: 14 }}
      title={<span style={{ fontWeight: 600, fontSize: 16 }}>Việc cần làm ({items.length})</span>}
      styles={{ body: { padding: '4px 20px' } }}
    >
      {items.map((it, i) => {
        const toneStyle = TONE[it.tone] || TONE.warning;
        return (
          <div
            key={it.key}
            style={{
              display: 'flex',
              gap: 14,
              alignItems: screens.sm ? 'center' : 'flex-start',
              flexWrap: screens.sm ? 'nowrap' : 'wrap',
              padding: '16px 0',
              borderTop: i ? '1px solid var(--line-soft)' : 'none',
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: toneStyle.bg,
                border: `1px solid ${toneStyle.border}`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: screens.sm ? 0 : 2,
              }}
            >
              <ExclamationCircleFilled
                aria-label={toneStyle.label}
                style={{ color: toneStyle.color, fontSize: 18 }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Text strong style={{ fontSize: 15, color: 'var(--text-primary)' }}>{it.title}</Text>
              <div><Text type="secondary" style={{ fontSize: 13, lineHeight: 1.4 }}>{it.detail}</Text></div>
            </div>
            {it.action && (
              <Button
                type={i === 0 ? 'primary' : 'default'}
                onClick={() => navigate(it.action.to)}
                style={screens.sm ? undefined : { width: '100%', marginLeft: 52 }}
              >
                {it.action.label}
              </Button>
            )}
          </div>
        );
      })}
    </Card>
  );
}
