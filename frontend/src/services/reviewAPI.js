import api, { get, put, del, upload } from './api';

const REVIEW_BASE = '/reviews';

const reviewAPI = {
  // Public: lấy tất cả review
  getAll: () => get(REVIEW_BASE),

  // Public: lấy review theo sân
  getByCourtId: (courtId) => get(`${REVIEW_BASE}/court/${courtId}`),

  getAverageRatingByCourtId: (courtId) => get(`${REVIEW_BASE}/court/${courtId}/average-rating`),

  countReviewsByCourtId: (courtId) => get(`${REVIEW_BASE}/court/${courtId}/review-count`),

  // Public: lấy review theo ID
  getById: (id) => get(`${REVIEW_BASE}/${id}`),

  // User: tạo review mới (multipart: data JSON + images)
  create: (reviewData, images) => {
    const formData = new FormData();
    formData.append('data', new Blob([JSON.stringify(reviewData)], { type: 'application/json' }));
    if (images && images.length > 0) {
      images.forEach((file) => {
        formData.append('images', file);
      });
    }
    return api.post(REVIEW_BASE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Admin/Staff: cập nhật review
  update: (id, data) => put(`${REVIEW_BASE}/${id}`, data),

  // Admin/Staff: xóa review
  delete: (id) => del(`${REVIEW_BASE}/${id}`),
};

export default reviewAPI;
