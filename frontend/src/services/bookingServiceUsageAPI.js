import { del, get, post, put } from './api';

const BASE_URL = '/bookings';

const bookingServiceUsageAPI = {
    listByBooking: (bookingId) => get(`${BASE_URL}/${bookingId}/service-usages`),

    getServiceUsages: (bookingId) => get(`${BASE_URL}/${bookingId}/service-usages`),

    add: (bookingId, payload) => post(`${BASE_URL}/${bookingId}/service-usages`, payload),

    addServiceUsage: (bookingId, payload) => post(`${BASE_URL}/${bookingId}/service-usages`, payload),

    update: (bookingId, usageId, payload) =>
        put(`${BASE_URL}/${bookingId}/service-usages/${usageId}`, payload),

    updateServiceUsage: (bookingId, usageId, payload) =>
        put(`${BASE_URL}/${bookingId}/service-usages/${usageId}`, payload),

    remove: (bookingId, usageId) => del(`${BASE_URL}/${bookingId}/service-usages/${usageId}`),

    deleteServiceUsage: (bookingId, usageId) => del(`${BASE_URL}/${bookingId}/service-usages/${usageId}`),
};

export default bookingServiceUsageAPI;
