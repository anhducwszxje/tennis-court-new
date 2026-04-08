import api from './api';

const BASE_URL = '/bookings';

export const createBooking = async (data) => {
  const response = await api.post(BASE_URL, data);

  return response;
};

export const getBookingById = async (id) => {
  const response = await api.get(`${BASE_URL}/${id}`);
  return response;
};

export const getBookingsByUserId = async () => {
  const response = await api.get(`${BASE_URL}/user`);
  return response;
};

export const cancelBooking = async (id) => {
  const response = await api.put(`${BASE_URL}/${id}/cancel`);
  return response;
};

export const confirmBooking = async (id) => {
  const response = await api.put(`${BASE_URL}/${id}/confirm`);
  return response;
};

export const getBookingsByCourtId = async (courtId) => {
  const response = await api.get(`${BASE_URL}/court/${courtId}`);
  return response;
};

export const checkAvailable = async (courtId, date, startTime, endTime) => {
  const response = await api.get(`${BASE_URL}/available`, {
    params: { courtId, date, startTime, endTime },
  });
  return response;
};
