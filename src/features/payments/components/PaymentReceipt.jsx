import { Typography, Divider } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';
import { INVOICE_TYPE, PAYMENT_METHOD } from '../../../constants/statuses';
import { formatCurrency, formatDateTime } from '../../../utils/formatter';
import { roomTextOf } from '../../fees/utils/invoiceView';

const { Text, Title } = Typography;

/** Khi in qua printReceipt() (utils/printReceipt.js) chỉ để lại biên lai */
const PRINT_CSS = `@media print {
  body.printing-receipt * { visibility: hidden !important; }
  body.printing-receipt .payment-receipt, body.printing-receipt .payment-receipt * { visibility: visible !important; }
  body.printing-receipt .payment-receipt { position: absolute; left: 0; top: 0; width: 100%; }
}`;

const Line = ({ label, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '6px 0' }}>
    <Text type="secondary" style={{ flexShrink: 0 }}>{label}</Text>
    <div style={{ textAlign: 'right', minWidth: 0, wordBreak: 'break-word' }}>{children}</div>
  </div>
);

/**
 * Biên lai một lần thu (UC-06): mã phiếu, số tiền, người nộp, người thu, thời gian.
 * `invoice` (tuỳ chọn) để hiện nội dung hóa đơn — phiếu thu tự nó chỉ có mã và loại hóa đơn.
 */
export default function PaymentReceipt({ payment: p, invoice }) {
  return (
    <div className="payment-receipt" style={{ border: '1.5px dashed var(--line)', borderRadius: 14, padding: '20px 24px', background: 'var(--surface-muted)' }}>
      <style>{PRINT_CSS}</style>
      <div style={{ textAlign: 'center' }}>
        <Text type="secondary" style={{ letterSpacing: 1.2, fontSize: 11, fontWeight: 600 }}>KÝ TÚC XÁ ĐẠI HỌC CÔNG NGHIỆP HÀ NỘI · BIÊN LAI THU TIỀN</Text>
        <Title level={3} style={{ margin: '8px 0 2px', color: 'var(--success-text)', fontWeight: 700, letterSpacing: '-0.02em' }}>
          <CheckCircleFilled style={{ color: 'var(--success)', marginRight: 6 }} /> {formatCurrency(p.amount)}
        </Title>
        <Text code style={{ fontSize: 13, fontWeight: 600 }}>{p.paymentCode}</Text>
      </div>
      <Divider style={{ margin: '14px 0 8px', borderColor: 'var(--line)' }} />
      <Line label="Mã hóa đơn">
        <Text strong>{p.invoiceCode}</Text>
        <div><Text type="secondary" style={{ fontSize: 12 }}>{invoice?.description ?? INVOICE_TYPE[p.invoiceType]?.label}</Text></div>
      </Line>
      <Line label="Người nộp">
        {p.payer ? <><b style={{ fontSize: 13 }}>{p.payer.fullName}</b> <Text type="secondary">({p.payer.studentCode})</Text></> : '—'}
        {p.room && <div><Text type="secondary" style={{ fontSize: 12 }}>Phòng {roomTextOf(p.room)}{p.invoiceType === 'utility' ? ' · nộp cho cả phòng' : ''}</Text></div>}
      </Line>
      <Line label="Hình thức thanh toán">
        <b>{PAYMENT_METHOD[p.method]?.label ?? p.method}</b>
        {p.transactionCode && <div><Text code style={{ fontSize: 12 }}>{p.transactionCode}</Text></div>}
      </Line>
      <Line label="Cán bộ thu tiền">{p.collectedByName || <Text type="secondary">Hệ thống tự động</Text>}</Line>
      <Line label="Thời gian giao dịch">{formatDateTime(p.paidAt)}</Line>
      {p.note && <Line label="Ghi chú chứng từ">{p.note}</Line>}
    </div>
  );
}
