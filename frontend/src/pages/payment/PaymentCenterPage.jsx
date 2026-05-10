import React, { useState, useEffect } from 'react';
import { Table, Button, message, Badge, Empty, Spin, Tag, Card, Row, Col, Drawer, Tabs } from 'antd';
import { EyeOutlined, CreditCardOutlined, ReloadOutlined } from '@ant-design/icons';
import paymentAPI from '../../services/paymentAPI';
import './PaymentCenterPage.css';

/**
 * PaymentCenterPage - Trang thanh toán tập trung cho user
 * Giao diện chuẩn Ant Design
 */

const PaymentCenterPage = () => {
    const [payments, setPayments] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [drawerVisible, setDrawerVisible] = useState(false);

    useEffect(() => {
        loadPendingPayments();
    }, []);

    const loadPendingPayments = async () => {
        setLoading(true);
        try {
            const response = await paymentAPI.getPendingPaymentsForUser();
            setPayments(response?.result || response || { bookings: [], pendingCount: 0, pendingAmount: 0 });
        } catch (error) {
            message.error('Lỗi tải danh sách thanh toán');
            setPayments({ bookings: [], pendingCount: 0, pendingAmount: 0 });
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = async (bookingId) => {
        try {
            const details = await paymentAPI.getPaymentDetails(bookingId);
            setSelectedPayment(details?.result || details || {});
            setDrawerVisible(true);
        } catch (error) {
            message.error('Lỗi tải chi tiết thanh toán');
        }
    };

    const handlePaymentNow = async (bookingId) => {
        message.loading({ content: 'Đang chuyển hướng đến trang thanh toán VNPay...', key: 'vnpay' });
        try {
            const response = await paymentAPI.createVNPayCheckout(Number(bookingId), 'FULL_PAYMENT');
            const paymentUrl = response?.result?.paymentUrl || response?.paymentUrl;
            if (!paymentUrl) {
                throw new Error('Không lấy được URL thanh toán VNPay');
            }
            window.location.href = paymentUrl;
        } catch (error) {
            message.error({ content: 'Lỗi khi tạo thanh toán VNPay: ' + error.message, key: 'vnpay' });
        }
    };

    const totalPaidAmount = payments?.totalPaidAmount || 0;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const columns = [
        {
            title: 'Mã Booking',
            dataIndex: 'bookingId',
            key: 'bookingId',
            render: (id) => <strong>#{id}</strong>,
            width: '12%',
        },
        {
            title: 'Sân',
            dataIndex: 'courtName',
            key: 'courtName',
            width: '18%',
        },
        {
            title: 'Thời gian',
            dataIndex: 'bookingTime',
            key: 'bookingTime',
            width: '20%',
        },
        {
            title: 'Tiền sân',
            dataIndex: 'courtCost',
            key: 'courtCost',
            render: (cost) => formatCurrency(cost),
            align: 'right',
            width: '12%',
        },
        {
            title: 'Tiền dịch vụ',
            dataIndex: 'serviceCost',
            key: 'serviceCost',
            render: (cost) => formatCurrency(cost),
            align: 'right',
            width: '12%',
        },
        {
            title: 'Phải thu',
            dataIndex: 'amountDue',
            key: 'amountDue',
            render: (amount) => (
                <Tag color="red" style={{ fontSize: '13px' }}>
                    {formatCurrency(amount)}
                </Tag>
            ),
            align: 'center',
            width: '12%',
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <Button
                        type="default"
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => handleViewDetails(record.bookingId)}
                    >
                        Chi tiết
                    </Button>
                    <Button
                        type="primary"
                        size="small"
                        icon={<CreditCardOutlined />}
                        onClick={() => handlePaymentNow(record.bookingId)}
                    >
                        Thanh toán
                    </Button>
                </div>
            ),
            width: '14%',
            align: 'center',
        },
    ];

    const paidColumns = [
        {
            title: 'Mã Booking',
            dataIndex: 'bookingId',
            key: 'bookingId',
            render: (id) => <strong>#{id}</strong>,
            width: '12%',
        },
        {
            title: 'Sân',
            dataIndex: 'courtName',
            key: 'courtName',
            width: '18%',
        },
        {
            title: 'Thời gian',
            dataIndex: 'bookingTime',
            key: 'bookingTime',
            width: '20%',
        },
        {
            title: 'Tiền sân',
            dataIndex: 'courtCost',
            key: 'courtCost',
            render: (cost) => formatCurrency(cost),
            align: 'right',
            width: '12%',
        },
        {
            title: 'Tiền dịch vụ',
            dataIndex: 'serviceCost',
            key: 'serviceCost',
            render: (cost) => formatCurrency(cost),
            align: 'right',
            width: '12%',
        },
        {
            title: 'Đã thanh toán',
            dataIndex: 'amountPaid',
            key: 'amountPaid',
            render: (amount) => (
                <Tag color="green" style={{ fontSize: '13px' }}>
                    {formatCurrency(amount)}
                </Tag>
            ),
            align: 'center',
            width: '12%',
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <Button
                        type="default"
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => handleViewDetails(record.bookingId)}
                    >
                        Chi tiết
                    </Button>
                </div>
            ),
            width: '14%',
            align: 'center',
        },
    ];

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <Spin size="large" tip="Đang tải danh sách thanh toán..." />
            </div>
        );
    }

    const hasAnyBooking = (payments?.bookings?.length > 0) || (payments?.paidBookings?.length > 0);

    if (!hasAnyBooking) {
        return (
            <div style={{ 
                padding: '60px 20px', 
                minHeight: 'calc(100vh - 200px)', 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center' 
            }}>
                <Empty
                    description="Không có khoản thanh toán nào"
                >
                    <Button type="primary" onClick={loadPendingPayments}>
                        Tải lại dữ liệu
                    </Button>
                </Empty>
            </div>
        );
    }

    const tabItems = [
        {
            key: 'pending',
            label: 'Sân cần thanh toán',
            children: (
                <Table
                    columns={columns}
                    dataSource={payments?.bookings || []}
                    rowKey="bookingId"
                    pagination={{
                        pageSize: 10,
                        total: payments?.bookings?.length,
                        showSizeChanger: true,
                        showTotal: (total) => `Tổng ${total} booking`,
                        position: ['bottomRight'],
                    }}
                    size="middle"
                    scroll={{ x: 1200 }}
                />
            ),
        },
        {
            key: 'paid',
            label: 'Sân đã thanh toán',
            children: (
                <Table
                    columns={paidColumns}
                    dataSource={payments?.paidBookings || []}
                    rowKey="bookingId"
                    pagination={{
                        pageSize: 10,
                        total: payments?.paidBookings?.length,
                        showSizeChanger: true,
                        showTotal: (total) => `Tổng ${total} booking`,
                        position: ['bottomRight'],
                    }}
                    size="middle"
                    scroll={{ x: 1200 }}
                />
            ),
        }
    ];

    return (
        <div className="payment-center-container">
            {/* Header Stats */}
            <Row gutter={16} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card hoverable>
                        <div style={{ textAlign: 'center' }}>
                            <div className="stat-label">
                                Số booking chờ thanh toán
                            </div>
                            <div className="stat-value primary">
                                {payments?.pendingCount || 0}
                            </div>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card hoverable>
                        <div style={{ textAlign: 'center' }}>
                            <div className="stat-label">
                                Số sân đã thanh toán
                            </div>
                            <div className="stat-value" style={{ color: '#52c41a' }}>
                                {payments?.paidCount || 0}
                            </div>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card hoverable>
                        <div style={{ textAlign: 'center' }}>
                            <div className="stat-label">
                                Tổng tiền còn phải thu
                            </div>
                            <div className="stat-value danger">
                                {formatCurrency(payments?.pendingAmount || 0)}
                            </div>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card hoverable>
                        <div style={{ textAlign: 'center' }}>
                            <div className="stat-label">
                                Tổng tiền đã thanh toán
                            </div>
                            <div className="stat-value" style={{ color: '#52c41a' }}>
                                {formatCurrency(totalPaidAmount)}
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* Table */}
            <Card title="Danh sách các khoản thanh toán" bordered={false}>
                <Tabs defaultActiveKey="pending" items={tabItems} />
            </Card>

            {/* Detail Drawer */}
            <Drawer
                title={`Chi tiết thanh toán - Booking #${selectedPayment?.bookingId || 'N/A'}`}
                placement="right"
                onClose={() => setDrawerVisible(false)}
                open={drawerVisible}
                width={500}
                className="payment-drawer"
            >
                {selectedPayment && (
                    <div>
                        {/* Booking Info */}
                        <Card title="Thông tin booking" size="small" style={{ marginBottom: '16px' }}>
                            <div className="detail-row">
                                <span>Sân:</span>
                                <strong>{selectedPayment?.courtName || 'N/A'}</strong>
                            </div>
                            <div className="detail-row">
                                <span>Thời gian:</span>
                                <strong>{selectedPayment?.bookingTime || 'N/A'}</strong>
                            </div>
                        </Card>

                        {/* Cost Breakdown */}
                        <Card title="Chi tiết tính tiền" size="small" style={{ marginBottom: '16px' }}>
                            <div className="detail-row">
                                <span>Tiền thuê sân:</span>
                                <strong>{formatCurrency(selectedPayment?.courtCost || 0)}</strong>
                            </div>

                            {selectedPayment?.serviceUsages && selectedPayment.serviceUsages.length > 0 && (
                                <>
                                    <div style={{ margin: '12px 0', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                                        Dịch vụ phát sinh:
                                    </div>
                                    {selectedPayment.serviceUsages.map((usage, idx) => (
                                        <div key={idx} className="service-row">
                                            <span>{usage.serviceName || 'Dịch vụ'} (x{usage.quantity})</span>
                                            <span>{formatCurrency(usage.lineTotal || 0)}</span>
                                        </div>
                                    ))}
                                </>
                            )}

                            <div className="detail-row divider">
                                <span>Tổng tiền dịch vụ:</span>
                                <strong>{formatCurrency(selectedPayment?.totalServiceCost || 0)}</strong>
                            </div>

                            {(selectedPayment?.lateCheckoutPenalty || selectedPayment?.surcharges || 0) > 0 && (
                                <div className="detail-row" style={{ color: '#ff4d4f' }}>
                                    <span>
                                        Tiền thuê thêm giờ
                                        {selectedPayment?.lateCheckoutMinutes > 0 ? ` (${selectedPayment.lateCheckoutMinutes} phút trễ)` : ''}:
                                    </span>
                                    <strong>
                                        {formatCurrency(selectedPayment?.lateCheckoutPenalty || selectedPayment?.surcharges || 0)}
                                    </strong>
                                </div>
                            )}

                            {selectedPayment?.actualCheckoutTime && (
                                <div className="detail-row" style={{ color: 'var(--text-secondary)' }}>
                                    <span>Checkout thực tế:</span>
                                    <strong>{new Date(selectedPayment.actualCheckoutTime).toLocaleString('vi-VN')}</strong>
                                </div>
                            )}

                            <div className="detail-row total-divider" style={{ fontSize: '16px', fontWeight: 'bold' }}>
                                <span>TỔNG CỘNG:</span>
                                <span style={{ color: '#ff4d4f' }}>
                                    {formatCurrency(selectedPayment?.totalCost || 0)}
                                </span>
                            </div>
                        </Card>

                        {/* Payment History */}
                        {selectedPayment?.paymentHistory && selectedPayment.paymentHistory.length > 0 && (
                            <Card title="Lịch sử thanh toán" size="small" style={{ marginBottom: '16px' }}>
                                {selectedPayment.paymentHistory.map((payment, idx) => (
                                    <div key={idx} className="payment-history-item">
                                        <div>
                                            <Tag color="blue" style={{ fontSize: '11px' }}>
                                                {payment.type || 'UNKNOWN'}
                                            </Tag>
                                            {payment.status && (
                                                <Tag 
                                                    color={payment.status === 'PAID' || payment.status === 'DEPOSITED' ? 'green' : payment.status === 'PENDING' ? 'orange' : 'red'} 
                                                    style={{ fontSize: '11px', marginLeft: '4px' }}
                                                >
                                                    {payment.status === 'PAID' ? 'THÀNH CÔNG' : payment.status === 'DEPOSITED' ? 'ĐÃ CỌC' : payment.status === 'PENDING' ? 'ĐANG CHỜ' : 'THẤT BẠI/HỦY'}
                                                </Tag>
                                            )}
                                            <span style={{ fontSize: '12px', marginLeft: '8px', color: 'var(--text-secondary)' }}>
                                                {payment.paymentMethod || 'N/A'}
                                            </span>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: 'bold' }}>
                                                {formatCurrency(payment.amount || 0)}
                                            </div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                                {payment.paidAt ? new Date(payment.paidAt).toLocaleDateString('vi-VN') : 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </Card>
                        )}

                        {/* Summary */}
                        <Card className="summary-card" style={{ marginBottom: '24px' }}>
                            <div className="detail-row" style={{ marginBottom: '8px' }}>
                                <span>Đã thanh toán:</span>
                                <strong>{formatCurrency(selectedPayment?.amountPaid || 0)}</strong>
                            </div>
                            <div className="detail-row total-divider" style={{ fontSize: '16px' }}>
                                <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>CÒN PHẢI THU:</span>
                                <span style={{ fontWeight: 'bold', color: '#ff4d4f' }}>
                                    {formatCurrency(selectedPayment?.amountDue || 0)}
                                </span>
                            </div>
                        </Card>

                        {/* Actions */}
                        {(selectedPayment?.amountDue || 0) > 0 && (
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <Button
                                    className="btn-pay"
                                    block
                                    size="large"
                                    icon={<CreditCardOutlined />}
                                    onClick={() => {
                                        setDrawerVisible(false);
                                        handlePaymentNow(selectedPayment.bookingId);
                                    }}
                                >
                                    Thanh toán VNPay
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </Drawer>
        </div>
    );
};

export default PaymentCenterPage;
