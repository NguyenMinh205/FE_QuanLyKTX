import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Card, Row, Col, Typography, Tabs, Alert, Skeleton, Empty, Badge,
} from 'antd';
import { WarningOutlined, FileTextOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useApi } from '../../../hooks/useApi';
import { portalApi } from '../api/portal.api';
import { INVOICE_TYPE } from '../../../constants/statuses';
import { formatCurrency, formatDate } from '../../../utils/formatter';
import PageHeader from '../../../components/PageHeader';
import StatusTag from '../../../components/StatusTag';
import MyInvoiceDetail from '../components/invoices/MyInvoiceDetail';
import MyPaymentsList from '../components/invoices/MyPaymentsList';
import { periodLabel } from '../../fees/utils/readingSheet';
import { daysUntil } from '../utils/homeView';

const { Text, Title } = Typography;

const TAB_OF_SCOPE = { personal: 'personal', room: 'room' };

/** Tên ngắn của hóa đơn trong danh sách: "Điện nước tháng 10/2026", "Tiền cọc" */
const titleOf = (inv) => `${INVOICE_TYPE[inv.type]?.label ?? inv.type}${inv.monthYear ? ` ${periodLabel(inv.monthYear).toLowerCase()}` : ''}`;

function InvoiceRow({ invoice, active, onSelect }) {
  const daysLeft = daysUntil(invoice.dueDate);
  const pastDue = invoice.status === 'unpaid' && daysLeft !== null && daysLeft < 0;
  const room = invoice.scope === 'room';

  return (
    <div
      role="button" tabIndex={0} aria-label={`Hóa đơn ${invoice.invoiceCode}`}
      onClick={() => onSelect(invoice.id)}
      onKeyDown={(e) => { if (e.key === 'Enter') onSelect(invoice.id); }}
      style={{
        border: `1.5px solid ${active ? 'var(--brand)' : 'var(--line)'}`,
        background: active ? 'var(--brand-bg)' : '#ffffff',
        borderRadius: 12,
        padding: '14px 16px',
        marginBottom: 12,
        cursor: 'pointer',
        boxShadow: active ? '0 4px 12px rgba(18, 99, 214, 0.1)' : '0 1px 3px rgba(15, 23, 42, 0.03)',
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <span style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0, display: 'grid', placeItems: 'center',
          background: room ? '#E6FFFB' : 'var(--brand-soft)', color: room ? '#08979C' : 'var(--brand)',
          fontSize: 16,
        }}>{room ? <ThunderboltOutlined /> : <FileTextOutlined />}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
            <Text strong style={{ fontSize: 14 }}>{titleOf(invoice)}</Text>
            <Text strong style={{ whiteSpace: 'nowrap', fontSize: 15, color: invoice.status === 'unpaid' ? 'var(--danger-text)' : 'var(--text-primary)' }}>
              {formatCurrency(invoice.amount)}
            </Text>
          </div>
          <div style={{ marginTop: 2, display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: 'var(--text-tertiary)' }}>
            <span style={{ fontFamily: 'monospace' }}>{invoice.invoiceCode}</span>
            <span>·</span>
            <span>Hạn: {formatDate(invoice.dueDate)}</span>
          </div>
          <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <StatusTag type="invoice" value={invoice.status} />
            {pastDue && <Text type="danger" style={{ fontSize: 12, fontWeight: 500 }}><WarningOutlined /> Đã quá hạn</Text>}
            {room && invoice.payer && <Text type="secondary" style={{ fontSize: 12 }}>Đại diện: <b>{invoice.payer.fullName}</b></Text>}
          </div>
        </div>
      </div>
    </div>
  );
}

const sumUnpaid = (list) => list.filter((i) => i.status === 'unpaid').reduce((t, i) => t + i.amount, 0);
const countUnpaid = (list) => list.filter((i) => i.status === 'unpaid').length;

/** SCR-64 Hóa đơn & thanh toán (FR-62, FR-53, FR-63): hóa đơn của tôi, của phòng, lịch sử nộp tiền */
export default function MyInvoicesPage() {
  // ⚠️ Chuông / trang chủ đổi ?invoice= khi trang đang mở — dựng lại để lựa chọn theo đúng hóa đơn vừa bấm
  const [searchParams] = useSearchParams();
  return <MyInvoicesView key={searchParams.toString()} searchParams={searchParams} />;
}

