import api, { get } from './api';

const DASHBOARD_BASE = '/dashboard';

const dashboardAPI = {
  getStats: (from, to) => get(`${DASHBOARD_BASE}/stats`, { from, to }),

  getRecentBookings: () => get(`${DASHBOARD_BASE}/recent-bookings`),

  getRecentReviews: () => get(`${DASHBOARD_BASE}/recent-reviews`),

  getRevenueChart: (from, to, period = 'DAY') =>
    get(`${DASHBOARD_BASE}/revenue-chart`, { from, to, period }),

  getTopCourt: (from, to) => get(`${DASHBOARD_BASE}/top-court`, { from, to }),
};

export default dashboardAPI;
