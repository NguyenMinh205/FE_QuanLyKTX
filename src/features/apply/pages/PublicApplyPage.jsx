import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Alert, AutoComplete, Button, Card, Checkbox, Col, DatePicker, Divider, Form, Input, Radio, Result, Row, Select,
  Skeleton, Steps, Tag, Typography, App,
} from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, FileDoneOutlined, InfoCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useApi } from '../../../hooks/useApi';
import { applyApi } from '../api/apply.api';
import { getErrorCode, getErrorMessage, getFieldErrors } from '../../../lib/axiosClient';
import { CONTRACT_TERM, GENDER, GENDER_OPTIONS } from '../../../constants/statuses';
import { FACULTY_OPTIONS } from '../../../constants/app';
import { formatCurrency } from '../../../utils/formatter';
import { roomLabelOf } from '../../rooms/utils/roomStatus';
import EmptyState from '../../../components/EmptyState';
import PublicShell from '../components/PublicShell';
import BedPicker from '../components/BedPicker';
import { bedStateOf } from '../utils/bedState';

const { Title, Text } = Typography;
const EMPTY_LIST = Promise.resolve({ data: { data: { items: [], total: 0, page: 1, limit: 100 } } });
/** Lỗi về phòng/giường → quay lại bước chọn giường, tải lại danh sách (UC-01 nhánh 6a) */
const BED_ERRORS = ['BED_ALREADY_REQUESTED', 'BED_ALREADY_OCCUPIED', 'GENDER_MISMATCH', 'NOT_FOUND'];
const pad2 = (n) => String(n).padStart(2, '0');

function Line({ label, children, strong }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, padding: '6px 0' }}>
      <Text type="secondary">{label}</Text>
      <Text strong={strong} style={{ textAlign: 'right', ...(strong ? { fontSize: 18, color: 'var(--brand)' } : {}) }}>{children}</Text>
    </div>
  );
}

/** Nộp đơn ở ký túc xá, không cần tài khoản (FR-30, UC-01): thông tin → phòng và giường → gói thuê */
/**
 * Lỗi theo trường từ máy chủ (API.md §1.1) → tên ô của form.
 * ⚠️ Form dùng tên phẳng cho người thân, máy chủ báo `emergencyContact.name` — thiếu bảng này thì lỗi không hiện ở ô nào.
 */
const SERVER_FIELD = {
  'emergencyContact.name': 'emergencyName',
  'emergencyContact.phone': 'emergencyPhone',
  'emergencyContact.relationship': 'emergencyRelationship',
};

