import { Button, Grid, Typography } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../../../components/BrandLogo';

const { Text } = Typography;
const { useBreakpoint } = Grid;

/** Khung chung của các trang công khai (nộp đơn, tra cứu) — không cần đăng nhập */
export default function PublicShell({ children }) {
  const navigate = useNavigate();
  const screens = useBreakpoint();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--layout-bg)' }}>
      <header style={{
        background: '#fff', borderBottom: '1px solid var(--line)', height: 68, padding: screens.md ? '0 28px' : '0 16px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, position: 'sticky', top: 0, zIndex: 20,
        boxShadow: 'var(--shadow-xs)',
      }}>
        <Link to="/apply" style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'inherit', minWidth: 0 }}>
          <BrandLogo size={38} />
          <div style={{ lineHeight: 1.25, minWidth: 0 }}>
            <div style={{ fontWeight: 700, whiteSpace: 'nowrap', fontSize: 16, letterSpacing: '-0.01em' }}>KÝ TÚC XÁ HaUI</div>
            {screens.sm && <Text type="secondary" style={{ fontSize: 12 }}>Cổng đăng ký ở ký túc xá</Text>}
          </div>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Link to="/apply/status" style={{ fontSize: 14, fontWeight: 500 }}>Tra cứu đơn</Link>
          <Button type="primary" onClick={() => navigate('/login')}>Đăng nhập</Button>
        </div>
      </header>
      <main style={{ maxWidth: 1100, margin: '0 auto', padding: screens.md ? '32px 24px 64px' : '20px 16px 48px' }}>
        {children}
      </main>
    </div>
  );
}
