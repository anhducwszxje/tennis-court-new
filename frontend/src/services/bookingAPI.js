import { get, post, put } from './api';

const BASE_URL = '/bookings';

export const createBooking = async (data) => {
  return post(BASE_URL, data);
};

export const getBookingById = async (id) => {
  return get(`${BASE_URL}/${id}`);
};

export const getBookingsByUserId = async () => {
  return get(`${BASE_URL}/user`);
};

export const cancelBooking = async (id) => {
  return put(`${BASE_URL}/${id}/cancel`);
};

export const confirmBooking = async (id) => {
  return put(`${BASE_URL}/${id}/confirm`);
};

export const completeBooking = async (id) => {
  return put(`${BASE_URL}/${id}/complete`);
};

export const pendingBooking = async (id) => {
  return put(`${BASE_URL}/${id}/pending`);
};

export const getBookingsByCourtId = async (courtId) => {
  return get(`${BASE_URL}/court/${courtId}`);
};

export const checkAvailable = async (courtId, date, startTime, endTime) => {
  return get(`${BASE_URL}/available`, { courtId, date, startTime, endTime });
};

export const getTopBookings = async () => {
  const res = await get(`${BASE_URL}/getTopBookings`);
  return res.result;
};

export const getAllBookings = async () => {
  const res = await get(`${BASE_URL}/getAllBookings`);
  return res.result;
};

export const getBookingsByStatus = async (status) => {
  const res = await get(`${BASE_URL}/getBookingByStatus`, { status });
  return res.result;
};

export const checkinBooking = async (id) => {
  return put(`${BASE_URL}/${id}/checkin`);
};

export const checkoutBooking = async (id) => {
  return put(`${BASE_URL}/${id}/checkout`);
};

export const updateCheckinStatus = async (id, checkinStatus) => {
  return put(`${BASE_URL}/${id}/checkin-status`, { checkinStatus });
};

export const updateCheckoutStatus = async (id, checkoutStatus) => {
  return put(`${BASE_URL}/${id}/checkout-status`, { checkoutStatus });
};
