import axiosClient from '../../../lib/axiosClient';
import { mockContracts } from '../../../mocks/mockApi';
import { USE_MOCK } from '../../../lib/env';

/** Quản lý đơn đăng ký và hợp đồng (API.md §6) */
export const contractApi = {
  getList:               (params)     => (USE_MOCK ? mockContracts.getList(params)        : axiosClient.get('/contracts', { params })),
  getById:               (id)         => (USE_MOCK ? mockContracts.getById(id)            : axiosClient.get(`/contracts/${id}`)),
  /** Hủy hàng loạt toàn bộ đơn pending_payment đã quá hạn */
  cancelOverdue:         ()           => (USE_MOCK ? Promise.resolve({ data: { message: 'Đã hủy đơn quá hạn' } }) : axiosClient.post('/contracts/cancel-overdue')),
  /** Cán bộ hủy 1 đơn pending_payment { reason } */
  cancelPendingPayment:  (id, data)   => (USE_MOCK ? mockContracts.reject(id, data)      : axiosClient.patch(`/contracts/${id}/cancel`, data)),
  /** Quét mã QR Check-in bàn giao phòng { checkinCode } */
  checkinQr:             (data)       => (USE_MOCK ? Promise.resolve({ data: { message: 'Check-in thành công' } }) : axiosClient.post('/contracts/checkin-qr', data)),
  /** Trả phòng tại văn phòng (FR-34) */
  terminate:             (id)         => (USE_MOCK ? mockContracts.terminate(id)          : axiosClient.patch(`/contracts/${id}/terminate`)),
  /** Quyết toán hoàn cọc (FR-35, BR-08) { deductions?: [{ description, amount }] } */
  refundDeposit:         (id, data)   => (USE_MOCK ? mockContracts.refundDeposit(id)      : axiosClient.patch(`/contracts/${id}/deposit-refund`, data)),
  /** Khóa phòng/giường khi duyệt đơn */
  approve:               (id, data)   => (USE_MOCK ? mockContracts.approve(id, data)      : axiosClient.patch(`/contracts/${id}/approve`, data)),
  /** Từ chối đơn { reason } */
  reject:                (id, data)   => (USE_MOCK ? mockContracts.reject(id, data)       : axiosClient.patch(`/contracts/${id}/reject`, data)),
};
