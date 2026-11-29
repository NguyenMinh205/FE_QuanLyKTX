import { useState } from 'react';
import { Form, Input, Button, Typography, Alert, Checkbox, Popover, Collapse, Grid, App } from 'antd';
import {
  UserOutlined, LockOutlined, InfoCircleOutlined, FormOutlined,
  TeamOutlined, BankOutlined, KeyOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { getErrorCode, getErrorMessage, getFieldErrors } from '../../../lib/axiosClient';
import { USE_MOCK } from '../../../lib/env';
import { safeRedirectPath } from '../../../routes/paths';
import { APP_VERSION, SUPPORT_CONTACT } from '../../../constants/app';
import BrandLogo from '../../../components/BrandLogo';

const { Text } = Typography;
const { useBreakpoint } = Grid;

/**
 * Tài khoản thử — CHỈ hiện khi chạy dev. Một bộ cho cả hai chế độ: dữ liệu giả (src/mocks) và seed của backend
 * (BE `src/scripts/seed.js` dựng đúng các tài khoản và tình huống này). ⚠️ Đổi ở một bên thì đổi cả bên kia.
 */
const DEMO_ACCOUNTS = [
  ['Quản trị', 'admin@dorm.local', 'Admin@123'],
  ['Nhân viên', 'staff@dorm.local', 'Staff@123'],
  ['SV đang ở', 'sv001@dorm.local', 'Student@123'],
  ['SV chưa có chỗ', 'sv002@dorm.local', 'Student@123'],
  ['SV sắp hết hạn hợp đồng', 'sv004@dorm.local', 'Student@123'],
  ['SV bị từ chối đơn', 'sv005@dorm.local', 'Student@123'],
  ['SV có đơn chờ duyệt', 'sv006@dorm.local', 'Student@123'],
  ['SV từng ở, có lịch sử', 'sv007@dorm.local', 'Student@123'],
  ['SV vừa được cấp tài khoản (MSSV)', '2021600005', '2021600005'],
  ['Mật khẩu tạm (buộc đổi)', 'doimk@dorm.local', 'Tam@12345'],
];

const SupportInfo = () => (
  <Text type="secondary" style={{ fontSize: 13 }}>
    <Text strong>Hỗ trợ kỹ thuật:</Text> {SUPPORT_CONTACT.office} · Hotline:{' '}
    <Text strong>{SUPPORT_CONTACT.hotline}</Text>
  </Text>
);

/** SCR-01 Đăng nhập */
export default function LoginPage() {
  const location = useLocation();
  const { login, isAuthenticated, user } = useAuth();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const screens = useBreakpoint();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Đã đăng nhập (kể cả ngay sau khi bấm nút) → về trang cũ nếu cùng khu vực, không thì về trang chủ theo vai trò.
  if (isAuthenticated) {
    return <Navigate to={safeRedirectPath(user.role, location.state?.from)} replace />;
  }

  const handleSubmit = async ({ identifier, password, remember }) => {
    setLoading(true);
    setError(null);
    try {
      const loggedIn = await login(identifier.trim(), password, remember);
      if (loggedIn.mustChangePassword) message.warning('Vui lòng đổi mật khẩu để tiếp tục');
      else message.success('Đăng nhập thành công');
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (fieldErrors) {
        form.setFields(fieldErrors.map((e) => ({ name: e.field, errors: [e.message] })));
      } else {
        const code = getErrorCode(err);
        setError({
          message: getErrorMessage(err, 'Đăng nhập thất bại, vui lòng thử lại'),
          locked: code === 'ACCOUNT_LOCKED',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F8FAFC' }}>
      {/* ---------- Nửa trái: nhận diện thương hiệu + các phân hệ nghiệp vụ ---------- */}
      {screens.md && (
        <div style={{
          flex: 1,
          background: 'radial-gradient(circle at 20% 20%, #1A73E8 0%, #0E4FB0 55%, #082E6E 100%)',
          color: '#fff',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '64px 64px',
          overflow: 'hidden',
        }}>
          {/* Họa tiết trang trí ambient tinh tế */}
          <div style={{
            position: 'absolute', top: -120, right: -120, width: 360, height: 360,
            borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none',
          }} />
          <div style={{
            position: 'absolute', bottom: -80, left: -80, width: 280, height: 280,
            borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none',
          }} />

          <div style={{ maxWidth: 460, position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <BrandLogo size={56} variant="glass" />
              <div>
                <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em' }}>Ký túc xá HaUI</div>
                <div style={{ fontSize: 15, marginTop: 4, opacity: 0.95 }}>Trường Đại học Công nghiệp Hà Nội</div>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 16, marginTop: 40 }}>
              {[
                { head: 'Sinh viên', icon: <TeamOutlined />, text: 'Đăng ký ở ký túc xá, tra cứu đơn, xem hợp đồng và hóa đơn, nộp tiền bằng mã VietQR.' },
                { head: 'Cán bộ', icon: <BankOutlined />, text: 'Duyệt đơn và xếp giường, chốt điện nước theo phòng, thu tiền, theo dõi lấp đầy.' },
                { head: 'Tài khoản', icon: <KeyOutlined />, text: 'Cấp khi đơn được duyệt. Đăng nhập lần đầu bằng mã sinh viên và đổi mật khẩu.' },
              ].map(({ head, icon, text }) => (
                <div
                  key={head}
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                    borderRadius: 12,
                    padding: '16px 20px',
                    display: 'flex',
                    gap: 14,
                    alignItems: 'flex-start',
                  }}
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, background: 'rgba(255, 255, 255, 0.18)',
                    display: 'grid', placeItems: 'center', flexShrink: 0, fontSize: 16, marginTop: 2,
                  }}>
                    {icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 2 }}>{head}</div>
                    <div style={{ fontSize: 13, lineHeight: 1.55, opacity: 0.95 }}>{text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ position: 'absolute', bottom: 28, left: 64, right: 64, fontSize: 12, opacity: 0.85 }}>
            © {new Date().getFullYear()} Ký túc xá Đại học Công nghiệp Hà Nội · Phiên bản {APP_VERSION}
          </div>
        </div>
      )}

      {/* ---------- Nửa phải: biểu mẫu đăng nhập ---------- */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: screens.md ? '48px 36px' : '32px 20px',
        background: '#FFFFFF',
      }}>
        <div className="page-fade-in" style={{ width: '100%', maxWidth: 420 }}>
          {!screens.md && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
              <BrandLogo size={40} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.2 }}>KÝ TÚC XÁ HaUI</div>
                <Text type="secondary" style={{ fontSize: 12 }}>Đại học Công nghiệp Hà Nội</Text>
              </div>
            </div>
          )}

          <div>
            <h1 style={{
              margin: 0,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
              lineHeight: 1.3,
            }}>
              Đăng nhập
            </h1>
            <Text type="secondary" style={{ fontSize: 14, display: 'block', marginTop: 4 }}>
              Sinh viên dùng mã sinh viên, cán bộ dùng email
            </Text>
          </div>

          {error && (
            <Alert
              type="error"
              showIcon
              style={{ marginTop: 20 }}
              title={error.message}
              description={error.locked ? `Liên hệ ${SUPPORT_CONTACT.office} để được mở khóa.` : undefined}
            />
          )}

          <Form
            form={form}
            layout="vertical"
            size="large"
            initialValues={{ remember: true }}
            onFinish={handleSubmit}
            onValuesChange={() => error && setError(null)}
            style={{ marginTop: 24 }}
          >
            <Form.Item
              name="identifier"
              label="Email hoặc mã sinh viên"
              rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập email hoặc mã sinh viên' }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: 'var(--text-tertiary)', marginRight: 4 }} />}
                placeholder="VD: 2021601234 hoặc admin@dorm.local"
                autoComplete="username"
                autoFocus
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="Mật khẩu"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: 'var(--text-tertiary)', marginRight: 4 }} />}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox style={{ fontSize: 13 }}>Ghi nhớ đăng nhập</Checkbox>
              </Form.Item>
              <Popover trigger="click" placement="bottomRight" content={<div style={{ maxWidth: 280 }}><SupportInfo /></div>}>
                <a style={{ fontSize: 13 }}>Cần trợ giúp?</a>
              </Popover>
            </div>

            <Button type="primary" htmlType="submit" block size="large" loading={loading} style={{ height: 44, fontSize: 15 }}>
              Đăng nhập
            </Button>
          </Form>

          {/* Sinh viên chưa có tài khoản nộp đơn ở cổng công khai */}
          <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
            <Button
              block
              size="large"
              icon={<FormOutlined style={{ color: 'var(--brand)' }} />}
              onClick={() => navigate('/apply')}
              style={{ height: 42, fontSize: 14 }}
            >
              Đăng ký ở ký túc xá (nộp đơn)
            </Button>
            <Text type="secondary" style={{ textAlign: 'center', fontSize: 13 }}>
              Đã nộp đơn? <Link to="/apply/status">Tra cứu tiến độ</Link>
            </Text>
          </div>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>Quên mật khẩu? Liên hệ ban quản lý ký túc xá.</Text>
          </div>

          <div style={{
            marginTop: 24, padding: '12px 16px', borderRadius: 10, background: '#F8FAFC', border: '1px solid var(--line)',
            display: 'flex', gap: 10, alignItems: 'flex-start',
          }}>
            <InfoCircleOutlined style={{ color: 'var(--brand)', marginTop: 3 }} />
            <SupportInfo />
          </div>

          {import.meta.env.DEV && (
            <Collapse
              ghost
              size="small"
              style={{ marginTop: 16 }}
              items={[{
                key: 'demo',
                label: (
                  <Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
                    ⚡ Điền nhanh tài khoản thử ({USE_MOCK ? 'Mock data' : 'Backend seed'})
                  </Text>
                ),
                children: (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 4 }}>
                    {DEMO_ACCOUNTS.map(([label, identifier, password]) => (
                      <button
                        type="button"
                        key={identifier}
                        onClick={() => {
                          form.setFieldsValue({ identifier, password });
                          message.info(`Đã điền tài khoản: ${label}`);
                        }}
                        style={{
                          background: '#F1F5F9',
                          border: '1px solid #E2E8F0',
                          borderRadius: 6,
                          padding: '4px 8px',
                          fontSize: 11.5,
                          cursor: 'pointer',
                          color: 'var(--text-secondary)',
                          transition: 'all 0.15s ease',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = 'var(--brand)';
                          e.currentTarget.style.color = 'var(--brand)';
                          e.currentTarget.style.background = 'var(--brand-soft)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#E2E8F0';
                          e.currentTarget.style.color = 'var(--text-secondary)';
                          e.currentTarget.style.background = '#F1F5F9';
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{label}</span>
                      </button>
                    ))}
                  </div>
                ),
              }]}
            />
          )}
        </div>
      </div>
    </div>
  );
}
