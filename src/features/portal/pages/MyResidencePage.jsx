import { Link, useNavigate } from 'react-router-dom';
import {
  Card, Row, Col, Typography, Tag, Button, Table, Alert, Skeleton, Divider, Space, Empty,
} from 'antd';
import {
  HomeOutlined, FileTextOutlined, TeamOutlined, DollarOutlined, ArrowRightOutlined,
  CalendarOutlined, HistoryOutlined,
} from '@ant-design/icons';
import { useApi } from '../../../hooks/useApi';
import { portalApi } from '../api/portal.api';
import { CONTRACT_TERM } from '../../../constants/statuses';
import { formatCurrency, formatDate } from '../../../utils/formatter';
import PageHeader from '../../../components/PageHeader';
import StatusTag from '../../../components/StatusTag';
import { EXPIRING_DAYS, daysUntil } from '../utils/homeView';
import { placeTextOf } from '../../contracts/utils/contractView';
import { roomLabelOf } from '../../rooms/utils/roomStatus';
import RoomUtilityHistoryCard from '../components/RoomUtilityHistoryCard';

const { Text, Title } = Typography;

const Info = ({ label, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
    <Text type="secondary" style={{ flexShrink: 0 }}>{label}</Text>
    <div style={{ textAlign: 'right', minWidth: 0 }}>{children}</div>
  </div>
);

/** SCR-63 Chỗ ở & hợp đồng (FR-82, FR-39) — chỉ xem; trả phòng và nhận lại cọc làm tại văn phòng KTX (UC-07, D1) */
export default function MyResidencePage() {
  const navigate = useNavigate();
  const { data: residence, loading, error } = useApi(() => portalApi.getMyResidence(), []);
  const { data: contracts, loading: histLoading, error: histError } = useApi(() => portalApi.getMyContracts(), []);

  const header = <PageHeader title="Chỗ ở & hợp đồng" description="Thông tin phòng, giường và hợp đồng lưu trú của bạn" />;
  if (error) return <>{header}<Alert type="error" showIcon title="Không tải được thông tin chỗ ở" description={error} /></>;
  if (loading && !residence) return <>{header}<Card><Skeleton active paragraph={{ rows: 8 }} /></Card></>;

  // Hợp đồng hết hạn chưa thanh lý vẫn là chỗ ở hiện tại, không phải lịch sử
  const history = (contracts || []).filter((c) => c.status === 'terminated');

  if (!residence?.hasResidence) {
    return (
      <>
        {header}
        <Card>
          <Empty
            description={(
              <div>
                <Text strong style={{ fontSize: 16 }}>Bạn chưa có chỗ ở tại ký túc xá</Text>
                <div><Text type="secondary">Nộp đơn đăng ký để được ban quản lý xếp phòng.</Text></div>
              </div>
            )}
          >
            <Button type="primary" onClick={() => navigate('/apply')}>Nộp đơn đăng ký</Button>
          </Empty>
        </Card>
        {history.length > 0 && <ResidenceHistory history={history} loading={histLoading && !contracts} error={histError} />}
      </>
    );
  }

  const { contract, roommates = [], debtSummary = {} } = residence;
  const daysLeft = daysUntil(contract.endDate);
  const expired = contract.status === 'expired';
  const expiring = !expired && daysLeft !== null && daysLeft >= 0 && daysLeft <= EXPIRING_DAYS;
  const term = CONTRACT_TERM[contract.term];

  return (
    <>
      {header}

      {expiring && (
        <Alert
          type="warning" showIcon style={{ marginBottom: 16 }}
          title={`Hợp đồng còn ${daysLeft} ngày (hết hạn ${formatDate(contract.endDate)})`}
          description="Ký túc xá không gia hạn hợp đồng. Hết hạn, bạn đến văn phòng KTX làm thủ tục trả phòng. Muốn ở kỳ sau, bạn nộp đơn mới sau khi đã trả phòng."
        />
      )}
      {expired && (
        <Alert
          type="error" showIcon style={{ marginBottom: 16 }}
          title={`Hợp đồng đã hết hạn ngày ${formatDate(contract.endDate)}`}
          description="Bạn đến văn phòng KTX làm thủ tục trả phòng. Cần thanh toán hết hóa đơn còn nợ trước khi trả phòng."
        />
      )}

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={12}>
          <Card
            className="surface-card"
            title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><HomeOutlined style={{ color: 'var(--brand)' }} /> Chỗ ở hiện tại</span>}
            style={{ height: '100%', borderRadius: 14 }}
          >
            <div style={{
              textAlign: 'center',
              padding: '20px 16px',
              background: 'linear-gradient(135deg, var(--brand-bg) 0%, rgba(239, 246, 255, 0.4) 100%)',
              border: '1px solid var(--brand-border)',
              borderRadius: 12,
              marginBottom: 16,
            }}>
              <Title level={2} style={{ margin: 0, fontWeight: 700, color: 'var(--brand)', letterSpacing: '-0.02em' }}>
                Phòng {roomLabelOf(contract.room)}
              </Title>
              <div style={{ marginTop: 6, display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Tag color="blue" style={{ margin: 0, borderRadius: 6, fontWeight: 500 }}>{contract.room?.buildingName}</Tag>
                <Tag color="cyan" style={{ margin: 0, borderRadius: 6, fontWeight: 500 }}>Tầng {contract.room?.floor}</Tag>
                {contract.bedNumber ? (
                  <Tag color="purple" style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}>Giường {String(contract.bedNumber).padStart(2, '0')}</Tag>
                ) : (
                  <Tag color="blue" style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}>{contract.room?.capacity || 0} chỗ</Tag>
                )}
              </div>
            </div>
            <Info label="Sức chứa">{contract.room?.capacity} sinh viên / phòng</Info>
            <Info label={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><TeamOutlined style={{ color: 'var(--brand)' }} /> Bạn cùng phòng</span>}>
              {roommates.length
                ? <Space orientation="vertical" size={4} style={{ alignItems: 'flex-end' }}>
                  {roommates.map((m) => (
                    <div key={m.studentCode} style={{ background: 'var(--surface-muted)', padding: '2px 8px', borderRadius: 6, fontSize: 13 }}>
                      <b>{m.fullName}</b> <Text type="secondary" style={{ fontSize: 12 }}>({m.studentCode})</Text>
                    </div>
                  ))}
                </Space>
                : <Text type="secondary">Chưa có sinh viên khác trong phòng</Text>}
            </Info>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            className="surface-card"
            title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FileTextOutlined style={{ color: 'var(--brand)' }} /> Hợp đồng lưu trú</span>}
            extra={<StatusTag type="contract" value={contract.status} />}
            style={{ height: '100%', borderRadius: 14 }}
          >
            <Info label="Mã hợp đồng"><Text code style={{ fontWeight: 600 }}>{contract.contractCode}</Text></Info>
            <Info label="Gói thuê">{term?.label} ({term?.hint})</Info>
            <Info label={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><CalendarOutlined /> Thời hạn</span>}>
              <span style={{ fontWeight: 500 }}>{formatDate(contract.startDate)} → {formatDate(contract.endDate)}</span>
              {daysLeft !== null && (
                <div style={{ marginTop: 2 }}>
                  {expired
                    ? <Text type="danger" style={{ fontSize: 12, fontWeight: 600 }}>Quá hạn {-daysLeft} ngày</Text>
                    : <Text type={expiring ? 'warning' : 'secondary'} style={{ fontSize: 12, fontWeight: expiring ? 600 : 400 }}>Còn {daysLeft} ngày</Text>}
                </div>
              )}
            </Info>
            <Info label="Đơn giá">{formatCurrency(contract.pricePerMonth)}/tháng</Info>
            <Info label="Tiền phòng cả kỳ"><b style={{ color: 'var(--brand)' }}>{formatCurrency(contract.totalRoomFee)}</b></Info>
            <Info label="Tiền cọc">
              <span style={{ fontWeight: 600 }}>{formatCurrency(contract.depositAmount)}</span>
              <div><Text type="secondary" style={{ fontSize: 12 }}>Hoàn lại khi trả phòng & tất toán công nợ</Text></div>
            </Info>
            <Divider style={{ margin: '14px 0', borderColor: 'var(--line)' }} />
            <Text type="secondary" style={{ fontSize: 13 }}>
              Thủ tục trả phòng thực hiện trực tiếp tại Văn phòng Ban Quản lý KTX để kiểm tra hiện trạng tài sản và đối soát hoàn trả cọc.
            </Text>
          </Card>
        </Col>

        <Col xs={24}>
          <Card
            className="surface-card"
            style={{ borderRadius: 14 }}
            title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><DollarOutlined style={{ color: 'var(--brand)' }} /> Tình trạng công nợ</span>}
            extra={<Link to="/portal/my-invoices" style={{ fontWeight: 500 }}>Xem tất cả hóa đơn <ArrowRightOutlined /></Link>}
          >
            {debtSummary.totalDebt > 0 ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', padding: '12px 16px', background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: 10 }}>
                <div>
                  <Text type="danger" strong style={{ fontSize: 28, letterSpacing: '-0.02em', display: 'block' }}>
                    {formatCurrency(debtSummary.totalDebt)}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Bạn có <b style={{ color: 'var(--danger-text)' }}>{debtSummary.unpaidInvoiceCount}</b> hóa đơn chưa thanh toán. Vui lòng thanh toán đúng hạn.
                  </Text>
                </div>
                <Button type="primary" danger size="large" onClick={() => navigate('/portal/my-invoices')} style={{ height: 42, fontWeight: 600 }}>
                  Thanh toán ngay
                </Button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--success-bg)', border: '1px solid var(--success-border)', borderRadius: 10 }}>
                <Text type="success" strong style={{ fontSize: 15 }}>
                  Tuyệt vời! Bạn không còn khoản công nợ nào cần thanh toán.
                </Text>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <RoomUtilityHistoryCard />
      <ResidenceHistory history={history} loading={histLoading && !contracts} error={histError} />
    </>
  );
}

