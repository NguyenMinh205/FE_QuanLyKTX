import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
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
          padding: '40px 32px',
          maxWidth: 500,
          width: '100%',
          boxShadow: 'var(--shadow-card)',
          border: '1px solid var(--line)',
          textAlign: 'center',
        }}
      >
        <Result
          status="404"
          title="404"
          subTitle="Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển."
          extra={
            <Button type="primary" size="large" onClick={() => navigate('/', { replace: true })} style={{ borderRadius: 8 }}>
              Quay lại Trang chủ
            </Button>
          }
        />
      </div>
    </div>
  );
}
