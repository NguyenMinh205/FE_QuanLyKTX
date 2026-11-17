import { Card, Typography, Skeleton } from 'antd';

const { Text } = Typography;

/**
 * Thẻ chỉ số phong cách Modern SaaS (Dashboard, Hóa đơn, Phiếu thu…):
 * Nhãn & Icon squircle phân tầng · Con số to sắc nét · Footer phụ chân thẻ.
 *
 * @param value   null/undefined → hiện "—" (backend chưa trả trường này)
 */
export default function StatCard({ label, icon, value, valueColor, badge, footer, loading, children }) {
  const empty = value === null || value === undefined;

  return (
    <Card
      className="stat-card"
      style={{ height: '100%' }}
      styles={{
        body: {
          padding: '18px 20px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Text type="secondary" style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.3 }}>
          {label}
        </Text>
        {icon && <div className="stat-card-icon-wrap">{icon}</div>}
      </div>

      {loading ? (
        <Skeleton active paragraph={{ rows: 1 }} title={false} style={{ marginTop: 14 }} />
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
            <span
              className="stat-card-value"
              style={{ color: empty ? 'var(--text-tertiary)' : (valueColor || 'var(--text-primary)') }}
            >
              {empty ? '—' : value}
            </span>
            {badge}
          </div>

          {children}

          {footer && (
            <div style={{ marginTop: 'auto', paddingTop: 14 }}>
              <div
                className="stat-card-footer"
                style={{
                  borderTop: '1px solid var(--line-soft)',
                  paddingTop: 10,
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                }}
              >
                {footer}
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
