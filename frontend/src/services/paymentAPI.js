import { get, post, put } from './api';

const PAYMENT_BASE = '/payment';

const paymentAPI = {
  createVNPayCheckout: (bookingId, paymentType) =>
    post(`${PAYMENT_BASE}/vnpay/create`, { bookingId, paymentType }),

  getByBookingId: (bookingId) => get(`${PAYMENT_BASE}/booking/${bookingId}`),

  markBookingFullPaid: (bookingId) => put(`${PAYMENT_BASE}/booking/${bookingId}/mark-full-paid`),
};

export default paymentAPI;