function MyInvoicesView({ searchParams }) {
  const paramInvoice = searchParams.get('invoice');
  const [userTab, setUserTab] = useState(null); // null = tự chọn theo ?invoice= / ?tab=
  const [selectedId, setSelectedId] = useState(paramInvoice || null);

  const { data: invoices, loading, error } = useApi(() => portalApi.getMyInvoices({ limit: 100 }), []);
  const all = useMemo(() => invoices || [], [invoices]);
  const personal = useMemo(() => all.filter((i) => i.scope === 'personal'), [all]);
  const room = useMemo(() => all.filter((i) => i.scope === 'room'), [all]);

  // Mở từ chuông / trang chủ kèm ?invoice= → tự sang đúng nhóm của hóa đơn đó
  const linked = all.find((i) => i.id === paramInvoice);
  const tab = userTab ?? (linked ? TAB_OF_SCOPE[linked.scope] : (['personal', 'room', 'history'].includes(searchParams.get('tab')) ? searchParams.get('tab') : 'personal'));
  const shown = tab === 'room' ? room : personal;
  const activeId = tab === 'history' ? null : ((selectedId && shown.some((i) => i.id === selectedId) ? selectedId : shown[0]?.id) ?? null);

  const { data: detail, loading: detailLoading, error: detailError } = useApi(
    () => (activeId ? portalApi.getMyInvoiceById(activeId) : Promise.resolve({ data: { data: null } })),
    [activeId],
  );

  const header = <PageHeader breadcrumb={['Hóa đơn & thanh toán']} title="Hóa đơn & thanh toán" description="Tiền cọc, tiền phòng của bạn và tiền điện nước của phòng" />;
  if (error) return <>{header}<Alert type="error" showIcon title="Không tải được danh sách hóa đơn" description={error} /></>;
  if (loading && !invoices) return <>{header}<Card><Skeleton active paragraph={{ rows: 6 }} /></Card></>;

  const tabLabel = (text, n) => <Badge count={n} offset={[8, 0]} size="small"><span style={{ paddingRight: n ? 14 : 0 }}>{text}</span></Badge>;

  return (
    <>
      {header}

      <Row gutter={[20, 20]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12}>
          <Card className="surface-card" style={{ borderRadius: 14 }} styles={{ body: { padding: '20px 24px' } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>Bạn cần nộp (Cá nhân)</Text>
                <Title level={3} style={{ margin: '6px 0 2px', color: sumUnpaid(personal) ? 'var(--danger-text)' : 'var(--success-text)', fontWeight: 700, letterSpacing: '-0.02em' }}>
                  {formatCurrency(sumUnpaid(personal))}
                </Title>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {countUnpaid(personal) ? `${countUnpaid(personal)} hóa đơn tiền phòng/cọc chưa nộp` : 'Đã hoàn tất tất cả hóa đơn cá nhân'}
                </Text>
              </div>
              <span style={{ width: 40, height: 40, borderRadius: 10, background: sumUnpaid(personal) ? 'var(--danger-bg)' : 'var(--success-bg)', display: 'grid', placeItems: 'center', color: sumUnpaid(personal) ? 'var(--danger-text)' : 'var(--success-text)', fontSize: 18 }}>
                <FileTextOutlined />
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card className="surface-card" style={{ borderRadius: 14 }} styles={{ body: { padding: '20px 24px' } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>Phòng cần nộp (Điện & Nước)</Text>
                <Title level={3} style={{ margin: '6px 0 2px', color: sumUnpaid(room) ? 'var(--danger-text)' : 'var(--success-text)', fontWeight: 700, letterSpacing: '-0.02em' }}>
                  {formatCurrency(sumUnpaid(room))}
                </Title>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {countUnpaid(room) ? `${countUnpaid(room)} hóa đơn điện nước đang mở` : 'Phòng không còn công nợ điện nước'}
                </Text>
              </div>
              <span style={{ width: 40, height: 40, borderRadius: 10, background: sumUnpaid(room) ? 'var(--warning-bg)' : 'var(--success-bg)', display: 'grid', placeItems: 'center', color: sumUnpaid(room) ? 'var(--warning-text)' : 'var(--success-text)', fontSize: 18 }}>
                <ThunderboltOutlined />
              </span>
            </div>
          </Card>
        </Col>
      </Row>

      <Card className="surface-card" style={{ borderRadius: 14 }} styles={{ body: { paddingTop: 12 } }}>
        <Tabs
          activeKey={tab}
          onChange={(k) => { setUserTab(k); setSelectedId(null); }}
          items={[
            { key: 'personal', label: tabLabel('Của tôi', countUnpaid(personal)) },
            { key: 'room', label: tabLabel('Của phòng', countUnpaid(room)) },
            { key: 'history', label: 'Lịch sử nộp tiền' },
          ]}
        />
        {tab === 'history' ? <MyPaymentsList /> : (
          <Row gutter={[20, 20]} style={{ marginTop: 12 }}>
            <Col xs={24} lg={9}>
              {shown.length === 0
                ? <Empty description={tab === 'room' ? 'Phòng chưa có hóa đơn điện nước' : 'Bạn chưa có hóa đơn nào'} />
                : shown.map((inv) => <InvoiceRow key={inv.id} invoice={inv} active={inv.id === activeId} onSelect={setSelectedId} />)}
            </Col>
            <Col xs={24} lg={15}>
              {detailError
                ? <Alert type="error" showIcon title="Không tải được hóa đơn" description={detailError} style={{ borderRadius: 10 }} />
                : <MyInvoiceDetail invoice={detail && detail.id === activeId ? detail : null} loading={detailLoading || (!!activeId && detail?.id !== activeId)} />}
            </Col>
          </Row>
        )}
      </Card>
    </>
  );
}
