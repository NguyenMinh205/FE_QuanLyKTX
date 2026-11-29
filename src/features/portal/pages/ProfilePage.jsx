import { useNavigate } from 'react-router-dom';
import {
  Card, Row, Col, Typography, Alert, Skeleton, Button, Tag, Divider,
} from 'antd';
import {
  UserOutlined, IdcardOutlined, PhoneOutlined, MailOutlined, TeamOutlined, LockOutlined, HomeOutlined,
} from '@ant-design/icons';
import { useApi } from '../../../hooks/useApi';
import { useAuth } from '../../../context/AuthContext';
import { portalApi } from '../api/portal.api';
import { GENDER } from '../../../constants/statuses';
import { formatDate, formatPhone } from '../../../utils/formatter';
import PageHeader from '../../../components/PageHeader';
import { initialsOf } from '../../applications/utils/applicationView';
import { placeTextOf } from '../../contracts/utils/contractView';

const { Text, Title } = Typography;

const Info = ({ label, icon, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
    <Text type="secondary" style={{ flexShrink: 0 }}>{icon} {label}</Text>
    <div style={{ textAlign: 'right', minWidth: 0, wordBreak: 'break-word' }}>{children || <Text type="secondary">—</Text>}</div>
  </div>
);

/** SCR-69 Hồ sơ cá nhân — chỉ đọc (FR-86); sửa thông tin phải liên hệ ban quản lý */
export default function ProfilePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile, loading, error } = useApi(() => portalApi.getProfile(), []);
  const { data: residence, error: residenceError } = useApi(() => portalApi.getMyResidence(), []);

  const header = <PageHeader title="Hồ sơ cá nhân" description="Thông tin do ban quản lý ký túc xá lưu giữ" />;
  if (error) return <>{header}<Alert type="error" showIcon title="Không tải được hồ sơ" description={error} /></>;
  if (loading && !profile) return <>{header}<Card><Skeleton active avatar paragraph={{ rows: 6 }} /></Card></>;

  const emergency = profile?.emergencyContact;
  const contract = residence?.hasResidence ? residence.contract : null;

  return (
    <>
      {header}

      <Alert
        type="info" showIcon style={{ marginBottom: 20, borderRadius: 10 }}
        title="Thông tin hồ sơ lưu trú"
        description="Dữ liệu do Ban Quản lý ký túc xá HaUI quản lý và đồng bộ. Trường hợp cần cập nhật thông tin cá nhân, vui lòng mang theo Căn cước công dân đến Văn phòng KTX để được hỗ trợ."
      />

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={9}>
          <Card className="surface-card" style={{ height: '100%', borderRadius: 14 }}>
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <span style={{
                  width: 90, height: 90, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--brand) 0%, var(--brand-dark) 100%)',
                  color: '#ffffff',
                  display: 'inline-grid', placeItems: 'center', fontSize: 32, fontWeight: 700,
                  boxShadow: '0 8px 20px rgba(18, 99, 214, 0.25)',
                  border: '3px solid #ffffff',
                }}>
                  {initialsOf(profile?.fullName)}
                </span>
              </div>
              <Title level={4} style={{ margin: '14px 0 2px', fontWeight: 700 }}>{profile?.fullName}</Title>
              <Text type="secondary" style={{ fontSize: 13, fontFamily: 'monospace' }}>{profile?.studentCode}</Text>
              <div style={{ marginTop: 10 }}>
                <Tag color={profile?.gender === 'female' ? 'magenta' : 'blue'} style={{ margin: 0, borderRadius: 6, fontWeight: 500, padding: '2px 10px' }}>
                  {GENDER[profile?.gender]?.label ?? '—'}
                </Tag>
              </div>
            </div>
            <Divider style={{ margin: '16px 0', borderColor: 'var(--line)' }} />
            <Info label="Chỗ ở hiện tại" icon={<HomeOutlined style={{ color: 'var(--brand)' }} />}>
              {residenceError ? <Text type="danger">Không tải được</Text>
                : !residence ? <Text type="secondary">Đang tải…</Text>
                  : contract
                    ? <><b style={{ color: 'var(--brand)' }}>{placeTextOf(contract)}</b><div><Text type="secondary" style={{ fontSize: 12 }}>{contract.room?.buildingName}</Text></div></>
                    : <Text type="secondary">Chưa có chỗ ở</Text>}
            </Info>
            <Info label="Email đăng nhập" icon={<MailOutlined style={{ color: 'var(--brand)' }} />}>{user?.email}</Info>
            <div style={{ marginTop: 20 }}>
              <Button icon={<LockOutlined />} block onClick={() => navigate('/portal/change-password')} size="large" style={{ borderRadius: 10, fontWeight: 500 }}>
                Đổi mật khẩu tài khoản
              </Button>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={15}>
          <Card
            className="surface-card"
            title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><IdcardOutlined style={{ color: 'var(--brand)' }} /> Thông tin cá nhân sinh viên</span>}
            style={{ marginBottom: 20, borderRadius: 14 }}
          >
            <Info label="Họ và tên" icon={<UserOutlined style={{ color: 'var(--brand)' }} />}><b style={{ fontSize: 14 }}>{profile?.fullName}</b></Info>
            <Info label="Mã sinh viên" icon={<IdcardOutlined style={{ color: 'var(--brand)' }} />}><Text code style={{ fontWeight: 600 }}>{profile?.studentCode}</Text></Info>
            <Info label="Ngày sinh">{profile?.dob ? formatDate(profile.dob) : null}</Info>
            <Info label="Số CCCD"><span style={{ fontFamily: 'monospace' }}>{profile?.citizenId}</span></Info>
            <Info label="Địa chỉ thường trú">{profile?.address}</Info>
            <Info label="Khoa / Viện">{profile?.faculty}</Info>
            <Info label="Lớp sinh hoạt">{profile?.className}</Info>
            <Info label="Số điện thoại" icon={<PhoneOutlined style={{ color: 'var(--brand)' }} />}>{profile?.phone ? formatPhone(profile.phone) : null}</Info>
            <Info label="Email cá nhân" icon={<MailOutlined style={{ color: 'var(--brand)' }} />}>{profile?.email}</Info>
          </Card>

          <Card
            className="surface-card"
            title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><TeamOutlined style={{ color: 'var(--brand)' }} /> Người liên hệ khẩn cấp</span>}
            style={{ borderRadius: 14 }}
          >
            {emergency?.name ? (
              <>
                <Info label="Họ tên người thân">{emergency.name}</Info>
                <Info label="Mối quan hệ">{emergency.relationship}</Info>
                <Info label="Số điện thoại liên hệ" icon={<PhoneOutlined style={{ color: 'var(--brand)' }} />}>
                  <b>{formatPhone(emergency.phone)}</b>
                </Info>
              </>
            ) : (
              <div style={{ padding: '16px 0', textAlign: 'center' }}>
                <Text type="secondary">Chưa có thông tin liên hệ khẩn cấp. Bạn nên bổ sung tại Văn phòng Ban Quản lý.</Text>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
}
