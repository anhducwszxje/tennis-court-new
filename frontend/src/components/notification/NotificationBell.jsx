import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Dropdown, Empty, List, Typography, notification as antdNotification } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import notificationService from '../../services/notificationService';
import { INSTANT_NOTIFICATION_EVENT } from '../../utils/instantNotification';
import { ROUTES } from '../../utils/constants';
import './NotificationBell.css';

const { Text } = Typography;

const NotificationBell = () => {
    const { user, isAuthenticated } = useApp();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const refreshTimeoutRef = useRef(null);

    const userId = user?.userId || user?.userID;

    const fetchNotifications = useCallback(async () => {
        if (!isAuthenticated || !userId) return;

        setLoading(true);
        try {
            const [listResponse, countResponse] = await Promise.all([
                notificationService.getUserNotifications(),
                notificationService.getUnreadCount(),
            ]);

            setNotifications(listResponse?.result || []);
            setUnreadCount(countResponse?.result || 0);
        } catch (error) {
            setNotifications([]);
            setUnreadCount(0);
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated, userId]);

    useEffect(() => {
        fetchNotifications();

        if (!isAuthenticated || !userId) return undefined;
        const polling = setInterval(fetchNotifications, 30000);
        return () => clearInterval(polling);
    }, [fetchNotifications, isAuthenticated, userId]);

    useEffect(() => {
        if (!isAuthenticated || !userId) return undefined;

        const handleInstantNotification = async (event) => {
            const payload = event?.detail || {};

            if (payload.title || payload.content) {
                antdNotification.open({
                    message: payload.title || 'Thông báo mới',
                    description: payload.content || 'Bạn có thông báo mới từ hệ thống.',
                    placement: 'topRight',
                    duration: 4.5,
                });
            }

            try {
                await fetchNotifications();
                if (refreshTimeoutRef.current) {
                    clearTimeout(refreshTimeoutRef.current);
                }
                refreshTimeoutRef.current = setTimeout(() => {
                    void fetchNotifications();
                    refreshTimeoutRef.current = null;
                }, 800);
            } catch (error) {
                // Ignore refresh errors to avoid breaking instant popup UX.
            }
        };

        window.addEventListener(INSTANT_NOTIFICATION_EVENT, handleInstantNotification);
        return () => {
            window.removeEventListener(INSTANT_NOTIFICATION_EVENT, handleInstantNotification);
            if (refreshTimeoutRef.current) {
                clearTimeout(refreshTimeoutRef.current);
                refreshTimeoutRef.current = null;
            }
        };
    }, [fetchNotifications, isAuthenticated, userId]);

    const handleReadNotification = useCallback(async (notification) => {
        if (!notification.isRead) {
            await notificationService.markAsRead(notification.id);
            await fetchNotifications();
        }

        if (notification.relatedBookingId) {
            navigate(ROUTES.MY_BOOKINGS);
        }
    }, [fetchNotifications, navigate]);

    const handleReadAll = useCallback(async () => {
        if (!userId) return;
        await notificationService.markAllAsRead();
        await fetchNotifications();
    }, [fetchNotifications, userId]);

    const dropdownContent = useMemo(() => {
        if (!notifications.length) {
            return (
                <div className="notification-dropdown-empty">
                    <Empty description="Chưa có thông báo" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                </div>
            );
        }

        return (
            <div className="notification-dropdown-content">
                <div className="notification-dropdown-header">
                    <Text strong>Thông báo</Text>
                    <Button type="link" size="small" onClick={handleReadAll}>
                        Đánh dấu tất cả đã đọc
                    </Button>
                </div>

                <List
                    loading={loading}
                    dataSource={notifications}
                    renderItem={(item) => (
                        <List.Item
                            key={item.id}
                            className={`notification-item ${item.isRead ? 'read' : 'unread'}`}
                            onClick={() => handleReadNotification(item)}
                        >
                            <div className="notification-item-title">{item.title}</div>
                            <div className="notification-item-content">{item.content}</div>
                            <div className="notification-item-time">{new Date(item.createdAt).toLocaleString('vi-VN')}</div>
                        </List.Item>
                    )}
                />
            </div>
        );
    }, [handleReadAll, handleReadNotification, loading, notifications]);

    if (!isAuthenticated) {
        return null;
    }

    return (
        <Dropdown
            trigger={['click']}
            placement="bottomRight"
            dropdownRender={() => dropdownContent}
            overlayClassName="notification-dropdown"
        >
            <Badge count={unreadCount} size="small" offset={[-3, 2]}>
                <Button type="text" icon={<BellOutlined />} className="action-btn" />
            </Badge>
        </Dropdown>
    );
};

export default NotificationBell;
