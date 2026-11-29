import axiosClient from '../../../lib/axiosClient';
import { mockPublic } from '../../../mocks/mockApi';
import { USE_MOCK } from '../../../lib/env';

/**
 * Cổng công khai (API.md §1 & §5) — không cần đăng nhập.
 */
export const applyApi = {
  /** Lấy các đợt đăng ký KTX đang mở tiếp nhận hồ sơ */
  getOpenPeriods:    (params) => (USE_MOCK ? mockPublic.getOpenPeriods(params)    : axiosClient.get('/public/periods/open', { params })),
  /** { gender, buildingId?, limit? } → phòng còn chỗ nhận đơn */
  getAvailableRooms: (params) => (USE_MOCK ? mockPublic.getAvailableRooms(params) : axiosClient.get('/public/rooms/available', { params })),
  /** Hồ sơ sinh viên + { periodId, roomId, bedNumber?, term } */
  submit:            (data)   => (USE_MOCK ? mockPublic.registerOnline(data)      : axiosClient.post('/contracts/register-online', data)),
  /** { studentCode, email } */
  getStatus:         (params) => (USE_MOCK ? mockPublic.getApplicationStatus(params) : axiosClient.get('/public/applications/status', { params })),
};