export default function PublicApplyPage() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [step, setStep] = useState(0);
  const [info, setInfo] = useState(null);
  const [buildingId, setBuildingId] = useState('all');
  const [choice, setChoice] = useState(null); // { roomId, bedNumber }
  const [term, setTerm] = useState('12_months');
  const [agreed, setAgreed] = useState(false);
  const [roomAlert, setRoomAlert] = useState(null);
  const [existsAlert, setExistsAlert] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const { data: openPeriods } = useApi(() => applyApi.getOpenPeriods(), []);
  const activePeriod = Array.isArray(openPeriods) ? openPeriods[0] : (openPeriods?.items?.[0] || null);

  const gender = info?.gender;
  const { data: rooms, loading: roomsLoading, error: roomsError } = useApi(
    () => (step >= 1 && gender ? applyApi.getAvailableRooms({ gender, limit: 100 }) : EMPTY_LIST),
    [step >= 1, gender, reloadKey],
  );
  const list = rooms || [];
  const buildingOptions = [...new Map(list.map((r) => [r.buildingId, r.buildingName])).entries()]
    .map(([value, label]) => ({ value, label }));
  const shown = buildingId === 'all' ? list : list.filter((r) => r.buildingId === buildingId);
  // Đỉnh ngăn xếp: tầng thấp nhất, số phòng nhỏ nhất còn giường (BR-07) — chỉ gợi ý, không ép
  const suggestedId = list[0]?.id;
  // Tải lại danh sách mà giường đã chọn vừa có người đăng ký → coi như chưa chọn, tránh "Đã chọn" một giường không còn nhận đơn
  const chosenRoom = list.find((r) => r.id === choice?.roomId);
  const chosenBed = chosenRoom?.beds?.find((b) => b.bedNumber === choice?.bedNumber);
  const room = chosenBed && bedStateOf(chosenBed) === 'selectable' ? chosenRoom : null;
  const months = CONTRACT_TERM[term].months;
  const roomFee = room ? room.pricePerMonth * months : 0;

  const goTo = (n) => {
    setStep(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextFromInfo = async () => {
    let values;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    if (info && info.gender !== values.gender) { setChoice(null); setBuildingId('all'); } // tòa của giới tính cũ không còn trong danh sách
    setInfo(values);
    setExistsAlert(false);
    setReloadKey((k) => k + 1); // vào bước chọn giường là lấy số giường mới nhất
    goTo(1);
  };

  const backToBeds = (text) => {
    setRoomAlert(text);
    setChoice(null);
    setReloadKey((k) => k + 1);
    goTo(1);
  };

  const submit = async () => {
    setSubmitting(true);
    const v = info;
    try {
      const res = await applyApi.submit({
        studentCode: v.studentCode.trim().toUpperCase(),
        fullName: v.fullName.trim(),
        gender: v.gender,
        phone: v.phone.trim(),
        email: v.email.trim(),
        dob: v.dob.format('YYYY-MM-DD'),
        citizenId: v.citizenId.trim(),
        address: v.address.trim(),
        faculty: v.faculty.trim(),
        className: v.className.trim(),
        emergencyContact: { name: v.emergencyName.trim(), phone: v.emergencyPhone.trim(), relationship: v.emergencyRelationship.trim() },
        periodId: activePeriod?.id || activePeriod?._id || undefined,
        roomId: choice.roomId,
        bedNumber: choice.bedNumber,
        term,
      });
      setSubmitted({ ...res.data.data, message: res.data.message, email: v.email.trim(), fullName: v.fullName.trim() });
      window.scrollTo({ top: 0 });
    } catch (err) {
      const code = getErrorCode(err);
      const fieldErrors = getFieldErrors(err);
      if (BED_ERRORS.includes(code)) {
        backToBeds(getErrorMessage(err));
      } else if (code === 'APPLICATION_OR_CONTRACT_EXISTS') {
        setExistsAlert(true);
        form.setFields([{ name: 'studentCode', errors: [getErrorMessage(err)] }]);
        goTo(0);
      } else if (fieldErrors) {
        form.setFields(fieldErrors.map((e) => ({ name: SERVER_FIELD[e.field] ?? e.field, errors: [e.message] })));
        goTo(0);
      } else {
        message.error(getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- Nộp xong ----------
  if (submitted) {
    const statusUrl = `/apply/status?studentCode=${encodeURIComponent(info.studentCode.trim().toUpperCase())}&email=${encodeURIComponent(submitted.email)}`;
    return (
      <PublicShell>
        <Card className="surface-card" style={{ borderRadius: 16 }}>
          <Result
            status="success"
            title={<span style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em' }}>Đã gửi đơn đăng ký thành công</span>}
            subTitle={<span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{submitted.message}</span>}
            extra={[
              <Button type="primary" size="large" key="status" onClick={() => navigate(statusUrl)} style={{ height: 44, fontWeight: 600 }}>
                Tra cứu tiến độ đơn
              </Button>,
              <Button size="large" key="login" onClick={() => navigate('/login')} style={{ height: 44 }}>
                Về trang đăng nhập
              </Button>,
            ]}
          >
            <div style={{ maxWidth: 520, margin: '0 auto', background: 'var(--surface-muted)', padding: '20px 24px', borderRadius: 12, border: '1px solid var(--line)' }}>
              <Line label="Mã đơn"><span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{submitted.contractCode}</span></Line>
              <Line label="Trạng thái"><Tag color="warning" style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}>Chờ duyệt</Tag></Line>
              <Line label="Phòng">{submitted.room.buildingName} · Phòng {roomLabelOf(submitted.room)}</Line>
              <Line label="Giường">Giường {pad2(submitted.bedNumber)}</Line>
              <Line label="Gói thuê">{CONTRACT_TERM[submitted.term].label}</Line>
              <Divider style={{ margin: '12px 0', borderColor: 'var(--line)' }} />
              <Line label="Tiền cọc">{formatCurrency(submitted.depositAmount)}</Line>
              <Line label="Tiền phòng cả kỳ">{formatCurrency(submitted.totalRoomFee)}</Line>
              <div style={{ marginTop: 8, padding: '10px 14px', background: 'var(--brand-bg)', borderRadius: 8, border: '1px solid var(--brand-border)' }}>
                <Line label="Cần thanh toán khi được duyệt" strong>{formatCurrency(submitted.depositAmount + submitted.totalRoomFee)}</Line>
              </div>
              <Alert
                style={{ marginTop: 16, borderRadius: 10 }} type="info" showIcon
                title={`Kết quả sẽ gửi tới email: ${submitted.email}`}
                description="Khi đơn được duyệt, bạn sẽ nhận được thông tin tài khoản ký túc xá qua email: tên đăng nhập và mật khẩu ban đầu đều là mã sinh viên."
              />
            </div>
          </Result>
        </Card>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div style={{ marginBottom: 20 }}>
        <Title level={3} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
          Đăng ký ở ký túc xá
        </Title>
        <Text type="secondary" style={{ fontSize: 14 }}>
          Quy trình nộp đơn trực tuyến 3 bước tinh gọn. Không cần tài khoản — thông tin đăng nhập sẽ được cấp tự động sau khi duyệt.
        </Text>
      </div>

      <Card className="surface-card" style={{ marginBottom: 20, borderRadius: 14 }}>
        <Steps
          current={step}
          onChange={(n) => n < step && goTo(n)}
          items={[
            { title: 'Thông tin sinh viên', description: 'Hồ sơ & người thân' },
            { title: 'Phòng và giường', description: 'Chọn chỗ ở phù hợp', disabled: step < 1 },
            { title: 'Gói thuê & Xác nhận', description: 'Kỳ hạn & hoàn tất', disabled: step < 2 },
          ]}
        />
      </Card>

      {/* ---------- Bước 1 — luôn giữ trong cây để giá trị và lỗi trả về từ máy chủ không mất ---------- */}
      <Card className="surface-card" style={{ display: step === 0 ? 'block' : 'none', borderRadius: 14 }}>
        {activePeriod && (
          <Alert
            type="info" showIcon style={{ marginBottom: 16, borderRadius: 10 }}
            title={<span style={{ fontWeight: 600 }}>Đang mở tiếp nhận: {activePeriod.name}</span>}
            description={`${activePeriod.campusName || 'KTX HaUI Cơ sở 1'} · Học kỳ 2026–2027`}
          />
        )}
        {existsAlert && (
          <Alert
            type="warning" showIcon style={{ marginBottom: 20, borderRadius: 10 }}
            title="Mã sinh viên này đã có đơn đăng ký hoặc đang ở ký túc xá"
            description={<span>Kiểm tra tiến độ xử lý hồ sơ tại mục <Link to="/apply/status" style={{ fontWeight: 600 }}>Tra cứu đơn</Link>.</span>}
          />
        )}
        <Form form={form} layout="vertical" autoComplete="off" initialValues={{ gender: undefined }}>
          <Row gutter={[20, 0]}>
            <Col xs={24} md={12}>
              <Form.Item
                name="studentCode" label="Mã sinh viên"
                rules={[
                  { required: true, whitespace: true, message: 'Nhập mã sinh viên' },
                  // ⚠️ Phải cùng luật với hồ sơ sinh viên (10 số): nhận mã khác ở đây thì duyệt xong hồ sơ không sửa được nữa
                  { pattern: /^\d{10}$/, message: 'Mã sinh viên gồm đúng 10 chữ số' },
                ]}
              >
                <Input placeholder="VD: 2021601234" maxLength={10} inputMode="numeric" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="fullName" label="Họ và tên" rules={[{ required: true, whitespace: true, message: 'Nhập họ và tên' }]}>
                <Input placeholder="VD: Nguyễn Văn An" maxLength={100} size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="gender" label="Giới tính" rules={[{ required: true, message: 'Chọn giới tính' }]}
                extra="Phòng nam chỉ nhận nam, phòng nữ chỉ nhận nữ theo quy chế KTX (BR-01)"
              >
                <Radio.Group options={GENDER_OPTIONS} optionType="button" buttonStyle="solid" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="dob" label="Ngày sinh" rules={[{ required: true, message: 'Chọn ngày sinh' }]}>
                <DatePicker size="large" format="DD/MM/YYYY" style={{ width: '100%' }} disabledDate={(d) => !d.isBefore(dayjs(), 'day')} placeholder="Chọn ngày sinh" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="citizenId" label="Số CCCD"
                rules={[
                  { required: true, whitespace: true, message: 'Nhập số CCCD' },
                  { pattern: /^\d{12}$/, message: 'Số CCCD gồm đúng 12 chữ số' },
                ]}
              >
                <Input placeholder="VD: 001204012345" maxLength={12} inputMode="numeric" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="phone" label="Số điện thoại"
                rules={[
                  { required: true, message: 'Nhập số điện thoại' },
                  { pattern: /^0\d{9}$/, message: 'Số điện thoại gồm 10 số, bắt đầu bằng 0' },
                ]}
              >
                <Input placeholder="VD: 0912345678" maxLength={10} size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="email" label="Email cá nhân"
                extra="Nhận kết quả xét duyệt và tài khoản đăng nhập"
                rules={[{ required: true, message: 'Nhập email' }, { type: 'email', message: 'Email không đúng định dạng' }]}
              >
                <Input placeholder="VD: an.nguyen@gmail.com" maxLength={100} size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="faculty" label="Khoa / Viện" rules={[{ required: true, whitespace: true, message: 'Nhập khoa / viện' }]}>
                <AutoComplete size="large" options={FACULTY_OPTIONS} placeholder="VD: Công nghệ thông tin" filterOption={(input, o) => String(o?.value ?? '').toLowerCase().includes(String(input).toLowerCase())} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="className" label="Lớp" rules={[{ required: true, whitespace: true, message: 'Nhập lớp' }]}>
                <Input placeholder="VD: KTPM01-K16" maxLength={30} size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="address" label="Địa chỉ thường trú" rules={[{ required: true, whitespace: true, message: 'Nhập địa chỉ thường trú' }]}>
                <Input placeholder="Số nhà, xã/phường, quận/huyện, tỉnh/thành" maxLength={200} size="large" />
              </Form.Item>
            </Col>
          </Row>

          <Divider titlePlacement="start" style={{ marginTop: 12, marginBottom: 20, borderColor: 'var(--line)' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>Thông tin liên hệ khẩn cấp</span>
          </Divider>
          <Row gutter={[20, 0]}>
            <Col xs={24} md={8}>
              <Form.Item name="emergencyName" label="Họ tên người thân" rules={[{ required: true, whitespace: true, message: 'Nhập họ tên người thân' }]}>
                <Input placeholder="VD: Nguyễn Văn Ba" maxLength={100} size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="emergencyPhone" label="Số điện thoại người thân"
                rules={[{ required: true, message: 'Nhập số điện thoại người thân' }, { pattern: /^0\d{9}$/, message: 'Số điện thoại gồm 10 số, bắt đầu bằng 0' }]}
              >
                <Input placeholder="VD: 0987654321" maxLength={10} size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="emergencyRelationship" label="Quan hệ" rules={[{ required: true, whitespace: true, message: 'Nhập quan hệ' }]}>
                <Input placeholder="VD: Bố / Mẹ" maxLength={30} size="large" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <Button type="primary" size="large" onClick={nextFromInfo} style={{ height: 44, padding: '0 24px', fontWeight: 600 }}>
            Tiếp tục chọn phòng <ArrowRightOutlined />
          </Button>
        </div>
      </Card>

      {/* ---------- Bước 2: phòng và giường ---------- */}
      {step === 1 && (
        <Card className="surface-card" style={{ borderRadius: 14 }}>
          {roomAlert && (
            <Alert
              type="error" showIcon closable style={{ marginBottom: 16, borderRadius: 10 }} title={roomAlert}
              description="Danh sách giường đã được tải lại. Thông tin bạn đã nhập vẫn được giữ."
              onClose={() => setRoomAlert(null)}
            />
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16, padding: '12px 16px', background: 'var(--surface-muted)', borderRadius: 10 }}>
            <Text style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Đang hiển thị phòng dành cho sinh viên <b style={{ color: 'var(--text-primary)' }}>{GENDER[gender]?.label.toLowerCase()}</b> · Ưu tiên tầng thấp trước
            </Text>
            <Select
              aria-label="Tòa nhà" style={{ minWidth: 200 }} value={buildingId} onChange={setBuildingId} size="middle"
              options={[{ value: 'all', label: 'Tất cả tòa nhà' }, ...buildingOptions]}
            />
          </div>

          {roomsError && <Alert type="error" showIcon title={roomsError} style={{ borderRadius: 10 }} />}
          {!roomsError && roomsLoading && !rooms && <Skeleton active paragraph={{ rows: 6 }} />}
          {!roomsError && rooms && shown.length === 0 && <EmptyState description="Hiện không còn phòng trống phù hợp. Vui lòng quay lại sau." />}

          <div style={{ display: 'grid', gap: 14, opacity: roomsLoading ? 0.6 : 1 }}>
            {shown.map((r) => {
              const isSelectedRoom = choice?.roomId === r.id;
              return (
                <Card
                  key={r.id} size="small" data-room={roomLabelOf(r)}
                  className="surface-card"
                  style={{
                    borderRadius: 12,
                    borderColor: isSelectedRoom ? 'var(--brand)' : 'var(--line)',
                    boxShadow: isSelectedRoom ? '0 4px 14px rgba(18, 99, 214, 0.12)' : undefined,
                    transition: 'all 0.2s ease',
                  }}
                  title={(
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: 15 }}>Phòng {roomLabelOf(r)}</span>
                      {r.id === suggestedId && <Tag color="blue" style={{ margin: 0, borderRadius: 6, fontWeight: 500 }}>Gợi ý xếp trước</Tag>}
                      <Text type="secondary" style={{ fontWeight: 400, fontSize: 13 }}>{r.buildingName} · Tầng {r.floor} · {r.capacity} chỗ</Text>
                    </span>
                  )}
                  extra={<Text strong style={{ color: 'var(--brand)', fontSize: 15 }}>{formatCurrency(r.pricePerMonth)}<Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>/tháng</Text></Text>}
                >
                  <BedPicker
                    beds={r.beds}
                    label={`Giường phòng ${roomLabelOf(r)}`}
                    selected={isSelectedRoom ? choice.bedNumber : null}
                    onSelect={(bedNumber) => { setChoice({ roomId: r.id, bedNumber }); setRoomAlert(null); }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, fontSize: 12, color: 'var(--text-secondary)' }}>
                    <span>Còn <b>{r.availableSlots}</b> giường nhận đơn</span>
                    <span>Tiền cọc: <b>{formatCurrency(r.depositAmount)}</b></span>
                  </div>
                </Card>
              );
            })}
          </div>

          <div style={{ marginTop: 20, padding: '12px 16px', background: 'var(--brand-bg)', border: '1px solid var(--brand-border)', borderRadius: 10 }}>
            <Text style={{ fontSize: 13, color: 'var(--brand-dark)' }}>
              <InfoCircleOutlined style={{ color: 'var(--brand)', marginRight: 6 }} /> Phòng gắn nhãn <b>Gợi ý</b> là phòng được ưu tiên xếp trước để tối ưu chỗ ở; bạn vẫn có thể tự do chọn phòng khác nếu muốn.
            </Text>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => goTo(0)} size="large">Sửa thông tin</Button>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              {room && (
                <Tag color="processing" style={{ padding: '6px 12px', fontSize: 13, borderRadius: 8 }}>
                  Đã chọn: <b>Phòng {roomLabelOf(room)} · Giường {pad2(choice.bedNumber)}</b>
                </Tag>
              )}
              <Button type="primary" size="large" disabled={!room} onClick={() => goTo(2)} style={{ height: 44, padding: '0 24px', fontWeight: 600 }}>
                Tiếp tục <ArrowRightOutlined />
              </Button>
            </span>
          </div>
        </Card>
      )}

      {/* ---------- Bước 3: gói thuê và xác nhận ---------- */}
      {step === 2 && room && (
        <Row gutter={[20, 20]}>
          <Col xs={24} lg={14}>
            <Card title="Chọn gói thuê phòng" className="surface-card" style={{ borderRadius: 14 }}>
              <Radio.Group value={term} onChange={(e) => setTerm(e.target.value)} style={{ display: 'grid', gap: 12 }}>
                {Object.entries(CONTRACT_TERM).map(([value, t]) => {
                  const isChecked = term === value;
                  return (
                    <Radio
                      key={value}
                      value={value}
                      style={{
                        padding: '14px 16px',
                        border: `1.5px solid ${isChecked ? 'var(--brand)' : 'var(--line)'}`,
                        background: isChecked ? 'var(--brand-bg)' : '#ffffff',
                        borderRadius: 10,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div style={{ marginLeft: 6 }}>
                        <Text strong style={{ fontSize: 15, color: isChecked ? 'var(--brand-dark)' : 'var(--text-primary)' }}>{t.label}</Text>
                        <Text type="secondary" style={{ marginLeft: 6, fontSize: 13 }}>({t.hint})</Text>
                        <div style={{ marginTop: 4 }}>
                          <Text style={{ fontSize: 13 }}>Tiền phòng cả kỳ ({t.months} tháng): <b style={{ color: 'var(--brand)' }}>{formatCurrency(room.pricePerMonth * t.months)}</b></Text>
                        </div>
                      </div>
                    </Radio>
                  );
                })}
              </Radio.Group>
              <Alert
                style={{ marginTop: 20, borderRadius: 10 }} type="info" showIcon
                title="Quy chế giữ chỗ & Thanh toán"
                description="Cán bộ ký túc xá sẽ duyệt đơn và khóa giường chính thức. Sau khi được duyệt, sinh viên quét mã VietQR để thanh toán tiền phòng và tiền cọc theo hướng dẫn qua email."
              />
            </Card>
          </Col>
          <Col xs={24} lg={10}>
            <Card
              title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><FileDoneOutlined style={{ color: 'var(--brand)' }} /> Tóm tắt đơn đăng ký</span>}
              className="surface-card"
              style={{ borderRadius: 14 }}
            >
              <div style={{ padding: '4px 0' }}>
                <Line label="Họ và tên">{info.fullName}</Line>
                <Line label="Mã sinh viên">{info.studentCode}</Line>
                <Line label="Email">{info.email}</Line>
                <Line label="Phòng">{room.buildingName} · Phòng {roomLabelOf(room)}</Line>
                <Line label="Giường">Giường {pad2(choice.bedNumber)}</Line>
                <Line label="Gói thuê">{CONTRACT_TERM[term].label}</Line>
              </div>
              <Divider style={{ margin: '12px 0', borderColor: 'var(--line)' }} />
              <div style={{ padding: '4px 0' }}>
                <Line label="Đơn giá">{formatCurrency(room.pricePerMonth)}/tháng</Line>
                <Line label={`Tiền phòng (${months} tháng)`}>{formatCurrency(roomFee)}</Line>
                <Line label="Tiền cọc">{formatCurrency(room.depositAmount)}</Line>
                <div style={{ marginTop: 8, padding: '10px 12px', background: 'var(--brand-bg)', borderRadius: 8, border: '1px solid var(--brand-border)' }}>
                  <Line label="Tổng cần thanh toán khi duyệt" strong>{formatCurrency(roomFee + room.depositAmount)}</Line>
                </div>
              </div>
              <Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 16 }}>
                <span style={{ fontSize: 13 }}>Tôi xác nhận thông tin trên là chính xác và cam kết tuân thủ nội quy ký túc xá.</span>
              </Checkbox>
              <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
                <Button
                  type="primary" size="large" block icon={<FileDoneOutlined />}
                  disabled={!agreed} loading={submitting} onClick={submit}
                  style={{ height: 46, fontWeight: 600, fontSize: 15 }}
                >
                  Gửi đơn đăng ký
                </Button>
                <Button block icon={<ArrowLeftOutlined />} onClick={() => goTo(1)} disabled={submitting} size="large">
                  Chọn phòng / giường khác
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      )}
    </PublicShell>
  );
}
