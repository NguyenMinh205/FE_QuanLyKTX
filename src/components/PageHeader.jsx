import { Typography, Space, Breadcrumb } from 'antd';

const { Text } = Typography;

/**
 * Breadcrumb + tiêu đề trang + mô tả + vùng nút hành động bên phải.
 * Phong cách Modern SaaS: typography phân tầng rõ nét, spacing thoáng mắt.
 * @example <PageHeader breadcrumb={['Cơ sở vật chất', 'Phòng']} title="Quản lý phòng" extra={<Button />} />
 */
export default function PageHeader({ title, description, extra, breadcrumb }) {
  return (
    <div style={{ marginBottom: 24 }}>
      {breadcrumb?.length > 0 && (
        <Breadcrumb
          style={{ marginBottom: 6, fontSize: 13 }}
          items={['Trang chủ', ...breadcrumb].map((label) => ({ title: label }))}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div style={{ minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
              lineHeight: 1.3,
            }}
          >
            {title}
          </h1>
          {description && (
            <div style={{ marginTop: 4 }}>
              <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.4 }}>
                {description}
              </Text>
            </div>
          )}
        </div>
        {extra && <Space wrap size={10} style={{ alignItems: 'center' }}>{extra}</Space>}
      </div>
    </div>
  );
}
