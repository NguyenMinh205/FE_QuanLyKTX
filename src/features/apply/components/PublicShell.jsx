import { Button, Grid, Typography } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { SearchOutlined, LoginOutlined } from '@ant-design/icons';
import BrandLogo from '../../../components/BrandLogo';
import { APP_VERSION, SUPPORT_CONTACT } from '../../../constants/app';

const { Text } = Typography;
const { useBreakpoint } = Grid;

/** Khung chung của các trang công khai (nộp đơn, tra cứu) — không cần đăng nhập */
export default function PublicShell({ children }) {
  const navigate = useNavigate();
  const screens = useBreakpoint();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--layout-bg)' }}>
      <header
        className="glass-header"
        style={{
          borderBottom: '1px solid var(--line)',
          height: 68,
          padding: screens.md ? '0 32px' : '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          position: 'sticky',
          top: 0,
          zIndex: 20,
          boxShadow: 'var(--shadow-xs)',
        }}
      >
        <Link to="/apply" style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'inherit', minWidth: 0, textDecoration: 'none' }}>
          <BrandLogo size={38} />
          <div style={{ lineHeight: 1.25, minWidth: 0 }}>
            <div style={{ fontWeight: 700, whiteSpace: 'nowrap', fontSize: 16, letterSpacing: '-0.015em', color: 'var(--text-primary)' }}>
              KÝ TÚC XÁ HaUI
            </div>
            {screens.sm && (
              <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                Cổng Đăng ký & Tra cứu Ký túc xá
              </Text>
            )}
          </div>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link
            to="/apply/status"
            style={{
              fontSize: 13.5,
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 8,
              transition: 'background-color 0.15s ease',
            }}
          >
            <SearchOutlined />
            <span>Tra cứu tiến độ</span>
          </Link>
          <Button
            type="primary"
            icon={<LoginOutlined />}
            onClick={() => navigate('/login')}
            style={{ borderRadius: 8, fontWeight: 500 }}
          >
            Đăng nhập
          </Button>
        </div>
      </header>

      <main className="page-fade-in" style={{ flex: 1, width: '100%', maxWidth: 1120, margin: '0 auto', padding: screens.md ? '36px 24px 64px' : '20px 16px 48px' }}>
        {children}
      </main>

      <footer style={{ borderTop: '1px solid var(--line)', padding: '24px 16px', background: '#FFFFFF', textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            © {new Date().getFullYear()} Ký túc xá Trường Đại học Công nghiệp Hà Nội • Bản {APP_VERSION}
          </div>
          <div>
            Hotline: <Text strong>{SUPPORT_CONTACT.hotline}</Text> • {SUPPORT_CONTACT.office}
          </div>
        </div>
      </footer>
    </div>
  );
}
