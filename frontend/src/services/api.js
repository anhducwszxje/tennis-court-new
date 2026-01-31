import axios from 'axios';
import { message } from 'antd';

/**
 * Axios Configuration - HTTP Client tập trung cho toàn bộ ứng dụng.
 *
 */

// Base URL - Sử dụng proxy trong development
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Tạo axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==================== REQUEST INTERCEPTOR ====================
api.interceptors.request.use(
  (config) => {
    // Lấy token từ localStorage
    const token = localStorage.getItem('token');

    // Nếu có token, thêm vào header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request trong development
    if (import.meta.env.DEV) {
      console.log(`📤 [${config.method?.toUpperCase()}] ${config.url}`, config.data || '');
    }

    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// ==================== RESPONSE INTERCEPTOR ====================
api.interceptors.response.use(
  (response) => {
    // Log response trong development
    if (import.meta.env.DEV) {
      console.log(`📥 [${response.status}] ${response.config.url}`, response.data);
    }

    // Trả về data trực tiếp (ApiResponse format)
    return response.data;
  },
  (error) => {
    // Xử lý các loại lỗi
    const { response } = error;

    if (response) {
      const { status, data } = response;

      // Log error
      console.error(`❌ [${status}] ${error.config?.url}`, data);

      switch (status) {
        case 400:
          // Bad Request - Validation error
          message.error(data?.message || 'Dữ liệu không hợp lệ');
          break;

        case 401:
          // Unauthorized - Token expired hoặc chưa đăng nhập
          message.error('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');

          // Clear localStorage và redirect về login
          localStorage.removeItem('user');
          localStorage.removeItem('token');

          // Redirect nếu không phải đang ở trang login
          if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login';
          }
          break;

        case 403:
          // Forbidden - Không có quyền
          message.error(data?.message || 'Bạn không có quyền thực hiện hành động n��y');
          break;

        case 404:
          // Not Found
          message.error(data?.message || 'Không tìm thấy dữ liệu');
          break;

        case 409:
          // Conflict - Trùng dữ liệu
          message.error(data?.message || 'Dữ liệu bị trùng lặp');
          break;

        case 500:
          // Internal Server Error
          message.error('Lỗi hệ thống. Vui lòng thử lại sau.');
          break;

        default:
          message.error(data?.message || 'Đã có lỗi xảy ra');
      }

      // Trả về error data để component xử lý thêm nếu cần
      return Promise.reject({
        code: data?.code,
        message: data?.message,
        status,
      });
    }

    // Network error hoặc timeout
    if (error.code === 'ECONNABORTED') {
      message.error('Kết nối quá lâu. Vui lòng thử lại.');
    } else if (!navigator.onLine) {
      message.error('Không có kết nối mạng');
    } else {
      message.error('Không thể kết nối đến server');
    }

    return Promise.reject(error);
  }
);

// ==================== HELPER METHODS ====================

/**
 * GET request
 * @param {string} url - API endpoint
 * @param {object} params - Query parameters
 */
export const get = (url, params = {}) => api.get(url, { params });

/**
 * POST request
 * @param {string} url - API endpoint
 * @param {object} data - Request body
 */
export const post = (url, data = {}) => api.post(url, data);

/**
 * PUT request
 * @param {string} url - API endpoint
 * @param {object} data - Request body
 */
export const put = (url, data = {}) => api.put(url, data);

/**
 * DELETE request
 * @param {string} url - API endpoint
 */
export const del = (url) => api.delete(url);

/**
 * PATCH request
 * @param {string} url - API endpoint
 * @param {object} data - Request body
 */
export const patch = (url, data = {}) => api.patch(url, data);

/**
 * Upload file
 * @param {string} url - API endpoint
 * @param {FormData} formData - Form data với file
 * @param {function} onProgress - Callback cho progress
 */
export const upload = (url, formData, onProgress) => {
  return api.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });
};

export default api;

