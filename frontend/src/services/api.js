import axios from "axios";
import { message } from "antd";

/**
 * Axios Configuration - HTTP Client tập trung cho toàn bộ ứng dụng.
 *
 */

// Base URL - Sử dụng proxy trong development
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const PUBLIC_ENDPOINT_PATTERNS = [
  /^\/auth\//,
  /^\/courts(?:\/\d+)?$/,
  /^\/reviews(?:\/\d+)?$/,
  /^\/reviews\/court\/\d+$/,
  /^\/promotions\/active$/,
  /^\/images(?:\/.*)?$/,
];

const isPublicEndpoint = (url = "") => {
  const path = String(url).replace(/^https?:\/\/[^/]+/, "");
  return PUBLIC_ENDPOINT_PATTERNS.some((pattern) => pattern.test(path));
};

const isPublicAuthPage = () => {
  const path = window.location.pathname;
  return [
<<<<<<< TOAN-06
    "/login",
    "/register",
    "/forgot-password",
    "/forgot-password/verify-otp",
    "/reset-password",
=======
    '/login',
    '/register',
    '/forgot-password',
    '/forgot-password/verify-otp',
    '/reset-password',
>>>>>>> main
  ].includes(path);
};

const shouldAttachToken = (config) => {
<<<<<<< TOAN-06
  const method = String(config?.method || "get").toLowerCase();
=======
  const method = String(config?.method || 'get').toLowerCase();
>>>>>>> main

  // Public GET endpoints should not carry stale token to avoid 401 on otherwise-public APIs.
  if (method === "get" && isPublicEndpoint(config?.url || "")) {
    return false;
  }

  return true;
};

const extractErrorMessage = (data, fallback = "Đã có lỗi xảy ra") => {
  if (typeof data === "string" && data.trim()) return data;
  if (data?.message && typeof data.message === "string") return data.message;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return String(data.errors[0]);
  }
  return fallback;
};

// Tạo axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    "Content-Type": "application/json",
  },
});

// ==================== REQUEST INTERCEPTOR ====================
api.interceptors.request.use(
  (config) => {
    // Lấy token từ localStorage
    const token = localStorage.getItem("token");

    // Nếu có token, thêm vào header
    if (token && shouldAttachToken(config)) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // When sending FormData, let the browser set the correct multipart boundary.
    // Otherwise the default 'application/json' header will break @RequestPart endpoints.
    if (typeof FormData !== "undefined" && config?.data instanceof FormData) {
      if (config.headers?.delete) {
        config.headers.delete("Content-Type");
        config.headers.delete("content-type");
      } else if (config.headers) {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    }

    // Log request trong development
    if (import.meta.env.DEV) {
      console.log(
        `📤 [${config.method?.toUpperCase()}] ${config.url}`,
        config.data || "",
      );
    }

    return config;
  },
  (error) => {
    console.error("Request Error:", error);
    return Promise.reject(error);
  },
);

// ==================== RESPONSE INTERCEPTOR ====================
api.interceptors.response.use(
  (response) => {
    // Log response trong development
    if (import.meta.env.DEV) {
      console.log(
        `📥 [${response.status}] ${response.config.url}`,
        response.data,
      );
    }

    // Trả về data trực tiếp (ApiResponse format)
    return response.data;
  },
  (error) => {
    // Xử lý các loại lỗi
    const { response } = error;
    const suppressGlobalError =
      error?.config?.meta?.suppressGlobalError === true;

    if (response) {
      const { status, data } = response;
      const serverMessage = extractErrorMessage(data);

      // Log error
      console.error(`❌ [${status}] ${error.config?.url}`, data);

      if (!suppressGlobalError) {
        switch (status) {
          case 400:
            message.error(serverMessage || "Dữ liệu không hợp lệ");
            break;

          case 401:
<<<<<<< TOAN-06
            message.error(
              serverMessage ||
                "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.",
            );
            localStorage.removeItem("user");
            localStorage.removeItem("token");

            if (!isPublicAuthPage()) {
              window.location.href = "/login";
=======
            message.error(serverMessage || 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');

            localStorage.removeItem('user');
            localStorage.removeItem('token');

            if (!isPublicAuthPage()) {
              window.location.href = '/login';
>>>>>>> main
            }
            break;

          case 403:
            message.error(
              serverMessage ||
                "Bạn không có quyền thực hiện hành động này",
            );
            break;

          case 404:
            message.error(serverMessage || "Không tìm thấy dữ liệu");
            break;

          case 405:
            message.error(
              serverMessage || "Phương thức gọi API không hợp lệ",
            );
            break;

          case 409:
            message.error(serverMessage || "Dữ liệu bị trùng lặp");
            break;

          case 422:
            message.error(
              serverMessage ||
                "Dữ liệu gửi lên chưa đúng định dạng",
            );
            break;

          case 429:
            message.error(
              "Thao tác quá nhanh. Vui lòng thử lại sau ít phút.",
            );
            break;

          case 500:
            message.error(
              serverMessage || "Lỗi hệ thống. Vui lòng thử lại sau.",
            );
            break;

          case 502:
          case 503:
          case 504:
            message.error(
              "Máy chủ đang tạm gián đoạn kết nối. Vui lòng thử lại sau.",
            );
            break;

          default:
            message.error(serverMessage || "Đã có lỗi xảy ra");
        }
      }

      // Trả về error data để component xử lý thêm nếu cần
      return Promise.reject({
        code: data?.code,
        message: serverMessage,
        status,
      });
    }

    // Network error hoặc timeout
    if (error.code === "ECONNABORTED") {
      message.error("Kết nối quá lâu. Vui lòng thử lại.");
    } else if (!navigator.onLine) {
      message.error("Không có kết nối mạng");
    } else {
      message.error("Không thể kết nối đến server");
    }

    return Promise.reject(error);
  },
);

// ==================== HELPER METHODS ====================

/**
 * GET request
 * @param {string} url - API endpoint
 * @param {object} params - Query parameters
 */
export const get = (url, params = {}, config = {}) =>
  api.get(url, { ...config, params });

/**
 * POST request
 * @param {string} url - API endpoint
 * @param {object} data - Request body
 */
export const post = (url, data = {}, config = {}) =>
  api.post(url, data, config);

/**
 * PUT request
 * @param {string} url - API endpoint
 * @param {object} data - Request body
 */
export const put = (url, data = {}, config = {}) => api.put(url, data, config);

/**
 * DELETE request
 * @param {string} url - API endpoint
 */
export const del = (url, config = {}) => api.delete(url, config);

/**
 * PATCH request
 * @param {string} url - API endpoint
 * @param {object} data - Request body
 */
export const patch = (url, data = {}, config = {}) =>
  api.patch(url, data, config);

/**
 * Upload file
 * @param {string} url - API endpoint
 * @param {FormData} formData - Form data với file
 * @param {function} onProgress - Callback cho progress
 */
export const upload = (url, formData, onProgress) => {
  // Do not set Content-Type manually for FormData; the browser must attach the multipart boundary.
  return api.post(url, formData, {
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );
        onProgress(percent);
      }
    },
  });
};

<<<<<<< TOAN-06
export default api;
=======
export default api;
>>>>>>> main