/** Lịch sử lưu trú (FR-39) — hợp đồng đã thanh lý, kèm trạng thái nhận lại cọc (FR-35) */
function ResidenceHistory({ history, loading, error }) {
  const columns = [
    { title: 'Mã hợp đồng', dataIndex: 'contractCode', width: 150, render: (v) => <Text code>{v}</Text> },
    { title: 'Chỗ ở', key: 'place', width: 200, render: (_, c) => `${c.room?.buildingName ?? ''} · ${placeTextOf(c)}` },
    {
      title: 'Thời hạn', key: 'period', width: 220,
      render: (_, c) => (
        <>
          <div>{formatDate(c.startDate)} → {formatDate(c.endDate)}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>Trả phòng {formatDate(c.terminatedAt)}</Text>
        </>
      ),
    },
    {
      title: 'Tiền cọc', key: 'deposit', width: 230,
      render: (_, c) => (c.isDepositRefunded
        ? <Tag color="success" style={{ margin: 0 }}>Đã nhận lại cọc ngày {formatDate(c.depositRefundedAt)}</Tag>
        : (
          <>
            <Tag color="warning" style={{ margin: 0 }}>Chưa nhận lại {formatCurrency(c.depositAmount)}</Tag>
            <div><Text type="secondary" style={{ fontSize: 12 }}>Đến văn phòng KTX để nhận</Text></div>
          </>
        )),
    },
  ];

  return (
    <Card
      className="surface-card"
      title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><HistoryOutlined style={{ color: 'var(--brand)' }} /> Lịch sử lưu trú</span>}
      style={{ marginTop: 20, borderRadius: 14 }}
      styles={{ body: { padding: history.length && !loading && !error ? 0 : 24 } }}
    >
      {/* Đang tải / lỗi không được hiện như "chưa có hợp đồng cũ" — dễ che mất khoản cọc chưa hoàn */}
      {error && <Alert type="error" showIcon title="Không tải được lịch sử lưu trú" description={error} style={{ borderRadius: 10 }} />}
      {!error && loading && <Skeleton active paragraph={{ rows: 2 }} />}
      {!error && !loading && (history.length
        ? <Table rowKey="id" columns={columns} dataSource={history} pagination={false} scroll={{ x: 800 }} size="middle" />
        : <div style={{ padding: 24, textAlign: 'center' }}><Text type="secondary">Đây là lần đầu bạn ở ký túc xá — chưa có hợp đồng cũ nào.</Text></div>)}
    </Card>
  );
}
