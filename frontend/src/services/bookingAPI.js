import axios from "axios";
const BASE_URL = "/api/bookings";
const token = localStorage.getItem("token");
export const createBooking = async (data) => {
  

  const response = await axios.post(
    "http://localhost:8000/api/bookings",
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
  const response = await axios.get(`${BASE_URL}/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getBookingsByUserId = async () => {
  const response = await axios.get(`${BASE_URL}/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const cancelBooking = async (id) => {
  const response = await axios.put(`${BASE_URL}/${id}/cancel`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const confirmBooking = async (id) => {
  const response = await axios.put(`${BASE_URL}/${id}/confirm`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const completeBooking = async (id) => {
  const response = await axios.put(`${BASE_URL}/${id}/complete`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const pendingBooking = async (id) => {
  const response = await axios.put(`${BASE_URL}/${id}/pending`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getBookingsByCourtId = async (courtId) => {
  const response = await axios.get(`${BASE_URL}/court/${courtId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const checkAvailable = async (courtId, date, startTime, endTime) => {
  const response = await axios.get(`${BASE_URL}/available`,  {
    params: { courtId, date, startTime, endTime },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getTopBookings = async () => {
  const res = await axios.get(`${BASE_URL}/getTopBookings`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  console.log("TOP BOOKING RAW:", res.data);
  return res.data.result;
};

export const getAllBookings = async () => {
  const res = await axios.get(`${BASE_URL}/getAllBookings`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  console.log("TOP BOOKING RAW:", res.data);
  return res.data.result;
};

export const getBookingsByStatus = async (status) => {
  const res = await axios.get(`${BASE_URL}/getBookingByStatus`, 
    {
      params : {status},
      headers: {
      Authorization: `Bearer ${token}`,
      },
  });
  console.log("TOP BOOKING RAW:", res.data);
  return res.data.result;
};
