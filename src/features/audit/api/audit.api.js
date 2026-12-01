import axiosClient from '../../../lib/axiosClient';

/** Nhật ký kiểm toán hệ thống (/api/audit-logs — chỉ Quản trị viên hệ thống `admin`) */
export const auditApi = {
  getList: (params) => axiosClient.get('/audit-logs', { params }),
};
