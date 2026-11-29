import { useEffect, useState } from 'react';
import { Modal, Form, Input, InputNumber, Select, Radio, Alert, Row, Col, App, Space } from 'antd';
import { roomApi } from '../api/room.api';
import { GENDER_OPTIONS, ROOM_CAPACITY_OPTIONS } from '../../../constants/statuses';
import { getErrorMessage, getFieldErrors } from '../../../lib/axiosClient';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'maintenance', label: 'Đang bảo trì' },
];

const TIER_OPTIONS = [
  { value: 'standard', label: 'Tiêu chuẩn' },
  { value: 'high_quality', label: 'Chất lượng cao' },
];

/** Bảng giá KTX HaUI chính thức 2026-2027 (VNĐ/SV/tháng) */
const ROOM_PRICES_2026 = {
  high_quality: { 2: 1200000, 3: 930000, 4: 700000, 6: 470000 },
  standard:     { 2: 800000, 3: 650000, 4: 550000, 6: 380000 },
};

const DEFAULT_DEPOSIT = 500000;

const moneyFormatter = (v) => (v === undefined || v === null || v === '' ? '' : Number(v).toLocaleString('vi-VN'));
const moneyParser = (v) => (v ? v.replace(/\D/g, '') : '');

const moneyInput = (label) => (
  <InputNumber aria-label={label} style={{ width: '100%' }} min={0} max={100000000} step={10000} precision={0} suffix="đ" formatter={moneyFormatter} parser={moneyParser} />
);

/**
 * Thêm / sửa phòng — SCR-23 (FR-24, FR-25).
 * Giá, cọc, sức chứa, hạng phòng nằm ngay trên phòng.
 * Khớp chuẩn BE HaUI v3: 2 hạng phòng (CLC / Tiêu chuẩn), sức chứa [2, 3, 4, 6].
 */
export default function RoomFormModal({ open, room, buildings, defaultBuildingId, onCancel, onSaved }) {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const isEdit = !!room;
  // FR-25: phòng đang có người thì không đổi giới tính, sức chứa
  const occupiedLock = isEdit && (room.occupied > 0 || room.occupiedCount > 0);
  const capacity = Form.useWatch('capacity', form);
  const roomTier = Form.useWatch('roomTier', form);

  useEffect(() => {
    if (!open) return;
    if (isEdit) {
      form.setFieldsValue({
        ...room,
        roomTier: room.roomTier || 'standard',
      });
    } else {
      const initTier = 'standard';
      const initCap = 4;
      const initPrice = ROOM_PRICES_2026[initTier]?.[initCap] ?? 550000;
      form.setFieldsValue({
        buildingId: defaultBuildingId,
        roomNumber: '',
        floor: 1,
        gender: undefined,
        roomTier: initTier,
        capacity: initCap,
        pricePerMonth: initPrice,
        depositAmount: DEFAULT_DEPOSIT,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, room]);

  const handleTierOrCapChange = (nextTier, nextCap) => {
    const tier = nextTier ?? form.getFieldValue('roomTier') ?? 'standard';
    const cap = nextCap ?? form.getFieldValue('capacity') ?? 4;
    const suggested = ROOM_PRICES_2026[tier]?.[cap];
    if (suggested) {
      form.setFieldValue('pricePerMonth', suggested);
    }
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        gender: values.gender || null,
        roomTier: values.roomTier || 'standard',
        capacity: Number(values.capacity),
        pricePerMonth: Number(values.pricePerMonth),
        depositAmount: Number(values.depositAmount),
      };
      const res = isEdit
        ? await roomApi.updateRoom(room.id, payload)
        : await roomApi.createRoom(payload);
      message.success(res.data.message);
      onSaved();
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (fieldErrors) form.setFields(fieldErrors.map((e) => ({ name: e.field, errors: [e.message] })));
      else message.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const lockHint = occupiedLock ? `Phòng đang có ${room.occupied || room.occupiedCount} người ở — không đổi được` : undefined;

  return (
    <Modal
      open={open}
      title={isEdit ? 'Sửa thông tin phòng' : 'Thêm phòng mới'}
      okText={isEdit ? 'Lưu thay đổi' : 'Thêm phòng'}
      cancelText="Hủy"
      confirmLoading={saving}
      onOk={() => form.submit()}
      onCancel={onCancel}
      destroyOnHidden
      width={600}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="buildingId" label="Tòa nhà" rules={[{ required: true, message: 'Chọn tòa nhà' }]}>
              <Select options={buildings.map((b) => ({ value: b.id, label: b.name }))} disabled={isEdit} />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item
              name="roomNumber"
              label="Số phòng"
              rules={[
                { required: true, message: 'Nhập số phòng' },
                { max: 10, message: 'Tối đa 10 ký tự' },
                { pattern: /^[A-Za-z0-9-]+$/, message: 'Chỉ gồm chữ, số, dấu -' },
              ]}
            >
              <Input placeholder="302" />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="floor" label="Tầng" rules={[{ required: true, message: 'Nhập tầng' }]}>
              <InputNumber min={1} max={50} precision={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="roomTier" label="Hạng phòng" rules={[{ required: true, message: 'Chọn hạng phòng' }]}>
              <Radio.Group
                options={TIER_OPTIONS}
                optionType="button"
                buttonStyle="solid"
                onChange={(e) => handleTierOrCapChange(e.target.value, null)}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="capacity" label="Sức chứa" rules={[{ required: true, message: 'Chọn sức chứa' }]} extra={lockHint}>
              <Radio.Group
                options={ROOM_CAPACITY_OPTIONS}
                optionType="button"
                buttonStyle="solid"
                disabled={occupiedLock}
                onChange={(e) => handleTierOrCapChange(null, e.target.value)}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="gender"
              label="Giới tính phòng"
              extra={lockHint || 'Để trống: phòng tự nhận giới tính của sinh viên đầu tiên'}
            >
              <Radio.Group
                options={[
                  ...GENDER_OPTIONS,
                  { value: null, label: 'Linh hoạt (Trống)' },
                ]}
                disabled={occupiedLock}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="pricePerMonth" label="Đơn giá thuê (người/tháng)" rules={[{ required: true, message: 'Nhập đơn giá thuê' }]}>
              {moneyInput('Đơn giá thuê')}
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="depositAmount" label="Tiền cọc tài sản" rules={[{ required: true, message: 'Nhập tiền cọc' }]}>
              {moneyInput('Tiền cọc tài sản')}
            </Form.Item>
          </Col>
          {isEdit && (
            <Col span={12}>
              <Form.Item name="status" label="Trạng thái phòng">
                <Radio.Group options={STATUS_OPTIONS} />
              </Form.Item>
            </Col>
          )}
        </Row>

        {!isEdit && capacity && (
          <Alert
            type="info"
            showIcon
            title={`Phòng ${capacity} chỗ · Hạng ${roomTier === 'high_quality' ? 'Chất lượng cao' : 'Tiêu chuẩn'}`}
            description="Đơn giá được tự động gợi ý theo biểu phí niêm yết của KTX HaUI năm học 2026-2027."
          />
        )}
      </Form>
    </Modal>
  );
}
