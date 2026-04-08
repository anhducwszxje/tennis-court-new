import { get, post, put, del } from './api';

const PROMOTION_BASE = '/promotions';

const promotionAPI = {
  // Admin/Staff: lấy tất cả promotion
  getAll: () => get(PROMOTION_BASE),

  // Admin/Staff: lấy promotion theo ID
  getById: (id) => get(`${PROMOTION_BASE}/${id}`),

  // Admin/Staff: tạo promotion mới
  create: (data) => post(PROMOTION_BASE, data),

  // Admin/Staff: cập nhật promotion
  update: (id, data) => put(`${PROMOTION_BASE}/${id}`, data),

  // Admin/Staff: xóa/vô hiệu hóa promotion
  delete: (id) => del(`${PROMOTION_BASE}/${id}`),

  // Public: lấy danh sách promotion đang active
  getActive: () => get(`${PROMOTION_BASE}/active`),

  // User: áp dụng mã khuyến mãi vào booking
  apply: (bookingId, promotionCode) =>
    post(`${PROMOTION_BASE}/apply`, { bookingId, promotionCode }),
};

export default promotionAPI;
