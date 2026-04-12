import api, { get, del, patch, upload } from './api';

const COURT_BASE = '/courts';

/**
 * Court API Service - Các hàm gọi API cho module Court
 */
const courtAPI = {
  // Public: lấy danh sách sân (có filter)
  getAll: (params = {}, config = {}) => get(COURT_BASE, params, config),

  // Public: lấy chi tiết 1 sân
  getById: (courtId, config = {}) => get(`${COURT_BASE}/${courtId}`, {}, config),

  // Admin: lấy tất cả sân (kể cả đang bảo trì)
  getAllAdmin: () => get(`${COURT_BASE}/admin`),

  getRecommendations: (config = {}) => get(`${COURT_BASE}/recommendations`, {}, config),
  
  // Admin: tạo sân mới (multipart form)
  create: (formData) => {
    return api.post(COURT_BASE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Admin: cập nhật sân (multipart form)
  update: (courtId, formData) => {
    return api.put(`${COURT_BASE}/${courtId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Admin: xóa mềm sân
  delete: (courtId) => del(`${COURT_BASE}/${courtId}`),

  // Admin: toggle bảo trì
  toggleActive: (courtId) => patch(`${COURT_BASE}/${courtId}/toggle`),

  // Admin: lấy thống kê sân
  getStats: () => get(`${COURT_BASE}/admin/stats`),

  // Admin: xóa 1 ảnh cục thể
  deleteImage: (imageId) => del(`/images/${imageId}`),
};

export default courtAPI;
