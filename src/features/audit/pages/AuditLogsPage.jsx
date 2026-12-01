import { useState } from 'react';
import {
  Card, Row, Col, Select, DatePicker, Tag, Typography, Drawer, Divider, Button, Tooltip,
} from 'antd';
import {
  AuditOutlined, ClockCircleOutlined, SafetyCertificateOutlined, WarningOutlined, ReloadOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useApi } from '../../../hooks/useApi';
import { auditApi } from '../api/audit.api';
import { ROLE_LABEL } from '../../../constants/roles';
import { formatDateTime } from '../../../utils/formatter';
import PageHeader from '../../../components/PageHeader';
import StatCard from '../../../components/StatCard';
import DataTable from '../../../components/DataTable';

const { Text } = Typography;
const { RangePicker } = DatePicker;

const MODULE_META = {
  auth:     { label: 'Xác thực',     color: 'geekblue' },
  user:     { label: 'Tài khoản',    color: 'purple' },
  student:  { label: 'Sinh viên',    color: 'cyan' },
  room:     { label: 'Tòa & Phòng',  color: 'blue' },
  period:   { label: 'Đợt đăng ký',  color: 'gold' },
  contract: { label: 'Hợp đồng',     color: 'green' },
  payment:  { label: 'Thu chi',      color: 'lime' },
  request:  { label: 'Phiếu YC',     color: 'orange' },
};

const SEVERITY_META = {
  info:     { label: 'Thông tin', bg: '#F0F9FF', border: '#BAE6FD', color: '#0369A1', dot: '#0284C7' },
  warning:  { label: 'Lưu ý',     bg: '#FFFBEB', border: '#FDE68A', color: '#92400E', dot: '#D97706' },
  critical: { label: 'Trọng yếu', bg: '#FEF2F2', border: '#FECACA', color: '#991B1B', dot: '#DC2626' },
};

const ROLE_COLOR = { admin: 'red', manager: 'purple', staff: 'blue', student: 'green', system: 'default' };
const ACTOR_ROLE_LABEL = { ...ROLE_LABEL, system: 'Hệ thống tự động' };

const EMPTY_FILTERS = {
  page: 1, limit: 20, search: '', module: undefined, actorRole: undefined, severity: undefined, from: undefined, to: undefined,
};

function DetailRow({ label, children, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
      <Text type="secondary" style={{ flexShrink: 0 }}>{label}</Text>
      <div className={mono ? 'mono' : undefined} style={{ textAlign: 'right', minWidth: 0, wordBreak: 'break-word' }}>
        {children ?? <Text type="secondary">—</Text>}
      </div>
    </div>
  );
}

