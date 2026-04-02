import React, { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Dropdown, Empty, List, Typography } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import notificationService from '../../services/notificationService';
import { ROUTES } from '../../utils/constants';
import './NotificationBell.css';

const { Text } = Typography;

const NotificationBell = () => {
    const { user, isAuthenticated } = useApp();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const userId = user?.userID;

    const fetchNotifications = async () => {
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
    };

    useEffect(() => {
        fetchNotifications();

        if (!isAuthenticated || !userId) return undefined;
        const polling = setInterval(fetchNotifications, 30000);
        return () => clearInterval(polling);
    }, [isAuthenticated, userId]);

    const handleReadNotification = async (notification) => {
        if (!notification.isRead) {
            await notificationService.markAsRead(notification.id);
            await fetchNotifications();
        }

        if (notification.relatedBookingId) {
            navigate(ROUTES.MY_BOOKINGS);
        }
    };

    const handleReadAll = async () => {
        if (!userId) return;
        await notificationService.markAllAsRead();
        await fetchNotifications();
    };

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
    }, [notifications, loading]);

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
