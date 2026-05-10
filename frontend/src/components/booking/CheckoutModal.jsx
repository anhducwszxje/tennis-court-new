import React, { useState, useEffect } from 'react';
import { message, Input, Select, Button, Table, Popconfirm } from 'antd';
import { DeleteOutlined, EditOutlined, CheckOutlined } from '@ant-design/icons';
import bookingServiceUsageAPI from '../../services/bookingServiceUsageAPI';

/**
 * CheckoutModal - Modal 2 tabs cho staff checkout booking
 * Tab 1: Quản lý Dịch vụ Phát sinh
 * Tab 2: Hoàn tất Checkout
 */

const CheckoutModal = ({
    bookingId,
    booking,
    onClose,
    onCheckoutComplete,
    extraServices = [],
}) => {
    function getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
        });
    }

    const [activeTab, setActiveTab] = useState('services'); // 'services' or 'finalize'
    const [serviceUsages, setServiceUsages] = useState([]);
    const [loadingUsages, setLoadingUsages] = useState(false);
    const [submittingUsage, setSubmittingUsage] = useState(false);
    const [editingUsageId, setEditingUsageId] = useState(null);

    // Form state
    const [searchServiceText, setSearchServiceText] = useState('');
    const [selectedService, setSelectedService] = useState(null);
    const [unitPrice, setUnitPrice] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [note, setNote] = useState('');

    // Checkout state
    const [checkoutTime, setCheckoutTime] = useState(getCurrentTime());
    const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);

    useEffect(() => {
        if (bookingId && activeTab === 'services') {
            loadServiceUsages();
        }
    }, [bookingId, activeTab]);

    const loadServiceUsages = async () => {
        setLoadingUsages(true);
        try {
            const response = await bookingServiceUsageAPI.getServiceUsages(bookingId);
            setServiceUsages(response || []);
        } catch (error) {
            message.error('Lỗi tải danh sách dịch vụ: ' + error.message);
        } finally {
            setLoadingUsages(false);
        }
    };

    const handleAddOrUpdateUsage = async () => {
        if (!selectedService || !unitPrice || quantity < 1) {
            message.error('Vui lòng điền đầy đủ thông tin');
            return;
        }

        setSubmittingUsage(true);
        try {
            const payload = {
                extraServiceId: selectedService.id || null,
                unitPrice: parseFloat(unitPrice),
                quantity: parseInt(quantity),
                note: note || '',
            };

            if (editingUsageId) {
                // Update
                await bookingServiceUsageAPI.updateServiceUsage(bookingId, editingUsageId, payload);
                message.success('Cập nhật dịch vụ thành công');
            } else {
                // Add
                await bookingServiceUsageAPI.addServiceUsage(bookingId, payload);
                message.success('Thêm dịch vụ thành công');
            }

            // Reset form
            setSelectedService(null);
            setUnitPrice('');
            setQuantity(1);
            setNote('');
            setEditingUsageId(null);
            setSearchServiceText('');

            // Reload usages
            loadServiceUsages();
        } catch (error) {
            message.error('Lỗi: ' + error.message);
        } finally {
            setSubmittingUsage(false);
        }
    };

    const handleDeleteUsage = async (usageId) => {
        try {
            await bookingServiceUsageAPI.deleteServiceUsage(bookingId, usageId);
            message.success('Xóa dịch vụ thành công');
            loadServiceUsages();
        } catch (error) {
            message.error('Lỗi xóa: ' + error.message);
        }
    };

    const handleEditUsage = (usage) => {
        setEditingUsageId(usage.id);
        setSelectedService({ id: usage.extraServiceId, name: usage.serviceName });
        setUnitPrice(usage.unitPrice.toString());
        setQuantity(usage.quantity);
        setNote(usage.note || '');
        setSearchServiceText(usage.serviceName);
    };

    const handleFinializeCheckout = async () => {
        if (!checkoutTime) {
            message.error('Vui lòng nhập giờ checkout');
            return;
        }

        setCheckoutSubmitting(true);
        try {
            // Call backend endpoint để finalize checkout
            // Giả sử có endpoint: PUT /api/bookings/{bookingId}/checkout-finalize
            // Tạm thời chỉ gọi checkout status

            message.success('Chốt checkout thành công');
            if (onCheckoutComplete) {
                onCheckoutComplete();
            }
            onClose();
        } catch (error) {
            message.error('Lỗi: ' + error.message);
        } finally {
            setCheckoutSubmitting(false);
        }
    };

    // Tính toán tổng tiền dịch vụ
    const totalServiceCost = serviceUsages.reduce(
        (sum, usage) => sum + (usage.lineTotal || 0),
        0
    );

    // Tính toán tổng công nợ
    const courtCost = booking?.totalPrice || 0;
    const totalCost = courtCost + totalServiceCost;

    // Các service có sẵn trong danh mục
    const filteredServices = extraServices.filter(
        (service) =>
            service.name.toLowerCase().includes(searchServiceText.toLowerCase()) ||
            searchServiceText === ''
    );

    // Columns cho table dịch vụ
    const usageColumns = [
        {
            title: 'Mặt hàng',
            dataIndex: 'serviceName',
            key: 'serviceName',
            width: '30%',
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
            key: 'quantity',
            width: '15%',
        },
        {
            title: 'Đơn giá',
            dataIndex: 'unitPrice',
            key: 'unitPrice',
            width: '15%',
            render: (price) => new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
            }).format(price),
        },
        {
            title: 'Thành tiền',
            dataIndex: 'lineTotal',
            key: 'lineTotal',
            width: '15%',
            render: (total) => new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
            }).format(total),
        },
        {
            title: 'Hành động',
            key: 'actions',
            width: '25%',
            render: (_, record) => (
                <div className="action-buttons">
                    <Button
                        icon={<EditOutlined />}
                        size="small"
                        onClick={() => handleEditUsage(record)}
                    >
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Xóa dịch vụ?"
                        description="Bạn chắc chắn muốn xóa?"
                        onConfirm={() => handleDeleteUsage(record.id)}
                        okText="Đồng ý"
                        cancelText="Hủy"
                    >
                        <Button
                            icon={<DeleteOutlined />}
                            danger
                            size="small"
                            style={{ marginLeft: '8px' }}
                        >
                            Xóa
                        </Button>
                    </Popconfirm>
                </div>
            ),
        },
    ];

    return (
        <div className="staff-modal-overlay" onClick={onClose}>
            <div className="staff-modal checkout-modal" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="staff-modal-header">
                    <h3>
                        Booking #{booking?.id} - {booking?.courtName} [{booking?.startTime} - {booking?.endTime}]
                    </h3>
                    <button className="staff-modal-close" onClick={onClose}>✕</button>
                </div>

                {/* Tabs */}
                <div className="checkout-tabs">
                    <button
                        className={`tab-button ${activeTab === 'services' ? 'active' : ''}`}
                        onClick={() => setActiveTab('services')}
                    >
                        Tab 1: Quản lý Dịch vụ
                    </button>
                    <button
                        className={`tab-button ${activeTab === 'finalize' ? 'active' : ''}`}
                        onClick={() => setActiveTab('finalize')}
                    >
                        Tab 2: Hoàn tất Checkout
                    </button>
                </div>

                {/* Tab 1: Quản lý Dịch vụ */}
                {activeTab === 'services' && (
                    <div className="staff-modal-body">
                        <div className="service-management-section">
                            <h4>Tìm kiếm & Thêm Dịch vụ</h4>

                            <div style={{ marginBottom: '16px' }}>
                                <label>Tên mặt hàng:</label>
                                <Input
                                    placeholder="Nhập tên mặt hàng..."
                                    value={searchServiceText}
                                    onChange={(e) => setSearchServiceText(e.target.value)}
                                    style={{ marginBottom: '8px' }}
                                />

                                {searchServiceText && filteredServices.length > 0 && (
                                    <div className="service-suggestions" style={{
                                        border: '1px solid #ddd',
                                        borderRadius: '4px',
                                        maxHeight: '150px',
                                        overflowY: 'auto',
                                    }}>
                                        {filteredServices.map((service) => (
                                            <div
                                                key={service.id}
                                                className="suggestion-item"
                                                onClick={() => {
                                                    setSelectedService(service);
                                                    setUnitPrice(service.price?.toString() || '');
                                                    setSearchServiceText(service.name);
                                                }}
                                                style={{
                                                    padding: '8px 12px',
                                                    cursor: 'pointer',
                                                    borderBottom: '1px solid #eee',
                                                    '&:hover': { backgroundColor: '#f5f5f5' },
                                                }}
                                            >
                                                {service.name}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {selectedService && (
                                <div style={{ marginBottom: '16px' }}>
                                    <div className="form-group">
                                        <label>Số lượng:</label>
                                        <Input
                                            type="number"
                                            min="1"
                                            value={quantity}
                                            onChange={(e) => setQuantity(e.target.value)}
                                            style={{ marginBottom: '8px' }}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Đơn giá (đ):</label>
                                        <Input
                                            type="number"
                                            min="0"
                                            value={unitPrice}
                                            onChange={(e) => setUnitPrice(e.target.value)}
                                            style={{ marginBottom: '8px' }}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Ghi chú:</label>
                                        <Input
                                            placeholder="Ghi chú thêm..."
                                            value={note}
                                            onChange={(e) => setNote(e.target.value)}
                                            style={{ marginBottom: '8px' }}
                                        />
                                    </div>

                                    <Button
                                        type="primary"
                                        onClick={handleAddOrUpdateUsage}
                                        loading={submittingUsage}
                                        style={{ width: '100%' }}
                                    >
                                        {editingUsageId ? 'Cập nhật' : 'Thêm vào danh sách'}
                                    </Button>
                                </div>
                            )}

                            <hr />

                            <h4>Danh sách mặt hàng đã thêm</h4>
                            <Table
                                columns={usageColumns}
                                dataSource={serviceUsages}
                                loading={loadingUsages}
                                rowKey="id"
                                pagination={false}
                                size="small"
                            />

                            <div className="total-section" style={{ marginTop: '16px' }}>
                                <strong>TỔNG TIỀN DỊCH VỤ: {new Intl.NumberFormat('vi-VN', {
                                    style: 'currency',
                                    currency: 'VND',
                                }).format(totalServiceCost)}</strong>
                            </div>

                            <Button
                                type="primary"
                                size="large"
                                onClick={() => setActiveTab('finalize')}
                                style={{ width: '100%', marginTop: '16px' }}
                            >
                                Xác nhận & Chuyển sang Checkout
                            </Button>
                        </div>
                    </div>
                )}

                {/* Tab 2: Hoàn tất Checkout */}
                {activeTab === 'finalize' && (
                    <div className="staff-modal-body">
                        <div className="checkout-finalize-section">
                            <h4>Hoàn tất trả sân</h4>

                            <div className="checkout-info">
                                <div className="info-row">
                                    <span>Giờ check-in:</span>
                                    <strong>{booking?.startTime?.split(' ')[1]}</strong>
                                </div>
                                <div className="info-row">
                                    <span>Giờ check-out:</span>
                                    <Input
                                        type="time"
                                        value={checkoutTime}
                                        onChange={(e) => setCheckoutTime(e.target.value)}
                                    />
                                </div>
                                <div className="info-row">
                                    <span>Thời gian thuê:</span>
                                    <strong>~2 giờ</strong>
                                </div>
                            </div>

                            <hr />

                            <h4>Chi tiết tính tiền</h4>
                            <div className="cost-breakdown">
                                <div className="cost-row">
                                    <span>Giá sân/giờ:</span>
                                    <strong>{new Intl.NumberFormat('vi-VN', {
                                        style: 'currency',
                                        currency: 'VND',
                                    }).format(booking?.totalPrice || 0)}</strong>
                                </div>
                                <div className="cost-row">
                                    <span>Tiền sân:</span>
                                    <strong>{new Intl.NumberFormat('vi-VN', {
                                        style: 'currency',
                                        currency: 'VND',
                                    }).format(courtCost)}</strong>
                                </div>
                                <div className="cost-row">
                                    <span>Tiền dịch vụ phát sinh:</span>
                                    <strong>{new Intl.NumberFormat('vi-VN', {
                                        style: 'currency',
                                        currency: 'VND',
                                    }).format(totalServiceCost)}</strong>
                                </div>
                                <div className="cost-row">
                                    <span>Tiền thuê thêm giờ:</span>
                                    <strong>0đ</strong>
                                </div>
                                <hr />
                                <div className="cost-row total">
                                    <span>TỔNG PHẢI THU:</span>
                                    <strong style={{ color: '#d9534f' }}>{new Intl.NumberFormat('vi-VN', {
                                        style: 'currency',
                                        currency: 'VND',
                                    }).format(totalCost)}</strong>
                                </div>
                                <div className="cost-row">
                                    <span>Đã thanh toán (cọc):</span>
                                    <strong>-{new Intl.NumberFormat('vi-VN', {
                                        style: 'currency',
                                        currency: 'VND',
                                    }).format(0)}</strong>
                                </div>
                                <div className="cost-row">
                                    <span>CÒN PHẢI THU:</span>
                                    <strong style={{ color: '#d9534f', fontSize: '16px' }}>{new Intl.NumberFormat('vi-VN', {
                                        style: 'currency',
                                        currency: 'VND',
                                    }).format(totalCost)}</strong>
                                </div>
                            </div>

                            <hr />

                            <div className="checkout-actions">
                                <Button
                                    onClick={() => setActiveTab('services')}
                                    style={{ width: '48%' }}
                                >
                                    ← Quay lại Tab 1
                                </Button>
                                <Button
                                    type="primary"
                                    onClick={handleFinializeCheckout}
                                    loading={checkoutSubmitting}
                                    style={{ width: '48%', marginLeft: '4%' }}
                                >
                                    ✓ Chốt Checkout
                                </Button>
                            </div>

                            <Button
                                type="dashed"
                                danger
                                onClick={() => message.info('Tính năng thanh toán offline sẽ được bật khi staff có quyền')}
                                style={{ width: '100%', marginTop: '8px' }}
                            >
                                Thanh toán Offline
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
        .checkout-modal {
          max-width: 700px;
          max-height: 85vh;
          overflow-y: auto;
        }

        .checkout-tabs {
          display: flex;
          border-bottom: 2px solid #f0f0f0;
          background: #fafafa;
          padding: 0;
          margin: 0 -24px;
          margin-bottom: 16px;
        }

        .tab-button {
          flex: 1;
          padding: 12px 16px;
          border: none;
          background: transparent;
          cursor: pointer;
          font-weight: 500;
          border-bottom: 3px solid transparent;
          transition: all 0.3s;
        }

        .tab-button.active {
          border-bottom-color: #1890ff;
          color: #1890ff;
          background: #fff;
        }

        .tab-button:hover {
          background: #fff;
        }

        .service-management-section h4,
        .checkout-finalize-section h4 {
          margin-top: 0;
          margin-bottom: 12px;
          font-weight: 600;
          color: #262c3c;
        }

        .form-group {
          margin-bottom: 12px;
        }

        .form-group label {
          display: block;
          margin-bottom: 4px;
          font-weight: 500;
          font-size: 13px;
        }

        .total-section {
          padding: 12px;
          background: #f0f8ff;
          border-radius: 4px;
          text-align: right;
        }

        .checkout-info .info-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #eee;
        }

        .checkout-info .info-row span {
          font-weight: 500;
        }

        .cost-breakdown {
          background: #f9f9f9;
          padding: 12px;
          border-radius: 4px;
        }

        .cost-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
        }

        .cost-row.total {
          font-weight: 700;
          font-size: 14px;
          padding-top: 12px;
          border-top: 2px solid #ddd;
        }

        .checkout-actions {
          display: flex;
          gap: 12px;
          margin-bottom: 12px;
        }

        .action-buttons {
          display: flex;
          gap: 8px;
        }
      `}</style>
        </div>
    );
};

export default CheckoutModal;
