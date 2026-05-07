import { get, post, put } from './api';

const PAYMENT_BASE = '/payment';

const paymentAPI = {
  createVNPayCheckout: (bookingId, paymentType) =>
    post(`${PAYMENT_BASE}/vnpay/create`, { bookingId, paymentType }),

  getByBookingId: (bookingId) => get(`${PAYMENT_BASE}/booking/${bookingId}`),

  markBookingFullPaid: (bookingId) => put(`${PAYMENT_BASE}/booking/${bookingId}/mark-full-paid`),

  // Payment Center methods
  getPendingPaymentsForUser: () => get(`${PAYMENT_BASE}/pending-for-user`),

  getPaymentDetails: (bookingId) => get(`${PAYMENT_BASE}/booking/${bookingId}/details`),

  payRemaining: (bookingId, payload) => post(`${PAYMENT_BASE}/booking/${bookingId}/pay-remaining`, payload),
};

export default paymentAPI;
