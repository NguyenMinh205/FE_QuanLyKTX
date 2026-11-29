import { Tag } from 'antd';
import {
  CONTRACT_STATUS, INVOICE_STATUS, INVOICE_TYPE, BED_STATUS, ROOM_STATUS,
  ROOM_TIER, PAYMENT_TYPE, REQUEST_STATUS,
} from '../constants/statuses';

const MAP = {
  contract: CONTRACT_STATUS,
  invoice: INVOICE_STATUS,
  invoiceType: INVOICE_TYPE,
  bed: BED_STATUS,
  roomStatus: ROOM_STATUS,
  roomTier: ROOM_TIER,
  paymentType: PAYMENT_TYPE,
  requestStatus: REQUEST_STATUS,
};

/**
 * Thẻ trạng thái thống nhất toàn hệ thống.
 * @example <StatusTag type="contract" value="pending_payment" />
 * (nhận cả `status` để tương thích code cũ)
 */
export default function StatusTag({ type, value, status, showDot = true }) {
  const key = value ?? status;
  const item = MAP[type]?.[key];
  if (!item) return <Tag>{key || '—'}</Tag>;
  return (
    <Tag
      color={item.color}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5.5,
        fontWeight: 500,
      }}
    >
      {showDot && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: 'currentColor',
            display: 'inline-block',
            opacity: 0.85,
          }}
        />
      )}
      <span>{item.label}</span>
    </Tag>
  );
}
