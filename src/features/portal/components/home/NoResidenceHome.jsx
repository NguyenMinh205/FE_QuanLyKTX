import { useNavigate } from 'react-router-dom';
import { Card, Button, Typography, Tag, Skeleton, Alert } from 'antd';
import {
  HomeOutlined, ClockCircleOutlined, CloseCircleOutlined, ArrowRightOutlined, SearchOutlined,
} from '@ant-design/icons';
import { useApi } from '../../../../hooks/useApi';
import { portalApi } from '../../api/portal.api';
import { CONTRACT_TERM } from '../../../../constants/statuses';
import { formatCurrency, formatDate, formatDateTime } from '../../../../utils/formatter';
import { roomLabelOf } from '../../../rooms/utils/roomStatus';

const { Title, Text } = Typography;
const pad2 = (n) => String(n).padStart(2, '0');

function InfoRow({ label, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '6px 0' }}>
      <Text type="secondary">{label}</Text>
      <Text strong style={{ textAlign: 'right' }}>{children}</Text>
    </div>
  );
}

function IconBox({ bg, children }) {
  return <div style={{ width: 48, height: 48, borderRadius: 12, background: bg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>{children}</div>;
}

/**
 * Sinh viên chưa có chỗ ở (thường là hợp đồng cũ đã kết thúc): đơn mới đang chờ / bị từ chối / mời nộp đơn.
 * Nộp đơn ở cổng công khai `/apply` (FR-30) — trong cổng sinh viên không có form nộp đơn.
 */
export default function NoResidenceHome() {
  const navigate = useNavigate();
  const { data: contracts, loading, error } = useApi(() => portalApi.getMyContracts(), []);
  const latest = (contracts || [])[0];

  if (error) return <Alert type="error" showIcon title={error} />;
  if (loading && !contracts) return <Card><Skeleton active paragraph={{ rows: 5 }} /></Card>;

  if (latest?.status === 'pending') {
    return (
      <Card className="surface-card" style={{ borderColor: 'var(--warning-border)', background: 'var(--warning-bg)', borderRadius: 14 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <IconBox bg="#FEF3C7"><ClockCircleOutlined style={{ fontSize: 22, color: 'var(--warning-text)' }} /></IconBox>
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Title level={4} style={{ margin: 0, fontWeight: 700 }}>Đơn đăng ký đang chờ duyệt</Title>
              <Tag color="warning" style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}>{latest.contractCode}</Tag>
            </div>
            <Text type="secondary" style={{ fontSize: 13, marginTop: 4, display: 'block' }}>
              Kết quả xét duyệt sẽ được gửi qua email. Hóa đơn lưu trú sẽ được tạo sau khi đơn được duyệt.
            </Text>
            <div style={{ marginTop: 14, maxWidth: 520, background: '#FFFFFF', padding: '12px 16px', borderRadius: 10, border: '1px solid var(--warning-border)' }}>
              <InfoRow label="Phòng đăng ký">{latest.room?.buildingName} · Phòng {roomLabelOf(latest.room)}{latest.bedNumber ? ` · Giường ${pad2(latest.bedNumber)}` : ''}</InfoRow>
              <InfoRow label="Gói thuê">{CONTRACT_TERM[latest.term]?.label}</InfoRow>
              <InfoRow label="Thời gian nộp">{formatDateTime(latest.createdAt)}</InfoRow>
              <InfoRow label="Cần thanh toán khi được duyệt"><b style={{ color: 'var(--brand)' }}>{formatCurrency(latest.depositAmount + latest.totalRoomFee)}</b></InfoRow>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (latest?.status === 'rejected') {
    return (
      <Card className="surface-card" style={{ borderColor: 'var(--danger-border)', background: 'var(--danger-bg)', borderRadius: 14 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <IconBox bg="#FEE2E2"><CloseCircleOutlined style={{ fontSize: 22, color: 'var(--danger-text)' }} /></IconBox>
          <div style={{ flex: 1, minWidth: 260 }}>
            <Title level={4} style={{ margin: 0, fontWeight: 700 }}>Đơn đăng ký {latest.contractCode} đã bị từ chối</Title>
            <Text type="secondary" style={{ fontSize: 13 }}>Xử lý lúc {formatDateTime(latest.reviewedAt)}</Text>
            <div style={{ marginTop: 8 }}><Text strong>Lý do từ chối:</Text> <Text>{latest.rejectionReason || '—'}</Text></div>
          </div>
          <Button type="primary" size="large" onClick={() => navigate('/apply')} style={{ fontWeight: 600 }}>Nộp đơn mới</Button>
        </div>
      </Card>
    );
  }

  const ended = latest?.status === 'terminated';
  return (
    <Card className="surface-card" styles={{ body: { padding: 32 } }} style={{ background: 'linear-gradient(135deg, var(--brand) 0%, var(--brand-dark) 100%)', border: 'none', borderRadius: 16 }}>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center' }}>
          <HomeOutlined style={{ fontSize: 30, color: '#fff' }} />
        </div>
        <div style={{ flex: 1, minWidth: 260 }}>
          <Title level={3} style={{ margin: 0, color: '#fff', fontWeight: 700, letterSpacing: '-0.02em' }}>Bạn chưa có chỗ ở tại ký túc xá</Title>
          <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14, marginTop: 4, display: 'block' }}>
            {ended ? `Hợp đồng ${latest.contractCode} đã kết thúc ngày ${formatDate(latest.terminatedAt || latest.endDate)}. ` : ''}
            Muốn lưu trú trong kỳ học mới, bạn vui lòng nộp đơn đăng ký phòng trực tuyến.
          </Text>
          {ended && (
            <div style={{ marginTop: 10 }}>
              <Tag color={latest.isDepositRefunded ? 'success' : 'warning'} style={{ margin: 0, borderRadius: 6, fontWeight: 500 }}>
                {latest.isDepositRefunded
                  ? `Đã nhận lại cọc ngày ${formatDate(latest.depositRefundedAt)}`
                  : `Chưa nhận lại cọc ${formatCurrency(latest.depositAmount)} — đến văn phòng KTX để nhận`}
              </Tag>
            </div>
          )}
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          <Button size="large" onClick={() => navigate('/apply')} style={{ fontWeight: 600, height: 44, color: 'var(--brand)', background: '#FFFFFF', border: 'none' }}>
            Nộp đơn đăng ký phòng <ArrowRightOutlined />
          </Button>
          <Button type="link" icon={<SearchOutlined />} onClick={() => navigate('/apply/status')} style={{ color: '#fff', fontSize: 13 }}>Tra cứu đơn đã nộp</Button>
        </div>
      </div>
    </Card>
  );
}
