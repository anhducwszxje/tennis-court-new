import { get, put } from './api';

export const getUserNotifications = () => get('/notifications/me');

export const markAsRead = (id) => put(`/notifications/${id}/read`);

export const markAllAsRead = () => put('/notifications/me/read-all');

export const getUnreadCount = () => get('/notifications/me/unread-count');

export default {
    getUserNotifications,
    markAsRead,
    markAllAsRead,
    getUnreadCount,
};
