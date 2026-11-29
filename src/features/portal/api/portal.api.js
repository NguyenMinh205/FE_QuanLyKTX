import axiosClient from '../../../lib/axiosClient';
import { mockPortal } from '../../../mocks/mockApi';
import { USE_MOCK } from '../../../lib/env';

/** API.md §9 — mọi endpoint cổng sinh viên lấy danh tính từ JWT, không bao giờ gửi studentId */
export const portalApi = {
  getProfile:        ()       => (USE_MOCK ? mockPortal.getProfile()             : axiosClient.get('/portal/profile')),
  /** debtSummary chỉ tính hóa đơn cá nhân; hóa đơn của phòng lấy qua getMyInvoices({ scope: 'room' }) */
  getMyResidence:    ()       => (USE_MOCK ? mockPortal.getMyResidence()         : axiosClient.get('/portal/my-residence')),
  /** Mọi hợp đồng và đơn của chính sinh viên, mới nhất lên đầu */
  getMyContracts:    ()       => (USE_MOCK ? mockPortal.getMyContracts()         : axiosClient.get('/portal/my-contracts')),
  /** Đăng ký / Gia hạn KTX từ Portal (năm 2+) */
  applyFromPortal:   (data)   => (USE_MOCK ? mockPortal.applyFromPortal?.(data)  : axiosClient.post('/portal/applications', data)),
  /** Lấy mã QR Check-in bàn giao phòng khi hợp đồng đã active */
  getMyCheckinQr:    (id)     => (USE_MOCK ? Promise.resolve({ data: { data: { checkinCode: `QRC-HD-${id}` } } }) : axiosClient.get(`/portal/my-contracts/${id}/checkin-qr`)),
  /** ?scope=personal|room&status=&page=&limit= — hóa đơn của mình và của phòng đang ở (FR-62) */
  getMyInvoices:     (params) => (USE_MOCK ? mockPortal.getMyInvoices(params)    : axiosClient.get('/portal/my-invoices', { params })),
  getMyInvoiceById:  (id)     => (USE_MOCK ? mockPortal.getMyInvoiceById(id)     : axiosClient.get(`/portal/my-invoices/${id}`)),
  /** { bankBin, accountNumber, accountName, amount, transferContent, qrImageUrl } */
  getMyInvoiceVietqr: (id)    => (USE_MOCK ? mockPortal.getMyInvoiceVietqr(id)   : axiosClient.get(`/portal/my-invoices/${id}/vietqr`)),
  /** Giả lập chuyển khoản thanh toán VietQR (Sandbox simulator) */
  simulateMyInvoiceVietqr: (id) => (USE_MOCK ? mockPortal.payInvoice?.(id) : axiosClient.post(`/portal/my-invoices/${id}/simulate-vietqr`)),
  /** Phiếu thu của mình và của phòng mình (FR-63) */
  getMyPayments:     (params) => (USE_MOCK ? mockPortal.getMyPayments(params)    : axiosClient.get('/portal/my-payments', { params })),
  /** Các tháng đã chốt của phòng đang ở, mới nhất trước (FR-42) */
  getMyRoomUtilityHistory: (params) => (USE_MOCK ? mockPortal.getMyRoomUtilityHistory(params) : axiosClient.get('/portal/my-room/utility-history', { params })),
};
