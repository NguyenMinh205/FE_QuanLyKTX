import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert, Button, Card, Col, Divider, Form, Input, Row, Skeleton, Typography,
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useApi } from '../../../hooks/useApi';
import { applyApi } from '../api/apply.api';
import { CONTRACT_TERM } from '../../../constants/statuses';
import { formatCurrency, formatDate, formatDateTime } from '../../../utils/formatter';
import { roomLabelOf } from '../../rooms/utils/roomStatus';
import StatusTag from '../../../components/StatusTag';
import PublicShell from '../components/PublicShell';

const { Title, Text } = Typography;
const NOTHING = Promise.resolve({ data: { data: null } });
const pad2 = (n) => String(n).padStart(2, '0');

function Line({ label, children, strong }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, padding: '7px 0', borderBottom: '1px dashed #F1F5F9' }}>
      <Text type="secondary" style={{ fontSize: 13.5 }}>{label}</Text>
      <Text strong={strong} style={{ textAlign: 'right', fontSize: strong ? 15 : 13.5, color: strong ? 'var(--brand)' : 'var(--text-primary)' }}>
        {children}
      </Text>
    </div>
  );
}

/** Tra cứu tiến độ đơn bằng mã sinh viên + email (FR-33) — công khai, không cần đăng nhập */
export default function ApplicationStatusPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fromUrl = params.get('studentCode') && params.get('email')
    ? { studentCode: params.get('studentCode'), email: params.get('email') }
    : null;
  const [query, setQuery] = useState(fromUrl);
  const [round, setRound] = useState(0); // bấm Tra cứu lại với cùng thông tin vẫn hỏi lại (đơn vừa được duyệt, lỗi mạng)
  const { data: app, loading, error } = useApi(() => (query ? applyApi.getStatus(query) : NOTHING), [query, round]);

  const approved = ['active', 'expired', 'terminated'].includes(app?.status);

  return (
    <PublicShell>
      <div style={{ maxWidth: 680, margin: '0 auto', display: 'grid', gap: 20 }}>
        <div>
          <Title level={2} style={{ margin: 0, fontSize: 24, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            Tra cứu đơn đăng ký
          </Title>
          <Text type="secondary" style={{ fontSize: 14, marginTop: 4, display: 'block' }}>
            Nhập chính xác Mã sinh viên và Email đã khai báo trong đơn để theo dõi tiến độ xét duyệt.
          </Text>
        </div>

        <Card style={{ borderRadius: 14, boxShadow: 'var(--shadow-card)' }}>
          <Form
            layout="vertical"
            initialValues={fromUrl || {}}
            autoComplete="off"
            onFinish={(v) => { setQuery({ studentCode: v.studentCode.trim().toUpperCase(), email: v.email.trim() }); setRound((r) => r + 1); }}
          >
            <Row gutter={16}>
              <Col xs={24} md={10}>
                <Form.Item
                  name="studentCode"
                  label="Mã sinh viên"
                  rules={[
                    { required: true, whitespace: true, message: 'Vui lòng nhập mã sinh viên' },
                    { pattern: /^\s*\d{10}\s*$/, message: 'Mã sinh viên gồm đúng 10 chữ số' },
                  ]}
                >
                  <Input placeholder="VD: 2021601234" maxLength={10} inputMode="numeric" />
                </Form.Item>
              </Col>
              <Col xs={24} md={14}>
                <Form.Item
                  name="email"
                  label="Email nhận thông báo"
                  rules={[
                    { required: true, message: 'Vui lòng nhập email' },
                    { type: 'email', message: 'Email không đúng định dạng' },
                  ]}
                >
                  <Input placeholder="Email đã khai trong đơn" maxLength={100} />
                </Form.Item>
              </Col>
            </Row>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SearchOutlined />}
              loading={loading && !!query}
              style={{ borderRadius: 8, height: 40, paddingInline: 24 }}
            >
              Tra cứu hồ sơ
            </Button>
          </Form>
        </Card>

        {query && error && (
          <Alert
            type="warning"
            showIcon
            style={{ borderRadius: 10 }}
            title="Không tìm thấy thông tin đơn đăng ký"
            description="Vui lòng kiểm tra lại Mã sinh viên và Email, hoặc tiến hành nộp đơn mới nếu bạn chưa từng nộp đơn."
          />
        )}
        {query && !error && loading && !app && (
          <Card style={{ borderRadius: 14 }}><Skeleton active paragraph={{ rows: 5 }} /></Card>
        )}

        {query && !error && app && (
          <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 16, fontWeight: 700 }}>Hồ sơ #{app.contractCode}</span>
              </div>
            }
            extra={<StatusTag type="contract" value={app.status} />}
            style={{ borderRadius: 14, boxShadow: 'var(--shadow-card)' }}
          >
            <div style={{ display: 'grid', gap: 4, marginBottom: 16 }}>
              <Line label="Thời điểm nộp đơn">{formatDateTime(app.submittedAt)}</Line>
              <Line label="Phòng đăng ký">{app.room?.buildingName} · Phòng {roomLabelOf(app.room)}</Line>
              {app.bedNumber ? <Line label="Vị trí giường">Giường {pad2(app.bedNumber)}</Line> : (app.room?.capacity ? <Line label="Sức chứa">{app.room.capacity} chỗ</Line> : null)}
              <Line label="Gói thời hạn thuê">{CONTRACT_TERM[app.term]?.label} ({CONTRACT_TERM[app.term]?.hint})</Line>
              {approved && <Line label="Thời hạn hợp đồng">{formatDate(app.startDate)} → {formatDate(app.endDate)}</Line>}
            </div>

            {app.status === 'pending' && (
              <Alert
                type="info"
                showIcon
                style={{ borderRadius: 10, marginTop: 12 }}
                title="Đơn đang trong quá trình xét duyệt"
                description={`Ban quản lý đang kiểm tra hồ sơ. Khi được duyệt, bạn cần hoàn tất thanh toán khoản phí: ${formatCurrency(app.depositAmount + app.totalRoomFee)} (gồm tiền cọc và tiền phòng trọn kỳ). Kết quả và tài khoản sẽ được gửi tự động qua email.`}
              />
            )}
            {approved && (
              <Alert
                type="success"
                showIcon
                style={{ borderRadius: 10, marginTop: 12 }}
                title="Đơn đã được phê duyệt thành công!"
                description="Tài khoản truy cập Cổng sinh viên đã được gửi tới email của bạn. Tên đăng nhập và mật khẩu ban đầu là Mã sinh viên. Vui lòng đăng nhập và đổi mật khẩu ở lần đầu tiên."
                action={
                  <Button type="primary" onClick={() => navigate('/login')} style={{ borderRadius: 8 }}>
                    Đăng nhập Cổng sinh viên
                  </Button>
                }
              />
            )}
            {app.status === 'rejected' && (
              <Alert
                type="error"
                showIcon
                style={{ borderRadius: 10, marginTop: 12 }}
                title="Đơn đăng ký không được chấp thuận"
                description={`Lý do từ chối: ${app.rejectionReason || 'Hồ sơ chưa đạt yêu cầu quy định của KTX.'}`}
                action={
                  <Button onClick={() => navigate('/apply')} style={{ borderRadius: 8 }}>
                    Nộp đơn mới
                  </Button>
                }
              />
            )}
          </Card>
        )}
      </div>
    </PublicShell>
  );
}
