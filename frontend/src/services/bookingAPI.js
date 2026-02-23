import axios from "axios";

const BASE_URL = "/api/bookings";

export const createBooking = async (data) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    "http://localhost:8080/api/bookings",
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const getBookingById = async (id) => {
  const response = await axios.get(`${BASE_URL}/${id}`);
  return response.data;
};

export const getBookingsByUserId = async (userId) => {
  const response = await axios.get(`${BASE_URL}/user/${userId}`);
  return response.data;
};

export const cancelBooking = async (id) => {
  const response = await axios.put(`${BASE_URL}/${id}/cancel`);
  return response.data;
};

export const confirmBooking = async (id) => {
  const response = await axios.put(`${BASE_URL}/${id}/confirm`);
  return response.data;
};

export const getBookingsByCourtId = async (courtId) => {
  const response = await axios.get(`${BASE_URL}/court/${courtId}`);
  return response.data;
};

export const checkAvailable = async (courtId, date, startTime, endTime) => {
  const response = await axios.get(`${BASE_URL}/available`, {
    params: { courtId, date, startTime, endTime },
  });
  return response.data;
};
