import { useState } from 'react';
import { Typography, Alert, Skeleton, Button, App } from 'antd';
import { QrcodeOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useApi } from '../../../../hooks/useApi';
import { portalApi } from '../../api/portal.api';
import { formatCurrency } from '../../../../utils/formatter';
import { getErrorMessage } from '../../../../lib/axiosClient';

const { Text } = Typography;

/**
 * Ảnh QR theo chuẩn VietQR do img.vietqr.io dựng từ payload backend trả (FR-53): đúng số tiền, đúng nội dung.
 */
const qrImageUrl = (q) => `https://img.vietqr.io/image/${q.bankBin}-${q.accountNumber}-compact2.png`
  + `?amount=${q.amount}&addInfo=${encodeURIComponent(q.transferContent)}&accountName=${encodeURIComponent(q.accountName)}`;

const Line = ({ label, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--line-soft)' }}>
    <Text type="secondary" style={{ flexShrink: 0, fontSize: 13 }}>{label}</Text>
    <div style={{ textAlign: 'right', minWidth: 0, wordBreak: 'break-word' }}>{children}</div>
  </div>
);

/** Khối chuyển khoản VietQR của một hóa đơn chưa nộp kèm Sandbox Simulator để test nhanh */
export default function VietQrPanel({ invoice, onPaid }) {
  const { message } = App.useApp();
  const [imageFailed, setImageFailed] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const { data: qr, error } = useApi(() => portalApi.getMyInvoiceVietqr(invoice.id), [invoice.id]);
  const ready = qr && qr.amount === invoice.amount;

  const handleSimulate = async () => {
    setSimulating(true);
    try {
      const res = await portalApi.simulateMyInvoiceVietqr(invoice.id);
      message.success(res.data?.message || 'Giả lập thanh toán VietQR thành công! Hóa đơn đã được gạch nợ.');
      if (onPaid) onPaid();
      else window.location.reload();
    } catch (err) {
      message.error(getErrorMessage(err));
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div style={{
      border: '1px solid var(--line)',
      borderRadius: 12,
      padding: 20,
      background: '#FFFFFF',
      boxShadow: 'var(--shadow-card)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8, background: 'var(--brand-soft)',
            color: 'var(--brand)', display: 'grid', placeItems: 'center', fontSize: 16,
          }}>
            <QrcodeOutlined />
          </div>
          <Text strong style={{ fontSize: 15, color: 'var(--text-primary)' }}>Chuyển khoản bằng mã VietQR</Text>
        </div>

        <Button
          type="dashed"
          size="small"
          icon={<ThunderboltOutlined style={{ color: '#F59E0B' }} />}
          onClick={handleSimulate}
          loading={simulating}
          style={{ fontSize: 12 }}
        >
          Giả lập thanh toán (Demo/Test)
        </Button>
      </div>

      {error && <Alert type="error" showIcon title={error} style={{ marginTop: 12 }} />}
      {!error && !ready && <Skeleton active paragraph={{ rows: 4 }} style={{ marginTop: 12 }} />}
      {!error && ready && (
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginTop: 14, alignItems: 'flex-start' }}>
          <div style={{
            width: 220, maxWidth: '100%', margin: '0 auto', textAlign: 'center',
            background: '#F8FAFC', padding: 12, borderRadius: 10, border: '1px solid var(--line-soft)',
          }}>
            {imageFailed ? (
              <Alert type="warning" showIcon title="Không tải được ảnh QR" description="Chuyển khoản tay theo thông tin bên cạnh, nhớ ghi đúng nội dung." />
            ) : (
              <img
                src={qr.qrImageUrl || qrImageUrl(qr)}
                alt={`Mã VietQR ${formatCurrency(qr.amount)}`}
                width={200}
                style={{ maxWidth: '100%', height: 'auto', display: 'block', margin: '0 auto', borderRadius: 8 }}
                onError={() => setImageFailed(true)}
              />
            )}
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
              Mở app ngân hàng → Quét mã
            </Text>
          </div>

          <div style={{ flex: 1, minWidth: 240 }}>
            <Line label="Số tiền">
              <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--danger-text)' }}>
                {formatCurrency(qr.amount)}
              </span>
            </Line>
            <Line label="Nội dung">
              <Text code copyable={{ text: qr.transferContent, tooltips: ['Sao chép', 'Đã sao chép'] }} style={{ fontWeight: 600, fontSize: 13 }}>
                {qr.transferContent}
              </Text>
            </Line>
            <Line label="Số tài khoản">
              <Text copyable={{ tooltips: ['Sao chép', 'Đã sao chép'] }} style={{ fontWeight: 600 }}>
                {qr.accountNumber}
              </Text>
            </Line>
            <Line label="Chủ tài khoản">
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{qr.accountName}</span>
            </Line>
            <Text type="secondary" style={{ display: 'block', fontSize: 12, marginTop: 12, lineHeight: 1.45 }}>
              Giữ nguyên số tiền và nội dung để hệ thống tự động gạch nợ. Quét QR hoặc bấm nút Giả lập thanh toán bên trên để kiểm thử tự động.
            </Text>
          </div>
        </div>
      )}
    </div>
  );
}
