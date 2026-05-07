/**
 * Application Constants - Các hằng số dùng chung cho toàn bộ ứng dụng.
 */

// ==================== API ENDPOINTS ====================
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REGISTER_REQUEST_OTP: '/auth/register/request-otp',
    FORGOT_PASSWORD: '/auth/forgot-password',
    FORGOT_PASSWORD_RESEND_OTP: '/auth/forgot-password/resend-otp',
    FORGOT_PASSWORD_VERIFY_OTP: '/auth/forgot-password/verify-otp',
    RESET_PASSWORD: '/auth/reset-password',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile',
  },
  USERS: {
    BASE: '/users',
    BY_ID: (id) => `/users/${id}`,
  },
  COURTS: {
    BASE: '/courts',
    BY_ID: (courtId) => `/courts/${courtId}`,
    AVAILABLE: '/courts/available',
  },
  BOOKINGS: {
    BASE: '/bookings',
    BY_ID: (id) => `/bookings/${id}`,
    MY_BOOKINGS: '/bookings/my-bookings',
    CANCEL: (id) => `/bookings/${id}/cancel`,
  },
  PAYMENTS: {
    BASE: '/payments',
    BY_ID: (id) => `/payments/${id}`,
    MOMO: '/payments/momo',
    VNPAY: '/payments/vnpay',
  },
  REVIEWS: {
    BASE: '/reviews',
    BY_COURT: (courtId) => `/reviews/court/${courtId}`,
  },
  NOTIFICATIONS: {
    BASE: '/notifications',
    MARK_READ: (id) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
  },
  CHATBOT: {
    SEND: '/chatbot/send',
    HISTORY: '/chatbot/history',
  },
};

// ==================== ROUTES ====================
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  REGISTER_VERIFY_OTP: '/register/verify-otp',
  FORGOT_PASSWORD: '/forgot-password',
  FORGOT_PASSWORD_VERIFY_OTP: '/forgot-password/verify-otp',
  RESET_PASSWORD: '/reset-password',
  LOGIN_SUCCESS: '/login-success',

  // Courts
  COURTS: '/courts',
  COURT_DETAIL: '/courts/:courtId',

  // Bookings
  BOOKINGPAGE: '/booking-page',
  BOOKING: '/booking/:courtId',
  MY_BOOKINGS: '/bookings/user',
  BOOKING_DETAIL: '/booking/detail/:bookingId',

  // User
  PROFILE: '/profile',
  SETTINGS: '/settings',

  // Info pages
  ABOUT: '/about',
  CONTACT: '/contact',
  PRICING: '/pricing',
  GUIDE: '/guide',
  FAQ: '/faq',
  REFUND_POLICY: '/refund-policy',
  TERMS: '/terms',
  PRIVACY: '/privacy',
  COOKIES: '/cookies',

  // Payment
  PAYMENT: '/payment/:bookingId',
  PAYMENT_RESULT: '/payment/result',
  PAYMENT_SUCCESS: '/payment/success',
  PAYMENT_FAILED: '/payment/failed',

  // Admin
  ADMIN: {
    DASHBOARD: '/admin',
    USERS: '/admin/users',
    COURTS: '/admin/courts',
    COURT_CREATE: '/admin/courts/create',
    COURT_DETAIL: '/admin/courts/details/:courtId',
    COURT_UPDATE: '/admin/courts/update/:courtId',
    BOOKINGS: '/admin/bookings',
    PAYMENTS: '/admin/payments',
    REVIEWS: '/admin/reviews',
    PROMOTIONS: '/admin/promotions',
    MARKETING_CAMPAIGNS: '/admin/marketing-campaigns',
<<<<<<< TOAN-06
    EXTRA_SERVICES: '/admin/extra-services',
=======
>>>>>>> main
    SETTINGS: '/admin/settings',
  },

  // Staff
  STAFF: {
    DASHBOARD: '/staff',
    USERS: '/staff/users',
    BOOKINGS: '/staff/bookings',
    COURTS: '/staff/courts',
    COURT_CREATE: '/staff/courts/create',
    COURT_DETAIL: '/staff/courts/details/:courtId',
    COURT_UPDATE: '/staff/courts/update/:courtId',
    REVIEWS: '/staff/reviews',
    PROMOTIONS: '/staff/promotions',
    MARKETING_CAMPAIGNS: '/staff/marketing-campaigns',
<<<<<<< TOAN-06
    EXTRA_SERVICES: '/staff/extra-services',
=======
>>>>>>> main
    SETTINGS: '/staff/settings',
    SCHEDULE: '/staff/schedule',
  },

  // Errors
  NOT_FOUND: '/404',
  FORBIDDEN: '/403',
  SERVER_ERROR: '/500',
};

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

// ==================== USER ROLES ====================
export const ROLES = {
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
  USER: 'USER',
};

// ==================== BOOKING STATUS ====================
export const BOOKING_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export const BOOKING_STATUS_LABELS = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
};

