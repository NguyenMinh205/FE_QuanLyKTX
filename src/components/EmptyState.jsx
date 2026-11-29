import { Empty, Button } from 'antd';
import { InboxOutlined } from '@ant-design/icons';

/** Trạng thái rỗng có nút hành động */
export default function EmptyState({
  description = 'Chưa có dữ liệu phù hợp',
  actionText,
  onAction,
  icon,
}) {
  return (
    <div style={{ padding: '36px 16px', textAlign: 'center' }}>
      <Empty
        image={
          icon ? (
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'var(--brand-soft)',
                color: 'var(--brand)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 26,
                marginBottom: 12,
              }}
            >
              {icon}
            </div>
          ) : (
            Empty.PRESENTED_IMAGE_SIMPLE
          )
        }
        description={
          <span style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>
            {description}
          </span>
        }
      >
        {actionText && (
          <Button
            type="primary"
            onClick={onAction}
            style={{ marginTop: 12, borderRadius: 8 }}
          >
            {actionText}
          </Button>
        )}
      </Empty>
    </div>
  );
}
