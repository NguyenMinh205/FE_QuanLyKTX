import { Typography, Space, Breadcrumb } from 'antd';
import { HomeOutlined } from '@ant-design/icons';

const { Text } = Typography;

/**
 * Breadcrumb + tiêu đề trang + mô tả + vùng nút hành động bên phải.
 * Phong cách Modern SaaS: typography phân tầng rõ nét, spacing thoáng mắt.
 * @example <PageHeader breadcrumb={['Cơ sở vật chất', 'Phòng']} title="Quản lý phòng" extra={<Button />} />
 */
export default function PageHeader({ title, description, extra, breadcrumb }) {
  const breadcrumbItems = breadcrumb?.length > 0
    ? [
        {
          title: (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <HomeOutlined style={{ fontSize: 12 }} />
              <span>Trang chủ</span>
            </span>
          ),
        },
        ...breadcrumb.map((label) => ({ title: label })),
      ]
    : null;

  return (
    <div className="page-fade-in" style={{ marginBottom: 24 }}>
      {breadcrumbItems && (
        <Breadcrumb
          style={{ marginBottom: 8, fontSize: 13 }}
          items={breadcrumbItems}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div style={{ minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: '-0.025em',
              color: 'var(--text-primary)',
              lineHeight: 1.3,
            }}
          >
            {title}
          </h1>
          {description && (
            <div style={{ marginTop: 4 }}>
              <Text type="secondary" style={{ fontSize: 13.5, lineHeight: 1.45 }}>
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