/** Nhật ký kiểm toán hệ thống (Audit Log — chỉ Admin, append-only) */
export default function AuditLogsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [tableKey, setTableKey] = useState(0);
  const [selected, setSelected] = useState(null);

  const { data, meta, loading, error, refetch } = useApi(
    () => auditApi.getList({ ...filters, search: filters.search || undefined }),
    [filters],
  );
  const summary = meta?.summary;

  const setFilter = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));
  const resetFilters = () => { setFilters(EMPTY_FILTERS); setTableKey((k) => k + 1); };
  const hasFilter = Boolean(filters.search || filters.module || filters.actorRole || filters.severity || filters.from);

  const columns = [
    {
      title: 'Thời gian', dataIndex: 'createdAt', width: 148, fixed: 'left',
      render: (v) => <span className="mono" style={{ fontSize: 12.5 }}>{formatDateTime(v)}</span>,
    },
    {
      title: 'Người thực hiện', key: 'actor', width: 215,
      render: (_, r) => (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Text strong style={{ fontSize: 13 }}>{r.actorName}</Text>
            <Tag color={ROLE_COLOR[r.actorRole]} style={{ margin: 0, fontSize: 11 }}>
              {ACTOR_ROLE_LABEL[r.actorRole] || r.actorRole}
            </Tag>
          </div>
          {r.actorEmail && <Text type="secondary" style={{ fontSize: 12 }}>{r.actorEmail}</Text>}
        </>
      ),
    },
    {
      title: 'Phân hệ', dataIndex: 'module', width: 118,
      render: (m) => <Tag color={MODULE_META[m]?.color} style={{ margin: 0 }}>{MODULE_META[m]?.label || m}</Tag>,
    },
    {
      title: 'Mức độ', dataIndex: 'severity', width: 118,
      render: (s) => {
        const st = SEVERITY_META[s] || SEVERITY_META.info;
        return (
          <span className="haui-status" style={{ background: st.bg, borderColor: st.border, color: st.color }}>
            <span className="haui-status-dot" style={{ background: st.dot }} />
            {st.label}
          </span>
        );
      },
    },
    {
      title: 'Đối tượng', dataIndex: 'targetLabel', width: 175,
      render: (v) => (v ? <Text className="mono" style={{ fontSize: 12.5 }}>{v}</Text> : <Text type="secondary">—</Text>),
    },
    {
      title: 'Nội dung thao tác', dataIndex: 'summary',
      render: (v, r) => (
        <div>
          <Text style={{ fontSize: 13 }}>{v}</Text>
          <div><Text type="secondary" className="mono" style={{ fontSize: 11 }}>{r.action}</Text></div>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        breadcrumb={['Quản trị hệ thống', 'Nhật ký hệ thống']}
        title="Nhật ký kiểm toán hệ thống"
        description="Truy vết các thao tác nhạy cảm về bảo mật tài khoản, phiên đăng nhập, cấu hình phòng, hợp đồng và tài chính. Bản ghi chỉ đọc, không thể sửa hoặc xóa."
        extra={<Button icon={<ReloadOutlined />} onClick={refetch} loading={loading && !!data}>Làm mới</Button>}
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} lg={6}>
          <StatCard
            label="Tổng bản ghi kiểm toán"
            icon={<AuditOutlined style={{ color: 'var(--brand)' }} />}
            loading={!summary && loading}
            value={summary?.total ?? null}
            footer={<Text type="secondary">Lưu nối tiếp (append-only)</Text>}
          />
        </Col>
        <Col xs={12} lg={6}>
          <StatCard
            label="Sự kiện hôm nay"
            icon={<ClockCircleOutlined style={{ color: 'var(--brand)' }} />}
            loading={!summary && loading}
            value={summary?.todayCount ?? null}
            footer={<Text type="secondary">Phát sinh trong ngày hiện tại</Text>}
          />
        </Col>
        <Col xs={12} lg={6}>
          <StatCard
            label="Tài khoản & Bảo mật"
            icon={<SafetyCertificateOutlined style={{ color: '#722ED1' }} />}
            loading={!summary && loading}
            value={summary?.securityCount ?? null}
            valueColor="#722ED1"
            footer={<Text type="secondary">Khóa, thu hồi phiên, đổi/đặt lại MK</Text>}
          />
        </Col>
        <Col xs={12} lg={6}>
          <StatCard
            label="Tác vụ trọng yếu"
            icon={<WarningOutlined style={{ color: '#DC2626' }} />}
            loading={!summary && loading}
            value={summary?.criticalCount ?? null}
            valueColor={summary?.criticalCount ? '#DC2626' : undefined}
            footer={<Text type="secondary">Thanh lý, hoàn cọc, chuyển phòng, khóa TK</Text>}
          />
        </Col>
      </Row>

      <Card>
        <DataTable
          key={tableKey}
          columns={columns}
          data={data}
          meta={meta}
          loading={loading}
          error={error}
          filters={filters}
          onFiltersChange={setFilters}
          searchPlaceholder="Tìm nội dung, đối tượng, email, mã hành động…"
          unit="bản ghi"
          scrollX={1080}
          onRow={(r) => ({ onClick: () => setSelected(r), style: { cursor: 'pointer' } })}
          rowClassName={(r) => (r.id === selected?.id ? 'ant-table-row-selected' : '')}
          extraFilters={(
            <>
              <Select
                aria-label="Phân hệ" allowClear placeholder="Mọi phân hệ" style={{ width: 145 }}
                value={filters.module} onChange={(v) => setFilter({ module: v })}
                options={Object.entries(MODULE_META).map(([value, m]) => ({ value, label: m.label }))}
              />
              <Select
                aria-label="Vai trò" allowClear placeholder="Mọi vai trò" style={{ width: 165 }}
                value={filters.actorRole} onChange={(v) => setFilter({ actorRole: v })}
                options={Object.entries(ACTOR_ROLE_LABEL).map(([value, label]) => ({ value, label }))}
              />
              <Select
                aria-label="Mức độ" allowClear placeholder="Mọi mức độ" style={{ width: 135 }}
                value={filters.severity} onChange={(v) => setFilter({ severity: v })}
                options={Object.entries(SEVERITY_META).map(([value, s]) => ({ value, label: s.label }))}
              />
              <RangePicker
                aria-label="Khoảng ngày" format="DD/MM/YYYY" allowClear style={{ width: 235 }}
                value={filters.from ? [dayjs(filters.from), dayjs(filters.to)] : null}
                disabledDate={(d) => d.isAfter(dayjs(), 'day')}
                onChange={(range) => setFilter({
                  from: range ? range[0].format('YYYY-MM-DD') : undefined,
                  to: range ? range[1].format('YYYY-MM-DD') : undefined,
                })}
              />
              <Tooltip title="Xóa bộ lọc">
                <Button icon={<ReloadOutlined />} onClick={resetFilters} disabled={!hasFilter} aria-label="Xóa bộ lọc" />
              </Tooltip>
            </>
          )}
        />
        <Text type="secondary" style={{ fontSize: 12 }}>
          Bấm một dòng để xem chi tiết siêu dữ liệu (metadata) của sự kiện kiểm toán.
        </Text>
      </Card>

      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Chi tiết kiểm toán · ${selected.action}` : 'Chi tiết kiểm toán'}
        size={480}
      >
        {selected && (
          <>
            <DetailRow label="Thời gian" mono>{formatDateTime(selected.createdAt)}</DetailRow>
            <DetailRow label="Người thực hiện">
              <Text strong>{selected.actorName}</Text>
              {selected.actorEmail && <div><Text type="secondary" style={{ fontSize: 12 }}>{selected.actorEmail}</Text></div>}
            </DetailRow>
            <DetailRow label="Vai trò">
              <Tag color={ROLE_COLOR[selected.actorRole]} style={{ margin: 0 }}>
                {ACTOR_ROLE_LABEL[selected.actorRole] || selected.actorRole}
              </Tag>
            </DetailRow>
            <DetailRow label="Phân hệ">
              <Tag color={MODULE_META[selected.module]?.color} style={{ margin: 0 }}>
                {MODULE_META[selected.module]?.label || selected.module}
              </Tag>
            </DetailRow>
            <DetailRow label="Mã hành động" mono>{selected.action}</DetailRow>
            <DetailRow label="Đối tượng" mono>{selected.targetLabel || selected.targetId || '—'}</DetailRow>
            <DetailRow label="Loại đối tượng">{selected.targetType || '—'}</DetailRow>

            <Divider titlePlacement="start" style={{ margin: '16px 0 8px' }}>Mô tả thao tác</Divider>
            <Text style={{ fontSize: 13.5 }}>{selected.summary}</Text>

            {selected.metadata && Object.keys(selected.metadata).length > 0 && (
              <>
                <Divider titlePlacement="start" style={{ margin: '16px 0 8px' }}>Dữ liệu chi tiết (Metadata)</Divider>
                <div style={{ background: 'var(--surface-subtle)', border: '1px solid var(--line)', borderRadius: 8, padding: '6px 12px' }}>
                  {Object.entries(selected.metadata).map(([k, v]) => (
                    <DetailRow key={k} label={k} mono>
                      {v === null || v === undefined ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v)}
                    </DetailRow>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </Drawer>
    </>
  );
}
