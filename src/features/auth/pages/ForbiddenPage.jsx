import { Result, Button, Space, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { ROLES, ROLE_LABEL } from '../../../constants/roles';
import { homePathOf } from '../../../routes/paths';

const { Text } = Typography;

/** SCR-04 Không có quyền truy cập */
export default function ForbiddenPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const switchAccount = async () => {
    const target = user?.role && user.role !== ROLES.STUDENT ? '/admin/login' : '/login';
    await logout();
    navigate(target, { replace: true });
  };

  return (
    <div
      className="page-fade-in"
      style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 16,
          padding: '36px 32px',
          maxWidth: 520,
          width: '100%',
          boxShadow: 'var(--shadow-card)',
          border: '1px solid var(--line)',
        }}
      >
        <Result
          status="403"
          title="403"
          subTitle={(
            <>
              <div>Bạn không có quyền truy cập trang này.</div>
              {user && (
                <div style={{ marginTop: 12, padding: '10px 14px', background: '#F8FAFC', borderRadius: 8, border: '1px solid var(--line-soft)' }}>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Đang đăng nhập: <Text strong>{user.email}</Text> ({ROLE_LABEL[user.role] ?? user.role})
                  </Text>
                </div>
              )}
            </>
          )}
          extra={(
            <Space wrap size={10} style={{ justifyContent: 'center', marginTop: 8 }}>
              {user && <Button type="primary" onClick={() => navigate(homePathOf(user.role), { replace: true })}>Về trang chủ</Button>}
              <Button onClick={switchAccount}>{user ? 'Đổi tài khoản' : 'Đăng nhập'}</Button>
            </Space>
          )}
        />
      </div>
    </div>
  );
}
