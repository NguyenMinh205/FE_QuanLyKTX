import { Card, Typography } from 'antd';
import { CustomerServiceOutlined } from '@ant-design/icons';
import { SUPPORT_CONTACT } from '../../../constants/app';

const { Text } = Typography;

export default function SupportCard({ title = 'Cần hỗ trợ đăng ký?' }) {
  return (
    <Card className="surface-card" styles={{ body: { display: 'flex', gap: 14, alignItems: 'flex-start' } }} style={{ background: 'var(--surface-muted)', borderRadius: 12 }}>
      <div style={{
        width: 42, height: 42, borderRadius: 10, background: 'var(--brand-soft)', display: 'grid', placeItems: 'center', flexShrink: 0,
      }}>
        <CustomerServiceOutlined style={{ fontSize: 20, color: 'var(--brand)' }} />
      </div>
      <div>
        <Text strong style={{ fontSize: 14 }}>{title}</Text>
        <div><Text type="secondary" style={{ fontSize: 13 }}>Hotline: <a href={`tel:${SUPPORT_CONTACT.hotline.replace(/\s/g, '')}`} style={{ fontWeight: 600 }}>{SUPPORT_CONTACT.hotline}</a> — {SUPPORT_CONTACT.office}</Text></div>
        <div><Text type="secondary" style={{ fontSize: 12 }}>Giờ làm việc: {SUPPORT_CONTACT.workingHours}</Text></div>
      </div>
    </Card>
  );
}
