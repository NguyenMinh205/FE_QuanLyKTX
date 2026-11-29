import { Card, Typography, Alert, Skeleton, Tag } from 'antd';
import { useAuth } from '../../../context/AuthContext';
import { useApi } from '../../../hooks/useApi';
import { portalApi } from '../api/portal.api';
import NoResidenceHome from '../components/home/NoResidenceHome';
import ResidentHome from '../components/home/ResidentHome';

const { Title, Text } = Typography;

/** SCR-61 Trang chủ sinh viên — nội dung đổi theo tình trạng lưu trú (docs/08 mục 6.9) */
export default function PortalHomePage() {
  const { user } = useAuth();
  const { data: profile } = useApi(() => portalApi.getProfile(), []);
  const { data: residence, loading, error } = useApi(() => portalApi.getMyResidence(), []);

  const hasResidence = residence?.hasResidence === true;

  return (
    <div className="page-fade-in" style={{ display: 'grid', gap: 20 }}>
      {/* Banner chào mừng sinh viên hiện đại */}
      <div
        style={{
          background: 'var(--brand-gradient-subtle)',
          border: '1px solid #BFDBFE',
          borderRadius: 16,
          padding: '24px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          boxShadow: 'var(--shadow-xs)',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Title level={2} style={{ margin: 0, fontSize: 24, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
              Xin chào, {profile?.fullName ?? user?.fullName} 👋
            </Title>
            {residence && (
              <Tag
                color={hasResidence ? 'success' : 'default'}
                style={{
                  margin: 0,
                  borderRadius: 9999,
                  padding: '2px 10px',
                  fontWeight: 600,
                  fontSize: 12,
                }}
              >
                {hasResidence ? '● Đang ở KTX' : 'Chưa có chỗ ở'}
              </Tag>
            )}
          </div>
          <div style={{ marginTop: 6, color: 'var(--text-secondary)', fontSize: 13.5 }}>
            {profile?.studentCode && (
              <span>
                MSSV: <Text strong style={{ color: 'var(--text-primary)' }}>{profile.studentCode}</Text>
              </span>
            )}
            {profile?.faculty && <span> • Khoa {profile.faculty}</span>}
            {profile?.className && <span> • Lớp {profile.className}</span>}
          </div>
        </div>
      </div>

      {error && <Alert type="error" showIcon style={{ borderRadius: 10 }} title={error} />}
      {!error && loading && !residence && <Card style={{ borderRadius: 14 }}><Skeleton active paragraph={{ rows: 6 }} /></Card>}
      {!error && residence && (hasResidence ? <ResidentHome residence={residence} /> : <NoResidenceHome />)}
    </div>
  );
}
