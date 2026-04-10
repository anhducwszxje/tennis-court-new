import { get, post } from './api';

const PAYMENT_BASE = '/payment';

const paymentAPI = {
  createVNPayCheckout: (bookingId, paymentType) =>
    post(`${PAYMENT_BASE}/vnpay/create`, { bookingId, paymentType }),

  getByBookingId: (bookingId) => get(`${PAYMENT_BASE}/booking/${bookingId}`),
};

export default paymentAPI;