export const BOOKING_STATUS_COLORS = {
  PENDING: 'warning',
  CONFIRMED: 'processing',
  COMPLETED: 'success',
  CANCELLED: 'error',
};

// ==================== PAYMENT STATUS ====================
export const PAYMENT_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
};

export const PAYMENT_STATUS_LABELS = {
  PENDING: 'Chờ thanh toán',
  COMPLETED: 'Đã thanh toán',
  FAILED: 'Thất bại',
  REFUNDED: 'Đã hoàn tiền',
};

// ==================== PAYMENT METHODS ====================
export const PAYMENT_METHODS = {
  CASH: 'CASH',
  MOMO: 'MOMO',
  VNPAY: 'VNPAY',
  BANK_TRANSFER: 'BANK_TRANSFER',
};

export const PAYMENT_METHOD_LABELS = {
  CASH: 'Tiền mặt',
  MOMO: 'Ví MoMo',
  VNPAY: 'VNPay',
  BANK_TRANSFER: 'Chuyển khoản',
};

// ==================== COURT TYPES ====================
export const COURT_TYPES = {
  INDOOR: 'INDOOR',
  OUTDOOR: 'OUTDOOR',
};

export const COURT_TYPE_LABELS = {
  INDOOR: 'Trong nhà',
  OUTDOOR: 'Ngoài trời',
};

export const SURFACE_TYPES = {
  HARD: 'HARD',
  CLAY: 'CLAY',
  GRASS: 'GRASS',
  SYNTHETIC: 'SYNTHETIC',
};

export const SURFACE_TYPE_LABELS = {
  HARD: 'Mặt cứng',
  CLAY: 'Đất sét',
  GRASS: 'Cỏ tự nhiên',
  SYNTHETIC: 'Cỏ nhân tạo',
};

// ==================== TIME SLOTS ====================
export const TIME_SLOTS = [
  { value: '06:00', label: '06:00' },
  { value: '07:00', label: '07:00' },
  { value: '08:00', label: '08:00' },
  { value: '09:00', label: '09:00' },
  { value: '10:00', label: '10:00' },
  { value: '11:00', label: '11:00' },
  { value: '12:00', label: '12:00' },
  { value: '13:00', label: '13:00' },
  { value: '14:00', label: '14:00' },
  { value: '15:00', label: '15:00' },
  { value: '16:00', label: '16:00' },
  { value: '17:00', label: '17:00' },
  { value: '18:00', label: '18:00' },
  { value: '19:00', label: '19:00' },
  { value: '20:00', label: '20:00' },
  { value: '21:00', label: '21:00' },
  { value: '22:00', label: '22:00' },
];

// ==================== DURATION OPTIONS ====================
export const DURATION_OPTIONS = [
  { value: 60, label: '1 giờ' },
  { value: 90, label: '1.5 giờ' },
  { value: 120, label: '2 giờ' },
  { value: 150, label: '2.5 giờ' },
  { value: 180, label: '3 giờ' },
  { value: 240, label: '4 giờ' },
];

// ==================== PAGINATION ====================
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
};

// ==================== VALIDATION ====================
export const VALIDATION = {
  USERNAME_MIN: 3,
  USERNAME_MAX: 50,
  PASSWORD_MIN: 6,
  PASSWORD_MAX: 100,
  PHONE_REGEX: /^0[0-9]{9,10}$/,
  EMAIL_REGEX: /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
};

// ==================== DATE/TIME FORMAT ====================
export const DATE_FORMAT = {
  DATE: 'DD/MM/YYYY',
  TIME: 'HH:mm',
  DATETIME: 'DD/MM/YYYY HH:mm',
  DATE_API: 'YYYY-MM-DD',
  DATETIME_API: 'YYYY-MM-DD HH:mm:ss',
};

// ==================== LOCAL STORAGE KEYS ====================
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  LANGUAGE: 'language',
  CART: 'cart',
};

// ==================== NOTIFICATION TYPES ====================
export const NOTIFICATION_TYPES = {
  BOOKING: 'BOOKING',
  PAYMENT: 'PAYMENT',
  SYSTEM: 'SYSTEM',
  PROMOTION: 'PROMOTION',
};

// ==================== APP INFO ====================
export const APP_INFO = {
  NAME: 'TennisCourt',
  FULL_NAME: 'Tennis Court Management System',
  VERSION: '1.0.0',
  DESCRIPTION: 'Hệ thống đặt sân tennis online',
  CONTACT: {
    EMAIL: 'ltwsantennis@gmail.com',
    PHONE: '1900 8989',
    ADDRESS: 'Hà Đông, Hà Nội',
  },
  SOCIAL: {
    FACEBOOK: 'https://facebook.com/tenniscourt',
    INSTAGRAM: 'https://instagram.com/tenniscourt',
    YOUTUBE: 'https://youtube.com/tenniscourt',
  },
};
